# Referral document engine

`renderReferralPdf(referral)` and `renderReferralDocx(referral)` accept the shared
`Referral` contract from `src/domain/schema.ts` and return `{ bytes, fit }`.
Both validate the input again at the export boundary. A `DocumentExportError`
has a `code` (`invalid_input`, `unsupported_character`, `overflow`,
`missing_asset`, or `render_failed`) and affected `fields` when available.
The caller should show the error and avoid writing partial output.

The PDF engine draws on the supplied two-page A5 template. The DOCX engine
rebuilds the same content with editable Word text, tables and checkbox content
controls. Both use the domain's catalog IDs and positional tooth keys; no
clinical ID mapping is duplicated here. The source PDF has outlined text, so
the PDF engine adds a text layer for extraction.

The public functions load assets through Vite `?url` imports. The application
should pass the returned bytes to the Rust-owned `export_document` command for
the native save dialog and atomic write (D-010), and use the PDF bytes for
preview/print. This branch implements generation only; UI and Rust wiring are
separate integration work. No patient values should be used in the suggested
filename.

## Assets

- `referral-template.pdf`: copy of the supplied `reference/1.pdf`, SHA-256
  `9a95c94efb8d3418bce77b2d002c5bbddd3d6b622a4fe1db4f312a3e3bcbc6cd`.
- `logo.png`, `map.png`, `qr.png`, `mark.png`: crops from that supplied PDF for
  the editable DOCX, keeping their original proportions. The map and QR are
  static artwork from the source form.
- `Montserrat-Regular.ttf` and `Montserrat-Bold.ttf`: static fonts from
  `JulietaUla/Montserrat` commit
  `555facfb2a18c72c3c0380f0d9c0f060453a9058`; bundled under the SIL Open
  Font License in `licenses/Montserrat-OFL.txt`. The brand guide permits a
  Montserrat substitute. TT Commons is not embedded.

The source template and artwork were supplied for this project; their
distribution rights should be confirmed before publishing an installer.

## Verification

Run `vitest run` for field, selection, extraction, structure, overflow and
error checks. `tests/golden/check_layout.py` compares the exported PDF to the
source template and synthetic golden renders with pixel assertions, including
every checkbox and tooth region. It also detects the printed positions in the
blank reference independently of the engine coordinates. That script needs
Pillow, OpenCV and Poppler. `tests/golden/check_docx.py` checks the
LibreOffice-rendered DOCX against synthetic goldens. The DOCX may reflow in a
different Word version, so confirm page count and fit on target release PCs.
