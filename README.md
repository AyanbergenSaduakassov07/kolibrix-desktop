# KolibriX Desktop

[![ci](https://github.com/AyanbergenSaduakassov07/kolibrix-desktop/actions/workflows/ci.yml/badge.svg)](https://github.com/AyanbergenSaduakassov07/kolibrix-desktop/actions/workflows/ci.yml)

Offline desktop app for the KolibriX dental diagnostic center (Almaty). A doctor fills in a digital referral ("Направление"), sees a live preview, then exports an A5 two-page **PDF** or an editable **Word** file, prints it, or opens a WhatsApp chat with the patient.

Built with Tauri 2, React 19, TypeScript, Tailwind. Windows 11 and macOS. Everything works without a network connection.

## What it does

| Step | Detail |
|---|---|
| Fill in | Doctor/clinic and patient (name, phone), branch chosen at every launch (Наурызбай: 25 exams, Манас: 17), 32-position tooth chart (click, arrow keys, or type `1, 3, 5-7`) |
| Preview | Real PDF canvases rendered from the exact bytes that Export writes; shown once the form is valid |
| Export | **PDF** (A5, two pages, embedded Montserrat, vector checkboxes) and **DOCX** (editable). Native Save dialog owned by Rust, atomic write, safe default filename `Направление_YYYY-MM-DD_HHMM` |
| Print | "Open PDF for printing" in the OS default viewer. The app never claims a print succeeded |
| WhatsApp | Confirm the patient's number; the app opens that chat in WhatsApp Desktop with the message typed and pastes the PDF in. With «Отправлять автоматически» (default on) the app also presses Enter, so the referral is sent without a click (details below) |

Required fields: patient full name and at least one examination. Text that cannot fit the form is rejected with a message; it is never truncated.

Not in V1: accounts, backend, database, history, prices, cloud sync, AI, DICOM.

### WhatsApp attach (D-023)

WhatsApp has no link parameter for files, so the app (`src-tauri/src/share.rs`) does: PDF → temp file → file on the clipboard → `whatsapp://send?phone=<digits>&text=<message>` → wait for the WhatsApp window → paste → (auto-send on) wait 3 s for the attachment → Enter. The status line reports `sent`, `pasted` or `manual`.

- **macOS:** the paste needs a one-time **Accessibility** permission (System Settings → Privacy & Security → Accessibility → KolibriX). macOS asks on first use. Because builds are ad-hoc signed, each new build must be allowed again; if the toggle is on but pasting fails, remove KolibriX with «–» and let the app ask again.
- **Windows:** no permission needed. The paste sends physical Ctrl+V, so it works on any keyboard layout.
- **Fallbacks:** if WhatsApp Desktop is not installed, `https://wa.me/<digits>` opens in the browser and the doctor attaches the file. If the paste cannot be done, the status line asks for Ctrl+V / ⌘V (the file is already on the clipboard).
- **Auto-send risk:** Enter goes to the front window; on macOS it is skipped if WhatsApp lost focus, on Windows the window is re-activated first. The fixed 3 s attach wait is untested against real WhatsApp; untick the box to keep the manual Send. The file stays on the clipboard afterwards.
- **Timing:** waits 2 s before pasting into an already open WhatsApp, 6 s on a cold start. Clicking elsewhere during that wait sends the paste to the wrong window.

## Quick start

Requirements: Node 24, pnpm 12, Rust (stable) and the [Tauri 2 prerequisites](https://tauri.app/start/prerequisites/).

```sh
pnpm install
pnpm dev          # web UI only; save/print/WhatsApp need the desktop shell
pnpm tauri dev    # full desktop app
```

## Scripts

| Command | Purpose |
|---|---|
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest (domain, PDF/DOCX engines, UI, native bridge) |
| `pnpm build` | Typecheck + production web build |
| `cargo test --manifest-path src-tauri/Cargo.toml --lib` | Rust unit tests (payload checks, filename safety, phone digits) |
| `pnpm tauri build` | Installers: NSIS `.exe` on Windows, `.dmg`/`.app` on macOS |
| `pnpm tauri build --target universal-apple-darwin --bundles dmg` | Universal macOS DMG (needs both Rust Apple targets) |

After `tauri build`, run `git checkout -- src-tauri/Cargo.toml` (the CLI rewrites a feature flag).

## Architecture

```
src/domain/      Zod schema, branches, catalog (per-branch exams), tooth keys, phone/text normalization, filenames
src/document/    Pure engines: layout/fit, pdf (pdf-lib + fontkit on the supplied template), docx, bundled assets
src/ui/          React workspace: form, tooth chart, exams, action bar, preview, WhatsApp dialog, native bridge
src-tauri/       Rust shell: export_document, open_for_print, share_whatsapp (share.rs), CSP, capabilities
docs/            Brief, PRD, decisions (DECISIONS.md is authoritative), architecture, test plan, status
```

Design rules:

- **Rust owns the filesystem.** Commands receive raw bytes plus percent-encoded `x-kind` / `x-name` headers; JavaScript never supplies a path. Payloads are size-capped (32 MB) and magic-byte checked; writes are atomic.
- **Print copies** go to a unique temp file, opened in the OS viewer, and are cleaned at next launch.
- **WhatsApp** accepts only 10-15 digits (an 11-digit `8…` number becomes `7…`) and opens only `whatsapp://send` or `https://wa.me/<digits>` with a fixed message; no patient data in the text.
- **Offline and private.** No telemetry, no patient data in logs, no persistence of patient data. Strict CSP (`default-src 'self'`; `connect-src` allows only `self`, `data:`, `blob:` and Tauri IPC).
- **Positional tooth chart** (`Ua1…Lb8`) matching the printed form. No FDI numbering until a clinician signs off (D-005).

## Installing a build

Builds are **unsigned**: macOS is ad-hoc signed but not notarized; Windows has no certificate. Both OSes show a warning on first launch. Warning-free installs need an Apple Developer ID plus notarization and a Windows code-signing certificate (D-016).

### macOS (`KolibriX_0.1.0_universal.dmg`, Apple Silicon and Intel)

Open the DMG and drag KolibriX to Applications. If macOS blocks it:

**Without Terminal:** right-click (or Control-click) KolibriX in Applications, choose **Open**, then **Open** again. Or: System Settings → Privacy & Security → scroll down → **Open Anyway** next to the KolibriX message.

**With Terminal** (run on the Mac that shows the block):

```sh
# 1. Usual fix: clear the quarantine flag on the installed app
xattr -dr com.apple.quarantine /Applications/KolibriX.app
open /Applications/KolibriX.app

# 2. If the DMG itself will not open (adjust the path)
xattr -dr com.apple.quarantine ~/Downloads/KolibriX_0.1.0_universal.dmg
open ~/Downloads/KolibriX_0.1.0_universal.dmg

# 3. If macOS says the app is "damaged and can't be opened": re-sign locally
codesign --force --deep -s - /Applications/KolibriX.app
xattr -cr /Applications/KolibriX.app
open /Applications/KolibriX.app
```

These clear the warning on that one Mac only; they do not notarize the app.

### Windows 11 (`KolibriX_0.1.0_x64-setup.exe`)

Run the installer. SmartScreen shows "Windows protected your PC": choose **More info → Run anyway**. The app installs per user to `%LOCALAPPDATA%\KolibriX`. It needs Microsoft WebView2, which is preinstalled on current Windows 11; the offline-install case on a PC without it is untested (D-016).

## CI and releases

- `.github/workflows/ci.yml` runs on every push and PR, on Windows and macOS (Intel runner `macos-15-intel`; arm64 runners were timing out unassigned): install, typecheck, lint, test, build, `cargo check`, `cargo test`.
- `docx-libreoffice` job: converts a typical and a worst-case DOCX with LibreOffice and asserts exactly 2 pages (stand-in for Word).
- `.github/workflows/windows-smoke.yml` is manual: runs the Windows WhatsApp tests (`cargo test windows_ -- --ignored`: real paste code into a WhatsApp-titled window, wa.me fallback without the app), then builds the NSIS installer, installs it silently, launches it and checks it stays alive with a window.
- `.github/workflows/release.yml` is manual (`workflow_dispatch`) and uploads unsigned NSIS and universal DMG artifacts.

## Status and open decisions

Branch `feature/two-branch-form` (not merged): new 2026-12 template, two branches, WhatsApp auto-send; 60 TS tests + 8 Rust tests pass locally, auto-send untested on real WhatsApp. V1 is feature-complete on `main`; CI is green (Windows, macOS, LibreOffice DOCX check); 57 TS tests plus Rust unit tests. A Windows runner confirmed the installer installs, launches and renders. WhatsApp attach verified end to end on macOS with real WhatsApp (chat opened, text typed, PDF attached); on Windows with a stand-in window. Details: `docs/IMPLEMENTATION_STATUS.md`.

Not yet verified: save, print and WhatsApp (real WhatsApp Desktop) on a real Windows PC, DOCX in real Microsoft Word, printing on real printers, offline install without WebView2, signing/notarization.

Open owner decisions: D-005 (FDI numbering), D-006 (catalog wording), D-007 (mandatory fields), D-009 (contacts/QR), D-016 (offline WebView2, signing), D-021 (minimum OS/Word versions, support owner). Known gap: overflow errors do not name the offending field.

## Brand and licences

Montserrat (OFL) is bundled; TT Commons is not (single-workstation licence). The KolibriX logo, mark and colours (ink `#071247`, navy `#0C1C92`, accent `#1D43FD`, teal `#00BECC`) belong to KolibriX.
