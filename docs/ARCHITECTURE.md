# Architecture v1.0 (draft for approval)
Baseline rationale and layout details: `../PLAN.md` (v0.1, historical). Where they differ, **this file and `DECISIONS.md` win**.

## Shape
```
Tauri 2 shell (Rust, ~150 lines)         src-tauri/
  export_document(kind, bytes, name)  ← native Save dialog + atomic write, one command (D-010)
  open_for_print(bytes)               ← user-only temp file → OS default viewer
  open_whatsapp(digits)               ← opens https://wa.me/<digits> only; URL built in Rust
WebView (React 19 + TS)
  src/ui/        RHF form, ToothChart, Preview (PDF.js), ActionBar, Settings
  src/domain/    catalog, schema (Zod), tooth (positional), filename   — pure TS
  src/document/  pdf/ (pdf-lib+fontkit), docx/ (docx), layout/, assets/ — pure TS
```
One validated `Referral` → both renderers. Renderers never read form state. Preview and export use the same `renderReferralPdf(snapshot)`.

## Contracts (frozen at tag `contract-v1`, owner: Codex task K-010/011)
- `ExamId`/`VolumeId`: stable machine ids; `labelRu` exactly as in `PRD.md` §Catalog.
- `ToothKey = ${'U'|'L'}${'a'|'b'}${1..8}` (32 keys). No FDI in V1.
- `Referral { schemaVersion:1, doctor:{nameOrClinic,phone}, patient:{fullName,phone}, scanningVolumes[], selectedTeeth[], examinations[], createdAt }`. No price/discount/comment fields.
- `validateReferral(input) → {ok:true,value} | {ok:false,errors[]}` plus `warnings[]`.
- `renderReferralPdf(r: Referral): Promise<{bytes:Uint8Array, fit: FitReport}>` and `renderReferralDocx(r): Promise<{bytes, fit}>`; `FitReport` lists any field that cannot fit (→ export blocked, D-013).

## Key mechanisms
- **Preview freshness (D-015):** `revision` counter on every form change; preview renders `snapshot(revision)`; export renders its own snapshot if `renderedRevision !== revision`; render error blocks export.
- **Overflow (D-013):** layout declares per-field box (width, ≤2 lines, 11→9 pt). Domain validator also enforces max length so the UI shows the problem before export.
- **Fonts:** Montserrat Regular/Medium/Bold subset embedded in PDF; DOCX font decided by spike K-050S.
- **Checkboxes:** vector shapes in PDF; DOCX approach decided by spike.
- **Tooth marks:** filled ring + bold digit (greyscale-safe) in PDF; shading + bold in DOCX.

## Privacy / data lifecycle (D-012)
| Data | Where | Lifetime |
|---|---|---|
| Form draft | JS memory | until "New referral" or app exit |
| Exported file | user-chosen folder, non-identifying default name | owned by the clinic |
| Print temp PDF | per-user temp dir, mode 0600/ACL user-only | deleted on exit and next launch; crash leftovers possible |
| Settings | localStorage: opt-in doctor name/phone only | until cleared |
| Logs | none containing form values; error *kind* only | — |
| Clipboard | generic message only, no name | OS-managed |
| WhatsApp | patient number in `wa.me` URL after confirm; no text | OS/browser history may retain it |
Deletion cannot guarantee removal from backups, spoolers or other apps. UI/docs must say so.

## Security
Capabilities: `core:default`, dialog (Rust-side only), opener restricted to `https://wa.me/*`; commands usable by the main local window only. No fs plugin with frontend paths. No updater/log/telemetry plugins; devtools off in release. CSP derived from measured needs in the packaged build (D-017). `cargo audit`, `npm audit`, license report.

## Packaging (D-016)
Windows x64 NSIS per-user installer, WebView2 offline installer mode; macOS universal DMG (min version per D-021). Build in CI on `windows-latest`/`macos-latest`. Signed/notarized = release gate; unsigned pilot only with owner's written acceptance. Windows x64 verification needs real x64 hardware (ARM VM does not count).
