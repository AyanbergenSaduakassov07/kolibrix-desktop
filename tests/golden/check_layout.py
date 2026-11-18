"""Compare a synthetic referral PDF to the supplied blank A5 artwork.

Requires Poppler's pdftoppm and Pillow. Run with the reference and generated PDF.
"""

from __future__ import annotations

import argparse
import logging
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw


VOLUMES = [(95, 260), (312, 260), (498, 260), (713, 260)]
EXAMS = (
    [(54, y) for y in (605, 639, 673)]
    + [(53, y) for y in (784, 818, 852, 886, 920, 954, 986, 1034)]
    + [(460, y) for y in (605, 639, 673, 707)]
    + [(460, y) for y in (786, 820, 854, 888, 922, 952)]
    + [(460, y) for y in (1017, 1051, 1085, 1137)]
)
TOOTH_X = (97, 137, 177, 217, 257, 297, 337, 377,
           463, 503, 543, 583, 623, 663, 703, 743)
SELECTED_BOXES = {1, 4, 8, 26}  # one volume, three examinations
SELECTED_TEETH = {0, 8, 19, 26}


def render(pdf: Path, prefix: Path) -> list[Image.Image]:
    subprocess.run(
        ["pdftoppm", "-png", "-r", "144", str(pdf), str(prefix)],
        check=True,
        capture_output=True,
    )
    pages = sorted(prefix.parent.glob(f"{prefix.name}-*.png"))
    if len(pages) != 2:
        raise AssertionError(f"Expected two pages, got {len(pages)}")
    return [Image.open(page).convert("RGB") for page in pages]


def dynamic_mask(page: int, size: tuple[int, int]) -> Image.Image:
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    if page == 1:
        for x, y in VOLUMES + EXAMS:
            draw.rectangle((x - 2, y - 2, x + 21, y + 21), fill=255)
        for y in (431, 497):
            for x in TOOTH_X:
                draw.rectangle((x - 19, y - 19, x + 19, y + 19), fill=255)
    else:
        for x0, x1 in ((37, 390), (450, 801)):
            draw.rectangle((x0, 283, x1, 381), fill=255)
            draw.rectangle((x0, 461, x1, 503), fill=255)
    return mask


def assert_static_matches(reference: Image.Image, output: Image.Image, page: int) -> None:
    if reference.size != output.size or reference.size != (838, 1190):
        raise AssertionError(f"Page {page}: incorrect raster dimensions")
    difference = ImageChops.difference(reference, output)
    difference.paste((0, 0, 0), mask=dynamic_mask(page, reference.size))
    if difference.getbbox() is not None:
        raise AssertionError(f"Page {page}: artwork changed outside editable regions")


def assert_geometry_from_reference(reference: Image.Image) -> None:
    """Locate printed boxes and tooth digits independently of the drawn marks."""
    gray = cv2.cvtColor(np.asarray(reference), cv2.COLOR_RGB2GRAY)
    binary = cv2.threshold(gray, 120, 255, cv2.THRESH_BINARY_INV)[1]
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    bounds = {cv2.boundingRect(contour) for contour in contours}
    printed_boxes = [(x, y) for x, y, w, h in bounds
                     if y > 240 and 17 <= w <= 20 and 18 <= h <= 20]
    if len(printed_boxes) != 29:
        raise AssertionError(f"Reference has {len(printed_boxes)} detected checkboxes, expected 29")
    for x, y in VOLUMES + EXAMS:
        if not any(abs(x - px) <= 1 and abs(y - py) <= 1 for px, py in printed_boxes):
            raise AssertionError(f"No printed checkbox at ({x}, {y})")

    tooth_contours, _ = cv2.findContours(binary[410:520, :], cv2.RETR_EXTERNAL,
                                         cv2.CHAIN_APPROX_SIMPLE)
    digits = [(x + w / 2, y + 410 + h / 2)
              for contour in tooth_contours
              for x, y, w, h in [cv2.boundingRect(contour)]
              if 6 <= w <= 20 and 12 <= h <= 32]
    if len(digits) != 32:
        raise AssertionError(f"Reference has {len(digits)} detected tooth digits, expected 32")
    for y in (431, 497):
        for x in TOOTH_X:
            if not any(abs(x - px) <= 3 and abs(y - py) <= 2 for px, py in digits):
                raise AssertionError(f"No printed tooth digit at ({x}, {y})")


def assert_marks(reference: Image.Image, output: Image.Image) -> None:
    for index, (x, y) in enumerate(VOLUMES + EXAMS):
        box = (x + 3, y + 3, x + 16, y + 16)
        changed = ImageChops.difference(reference.crop(box), output.crop(box)).getbbox() is not None
        if changed != (index in SELECTED_BOXES):
            raise AssertionError(f"Checkbox {index} has the wrong rendered state")
    for index, (x, y) in enumerate((x, y) for y in (431, 497) for x in TOOTH_X):
        box = (x - 14, y - 14, x + 14, y + 14)
        changed = ImageChops.difference(reference.crop(box), output.crop(box)).getbbox() is not None
        if changed != (index in SELECTED_TEETH):
            raise AssertionError(f"Tooth position {index} has the wrong rendered state")


def assert_golden(output: Image.Image, page: int) -> None:
    golden = Image.open(Path(__file__).parent / f"typical-page{page}.png").convert("RGB")
    if golden.size != output.size:
        raise AssertionError(f"Page {page}: golden raster size changed")
    difference = ImageChops.difference(golden, output).convert("L")
    changed = sum(difference.histogram()[25:])
    if changed / (output.width * output.height) > 0.002:
        raise AssertionError(f"Page {page}: golden raster drift ({changed} pixels)")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("reference", type=Path)
    parser.add_argument("generated", type=Path)
    args = parser.parse_args()
    with TemporaryDirectory(prefix="kolibrix-layout-") as temporary:
        directory = Path(temporary)
        source = render(args.reference, directory / "source")
        result = render(args.generated, directory / "result")
        for page, (blank, filled) in enumerate(zip(source, result), start=1):
            assert_static_matches(blank, filled, page)
            assert_golden(filled, page)
        assert_geometry_from_reference(source[0])
        assert_marks(source[0], result[0])
    logging.info("Two A5 pages match the reference outside all editable regions; marks correspond")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    main()
