"""Check LibreOffice's PDF render of the dense editable DOCX against PNG goldens."""

from __future__ import annotations

import argparse
import logging
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops

from check_layout import render


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("rendered_pdf", type=Path)
    args = parser.parse_args()
    with TemporaryDirectory(prefix="kolibrix-docx-golden-") as temporary:
        pages = render(args.rendered_pdf, Path(temporary) / "docx")
        for number, page in enumerate(pages, start=1):
            golden = Image.open(Path(__file__).parent / f"dense-docx-page{number}.png").convert("RGB")
            if golden.size != page.size:
                raise AssertionError(f"DOCX page {number}: size changed")
            difference = ImageChops.difference(golden, page).convert("L")
            changed = sum(difference.histogram()[25:])
            if changed / (page.width * page.height) > 0.002:
                raise AssertionError(f"DOCX page {number}: golden drift ({changed} pixels)")
    logging.info("Dense editable DOCX renders as two A5 pages within golden tolerance")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    main()
