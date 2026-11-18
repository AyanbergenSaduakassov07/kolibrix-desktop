# KolibriX Desktop

[![ci](https://github.com/AyanbergenSaduakassov07/kolibrix-desktop/actions/workflows/ci.yml/badge.svg)](https://github.com/AyanbergenSaduakassov07/kolibrix-desktop/actions/workflows/ci.yml)

Offline desktop app for the KolibriX dental diagnostic center (Almaty). A doctor fills in a digital referral ("Направление"), sees a live preview, then exports an A5 two-page **PDF** or an editable **Word** file, prints it, or opens a WhatsApp chat with the patient.

Built with Tauri 2, React 19, TypeScript, Tailwind. Windows 11 and macOS. Everything works without a network connection.

## What it does

| Step | Detail |
|---|---|
| Fill in | Doctor/clinic and patient (name, phone), 4 scanning volumes, 25 examinations in 5 groups, 32-position tooth chart (click, arrow keys, or type `1, 3, 5-7`) |
| Preview | Real PDF canvases rendered from the exact bytes that Export writes; shown once the form is valid |
| Export | **PDF** (A5, two pages, embedded Montserrat, vector checkboxes) and **DOCX** (editable). Native Save dialog owned by Rust, atomic write, safe default filename `Направление_YYYY-MM-DD_HHMM` |
| Print | "Open PDF for printing" in the OS default viewer. The app never claims a print succeeded |
| WhatsApp | Semi-automatic: confirm the patient's number, the app opens `https://wa.me/<digits>`, the doctor attaches the file and presses Send. The app never sends anything itself |

Required fields: patient full name and at least one examination. Text that cannot fit the form is rejected with a message; it is never truncated.

Not in V1: accounts, backend, database, history, prices, cloud sync, AI, DICOM, automatic WhatsApp sending.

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
src/domain/      Zod schema, catalog (volumes, 25 exams), tooth keys, phone/text normalization, filenames
src/document/    Pure engines: layout/fit, pdf (pdf-lib + fontkit on the supplied template), docx, bundled assets
src/ui/          React workspace: form, tooth chart, exams, action bar, preview, WhatsApp dialog, native bridge
src-tauri/       Rust shell: export_document, open_for_print, open_whatsapp, CSP, capabilities
docs/            Brief, PRD, decisions (DECISIONS.md is authoritative), architecture, test plan, status
```

Design rules:

- **Rust owns the filesystem.** Commands receive raw bytes plus percent-encoded `x-kind` / `x-name` headers; JavaScript never supplies a path. Payloads are size-capped (32 MB) and magic-byte checked; writes are atomic.
- **Print copies** go to a unique temp file, opened in the OS viewer, and are cleaned at next launch.
- **WhatsApp** accepts only 10-15 digits (an 11-digit `8…` number becomes `7…`) and opens `https://wa.me/<digits>` only.
- **Offline and private.** No telemetry, no patient data in logs, no persistence of patient data. Strict CSP (`default-src 'self'`; `connect-src` allows only `self`, `data:`, `blob:` and Tauri IPC).
- **Positional tooth chart** (`Ua1…Lb8`) matching the printed form. No FDI numbering until a clinician signs off (D-005).

## Installing a build

Builds are **unsigned** (macOS: ad-hoc only, not notarized; Windows: no certificate).

- macOS: open the DMG, drag KolibriX to Applications. If macOS blocks it, right-click the app and choose **Open**, or run `xattr -dr com.apple.quarantine /Applications/KolibriX.app`.
- Windows: SmartScreen shows "Windows protected your PC"; choose **More info → Run anyway**.

Warning-free installs require an Apple Developer ID plus notarization, and a Windows code-signing certificate (D-016).

## CI and releases

- `.github/workflows/ci.yml` runs on every push and PR, on Windows and macOS: install, typecheck, lint, test, build, `cargo check`, `cargo test`.
- `docx-libreoffice` job: converts a typical and a worst-case DOCX with LibreOffice and asserts exactly 2 pages (stand-in for Word).
- `.github/workflows/windows-smoke.yml` is manual: builds the NSIS installer, installs it silently on a Windows runner, launches it and checks it stays alive with a window.
- `.github/workflows/release.yml` is manual (`workflow_dispatch`) and uploads unsigned NSIS and universal DMG artifacts.

## Status and open decisions

See `docs/IMPLEMENTATION_STATUS.md`. Not yet verified: Windows installer on real hardware, DOCX in the customer's Word, printing on real printers. Open owner decisions: D-005 (FDI numbering), D-006 (catalog wording), D-007 (mandatory fields), D-009 (contacts/QR), D-016 (offline WebView2, signing), D-021 (minimum OS/Word versions, support owner).

## Brand and licences

Montserrat (OFL) is bundled; TT Commons is not (single-workstation licence). The KolibriX logo, mark and colours (ink `#071247`, navy `#0C1C92`, accent `#1D43FD`, teal `#00BECC`) belong to KolibriX.
