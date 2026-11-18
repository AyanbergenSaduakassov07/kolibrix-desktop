# KolibriX Desktop — Project Brief (authoritative)
Source: owner's "Final Product Clarification", received 2026-11-18. Supersedes `reference/KolibriX_TZ.pdf` wherever they differ.
Source priority: this brief > `reference/1.pdf` (form content) > Logoguide (brand) > price list (terminology only) > TZ (history only).

## Product
Offline-first desktop app for KolibriX (dental diagnostic center, Almaty): an interactive version of the two-page paper referral form `reference/1.pdf`.

## Workflow
1. Doctor opens the installed app. 2. Enters doctor + patient details. 3. Ticks examinations. 4. Selects scanning volume and teeth (chart or manual numbers). 5. Sees live preview. 6. Generate PDF / Export Word / Print. 7. Optionally sends the file to the patient via WhatsApp **semi-automatically**: the app opens the chat for the patient's number (confirmed by the doctor); the doctor attaches the file and presses Send. Fully automatic sending is deferred to V2 (owner decision 2026-11-18, see D-008).

## Deployment
Tauri 2 + React + TypeScript. Windows 11 `.exe` installer; macOS `.dmg` (Apple Silicon + Intel). One independent install per computer (e.g. 20 PCs = 20 installs). No server, hosting, cloud DB, sync, or inter-computer communication. All core functions work offline.

## Data
Form data lives in memory while editing. Exported PDF/DOCX is the only record. Optional local convenience: remembered non-sensitive doctor/clinic defaults and app settings. No patient history, no uploads.

## Documents
`1.pdf` is the primary functional reference: reproduce fields, checkbox options, tooth selection, examination groups, structure. May be more polished; clinical content must be preserved. PDF **and** editable DOCX **and** printing are all required.

## UI
Single minimal premium workspace: patient/doctor details, examinations, tooth chart, scanning volume, live preview, PDF/Word/Print actions. Official KolibriX logo, colors, brand guide. Usable by doctors without training. Not a CRM/SaaS dashboard.

## Excluded from V1
Accounts/auth, admin panel, online platform, hosting/backend, central DB, referral history, pricing/discounts, automatic WhatsApp, cloud sync, AI imaging, DICOM/PACS, patient management/CRM. Must not shape V1 architecture.

## Engineering constraints
Professional installers for both OSes. Unsigned apps cannot be guaranteed warning-free: report signing/notarization tradeoffs, never claim zero-warning install. Priority order: document accuracy, reliable exports, offline operation, printing, installation quality.
