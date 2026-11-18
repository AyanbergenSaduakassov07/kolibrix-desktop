# KolibriX Desktop — Implementation Blueprint v0.1
> **HISTORICAL BASELINE.** Superseded where it differs from `docs/PROJECT_BRIEF.md`, `docs/ARCHITECTURE.md` and `docs/DECISIONS.md` (e.g. no FDI in V1, exact catalog wording, Rust-owned save, no A4 re-embed, semi-automatic WhatsApp, no patient-name filenames). Ticket detail in §15 is still referenced by `docs/TASKS.md`.

Status: PLANNING ONLY. No application code until this plan is approved.
Date: 2026-11-18. Reference copies: `reference/`.

Legend: **[V]** verified in a supplied file · **[P]** proposal (needs client sign-off) · **[?]** unverified, must be checked.

---

## 1. Executive product definition

A single-window offline desktop app (Tauri 2) where a doctor fills a form that mirrors the paper referral `1.pdf`, sees a live preview of the real generated PDF, and exports PDF / DOCX / print, optionally opening WhatsApp with a prefilled text. No accounts, no database, no network, no patient data stored.

Shape of the product in one line: **form state → one validated `Referral` object → two pure renderers (PDF, DOCX)**. Everything else is a thin shell.

Primary metric: familiar doctor completes a referral in <60 s (usability test, K-082).

Ponytail cuts vs. the spec's stack (all [P]):
- **No Zustand.** React Hook Form holds all state; tooth selection is one controlled field. Add Zustand only if a second consumer appears.
- **No router, no i18n library, no DB.** Russian-only strings in one `strings.ru.ts`.
- **shadcn/Radix: only** Checkbox, Dialog, Toast, Tabs, Tooltip (copy-in, not the full kit).
- **Preview = PDF.js rendering the exact bytes pdf-lib produced.** No HTML mock of the document.

## 2. Confirmed requirements vs. unresolved assumptions

### Confirmed (from the spec's §4 and supplied files)
Offline desktop, Win 11 x64 + macOS (Intel + Apple Silicon), PDF + editable DOCX + print, two-page branded A5-style document, manual WhatsApp only, no accounts/DB/prices/telemetry/auto-update.

### Contradictions and discrepancies found
| # | Finding | Resolution |
|---|---|---|
| C1 | `KolibriX_TZ.pdf` [V] specifies website, doctor accounts, discounts, price in the WhatsApp message, history, auto-send via WhatsApp API. | Superseded by the master spec §3/§4. TZ used only for terminology. Prices/discounts stay out. |
| C2 | Template `1.pdf` [V] is **A5 portrait (419×595 pt)**, 2 pages. Spec says "A5/A4 print testing" without naming the native size. | Native A5. A4 = same page uniformly scaled and centered [P]. |
| C3 | `1.pdf` text is **outlined** (no embedded fonts, only one raster: the map JPEG 395×387 px). The logo and QR are vectors. | Template cannot be text-extracted; every label is typed by hand from the visual read in §3. Logo/QR are extracted as vectors from the PDF. |
| C4 | **No standalone logo file** was supplied, only the logo inside `Logoguide 2.pdf` / `1.pdf`. | Need SVG/AI from client (K-000). Fallback: vector extraction from the PDF with `pdftocairo -svg`. Never redraw. |
| C5 | Fonts zip [V] holds **TT Commons Regular/Bold** (otf/ttf/woff/woff2) and three EULAs: web, **desktop**, digital-ads. Desktop EULA §2.1.1 grants installation on **"1 (одну) рабочую станцию"**. | Bundling in 15+ installers is **not covered**. Use **Montserrat (OFL)**, which the logo guide explicitly approves [V]. Buy a multi-seat TT Commons license later if the client insists; switching is a one-file font swap. |
| C6 | Form vs. price list names differ: form "ТРГ прямой/боковой" vs. price "ТРГ"; form "КТ Нос ЛОР" vs. price "КТ костей носа"; form "3D ВНЧС с закр ртом" vs. price "…(без челюстей)"; form "Замеры под импланты" vs. price "…(один сегмент)". | `1.pdf` wins (spec §3). Price names only recorded as `aliases` in the catalog for cross-check. |
| C7 | On the form but **not** in the price list: "3D кисти (с описанием)", "КТ лицевого скелета ЛОР (с описанием)". In the price list but **not** on the form: "КТ ППН+Височные кости ЛОР", "Запись исследования на CD", "Рентгенологическое описание" (10 000). | Form is authoritative. The price-only items are **not added**. Ask client if the form is meant to change. |
| C8 | The form has **no date, comment, WhatsApp-number or referral-number field**. Spec's illustrative model has `createdAt`. | No visible date/comment in V1 [P]. `createdAt` kept internally only for the filename. Open decision D5. |
| C9 | Form headline: "Ориентировочный объём сканирования **по возрастанию**" with 4 checkboxes, while the CBCT list also contains volume-specific items ("3D Одна челюсть 10*6"). Overlap is not explained. | Both lists are independent checkboxes. **No cross-validation** until the client defines rules (D4). |
| C10 | Tooth chart prints digits 1–8 twice per row, no jaw/side labels, no dentition marker [V]. | See §8. Canonical model is positional until the client approves FDI mapping. |
| C11 | Address line [V]: "Улица Наурызбай Батыра, 66, улица Айтеке би, 85, Алматы" (two streets, looks like a corner). Hours [V]: "с 09:00 до 20:00, БЕЗ ВЫХОДНЫХ". Phone [V]: +7 (771) 757-0-007, xray@kolibrix.kz, www.kolibrix.kz. | Must be confirmed (D6). Stored in one `clinic.config.ts`. |
| C12 | QR destination **not decoded** (no `zbarimg` on this machine) and map raster is low-res (395 px for ~190 pt ≈ 150 dpi). | **[?]** Decode QR in K-020; ask client for a hi-res map or vector. |
| C13 | Reference files sit in a WhatsApp temp container, which the OS may purge. | Copied to `reference/` (done). |

