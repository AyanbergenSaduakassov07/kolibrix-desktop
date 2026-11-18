//! WhatsApp handoff (D-008 rev.2): file → clipboard, open chat with text, paste. The user presses Send.
//! WhatsApp has no URL parameter for attachments, so the clipboard is the only offline route.
use std::{path::Path, process::Command};

pub const TEXT: &str = "Здравствуйте! Направление на исследование во вложении.";

fn url_encode(s: &str) -> String {
    s.bytes().map(|b| if b.is_ascii_alphanumeric() || b"-_.~".contains(&b) { (b as char).to_string() } else { format!("%{b:02X}") }).collect()
}

/// (desktop app URL, web fallback URL)
pub fn urls(digits: &str) -> (String, String) {
    let t = url_encode(TEXT);
    (format!("whatsapp://send?phone={digits}&text={t}"), format!("https://wa.me/{digits}?text={t}"))
}

fn ok(cmd: &mut Command) -> bool {
    #[cfg(target_os = "windows")]
    { use std::os::windows::process::CommandExt; cmd.creation_flags(0x0800_0000); } // CREATE_NO_WINDOW
    cmd.status().map(|s| s.success()).unwrap_or(false)
}

#[cfg(target_os = "windows")]
fn ps(script: &str, env: (&str, &str)) -> bool {
    ok(Command::new("powershell").args(["-NoProfile", "-NonInteractive", "-STA", "-Command", script]).env(env.0, env.1))
}

/// Put the file itself (not its path text) on the clipboard, like Copy in Finder/Explorer.
pub fn copy_file(path: &Path) -> bool {
    #[cfg(target_os = "macos")]
    return ok(Command::new("osascript").args(["-l", "JavaScript", "-e",
        "ObjC.import('AppKit'); function run(a){ const p=$.NSPasteboard.generalPasteboard; p.clearContents; return p.writeObjects($.NSArray.arrayWithObject($.NSURL.fileURLWithPath(a[0]))); }"]).arg(path));
    #[cfg(target_os = "windows")]
    return ps("Set-Clipboard -LiteralPath $env:KX_FILE", ("KX_FILE", &path.display().to_string()));
    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    { let _ = path; return false; }
}

/// Fails when the WhatsApp desktop app is not installed (no whatsapp:// handler).
pub fn open_app(url: &str) -> bool {
    #[cfg(target_os = "macos")]
    return ok(Command::new("open").arg(url));
    #[cfg(target_os = "windows")]
    return ps("try { Start-Process $env:KX_URL -ErrorAction Stop } catch { exit 1 }", ("KX_URL", url));
    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    { let _ = url; return false; }
}

/// Waits for the WhatsApp window to be in front, then sends paste. Never presses Send.
/// shortcut: fixed 2 s wait for the chat to load; a slow first launch may need a manual paste (status says so).
pub fn paste_into_whatsapp() -> bool {
    #[cfg(target_os = "macos")]
    return ok(Command::new("osascript").args(["-e", r#"
tell application "WhatsApp" to activate
repeat 20 times
  tell application "System Events" to set frontApp to name of first process whose frontmost is true
  if frontApp is "WhatsApp" then
    delay 2
    tell application "System Events" to keystroke "v" using command down
    return
  end if
  delay 0.5
end repeat
error "WhatsApp not in front""#]));
    #[cfg(target_os = "windows")]
    return ps("$w = New-Object -ComObject WScript.Shell; for ($i = 0; $i -lt 20; $i++) { if ($w.AppActivate('WhatsApp')) { Start-Sleep -Milliseconds 2000; $w.SendKeys('^v'); exit 0 }; Start-Sleep -Milliseconds 500 }; exit 1", ("KX", ""));
    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    return false;
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn urls_carry_digits_and_encoded_generic_text() {
        let (app, web) = urls("77710000000");
        assert!(app.starts_with("whatsapp://send?phone=77710000000&text=%D0%97"));
        assert!(web.starts_with("https://wa.me/77710000000?text=%D0%97"));
        assert!(!app.contains(' ') && !app.contains('!'));
    }
}
