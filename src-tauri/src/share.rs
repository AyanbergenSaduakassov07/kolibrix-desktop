//! WhatsApp handoff: file → clipboard, open chat with text, paste, then (if `send`) press Enter.
//! WhatsApp has no URL parameter for attachments, so the clipboard is the only offline route.
use std::{path::Path, process::Command};

/// How far the handoff got; the UI words its message from this.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Outcome { Sent, Pasted, Manual }

impl Outcome {
    pub fn as_str(self) -> &'static str {
        match self { Self::Sent => "sent", Self::Pasted => "pasted", Self::Manual => "manual" }
    }
}

/// Time for WhatsApp to show the attachment preview before Enter sends it. shortcut: fixed delay, no "preview ready" signal.
// The Windows script hardcodes the same 3000 ms.
#[cfg_attr(not(target_os = "macos"), allow(dead_code))]
const ATTACH_WAIT_MS: u64 = 3000;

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
fn ps_code(script: &str, env: (&str, &str)) -> Option<i32> {
    use std::os::windows::process::CommandExt;
    Command::new("powershell").args(["-NoProfile", "-NonInteractive", "-STA", "-Command", script]).env(env.0, env.1)
        .creation_flags(0x0800_0000).status().ok().and_then(|s| s.code())
}

#[cfg(target_os = "windows")]
fn ps(script: &str, env: (&str, &str)) -> bool { ps_code(script, env) == Some(0) }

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
    // Windows "succeeds" on an unknown scheme (offers the Store), so check WhatsApp (Store app or registered handler) first.
    return ps("if (-not (Get-AppxPackage -Name '*WhatsApp*' -ErrorAction SilentlyContinue) -and -not (Test-Path 'Registry::HKEY_CLASSES_ROOT\\whatsapp')) { exit 1 }; try { Start-Process $env:KX_URL -ErrorAction Stop } catch { exit 1 }", ("KX_URL", url));
    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    { let _ = url; return false; }
}

/// Waits for the WhatsApp window to be in front, pastes, and with `send` presses Enter to send the attachment.
/// Waits up to 20 s for WhatsApp. If it was already open (front within ~1 s) the chat loads in 2 s;
/// a cold start needs longer, so wait 6 s before pasting. shortcut: timing-based, no "chat loaded" signal.
pub fn paste_into_whatsapp(send: bool) -> Outcome {
    #[cfg(target_os = "macos")]
    return mac::paste(send);
    #[cfg(target_os = "windows")]
    // Match by process name only (a title match would also hit a browser tab or folder named WhatsApp); Enter/Ctrl+V only if that window is really in front.
    // keybd_event sends the physical Ctrl+V keys (VK 0x11, 0x56); SendKeys('^v') types the letter and fails on a Russian layout.
    return match ps_code("$send = $env:KX_SEND -eq '1'; $w = New-Object -ComObject WScript.Shell; Add-Type -Namespace KX -Name K -MemberDefinition '[DllImport(\"user32.dll\")] public static extern void keybd_event(byte v, byte s, uint f, UIntPtr e); [DllImport(\"user32.dll\")] public static extern IntPtr GetForegroundWindow();'; for ($i = 0; $i -lt 40; $i++) { $p = Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and $_.ProcessName -like '*WhatsApp*' } | Select-Object -First 1; if ($p -and $w.AppActivate($p.Id)) { Start-Sleep -Milliseconds $(if ($i -lt 2) { 2000 } else { 6000 }); $p.Refresh(); if ([KX.K]::GetForegroundWindow() -ne $p.MainWindowHandle) { exit 1 }; foreach ($k in @(@(0x11,0),@(0x56,0),@(0x56,2),@(0x11,2))) { [KX.K]::keybd_event($k[0], 0, $k[1], [UIntPtr]::Zero) }; if (-not $send) { exit 0 }; Start-Sleep -Milliseconds 3000; $p.Refresh(); if ([KX.K]::GetForegroundWindow() -eq $p.MainWindowHandle) { foreach ($k in @(@(0x0D,0),@(0x0D,2))) { [KX.K]::keybd_event($k[0], 0, $k[1], [UIntPtr]::Zero) }; exit 2 }; exit 0 }; Start-Sleep -Milliseconds 500 }; exit 1", ("KX_SEND", if send { "1" } else { "0" })) {
        Some(2) => Outcome::Sent,
        Some(0) => Outcome::Pasted,
        _ => Outcome::Manual,
    };
    #[cfg(all(not(target_os = "macos"), not(target_os = "windows")))]
    { let _ = send; return Outcome::Manual; }
}

/// Delay before pasting, by how many 500 ms polls it took WhatsApp to come to the front (Windows script mirrors this).
#[cfg_attr(not(target_os = "macos"), allow(dead_code))]
fn settle(polls: u32) -> std::time::Duration {
    std::time::Duration::from_millis(if polls < 2 { 2000 } else { 6000 })
}

/// Posts Cmd+V straight from this process: needs only Accessibility (no System Events / Automation),
/// and asks macOS to show its own "allow KolibriX" prompt when that is missing.
#[cfg(target_os = "macos")]
mod mac {
    use std::{ffi::c_void, process::Command, ptr::null, thread::sleep, time::Duration};
    type Ref = *const c_void;

