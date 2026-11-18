# KolibriX document engine handoff

- Worktree: `../kolibrix-worktrees/document-engine`, branch `agent/document-engine`.
- Base includes committed domain contract from `feature/K-010-domain`; no domain files changed here.
- Scope: `src/document/**`, `tests/fixtures.ts`, `tests/golden/**`, `licenses/Montserrat-OFL.txt`.
- Public APIs: `renderReferralPdf(referral)` and `renderReferralDocx(referral)` return `{ bytes, fit }`; errors are `DocumentExportError` with code and fields.
- Both share `prepareReferral` for validation, font glyph support and text fit. Catalog and tooth keys come from `src/domain/**`.
- PDF: original supplied two-page A5 form plus embedded Montserrat, selection marks and extractable text overlay.
- DOCX: editable A5 Word text/tables/checkbox content controls, embedded Montserrat and supplied brand artwork.
- Synthetic typical/dense fixtures and goldens are in `tests/`.
- Read `src/document/README.md` for asset provenance, integration and limitations.
- Verification: `node ../K-010/node_modules/vitest/vitest.mjs run`; `node ../K-010/node_modules/typescript/bin/tsc --noEmit`; `node ../K-010/node_modules/eslint/bin/eslint.js src`; `node ../K-010/node_modules/vite/bin/vite.js build`.
- Golden scripts: `python3 tests/golden/check_layout.py <reference/1.pdf> <typical.pdf>` and `python3 tests/golden/check_docx.py <LibreOffice-rendered dense.pdf>`.
- Last observed: 12 test files/41 tests passed; tsc, ESLint, Vite build and both golden scripts passed. The revised PDF golden detects 29 printed boxes and 32 tooth digits independently from the reference.
- Independent Claude Opus review found no proven functional defect; flagged clinical coordinate sign-off and an untested Tauri webview runtime. PDF static contact text extraction assertion was added afterward.
- Word for Mac opened dense DOCX and reported two pages; all 29 checkbox controls and 32 tooth positions were visible in its accessibility tree. Edit/save roundtrip and Windows Word were not tested.
- Separate Vite build of both public renderer entry points packaged all assets. Current scaffold App does not call renderers; actual Tauri asset loading and Rust save wiring remain untested. Browser smoke attempt was blocked by a shared Playwright profile already in use.
- Requested `docs/DOCUMENT_ENGINE.md` and `docs/FORM_FIELD_INVENTORY.md` were absent at task start; source PRD, decisions, reference PDF and brand guide were used. Avoid shared docs edits without coordination.
- Do not merge or publish. Before integration, review static map/QR/contact artwork against clinic-approved current details.