### Open decisions (safe defaults are all [P])
| ID | Question | Default proposal |
|---|---|---|
| D1 | Minimum macOS version | Tauri 2 default is 10.13 **[?]**; set 12+ and confirm the client's Mac models. |
| D2 | Mandatory fields | Required: patient full name + ≥1 examination. Doctor/clinic: warning only. Phones: optional, format-hinted only. |
| D3 | Persist doctor name/phone | **Off.** Offer an opt-in "remember my details" checkbox in Settings (stores only doctor fields, never patient). |
| D4 | Tooth numbering, orientation, dentition; exam-combination rules | Positional model + FDI display behind a mapping table; no combination rules (§8). |
| D5 | Free-text comment / date on document | None in V1. |
| D6 | Contacts, hours, address, map, QR | Taken from `1.pdf` as-is, flagged "unconfirmed" in release checklist. |
| D7 | Strict visual copy vs. polished version | Polished: same content and order, cleaner type/spacing/checkboxes. Show client two renders before K-022 closes. |
| D8 | Signing certificates, owner, budget | See §12. |
| D9 | Word versions and printer models | Test Word 2016+/365 and LibreOffice; ask for the actual printer models. |
| D10 | Updates and support owner | New installer = update. Name an owner. |
| D11 | UI language | Russian only. |
| D12 | WhatsApp recipient | Doctors most likely send the file **to KolibriX**. Default: `wa.me/77717570007?text=…` (center number [V] from the form, confirm it is a WhatsApp line). |

## 3. Source-document field inventory (from `1.pdf`, read visually) [V]

**Header (both pages):** logo + descriptor "сеть центров челюстно-лицевой диагностики"; +7 (771) 757-0-007; xray@kolibrix.kz; www.kolibrix.kz.

**Page 1**
- Section "ОРИЕНТИРОВОЧНЫЙ ОБЪЁМ СКАНИРОВАНИЯ ПО ВОЗРАСТАНИЮ" (4 checkboxes): `Сегмент (3-4 зуба)` · `Одна челюсть` · `Обе челюсти` · `Лицевой скелет/ВНЧС`.
- "ОБЛАСТЬ ИНТЕРЕСА": boxed chart, 2 rows × (`8 7 6 5 4 3 2 1 | 1 2 3 4 5 6 7 8`).
- **2D:** `Оптг` · `ТРГ прямой/боковой` · `ТРГ расчет и анализ`.
- **КЛКТ 3D:** `3D сегмент 4*5` · `3D Одна челюсть 10*6` · `3D Две челюсти 10*10` · `3D Две челюсти с ВНЧС 20*10` · `3D ВНЧС с закр ртом` · `3D ВНЧС с закр и откр ртом` · `3D лицевого склета - максимальный объем` (spelled "склета" on the form; **ask**: typo for "скелета"? default: correct it, record in release notes) · `3D кисти (с описанием)`.
- **КТ-ЛОР:** `КТ ППН ЛОР (с описанием)` · `КТ Нос ЛОР (с описанием)` · `КТ Височные кости ЛОР (с описанием)` · `КТ лицевого скелета ЛОР (с описанием)`.
- **Комбо-исследования:** `3D две челюсти+ТРГ` · `3D с ВНЧС+ТРГ` · `ОПТГ+ТРГ` · `ВНЧС с закр т откр ртом+ТРГ` · `3D две челюсти + ППН` · `3D две челюсти+ ОПТГ`.
- **Анализ:** `Описание стороннего исследования` · `3D анализ Diagnocat` · `Замеры под импланты` · `Рентгенологическое описание всех зубов, врачом экспертом`.
- Totals: 4 volumes + 3 + 8 + 4 + 6 + 4 = **29 checkboxes** + 32 tooth cells. Also "Оптг" vs "ОПТГ" casing differs inside the form; keep the form's own casing per item, note it for the client.

**Page 2**
- "ДАННЫЕ ВРАЧА/КЛИНИКИ": label `Врач/клиника` + 2 write-in lines; `Телефон` + 1 line.
- "ДАННЫЕ ПАЦИЕНТА": label `ФИО пациента` + 2 write-in lines; `Телефон` + 1 line.
- Static: "ГРАФИК работы" block, "с 09:00 до 20:00", "БЕЗ ВЫХОДНЫХ", "3D/2D СНИМКИ", map image with red route arrow, QR code, address line, footer "ДИАГНОСТИКА ЗУБОЧЕЛЮСТНОЙ ОБЛАСТИ ПО ДОСТУПНЫМ ЦЕНАМ".

**Not on the form (do not add):** prices, dates, comments, doctor signature/stamp, referral number.
Note: the footer claim "по доступным ценам" is marketing, not price functionality; keep.

## 4. Technical architecture and decisions

```
┌──────────────── Tauri 2 (Rust) ────────────────┐
│ commands: write_file(path,bytes), open_path,   │  src-tauri/   (tiny)
│ open_whatsapp_url; plugins: dialog, opener     │
└───────────────▲────────────────────────────────┘
                │ invoke (typed)
┌───────────────┴──────── WebView (React 19) ────┐
│ ui/  RHF form · ToothChart · Preview · Actions │
│        │ validated Referral                     │
│ domain/ catalog · schema(Zod) · tooth · filename│  pure TS, no DOM
│        │                                        │
│ document/pdf  (pdf-lib+fontkit) → Uint8Array    │  pure TS, no DOM
│ document/docx (docx.js)         → Uint8Array    │  pure TS, no DOM
└─────────────────────────────────────────────────┘
```

Decisions:
- **ADR-1 Renderers in TS, not Rust.** Same language as the model, testable with Vitest in Node, bytes cross the IPC boundary once. Rust stays at ~100 lines.
- **ADR-2 Absolute-coordinate PDF**, laid out from a measured layout spec of `1.pdf` (K-021), not an HTML-to-PDF path. Gives pixel-faithful checkboxes and predictable wrapping.
- **ADR-3 Preview = PDF.js on the exact bytes.** PDF.js worker bundled locally (offline). Debounced 250 ms regenerate.
- **ADR-4 Checkboxes drawn as vector shapes** in PDF (no glyph dependency); in DOCX as real Word checkbox content controls via docx.js `CheckBox` **[?]** verify API in K-050.
- **ADR-5 Print = write PDF to a per-user temp file, open in the OS default PDF viewer**, user prints there. Direct silent printing is unreliable across WebView2/WKWebView and cannot confirm success, which the spec forbids claiming. Temp file is deleted on app exit and on next launch (it holds patient data). Alternative: `window.print()` on the preview, rejected for WKWebView PDF reliability **[?]**, to be proven by spike K-004.
- **ADR-6 Fonts:** Montserrat Regular/Medium/Bold (OFL) embedded subset in PDF; bundled as woff2 for the UI. DOCX uses Montserrat embedded **[?]** (verify docx.js font embedding) with Arial fallback.
- **ADR-7 Versions:** "latest stable" is unverified; K-001 pins exact versions after checking with context7 and records them in `docs/versions.md`.
- **ADR-8 One canonical `Referral`** (§5). Both exporters take only `ValidatedReferral`; neither reads form state.

