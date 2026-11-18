# UI/UX spec v1 (K-030…K-036)
Principle: the screen is the paper form made interactive. A doctor who has used the paper form needs no training. Quiet, precise, clinical — no decoration for its own sake. No gradients, glows, glassmorphism, emoji, illustrations, mascot, stock icons-in-circles, or marketing copy.

## Brand tokens (from the logo guide; `src/index.css` `@theme`)
| Token | Value | Use |
|---|---|---|
| `ink` | #071247 | body text, strong headings |
| `navy` | #0C1C92 | section headings, secondary buttons, logo wordmark |
| `accent` | #1D43FD | selection, primary button, focus ring |
| `teal` | #00BECC | logo mark only; one tiny status dot at most |
| `paper` | #FFFFFF | cards, form, preview sheet |
| `canvas` | #F4F6FB | app background (tint of `ink`, not a new brand colour) |
| `line` | #D9DEEE | hairlines, input borders |
| `muted` | #5A6490 | helper text (contrast ≥ 4.5:1 on white — verify) |
| `danger` | #B3261E | errors only (functional, not brand) |
Type: **Montserrat** (OFL, bundled via `@fontsource-variable/montserrat`, Cyrillic subset; TT Commons not licensed for 15+ PCs, D-003). Sizes: 12/13 helper, 14 body, 15 field, 17 section title, 22 app title. Weights 400/500/600/700. Section titles in small caps style ALL CAPS only where the paper does so (group headings), otherwise sentence case.
Radius 6 px (inputs/buttons), 10 px (cards). Shadows: none, except one 1px hairline. Motion: 120 ms colour/opacity transitions only; respects `prefers-reduced-motion`.

## Window and layout (min 1100×700, designed at 1366×768, scales to 1920×1080)
```
┌ Header 56px: [logo mark+wordmark]  Новое направление                     [Новое] ┐
├────────────────────────────────────────┬──────────────────────────────────────────┤
│ FORM (scrolls, max 720px)              │ PREVIEW (sticky, fills height)           │
│  1 Врач и пациент                      │  tabs: Стр. 1 · Стр. 2    fit/zoom       │
│  2 Объём сканирования                  │  [PDF.js canvas of exact export bytes]   │
│  3 Область интереса (зубы)             │                                          │
│  4 Исследования (5 групп)              │  status: «Актуально» / «Обновляется…»    │
├────────────────────────────────────────┴──────────────────────────────────────────┤
│ Action bar 64px: summary «Выбрано: 3 исследования · 4 зуба»   [Word] [Печать] [PDF] │
└───────────────────────────────────────────────────────────────────────────────────┘
```
Below 1250 px width the preview narrows to 38 %; never stacks (desktop only). Form column independent scroll; action bar always visible.

## Sections
1. **Врач и пациент** — two aligned columns "Данные врача/клиники" / "Данные пациента" (paper headings). Labels above fields, not placeholders. Enter moves to next field. Inline validation on blur, never while typing the first time.
2. **Объём сканирования** — 4 equal segmented toggle buttons in one row (aria checkbox semantics), order as paper. Selected: accent fill, white text, check mark glyph (not colour alone).
3. **Область интереса** — chart reproducing the paper: bordered box, two rows, central divider, 32 cells ≥ 40×44 px. Selected cell: accent fill + white bold digit + inner ring (greyscale-safe). Hover: `line` tint. Keyboard: arrow keys move within the grid (roving tabindex), Space/Enter toggles. Row-level text buttons «Выбрать ряд» / «Очистить» per half. Below the chart: manual entry, one compact input per half (see `parseToothList`), shows parse errors inline; chart and inputs are one state. No jaw/side/FDI labels until D-005 is signed off; halves are named «слева» / «справа» as printed, rows «ряд 1/2».
4. **Исследования** — five group cards in the paper's two-column arrangement (2D + КЛКТ 3D left; КТ-ЛОР + Комбо + Анализ right). Row = checkbox + exact label, whole row clickable (min 36 px high). Selected row: accent checkbox, label semibold, faint accent tint background. Group header shows count when > 0.

## Action bar
Primary **Скачать PDF** (accent). Secondary: **Word (.docx)**, **Открыть PDF для печати**, **WhatsApp** (opens confirm dialog with the patient number: «Открыть чат с +7 … ?»; copy says the file must be attached manually). Disabled states carry a reason tooltip/text («Укажите ФИО пациента», «Выберите хотя бы одно исследование»). After export: inline success toast with the saved file name and «Показать в папке»; errors show cause + what to do. Never claim a print or message was delivered.

## Validation UX
Errors under the field in `danger`, with a leading icon and plain Russian from the domain (`messageRu`). Warnings (empty doctor, no volume, no teeth) shown as a quiet list in the action bar popover, never blocking. Summary of blocking issues appears when export is clicked, focusing the first invalid field.

## Preview
PDF.js renders the exact bytes that Export writes (D-015). While regenerating, keep the previous page visible at 60 % opacity with a «Обновляется…» label — no spinner takeover. Render failure replaces the sheet with the error and disables export.

## Accessibility
All controls reachable by keyboard in visual order; visible 2 px accent focus ring with 2 px offset; ≥ 4.5:1 text contrast, ≥ 3:1 for control boundaries; selection never colour-only; labels programmatically associated; chart cells have `aria-label` like «Ряд 1, слева, зуб 8»; `aria-live=polite` for export results; supports OS text scaling and 125–150 % display scaling.

## Out of scope
Accounts, history, dashboards, prices, AI, auto-send, themes/dark mode, language switcher, settings beyond opt-in doctor defaults (K-043).

## Component map (single owner A, `src/ui/**`)
`App`, `Header`, `FormPane`, `DoctorPatientSection`, `VolumeSection`, `ToothChart`, `ToothManualEntry`, `ExamSection`, `PreviewPane`, `ActionBar`, `WhatsAppDialog`, `Toast`. Primitives (Radix: `@radix-ui/react-checkbox`, `react-dialog`, `react-tooltip`, `react-toggle-group`) are restyled in `src/ui/primitives/`. Form state: React Hook Form + zod resolver on the domain schema; domain types only imported from `src/domain`.
