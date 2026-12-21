//! Rust-owned file and URL actions (D-010). The webview sends bytes only; paths never come from JS.
use std::{fs, io::Write, path::{Path, PathBuf}, process::Command};

pub const MAX_BYTES: usize = 32 * 1024 * 1024;

#[derive(Debug, PartialEq)]
pub enum Kind { Pdf, Docx }

impl Kind {
    pub fn parse(s: &str) -> Result<Self, String> {
        match s { "pdf" => Ok(Self::Pdf), "docx" => Ok(Self::Docx), _ => Err("Неизвестный тип файла.".into()) }
    }
    pub fn ext(&self) -> &'static str { match self { Self::Pdf => "pdf", Self::Docx => "docx" } }
    fn magic(&self) -> &'static [u8] { match self { Self::Pdf => b"%PDF-", Self::Docx => b"PK" } }
}

/// Reject empty, oversized or wrongly-typed payloads before anything touches the disk.
pub fn check_payload(kind: &Kind, bytes: &[u8]) -> Result<(), String> {
    if bytes.is_empty() || bytes.len() > MAX_BYTES { return Err("Недопустимый размер файла.".into()); }
    if !bytes.starts_with(kind.magic()) { return Err("Содержимое не соответствует формату файла.".into()); }
    Ok(())
}

pub fn percent_decode(s: &str) -> Option<String> {
    let b = s.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' {
            let hex = s.get(i + 1..i + 3)?;
            out.push(u8::from_str_radix(hex, 16).ok()?);
            i += 3;
        } else { out.push(b[i]); i += 1; }
    }
    String::from_utf8(out).ok()
}

/// Keep only a plain file name with the expected extension; no separators, no dots games.
pub fn safe_file_name(raw: &str, kind: &Kind) -> String {
    let last = raw.rsplit(['/', '\\']).next().unwrap_or("");
    let cleaned: String = last.chars()
        .filter(|c| !matches!(c, '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|') && !c.is_control())
        .collect();
    let stem = Path::new(cleaned.trim()).file_stem().and_then(|s| s.to_str()).unwrap_or("").trim_matches('.').to_string();
    let stem = if stem.is_empty() { "Направление".to_string() } else { stem };
    format!("{stem}.{}", kind.ext())
}

/// Write next to the target, then rename: a failure never leaves a truncated file at `target`.
pub fn atomic_write(target: &Path, bytes: &[u8]) -> Result<(), String> {
    let dir = target.parent().ok_or("Некорректный путь.")?;
    let tmp = dir.join(format!(".kolibrix-{}.tmp", std::process::id()));
    let result = (|| -> std::io::Result<()> {
        let mut f = fs::File::create(&tmp)?;
        f.write_all(bytes)?;
        f.sync_all()?;
        fs::rename(&tmp, target)
    })();
    if let Err(e) = result {
        let _ = fs::remove_file(&tmp);
        return Err(format!("Не удалось сохранить файл: {e}"));
    }
    Ok(())
}

pub fn digits_only(raw: &str) -> Result<String, String> {
    let mut d: String = raw.chars().filter(char::is_ascii_digit).collect();
    if d.len() == 11 && d.starts_with('8') { d.replace_range(..1, "7"); }
    // bare 10-digit Kazakhstan number (7xx) gets the country code, same as phoneDigits in the UI
    if d.len() == 10 && d.starts_with('7') { d.insert(0, '7'); }
    if (10..=15).contains(&d.len()) { Ok(d) } else { Err("Номер должен содержать от 10 до 15 цифр.".into()) }
}

pub fn open_with_default(target: &str) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    let status = Command::new("open").arg(target).status();
    #[cfg(target_os = "windows")]
    let status = Command::new("rundll32").args(["url.dll,FileProtocolHandler", target]).status();
    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    let status = Command::new("xdg-open").arg(target).status();
    match status {
        Ok(s) if s.success() => Ok(()),
        _ => Err("Не удалось открыть файл или ссылку.".into()),
    }
}

const PRINT_PREFIX: &str = "kolibrix-print-";

/// Unique per call: a viewer may still hold the previous copy open (Windows locks it).
pub fn print_copy_path() -> PathBuf {
    let ms = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0);
    std::env::temp_dir().join(format!("{PRINT_PREFIX}{}-{ms}.pdf", std::process::id()))
}

/// Own folder per call so the recipient sees the normal file name, not a temp name.
pub fn share_copy_path(name: &str) -> Result<PathBuf, String> {
    let dir = print_copy_path().with_extension("");
    fs::create_dir_all(&dir).map_err(|e| format!("Не удалось подготовить файл: {e}"))?;
    Ok(dir.join(name))
}

/// Patient data must not linger in %TEMP%: remove copies left by earlier runs.
pub fn clean_print_copies() {
    let Ok(entries) = fs::read_dir(std::env::temp_dir()) else { return };
    for e in entries.flatten() {
        if !e.file_name().to_string_lossy().starts_with(PRINT_PREFIX) { continue }
        let p = e.path();
        let _ = if p.is_dir() { fs::remove_dir_all(&p) } else { fs::remove_file(&p) };
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn file_name_strips_separators_and_forces_extension() {
        assert_eq!(safe_file_name("../../etc/passwd", &Kind::Pdf), "passwd.pdf");
        assert_eq!(safe_file_name("a:c*.docx", &Kind::Pdf), "ac.pdf");
        assert_eq!(safe_file_name("", &Kind::Docx), "Направление.docx");
        assert_eq!(safe_file_name("Направление_2026-11-18_1200.pdf", &Kind::Pdf), "Направление_2026-11-18_1200.pdf");
    }

    #[test]
    fn payload_checks_magic_and_size() {
        assert!(check_payload(&Kind::Pdf, b"%PDF-1.7 x").is_ok());
        assert!(check_payload(&Kind::Pdf, b"PK\x03\x04").is_err());
        assert!(check_payload(&Kind::Docx, b"PK\x03\x04").is_ok());
        assert!(check_payload(&Kind::Pdf, b"").is_err());
    }

    #[test]
    fn phone_digits_are_bounded() {
        assert_eq!(digits_only("+7 (771) 000-00-00").unwrap(), "77710000000");
        assert_eq!(digits_only("8 (771) 000-00-00").unwrap(), "77710000000");
        assert_eq!(digits_only("771 000 00 00").unwrap(), "77710000000");
        assert!(digits_only("123").is_err());
        assert!(digits_only("1234567890123456").is_err());
        assert_eq!(digits_only("961 7123 4567").unwrap(), "96171234567"); // 9xx is not rewritten to +7
        assert_eq!(digits_only("9611234567").unwrap(), "9611234567");
        for raw in ["+7 (701) 444-55-66", "8 (701) 444-55-66", "87014445566", "7014445566", "+77014445566"] {
            assert_eq!(digits_only(raw).unwrap(), "77014445566", "{raw}");
        }
    }

    #[test]
    fn percent_decode_handles_utf8() {
        assert_eq!(percent_decode("%D0%9D%D0%B0.pdf").unwrap(), "На.pdf");
        assert!(percent_decode("%ZZ").is_none());
    }

    #[test]
    fn atomic_write_replaces_and_leaves_no_temp() {
        let dir = std::env::temp_dir().join(format!("kx-test-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let target = dir.join("a.pdf");
        atomic_write(&target, b"%PDF-one").unwrap();
        atomic_write(&target, b"%PDF-two").unwrap();
        assert_eq!(fs::read(&target).unwrap(), b"%PDF-two");
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 1);
        fs::remove_dir_all(&dir).unwrap();
    }
}
