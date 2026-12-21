"""Compare a synthetic referral PDF to the supplied blank A5 artwork.

Requires Poppler's pdftoppm and Pillow. Run with the reference and generated PDF.
"""

from __future__ import annotations

import argparse
import logging
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops, ImageDraw


H = 595.2756  # page height in pt; the template is rasterised at 2 px/pt
NAURIZBAY = ([(26.0, y) for y in (356.5, 345.0, 334.0, 322.5, 311.0, 300.0, 278.5, 267.0, 249.0, 217.0, 205.5, 194.0, 183.0)]
             + [(26.8, y) for y in (151.0, 140.0, 128.5, 117.0, 106.0, 94.5, 70.5, 59.0, 48.0, 36.5, 25.0, 14.0)])
MANAS = ([(236.2, y) for y in (356.5, 345.0, 334.0, 322.5, 311.0, 287.5, 276.0, 264.5, 253.5, 220.5, 209.0)]
         + [(236.8, y) for y in (183.5, 172.0, 160.5, 149.5, 138.0, 126.5)])
TOOTH_X_PT = (68.5, 86.0, 103.5, 121.0, 138.2, 155.5, 173.2, 189.8,
              228.0, 246.2, 263.5, 281.2, 298.8, 316.0, 333.2, 350.8)
TOOTH_Y_PT = (466.0, 437.0)


def px(x: float, y: float) -> tuple[int, int]:
    return round(x * 2), round((H - y) * 2)


BOXES = [px(x, y) for x, y in NAURIZBAY + MANAS]
TOOTH_CENTERS = [px(x, y) for y in TOOTH_Y_PT for x in TOOTH_X_PT]
SELECTED_BOXES = {0, 2, 19}  # Naurizbay: opg, one jaw, Diagnocat (typical fixture)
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
        for x, y in BOXES:
            draw.rectangle((x - 10, y - 10, x + 10, y + 10), fill=255)
        for x, y in TOOTH_CENTERS:
            draw.rectangle((x - 19, y - 19, x + 19, y + 19), fill=255)
    else:
        for x0, x1 in ((38, 390), (450, 802)):
            draw.rectangle((x0, 255, x1, 400), fill=255)  # name + phone entry areas
    return mask


def assert_static_matches(reference: Image.Image, output: Image.Image, page: int) -> None:
    if reference.size != output.size or reference.size != (840, 1191):
        raise AssertionError(f"Page {page}: incorrect raster dimensions {reference.size}")
    difference = ImageChops.difference(reference, output)
    difference.paste((0, 0, 0), mask=dynamic_mask(page, reference.size))
    if difference.getbbox() is not None:
        raise AssertionError(f"Page {page}: artwork changed outside editable regions")


def assert_marks(reference: Image.Image, output: Image.Image) -> None:
    for index, (x, y) in enumerate(BOXES):
        box = (x - 6, y - 6, x + 6, y + 6)
        changed = ImageChops.difference(reference.crop(box), output.crop(box)).getbbox() is not None
        if changed != (index in SELECTED_BOXES):
            raise AssertionError(f"Checkbox {index} has the wrong rendered state")
    for index, (x, y) in enumerate(TOOTH_CENTERS):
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
        assert_marks(source[0], result[0])
    logging.info("Two A5 pages match the reference outside all editable regions; marks correspond")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    main()
