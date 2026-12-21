mod io;
mod share;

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

/// Writes the PDF to temp, copies it to the clipboard, opens the chat with generic text (no name), pastes,
/// and presses Enter when `x-send` is "1". Returns "sent", "pasted" or "manual" (user must paste/send).
#[tauri::command]
async fn share_whatsapp(req: Request<'_>) -> Result<String, String> {
    let send = header(&req, "x-send").map(|v| v == "1").unwrap_or(false);
    let digits = io::digits_only(&header(&req, "x-phone")?)?;
    let bytes = body(&req)?.to_vec();
    io::check_payload(&io::Kind::Pdf, &bytes)?;
    let path = io::share_copy_path(&io::safe_file_name(&header(&req, "x-name")?, &io::Kind::Pdf))?;
    io::atomic_write(&path, &bytes)?;
    tauri::async_runtime::spawn_blocking(move || {
        if !share::copy_file(&path) { return Err("Не удалось скопировать файл в буфер обмена.".to_string()); }
        let (app, web) = share::urls(&digits);
        if share::open_app(&app) { return Ok(share::paste_into_whatsapp(send).as_str().to_string()); }
        io::open_with_default(&web).map(|_| share::Outcome::Manual.as_str().to_string())
    }).await.map_err(|_| "Не удалось открыть WhatsApp.".to_string())?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    io::clean_print_copies();
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![export_document, open_for_print, share_whatsapp])
        .run(tauri::generate_context!())
        .expect("error while running KolibriX Desktop");
}