    #[link(name = "ApplicationServices", kind = "framework")]
    unsafe extern "C" {
        static kAXTrustedCheckOptionPrompt: Ref;
        fn AXIsProcessTrustedWithOptions(options: Ref) -> bool;
        fn CGEventCreateKeyboardEvent(source: Ref, key: u16, down: bool) -> Ref;
        fn CGEventSetFlags(event: Ref, flags: u64);
        fn CGEventPost(tap: u32, event: Ref);
    }
    #[link(name = "CoreFoundation", kind = "framework")]
    unsafe extern "C" {
        static kCFBooleanTrue: Ref;
        static kCFTypeDictionaryKeyCallBacks: c_void;
        static kCFTypeDictionaryValueCallBacks: c_void;
        fn CFDictionaryCreate(alloc: Ref, keys: *const Ref, values: *const Ref, n: isize, kcb: *const c_void, vcb: *const c_void) -> Ref;
        fn CFRelease(r: Ref);
    }

    const KEY_RETURN: u16 = 36; // kVK_Return
    const KEY_V: u16 = 9; // kVK_ANSI_V: physical key, works on the Russian layout too
    const FLAG_CMD: u64 = 1 << 20;

    fn trusted_or_prompt() -> bool {
        unsafe {
            let opts = CFDictionaryCreate(null(), &kAXTrustedCheckOptionPrompt, &kCFBooleanTrue, 1, &kCFTypeDictionaryKeyCallBacks, &kCFTypeDictionaryValueCallBacks);
            let ok = AXIsProcessTrustedWithOptions(opts);
            if !opts.is_null() { CFRelease(opts); }
            ok
        }
    }

    fn whatsapp_in_front() -> bool {
        let front = Command::new("lsappinfo").arg("front").output().map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string()).unwrap_or_default();
        Command::new("lsappinfo").args(["info", "-only", "name", &front]).output()
            .map(|o| String::from_utf8_lossy(&o.stdout).contains("WhatsApp\"")).unwrap_or(false) // display name is "\u{200e}WhatsApp"
    }

    fn press(key: u16, flags: u64) {
        unsafe {
            for down in [true, false] {
                let e = CGEventCreateKeyboardEvent(null(), key, down);
                if e.is_null() { continue; }
                CGEventSetFlags(e, flags);
                CGEventPost(0, e); // kCGHIDEventTap
                CFRelease(e);
            }
        }
    }

    pub fn paste(send: bool) -> super::Outcome {
        use super::Outcome;
        if !trusted_or_prompt() { return Outcome::Manual; }
        for i in 0..40 {
            if whatsapp_in_front() {
                sleep(super::settle(i));
                if !whatsapp_in_front() { return Outcome::Manual; }
                press(KEY_V, FLAG_CMD);
                if !send { return Outcome::Pasted; }
                sleep(Duration::from_millis(super::ATTACH_WAIT_MS));
                // Enter goes to whatever is in front: send only if WhatsApp still is.
                if !whatsapp_in_front() { return Outcome::Pasted; }
                press(KEY_RETURN, 0);
                return Outcome::Sent;
            }
            sleep(Duration::from_millis(500));
        }
        Outcome::Manual
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cold_start_waits_longer_than_running_app() {
        assert_eq!(settle(0).as_millis(), 2000);
        assert_eq!(settle(5).as_millis(), 6000);
    }

    #[test]
    fn outcome_strings_match_the_ui_contract() {
        assert_eq!(Outcome::Sent.as_str(), "sent");
        assert_eq!(Outcome::Pasted.as_str(), "pasted");
        assert_eq!(Outcome::Manual.as_str(), "manual");
    }

    #[test]
    fn urls_carry_digits_and_encoded_generic_text() {
        let (app, web) = urls("77710000000");
        assert!(app.starts_with("whatsapp://send?phone=77710000000&text=%D0%97"));
        assert!(web.starts_with("https://wa.me/77710000000?text=%D0%97"));
        assert!(!app.contains(' ') && !app.contains('!'));
    }

    /// CI only (needs a desktop): a stand-in window titled "WhatsApp" records what Ctrl+V delivers.
    #[cfg(target_os = "windows")]
    #[test]
    #[ignore]
    fn windows_pastes_the_file_into_a_whatsapp_window() {
        let dir = std::env::temp_dir().join("kx-wa-test");
        std::fs::create_dir_all(&dir).unwrap();
        let pdf = dir.join("Направление_тест.pdf");
        let out = dir.join("pasted.txt");
        std::fs::write(&pdf, b"%PDF-1.4 test").unwrap();
        let _ = std::fs::remove_file(&out);
        let mut fake = Command::new("powershell").args(["-NoProfile", "-STA", "-Command", r#"
Add-Type -AssemblyName System.Windows.Forms
$f = New-Object Windows.Forms.Form; $f.Text = 'WhatsApp'; $f.KeyPreview = $true
$f.Add_KeyDown({ if ($_.Control -and $_.KeyCode -eq 'V') { Set-Content -LiteralPath $env:KX_OUT ([Windows.Forms.Clipboard]::GetFileDropList() -join ';') -Encoding UTF8; $f.Close() } })
$t = New-Object Windows.Forms.Timer; $t.Interval = 30000; $t.Add_Tick({ $f.Close() }); $t.Start()
[Windows.Forms.Application]::Run($f)"#]).env("KX_OUT", &out).spawn().unwrap();
        std::thread::sleep(std::time::Duration::from_secs(4));
        assert!(copy_file(&pdf), "clipboard copy failed");
        assert_ne!(paste_into_whatsapp(false), Outcome::Manual, "WhatsApp window not activated");
        fake.wait().unwrap();
        let got = std::fs::read_to_string(&out).expect("window received no Ctrl+V");
        assert!(got.contains("Направление_тест.pdf"), "pasted: {got}");
    }

    /// CI only: the runner has no WhatsApp, so the app must fall back to wa.me instead of the Store prompt.
    #[cfg(target_os = "windows")]
    #[test]
    #[ignore]
    fn windows_open_app_fails_without_whatsapp() {
        assert!(!open_app(&urls("77772886488").0));
    }
}
