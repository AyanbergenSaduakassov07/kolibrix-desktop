# KolibriX Desktop — PRD v1.0 (draft for approval)
Scope: `PROJECT_BRIEF.md`. Decisions and open items: `DECISIONS.md`. Layout/tests: `ARCHITECTURE.md`, `TEST_PLAN.md`.

## Requirements
| ID | Requirement | Status |
|---|---|---|
| R1 | Doctor + patient fields reproduce page 2 of `1.pdf` (doctor/clinic: 2 lines + phone; patient full name: 2 lines + phone). | confirmed |
| R2 | 4 scanning-volume checkboxes, 25 examination checkboxes in 5 groups, exactly as on the form (wording preserved, see §Catalog). | confirmed; wording pending clinical approval (D-006) |
| R3 | Tooth chart: 32 positions as printed (2 rows × 8|8). Visual chart + manual entry share one state. | positional confirmed; numbering standard OPEN (D-005) |
| R4 | Live preview = the exact PDF bytes that Export would write, for the current form revision. | confirmed |
| R5 | PDF: 2 pages, A5 (419×595 pt), embedded fonts, Cyrillic, vector checkboxes. | confirmed |
| R6 | DOCX: editable text, tables, checkbox states, tooth marks; 2 pages in the customer's Word. "Editable" scope to be defined by prototype. | confirmed; fidelity gated by spike (D-004) |
| R7 | Print: "Open PDF for printing" via OS default viewer; app never claims a print succeeded. | confirmed |
| R8 | WhatsApp: semi-automatic. Patient phone → confirm dialog → opens the WhatsApp chat with generic text and the PDF pasted automatically; doctor presses Send; no delivery claims (D-008, D-023). | confirmed |
| R9 | Native save dialog, safe default filename, overwrite protection, clear success/error messages. | confirmed |
| R10 | Never truncate patient/doctor text in output; block export with a clear message if it cannot fit. | confirmed |
| R11 | Offline: no app-initiated network traffic during editing/preview/export/print. | confirmed |
| R12 | No telemetry, no patient data in logs, no automatic patient-data persistence. | confirmed |
| R13 | Installers: Windows NSIS `.exe` (installable offline), macOS universal `.dmg`; signing status reported honestly. | confirmed |
| R14 | Keyboard-operable, Russian UI, works at 1366×768 and 100–150 % scaling. | confirmed |

## Validation (proposal until D-007 answered)
Required: patient full name; ≥1 examination. Warnings only: empty doctor, no volume, no teeth. No cross-validation of exam combinations; no mandatory volume/teeth.

## Catalog (source: `reference/1.pdf`, read visually; do not "fix" wording)
- **Volumes (4):** Сегмент (3-4 зуба) · Одна челюсть · Обе челюсти · Лицевой скелет/ВНЧС
- **2D (3):** Оптг · ТРГ прямой/боковой · ТРГ расчет и анализ
- **КЛКТ 3D (8):** 3D сегмент 4*5 · 3D Одна челюсть 10*6 · 3D Две челюсти 10*10 · 3D Две челюсти с ВНЧС 20*10 · 3D ВНЧС с закр ртом · 3D ВНЧС с закр и откр ртом · 3D лицевого склета - максимальный объем · 3D кисти (с описанием)
- **КТ-ЛОР (4):** КТ ППН ЛОР (с описанием) · КТ Нос ЛОР (с описанием) · КТ Височные кости ЛОР (с описанием) · КТ лицевого скелета ЛОР (с описанием)
- **Комбо (6):** 3D две челюсти+ТРГ · 3D с ВНЧС+ТРГ · ОПТГ+ТРГ · ВНЧС с закр т откр ртом+ТРГ · 3D две челюсти + ППН · 3D две челюсти+ ОПТГ
- **Анализ (4):** Описание стороннего исследования · 3D анализ Diagnocat · Замеры под импланты · Рентгенологическое описание всех зубов, врачом экспертом
- **Static page content:** logo/descriptor, +7 (771) 757-0-007, xray@kolibrix.kz, www.kolibrix.kz, "ГРАФИК работы / с 09:00 до 20:00 / БЕЗ ВЫХОДНЫХ", "3D/2D СНИМКИ", map, QR, address "Улица Наурызбай Батыра, 66, улица Айтеке би, 85, Алматы", footer "ДИАГНОСТИКА ЗУБОЧЕЛЮСТНОЙ ОБЛАСТИ ПО ДОСТУПНЫМ ЦЕНАМ". All unconfirmed until D-009.
- Known source differences vs. price list (form wins; no items added): form-only "3D кисти", "КТ лицевого скелета ЛОР"; price-only "КТ ППН+Височные кости ЛОР", "Запись на CD", "Рентгенологическое описание".
- Not on the form, not added: price, date, comment, referral number.
