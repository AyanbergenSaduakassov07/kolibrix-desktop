mod io;

use tauri::ipc::{InvokeBody, Request};
use tauri_plugin_dialog::DialogExt;

fn header(req: &Request, name: &str) -> Result<String, String> {
    let raw = req.headers().get(name).and_then(|v| v.to_str().ok()).ok_or("Неполный запрос.")?;
    io::percent_decode(raw).ok_or_else(|| "Неполный запрос.".to_string())
}

fn body<'a>(req: &'a Request<'_>) -> Result<&'a [u8], String> {
    match req.body() { InvokeBody::Raw(b) => Ok(b), _ => Err("Неполный запрос.".into()) }
}

/// Native save dialog + atomic write. Returns the saved path, or None if the user cancelled.
#[tauri::command]
async fn export_document(app: tauri::AppHandle, req: Request<'_>) -> Result<Option<String>, String> {
    let kind = io::Kind::parse(&header(&req, "x-kind")?)?;
    let bytes = body(&req)?.to_vec();
    io::check_payload(&kind, &bytes)?;
    let name = io::safe_file_name(&header(&req, "x-name")?, &kind);
    let picked = tauri::async_runtime::spawn_blocking(move || {
        app.dialog().file().set_file_name(&name).add_filter(kind.ext(), &[kind.ext()]).blocking_save_file()
    }).await.map_err(|_| "Диалог сохранения недоступен.".to_string())?;
    let Some(path) = picked else { return Ok(None) };
    let path = path.into_path().map_err(|_| "Некорректный путь.".to_string())?;
    io::atomic_write(&path, &bytes)?;
    Ok(Some(path.display().to_string()))
}

/// Writes a temp copy and opens it in the OS default PDF viewer. Never claims printing succeeded.
#[tauri::command]
async fn open_for_print(req: Request<'_>) -> Result<(), String> {
    let bytes = body(&req)?;
    io::check_payload(&io::Kind::Pdf, bytes)?;
    let path = io::print_copy_path();
    io::atomic_write(&path, bytes)?;
    io::open_with_default(&path.display().to_string())
}

/// Opens wa.me/<digits> only: no message text, no patient name.
#[tauri::command]
fn open_whatsapp(phone: String) -> Result<(), String> {
    io::open_with_default(&format!("https://wa.me/{}", io::digits_only(&phone)?))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    io::clean_print_copies();
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![export_document, open_for_print, open_whatsapp])
        .run(tauri::generate_context!())
        .expect("error while running KolibriX Desktop");
}