## 5. Data schema and validation

```ts
// domain/catalog.ts — generated from 1.pdf inventory, single source of truth
type ExamGroup = 'twoD' | 'cbct' | 'ctEnt' | 'combo' | 'analysis';
type ExamId = 'twoD.opg' | 'twoD.trg_lateral' | 'twoD.trg_analysis'
            | 'cbct.segment_4x5' | 'cbct.one_jaw_10x6' | ... ;           // 25 stable ids
type VolumeId = 'volume.segment' | 'volume.one_jaw' | 'volume.both_jaws' | 'volume.face_tmj';
type CatalogItem = { id: ExamId; group: ExamGroup; labelRu: string;
                     formOrder: number; aliases?: string[] };            // aliases = price-list names

// domain/schema.ts (Zod)
type Referral = {
  schemaVersion: 1;
  doctor:  { nameOrClinic: string; phone: string };     // nameOrClinic: up to 2 lines
  patient: { fullName: string; phone: string };
  scanningVolumes: VolumeId[];
  selectedTeeth: ToothKey[];                            // canonical, see §8
  examinations: ExamId[];
  createdAt: string;                                    // ISO; filename only
};
```
Rules:
- Strings: trim, NFC-normalize, collapse inner whitespace (except the 2-line doctor field: allow one `\n`), strip control chars, max lengths: patient 120, doctor/clinic 160, phone 32.
- Phone: free text, allowed chars `+0-9()- space`; no forced format (D2).
- Arrays: deduplicated, ordered by catalog `formOrder` so output is deterministic.
- Required (D2 default): `patient.fullName` non-empty; `examinations.length ≥ 1`. Warnings (non-blocking): empty doctor, no teeth/volume.
- IDs are never Russian text. `labelRu` map is the only place labels live; a test asserts every ID has exactly one label and that catalog count = 25.
- No price, discount, comment, or national-ID fields. Schema test asserts the key set.

Filename: `Направление_<patient>_<YYYY-MM-DD>.pdf`; sanitize `\ / : * ? " < > |`, control chars, trailing dots/spaces, Windows reserved names (CON, NUL…), cap 120 chars, never empty. **Patient name in the filename is a privacy choice (D13 [P]: default yes, as paper practice; Settings toggle to use "Направление_<date>_<time>").**

## 6. UI/UX information architecture

Single window, three zones (spec §8). No sidebar, no routes.
```
TopBar:  logo · "Новое направление" · [Новое] · [Настройки]
Left (scroll, sections in form order):
   1 Врач   2 Пациент   3 Объём сканирования   4 Область интереса (chart + manual)
   5 Исследования (5 groups)   — error summary at top of Left when export is blocked
Right:   Preview (page 1/2 nav, zoom fit/100%)
Bottom:  [PDF] [Word] [Печать] [WhatsApp ▾ (Открыть / Копировать текст)]
```
Responsive: ≥1100 px two columns; <1100 px preview becomes a tab ("Форма | Предпросмотр"); tested at 1366×768 and 1920×1080 at 100/125/150 % Windows scaling.
Tab order = form order. Enter never submits. Ctrl/Cmd+N new (confirm if dirty), Ctrl/Cmd+S export PDF, Ctrl/Cmd+P print.
Error handling copy is Russian, specific, patient-data-free ("Не удалось сохранить файл: нет прав на запись в выбранную папку").

## 7. Screen and component specs (summary)

