# Synthetic document goldens

`typical-page1.png` and `typical-page2.png` are the 144-dpi Poppler render of
`typicalReferral()` in `tests/fixtures.ts`. `dense-docx-page1.png` and
`dense-docx-page2.png` are the LibreOffice 26.2.4.2 PDF render of
`denseReferral()`, rasterized by Poppler at 144 dpi. No real patient data is used.

Run the PDF comparison after exporting the typical fixture:

```sh
python3 tests/golden/check_layout.py /path/to/reference/1.pdf /path/to/typical.pdf
```

Run the DOCX comparison after LibreOffice converts the dense fixture to PDF:

```sh
python3 tests/golden/check_docx.py /path/to/dense.pdf
```

The scripts require Pillow, OpenCV and Poppler. The PDF script detects the
printed checkbox and tooth-digit positions directly from the blank reference,
then checks the geometry and selected marks. Pixel checks are supplementary to the
Vitest field, checkbox, and structure tests; re-bless PNGs only after reviewing
both pages and the clinical mapping.
