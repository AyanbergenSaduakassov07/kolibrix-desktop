# Form field inventory (source: `reference/1.pdf`, A5, 2 pages, read visually 2026-11-18)
Wording is copied exactly; do not "fix" it (D-006). Catalog data lives in `src/domain/catalog.ts` (single source). This file lists what the UI must expose.

## Page 1 — examinations
- Heading: **ОРИЕНТИРОВОЧНЫЙ ОБЪЁМ СКАНИРОВАНИЯ ПО ВОЗРАСТАНИЮ** — 4 single-line checkboxes (multi-select allowed; the paper does not forbid it): Сегмент (3-4 зуба) · Одна челюсть · Обе челюсти · Лицевой скелет/ВНЧС
- Heading: **ОБЛАСТЬ ИНТЕРЕСА** — boxed chart, two rows, each `8 7 6 5 4 3 2 1 | 1 2 3 4 5 6 7 8`, a vertical divider in the middle, a horizontal divider between rows. No jaw/side/dentition labels on paper.
- Left column groups: **2D** (3) · **КЛКТ 3D** (8)
- Right column groups: **КТ-ЛОР** (4) · **Комбо-исследования** (6) · **Анализ** (4)
- Items marked "(с описанием)" keep that suffix.

## Page 2 — details and clinic info
- **ДАННЫЕ ВРАЧА/КЛИНИКИ**: `Врач/клиника` (two ruled lines), `Телефон`
- **ДАННЫЕ ПАЦИЕНТА**: `ФИО пациента` (two ruled lines), `Телефон`
- Static: logo + descriptor, phone/e-mail/site, «ГРАФИК работы · с 09:00 до 20:00 · БЕЗ ВЫХОДНЫХ», «3D/2D СНИМКИ», map, QR, address, footer slogan. All read-only in the app (D-009 unconfirmed).

## Not on the form → not in the app
Price, discount, date, referral number, comment, diagnosis, age, sex, birth date.

## UI field rules
| Field | Control | Required | Limits |
|---|---|---|---|
| Врач/клиника | text, up to 2 lines of output | no (warning) | `MAX_NAME_LEN` |
| Телефон врача | tel | no | 10–15 digits if present |
| ФИО пациента | text | **yes** | `MAX_NAME_LEN` |
| Телефон пациента | tel (also WhatsApp recipient) | no | 10–15 digits if present |
| Объём | 4 toggles | no (warning) | — |
| Зубы | chart + manual entry | no (warning) | 32 positional keys |
| Исследования | 25 checkboxes | **≥ 1** | — |