| Component | Behaviour | Owner ticket |
|---|---|---|
| `AppShell` | layout zones, tab fallback, theme tokens (navy #071247, blue #0C1C92, digital #1D43FD, turquoise #00BECC) [V] | K-030 |
| `PartiesSection` | doctor (2-line textarea) + patient fields, inline errors | K-031 |
| `ChecklistGroup` | titled group of catalog checkboxes, 44 px hit targets, group "clear" | K-032 |
| `ToothChart` | 2×16 button grid replicating paper layout, `aria-pressed`, arrow-key roving focus | K-033 |
| `ToothManualInput` | text box ("16, 26, 36") ↔ chart two-way, inline parse errors | K-034 |
| `PreviewPane` | PDF.js canvas, page nav, zoom, stale-overlay while regenerating, error state | K-035 |
| `ActionBar` | disabled states with reason tooltip, busy state, result toast with path | K-040–042 |
| `SettingsDialog` | paper size (A5 default/A4), default save folder, filename style, remember-doctor (D3) | K-043 |
| `NewReferralDialog` | confirm reset if dirty; clears everything incl. clipboard-free | K-036 |

Visual: restrained brand blue for headings and primary actions; turquoise only for selected states; white surfaces; Montserrat; no gradients/animations beyond 120 ms focus/press feedback.

## 8. Tooth chart technical design

**Problem:** the paper chart shows only digits 1–8 in two rows and two halves. Standard FDI meaning (quadrants 1–4) is *not stated*. Do not assume (spec §11).

**Canonical state (positional, lossless):**
```ts
type ToothKey = `${'U'|'L'}${'a'|'b'}${1|2|3|4|5|6|7|8}`  // e.g. 'Ua8', 'Lb1'
// U/L = upper/lower row as printed; a/b = printed-left / printed-right half
// (a/b, not L/R, to avoid clashing with anatomical left/right); digit = printed number
```
32 keys. **Exports reproduce exactly this arrangement**, so a paper-trained reader sees the same picture regardless of numbering standard.

**FDI layer (derived, behind `toothMapping.ts`, off until approved):**
default [P] (standard chart viewed facing the patient): `Ua`→quadrant 1, `Ub`→2, `Lb`→3, `La`→4; FDI = quadrant·10 + digit. Manual entry accepts FDI (`11`–`48`) and maps through this table; the chart tooltip shows FDI. If the client rejects the mapping, change one table, no data migration.
Primary dentition (51–85) and wisdom-tooth handling: not supported in V1 until D4; manual parser returns a specific error ("Молочные зубы пока не поддерживаются") instead of guessing.

**Interactions:** click/Space toggles; shift-click or drag selects a range within a row [P, nice-to-have, cut if tight]; "Очистить" clears all; selected = filled turquoise + bold + check glyph (not colour alone, so grayscale print stays legible); chip list under chart "Выбрано: 16, 26 …".
**Manual input parser (pure fn, K-012):** tokens split on `,;space`; dedupe; ranges `11-14` allowed; invalid tokens reported by index; case/Cyrillic digits ignored. Returns `{ keys, errors }`.
**Export:** PDF draws a filled circle behind each selected digit; DOCX shades the cell + bold. Test: every one of the 32 keys round-trips chart → state → PDF text/marks.

## 9. PDF / DOCX generation architecture

```
document/
  layout/page1.layout.ts, page2.layout.ts   // measured coordinates (pt) from 1.pdf, A5
  pdf/renderReferralPdf.ts(ref, opts) → Uint8Array
  docx/renderReferralDocx.ts(ref, opts) → Uint8Array
  assets/ logo.svg→pdf paths, qr, map.jpg, Montserrat-*.ttf
```
**PDF**
- Page size 419.53×595.28 pt (A5) [V: 419×595]. `opts.paper: 'A5'|'A4'`; A4 = `embedPage` scaled to fit with margins [P].
- Colors RGB per logo guide (CMYK conversion is not attempted; flag in print notes: logo guide wants print proofing).
- Text via fontkit-embedded Montserrat subsets (Cyrillic [?] verify glyph coverage in K-003). Wrapping: measured with `font.widthOfTextAtSize`; doctor/clinic max 2 lines at 11 pt, shrink to 9 pt, then ellipsis + warning toast "Текст не помещается" (never silent clipping). Patient name: same rule.
- Checkboxes: 10×10 pt square, 0.8 pt stroke; checked = two-line cross in digital blue.
- Deterministic output: fixed `creationDate`, no producer string with host info; metadata strips patient data (no title containing name).
- Exactly 2 pages, asserted.
**DOCX**
- A5 section, margins 12 mm; tables for the checklist groups (2-column layout as on the form), tooth chart = 3-column-block table with divider; checkbox = Word content-control checkbox; doctor/patient fields = editable text in table cells with bottom borders (so a clinic can retype).
- Header block logo as PNG/EMF (docx.js lacks reliable SVG across Word versions [?]) generated from vector at 300 dpi.
- Page break explicit before page 2; table `cantSplit`.
- Not pixel-identical to PDF; goal is "recognisably the same form, fully editable".
**Fidelity tests:** (a) PDF text assertions via pdf.js `getTextContent` for every label; (b) golden PNG via `pdftoppm` with `pixelmatch` tolerance vs. blessed images; (c) overlay check against a rendered `1.pdf` blank to catch layout drift (visual review, not auto-fail); (d) DOCX opened through `soffice --headless --convert-to pdf` (soffice is installed here) + structure assertions on `document.xml`; (e) manual Word pass.

## 10. Local privacy / security design

- Tauri capabilities: only `core:default`, `dialog:allow-save`, `opener` scoped to `https://wa.me/*` plus opening the single temp PDF path. No `fs` plugin with wildcard scope: the Rust command `write_file` accepts **only a path returned by the native Save dialog in this session** (kept in Rust state) and refuses anything else. **[?]** confirm dialog→scope behaviour in K-004; if the fs plugin is used, scope = dialog-granted paths only.
- CSP (release): `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' ipc: http://ipc.localhost; object-src 'none'; frame-src 'none'`. `unsafe-inline` for styles is a known Tailwind/Radix tradeoff; revisit in K-061.
- No network: no `fetch` to external hosts, no remote fonts/CDN, no updater plugin, no telemetry, no `log` plugin; devtools disabled in release. Test: run app with network blocked + `lsof`/Little Snitch/`netsh` capture shows zero outbound sockets (K-061).
- No persistence of patient data. localStorage holds only: paper size, save-folder, filename style, optional doctor details (D3). Test asserts the key set.
- No logging of form values. Panic/error handlers log error *kind* only. Crash dialogs show a generic message.
- Temp PDF for printing: per-user app temp dir, random name, deleted on exit and on next start; documented as a limitation if the app is killed.
- Filesystem: user-chosen path only; refuse overwrite silently, rely on native Save dialog's replace prompt **plus** our own check when the path exists (Windows dialog prompts; macOS too; verify both).
- WhatsApp text contains only: patient name + "направление" + KolibriX name. No teeth/exams in the URL (URLs get logged by browsers).
- Dependency audit: `npm audit`, `cargo audit`, lockfiles committed, exact versions, license report (`license-checker`, `cargo-deny`).
- **Legal:** Kazakhstan personal-data law (Закон РК «О персональных данных и их защите») and medical-secrecy rules likely apply to exported files and WhatsApp transfer. **[?] Not assessed; compliance is not claimed.** Action: client's counsel reviews before production (release checklist).

## 11. Windows / macOS packaging strategy

| | Windows 11 x64 | macOS |
|---|---|---|
| Artifact | NSIS `.exe` (per-user install, no admin) | `.dmg` of a **universal** `.app` (`universal-apple-darwin`) |
| Runtime | WebView2 ships with Windows 11 [?verify per build]; `webviewInstallMode: offlineInstaller` only if Win10 is added | WKWebView (system) |
| Build host | GitHub Actions `windows-latest` | `macos-latest` (Apple Silicon) with both Rust targets |
| Signing | Authenticode (see §12) | Developer ID + notarize + staple |
| Test machines | **real x64 Win 11 or cloud x64 VM** — a Parallels VM on Apple Silicon is Win ARM, which is a different target and does **not** verify x64 | one Apple Silicon Mac, one Intel Mac (or Rosetta for smoke only; Intel pass still needs hardware) |

Do not ship a DMG to Windows users or an EXE to Macs; the installation guide is per OS. Release manifest `release.json` (version, file names, SHA-256, build commit, tool versions) generated in CI.

## 12. Licensing and signing risk assessment

**Fonts**
- TT Commons: desktop EULA allows 1 workstation [V] → **cannot bundle** in app installed on 15+ PCs and in PDFs distributed externally without verifying embedding rights [?]. Use Montserrat (OFL 1.1, embedding allowed); keep OFL text in `licenses/`.
- Logo font in artwork is already outlined in the logo vector, so no font license issue for the logo.

**Logo / map / QR:** map tile image is likely third-party (2GIS-style styling) [?]; confirm the client may reproduce it. Brand colors/rules from the logo guide [V]; clear-space rule 4x/3x [V] enforced by a test on logo placement bounds.

**Signed-production distribution (recommended for 15 clinics)**
- macOS: Apple Developer Program ($99/yr [?] price check) → Developer ID Application cert, notarization (`notarytool`), staple. Result: opens without Gatekeeper warning.
- Windows: OV code-signing certificate (hardware-token requirement since 2023 [?]) or cloud signing (Azure Trusted Signing: regional availability for Kazakhstan [?]). EV certificate gives immediate SmartScreen reputation; OV builds reputation over time. Certificate must be **owned by the client's legal entity** (D8).
- No guarantee of zero warnings on Windows even when signed (SmartScreen reputation).

**Unsigned-test distribution (until budget approved)**
- macOS: Apple Silicon requires at least an ad-hoc signature to launch [?]; user opens via System Settings → Privacy & Security → "Open Anyway" (macOS 15+) or right-click → Open (older). Documented, no Gatekeeper disable, no shell scripts.
- Windows: SmartScreen "More info → Run anyway". **Risk:** Windows 11 *Smart App Control* in enforcement mode blocks unsigned installers with no per-file override; affected PCs must have it off, which only a user can decide. Do not instruct disabling Defender.
- Recommendation: use unsigned only for internal pilot (2–3 PCs); sign before the 15-PC rollout.

## 13. Implementation roadmap

| M | Goal | Exit gate |
|---|---|---|
| M0 | Intake: client decisions + assets | D1–D13 answered or defaulted in writing; logo SVG, hi-res map, QR URL received |
| M1 | Foundation + risk spikes | Hello-world Tauri builds on both OSes in CI; K-003/K-004 prove Cyrillic PDF + PDF.js preview + save + open on both OSes |
| M2 | Domain | Catalog/schema/tooth/filename tested, interface frozen (tag `contract-v1`) |
| M3 | PDF | Two-page A5 PDF passes text + golden tests; client signs off visual |
| M4 | UI | Full form + live preview working end-to-end |
| M5 | Output actions | Save/print/WhatsApp behave per §14 of spec incl. failure paths |
| M6 | DOCX | Opens correctly in Word and LibreOffice, editable |
| M7 | Hardening | A11y, security review, network-free proof |
| M8 | Packaging + QA | Installers on real machines; test matrix green |
| M9 | Docs + release | Checklist §19 complete |

## 14. Dependency graph

```
K-000 ──► K-020 ──► K-021 ──► K-022 ──► K-023 ──► K-024 ──► K-025
K-001 ──► K-002 ──► K-003 ─┬────────────► K-022
      │            K-004 ──┼──► K-040 ─► K-041
      └─► K-010 ─► K-011 ─┬► K-012 ─► K-033 ─► K-034
                           ├► K-013 ─► K-042
                           ├► K-050 ─► K-051
                           └► K-030 ─► K-031 ─► K-032 ─► K-035 ─► K-036
K-022/23 + K-035 ─► K-040;   K-043 after K-030
M4+M5+M6 ─► K-060, K-061 ─► K-070, K-071 ─► K-072 ─► K-080 ─► K-082 ─► K-081 ─► K-090
```
Interface freeze after K-011 + K-012 lets PDF (C), DOCX (E) and UI (D) run in parallel.

## 15. Development tickets
Complexity S ≤ ½ day · M ≤ 2 days · L ≤ 5 days (agent + review time). "Parallel" = can run alongside others once deps are met.

**K-000 Intake of decisions and assets** (human, PM)
- Objective: close D1–D13, obtain logo SVG/AI, hi-res map, QR target, hours/address confirmation, printer/Word list, typo "склета".
- Deps: none. Owns: `docs/decisions.md`, `reference/assets-request.md`.
- Details: send a one-page Russian questionnaire with defaults pre-filled; record answers verbatim with date.
- Acceptance: every D-item has an answer or an explicit "default accepted".
- Tests: n/a. Complexity: S. Parallel: yes (blocks K-020, K-022 final only).

**K-001 Repo scaffold, toolchain, CI skeleton**
- Objective: Tauri 2 + React 19 + TS + Vite + Tailwind; pnpm; Vitest; ESLint; Prettier; GitHub Actions matrix (win, mac) running typecheck/lint/test/build.
- Deps: none. Owns: root configs, `.github/`, `docs/versions.md`.
- Details: verify current stable versions via context7, pin exactly, commit lockfiles; folder skeleton from §4; `git init`, branch `main`.
- Acceptance: CI green on both OSes, empty window opens. Tests: smoke test renders App. Complexity: M. Parallel: no (first).

**K-002 Tauri hardening baseline**
- Objective: least-privilege capabilities, CSP, devtools off, no updater/log/telemetry plugins.
- Deps: K-001. Owns: `src-tauri/capabilities/`, `tauri.conf.json` security section.
- Details: capability file per §10; test script greps config for forbidden plugins.
- Acceptance: release build has no devtools; CSP header present; config test passes. Tests: config assertion test. Complexity: S. Parallel: with K-010.

**K-003 Spike: PDF stack in both webviews**
- Objective: prove pdf-lib+fontkit renders Cyrillic with Montserrat, PDF.js renders it offline in WebView2 and WKWebView.
- Deps: K-002. Owns: `spikes/pdf/` (deleted after).
- Details: bundle worker locally; measure generate+render time at 2 pages (target <400 ms); verify glyph coverage; note PDF.js worker CSP needs.
- Acceptance: written result + screenshots on Win and macOS; go/no-go for ADR-3. Tests: manual. Complexity: M. Parallel: with K-004.

**K-004 Spike: save, overwrite, open/print**
- Objective: prove native save dialog → write, overwrite prompt, read-only folder error, open-in-default-viewer on both OSes; test `window.print()` alternative.
- Deps: K-002. Owns: `spikes/io/`.
- Acceptance: decision recorded for ADR-5 and for dialog-scope behaviour (§10). Tests: manual matrix. Complexity: M. Parallel: with K-003.

**K-010 Examination catalog**
- Objective: typed catalog from §3 with stable IDs, labels, order, aliases.
- Deps: K-001. Owns: `src/domain/catalog.ts` + tests.
- Details: 25 exam IDs + 4 volume IDs; `labelRu` exactly as on the form (with the "склета" decision applied); price-list aliases for cross-check only.
- Acceptance: count and uniqueness tests; snapshot of ordered labels equals §3. Tests: unit. Complexity: S. Parallel: yes.

**K-011 Referral schema and validation**
- Objective: Zod schema, normalization, `validateReferral()` returning `{ok, value}|{errors, warnings}`.
- Deps: K-010. Owns: `src/domain/schema.ts`, `normalize.ts`.
- Acceptance: rules of §5; key-set test forbids price/discount/comment fields; Cyrillic/NFC/long/control-char cases. Tests: unit + property-style fuzz for normalizer. Complexity: M. Parallel: yes after K-010. **Interface freeze tag `contract-v1` after K-011+K-012.**

**K-012 Tooth model and parser**
- Objective: `ToothKey`, toggle/clear ops (immutable), FDI mapping table, manual-input parser.
- Deps: K-011. Owns: `src/domain/tooth/*`.
- Acceptance: 32 keys; parser handles lists, ranges, dupes, garbage, primary-tooth error; two-way conversion lossless. Tests: unit table tests. Complexity: M. Parallel: with K-013.

**K-013 Filename sanitizer and message builder**
- Objective: safe default filename; WhatsApp text builder (patient name + KolibriX only).
- Deps: K-011. Owns: `src/domain/filename.ts`, `message.ts`.
- Acceptance: reserved names, trailing dot, emoji, 300-char name, empty name. Tests: unit. Complexity: S. Parallel: yes.

**K-020 Brand asset preparation**
- Objective: production assets: logo vector (PDF paths + PNG 300 dpi), QR vector with decoded URL recorded, map image, Montserrat TTF subsets + OFL license.
- Deps: K-000 (or fallback extraction). Owns: `src/document/assets/`, `licenses/`.
- Details: extract via `pdftocairo -svg`; decode QR with a local tool (install zbar in scratch only); never redraw logo; clear-space check.
- Acceptance: assets checksummed; QR URL written to `docs/decisions.md`. Tests: asset presence + hash test. Complexity: M. Parallel: yes.

**K-021 Layout spec from template**
- Objective: measured coordinate tables for page 1 and page 2 (A5) and the polished-version decision D7.
- Deps: K-020. Owns: `src/document/layout/*.ts`, `docs/layout.md`.
- Details: render `1.pdf` with `pdftoppm`, measure boxes (checkbox origin, text baselines, chart cell centers), name every element; produce two before/after mock PNGs for client sign-off.
- Acceptance: layout files typed; client approves mock. Tests: layout bounds within page and clear-space. Complexity: M. Parallel: yes.

**K-022 PDF page 1 renderer** — Objective: volumes, chart, 5 exam groups, header. Deps: K-003, K-011, K-012, K-021. Owns: `src/document/pdf/page1.ts`, `fonts.ts`, `primitives.ts`. Details: vector checkboxes, tooth marks, group headers; paper-size option. Acceptance: all 29 checkboxes + 32 cells correct for random referrals; text assertions pass. Tests: text content, mark-position unit tests, golden PNG. Complexity: L. Parallel: with K-050.

**K-023 PDF page 2 renderer** — Objective: doctor/patient blocks, static contact block, map, QR, footer. Deps: K-022 primitives. Owns: `page2.ts`. Acceptance: filled and blank variants match golden; Cyrillic phone/names fine. Tests: golden + text. Complexity: M. Parallel: no (shares primitives with K-022; start after its primitives merge).

**K-024 PDF wrapping and overflow rules** — Objective: wrapping/shrink/ellipsis + warning channel (returns `warnings[]` alongside bytes). Deps: K-023. Owns: `src/document/pdf/fit.ts`. Acceptance: 120-char name, 2-line clinic, emoji, RTL-free; never clips silently; exactly 2 pages. Tests: unit with synthetic strings + golden. Complexity: M. Parallel: yes.

**K-025 PDF golden/fidelity harness** — Objective: `pdftoppm`→PNG→pixelmatch pipeline, blessed baselines, overlay vs. `1.pdf` blank. Deps: K-023. Owns: `tests/golden/`. Acceptance: CI runs it on both OSes (tolerance tuned to font AA differences). Tests: itself. Complexity: M. Parallel: yes.

**K-030 App shell, theme, strings** — Objective: layout zones, tokens, Montserrat web font, tab fallback <1100 px. Deps: K-001. Owns: `src/ui/shell/*`, `src/ui/strings.ru.ts`, `tailwind.config`. Acceptance: renders at 1366×768/125 % without overflow. Tests: component + Playwright screenshot. Complexity: M. Parallel: yes (needs only K-001).

**K-031 Parties form** — Doctor + patient fields with RHF+Zod resolver. Deps: K-011, K-030. Owns: `src/ui/form/Parties.tsx`. Acceptance: errors in Russian, 2-line doctor field, tab order. Tests: RTL + axe. Complexity: S. Parallel: with K-032.

**K-032 Volume + exam checklists** — Deps: K-010, K-030. Owns: `src/ui/form/Checklists.tsx`. Acceptance: renders all catalog items from the catalog (no hardcoded labels), keyboard operable, group clear. Tests: RTL: count = 29, toggling updates form state. Complexity: S. Parallel: with K-031.

**K-033 Visual tooth chart** — Deps: K-012, K-030. Owns: `src/ui/tooth/ToothChart.tsx`. Acceptance: layout matches paper; roving tabindex; selected state non-colour-only; 32 cells all togglable. Tests: RTL + axe. Complexity: M. Parallel: yes.

**K-034 Manual tooth entry + sync** — Deps: K-033, K-012. Owns: `src/ui/tooth/ManualInput.tsx`. Acceptance: typing updates chart and chart updates text; invalid tokens flagged without losing text. Tests: RTL round-trip. Complexity: S. Parallel: no.

**K-035 Preview pane** — Deps: K-022/K-023 (use fixture PDF until ready), K-003. Owns: `src/ui/preview/*`. Details: debounce, cancel stale renders, page nav, zoom, error state, a11y label. Acceptance: no flicker, <400 ms updates on typical machine, worker offline. Tests: component with stub renderer. Complexity: M. Parallel: yes (stub renderer).

**K-036 Validation UX + new referral** — Deps: K-031–K-034. Owns: `src/ui/form/ErrorSummary.tsx`, `NewReferralDialog.tsx`. Acceptance: export blocked with focusable error list; reset clears RHF + chart + manual text + preview; dirty confirm. Tests: RTL + Playwright E2E happy path. Complexity: S. Parallel: no.

**K-040 Export PDF flow (+ Rust write command)** — Deps: K-004, K-022–K-024, K-013. Owns: `src-tauri/src/io.rs`, `src/ui/actions/exportPdf.ts`. Details: Save dialog default name, session-granted path only, overwrite check, error mapping (permission, disk full, canceled). Acceptance: cancel is silent; read-only folder gives specific message; toast shows saved path. Tests: Rust unit for path guard; manual matrix. Complexity: M. Parallel: with K-050.

**K-041 Print flow** — Deps: K-040. Owns: `src/ui/actions/print.ts`, temp-file cleanup in `io.rs`. Acceptance: opens PDF in default viewer; app never says "printed"; temp cleaned at exit/start; A5 and A4 tested. Tests: manual + cleanup unit. Complexity: M. Parallel: no.

**K-042 WhatsApp handoff** — Deps: K-013. Owns: `src/ui/actions/whatsapp.ts`. Acceptance: "Открыть WhatsApp" opens `wa.me` (D12) only on click; "Копировать текст" works offline; hint "приложите файл вручную"; opener scope limited. Tests: unit for URL builder (encoding of Cyrillic), manual. Complexity: S. Parallel: yes.

**K-043 Settings** — Deps: K-030. Owns: `src/ui/settings/*`, `src/domain/prefs.ts`. Acceptance: persisted key set is exactly the allowed list; remember-doctor off by default (D3). Tests: unit asserts no patient key ever stored. Complexity: S. Parallel: yes.

**K-050 DOCX renderer** — Deps: K-011, K-012, K-021. Owns: `src/document/docx/*`. Details: A5, tables, checkbox controls, editable fields, embedded font attempt, logo PNG. Acceptance: all labels present, selected state correct, valid OOXML. Tests: unzip + XML assertions, `soffice` conversion smoke. Complexity: L. Parallel: with K-022.

**K-051 DOCX verification** — Deps: K-050. Owns: `tests/docx/`, `docs/docx-compat.md`. Acceptance: opened in Word 365 + one older Word (D9) and LibreOffice: 2 pages, no cut tables, editable fields. Tests: automated structure + manual checklist. Complexity: M. Parallel: yes.

**K-060 Accessibility pass** — Deps: M4. Owns: fixes across `src/ui`. Acceptance: axe zero serious issues; full keyboard flow; contrast ≥ 4.5:1 for brand pairs; works at 150 % scaling. Tests: axe in CI + manual keyboard script. Complexity: M. Parallel: with K-061.

**K-061 Security + dependency + no-network review** — Deps: M5. Owns: `docs/security.md`. Acceptance: capability review, `npm/cargo audit` clean or waived in writing, license report, outbound-connection capture shows none, no patient data in logs/localStorage. Tests: scripted checks. Complexity: M. Parallel: with K-060. Reviewer: `security-reviewer` agent.

**K-070 Windows NSIS packaging** — Deps: M7. Owns: `src-tauri/tauri.conf.json` bundle, `packaging/windows/`. Acceptance: per-user installer, Start-menu entry, clean uninstall, version metadata, SHA-256. Tests: install/uninstall on fresh Win 11 x64. Complexity: M. Parallel: with K-071.

**K-071 macOS universal DMG** — Deps: M7. Owns: `packaging/macos/`. Acceptance: runs on Apple Silicon and Intel, DMG layout, min OS per D1. Tests: both hardware types. Complexity: M. Parallel: with K-070.

**K-072 Signing integration** — Deps: D8 resolved. Owns: CI secrets wiring, `docs/signing.md`. Acceptance: notarized+stapled DMG; signed EXE; unsigned path still builds. Tests: `spctl -a -vv`, `signtool verify`. Complexity: M. Parallel: after K-070/071. Skipped until budget exists.

**K-080 Platform test execution** — Deps: K-070/071. Owns: `docs/test-results.md`. Acceptance: matrix in §17 executed on real machines; failures ticketed. Complexity: M. Parallel: no.

**K-081 Docs set** — Deps: K-080. Owns: `docs/` (install guides ×2, doctor guide ru, release notes, known limitations, system requirements, maintenance notes). Acceptance: doctor guide ≤ 2 pages with screenshots; a non-developer installs by following it. Complexity: M. Parallel: partly.

**K-082 Usability test** — Deps: M4. Acceptance: ≥5 doctors timed on 3 referrals; median <60 s on 2nd referral or issues ticketed. Tests: observation sheet. Complexity: S. Parallel: with K-060.

**K-090 Release** — Deps: all. Owns: `release.json`, `SHA256SUMS`, sample PDF/DOCX. Acceptance: checklist §19 all ticked. Complexity: S. Parallel: no.

## 16. Git worktree / agent ownership

`git init` the project (it is not a repo yet). One integrator (Claude main session) merges `agent/*` branches one at a time. Check `git worktree list` before editing (global rule).

| Agent / worktree | Branch | Owns (exclusive) | Tickets |
|---|---|---|---|
| Foundation (Claude) | `agent/foundation` | root configs, `.github/`, `src-tauri/` | K-001–K-004, K-040, K-041, K-070–072 |
| Domain (Claude/Codex) | `agent/domain` | `src/domain/**` | K-010–K-013 |
| PDF (Codex) | `agent/pdf` | `src/document/pdf/**`, `layout/**`, `assets/**`, `tests/golden/**` | K-020–K-025 |
| DOCX (Codex) | `agent/docx` | `src/document/docx/**`, `tests/docx/**` | K-050–K-051 |
| UI (Claude) | `agent/ui` | `src/ui/**` | K-030–K-036, K-042, K-043, K-060 |
| Release/QA (human + Claude) | `agent/release` | `docs/**`, `packaging/**` | K-000, K-061, K-080–K-090 |

Rules: shared files (`package.json`, lockfile, `tauri.conf.json`) change only on `agent/foundation`; others request via PR note. After `contract-v1` tag, `src/domain/**` is read-only for others. Codex never verifies its own output: each finished module gets one Opus `code-reviewer` pass plus `typescript-reviewer`; PDF/DOCX modules also get human visual review.

## 17. Test matrix

**Automated (CI, both OSes)**
| Area | Check |
|---|---|
| Domain | catalog count/uniqueness/labels; schema rules; normalizer fuzz; tooth parser; filename sanitizer; message encoding |
| PDF | text assertions per label; 2 pages; checkbox/tooth mark positions; wrapping; golden PNG; A4 scaling |
| DOCX | XML structure, checkbox controls, editable cells, soffice→PDF page count |
| UI | RTL component tests; axe; E2E happy path (Playwright against Vite build with Tauri IPC stubbed) |
| Quality | `tsc --noEmit`, ESLint, production build, `npm audit`, `cargo audit`, license report |
| Privacy | localStorage key allow-list; no `console.*` of form values (lint rule); no external URLs in bundle (grep) |

**Manual (real machines)**
| Scenario | Win 11 x64 | Mac Apple Si | Mac Intel |
|---|---|---|---|
| Fresh install / uninstall / reinstall | ✔ | ✔ | ✔ |
| Offline launch (network off) | ✔ | ✔ | ✔ |
| Standard (non-admin) user | ✔ | ✔ | ✔ |
| Display scaling 100/125/150 % | ✔ | retina | retina |
| Happy path, multi-teeth, multi-group, Cyrillic, 120-char name | ✔ | ✔ | ✔ |
| Save cancel / existing file / read-only folder / full disk | ✔ | ✔ | ✔ |
| PDF in Acrobat + browser; DOCX in Word 365 + older Word (D9) | ✔ | Word Mac | Word Mac |
| Print A5 and A4 on real printers (D9): margins, scale, 2 pages | ✔ | ✔ | — |
| WhatsApp open + copy, then manual attach | ✔ | ✔ | ✔ |
| Open/close/reopen: no patient data remains | ✔ | ✔ | ✔ |
Nothing is marked "verified" until its cell is executed and recorded in `docs/test-results.md`.

## 18. Definition of Done

Ticket: acceptance criteria met · tests written first for non-trivial logic and green · `tsc`/lint clean · no `console.log`/secrets/PII logging · file < 800 lines, functions < 50 lines · immutable updates · owner module boundaries respected · reviewed (one review per finished module) · notes added to `docs/`.
Release: all M0–M9 gates passed, §17 manual matrix executed on real hardware, client signed off visual output and clinical content, D-items closed or consciously defaulted in writing.

## 19. Release checklist

- [ ] Client-confirmed: contacts, hours, address, map, QR URL, "склета" typo, tooth numbering
- [ ] Fonts: only Montserrat bundled, OFL file included; TT Commons absent from bundle (grep binary)
- [ ] Logo is original vector; clear space test passes
- [ ] No outbound network in capture; no telemetry/updater
- [ ] Dependency audit + license report archived
- [ ] Windows installer on fresh Win 11 x64; macOS DMG on Apple Silicon **and** Intel
- [ ] Signed/notarized (or release notes state "unsigned pilot" with the exact OS prompts)
- [ ] Sample PDF + DOCX attached; DOCX opened in Word
- [ ] Printed A5 and A4 samples inspected on paper
- [ ] Doctor guide, install guides, release notes, known limitations, system requirements, maintenance notes
- [ ] `release.json` + `SHA256SUMS` generated by CI, hashes re-verified after download
- [ ] Kazakhstan data-protection review by client counsel recorded (not claimed by us)
- [ ] Support/update owner named (D10)

## 20. Final architecture recommendation and tradeoffs

Go with: Tauri 2 + React/TS; **two pure renderers fed by one validated model**; PDF.js preview of the real PDF; Montserrat; Rust limited to dialog-guarded write, open, URL open.

| Choice | Gain | Cost / risk | Mitigation |
|---|---|---|---|
| Absolute-coordinate PDF | exact form fidelity | layout rework if client edits form | layout spec file; one-place coordinates |
| PDF.js preview | WYSIWYG | ~300 ms latency, worker setup | debounce; K-003 spike gates it |
| Print via default viewer | reliable, honest | one extra click | documented; success never claimed |
| docx.js native structure | truly editable | not pixel-identical; font fallback in Word | embed Montserrat, test in Word |
| Positional tooth keys | no clinical assumption | FDI later = mapping edit | mapping table + tests |
| Unsigned pilot first | no cost to start | SmartScreen / Smart App Control friction | pilot on 2–3 PCs, sign before rollout |
| No Zustand/router/i18n | less code | refactor if scope grows | spec says scope stays narrow |

Top 5 risks to retire first (in order): (1) Smart App Control / SmartScreen on unsigned Win 11 PCs; (2) logo/map/QR asset quality and rights; (3) tooth-numbering decision D4; (4) docx.js fidelity and font embedding in Word; (5) x64 Windows test hardware access.

**Next step after your approval:** run K-000 (send the client questionnaire) and K-001, then spikes K-003/K-004 in parallel.
