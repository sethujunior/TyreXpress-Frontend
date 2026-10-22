from pathlib import Path

from PIL import Image


PROJECT_ROOT = Path(__file__).resolve().parents[1]
ORIGINALS_ROOT = PROJECT_ROOT / "src" / "assets" / "originals"
IMAGE_ROOT = PROJECT_ROOT / "src" / "assets" / "images"
OUTPUT_DIRECTORIES = {"rims": "rim", "tyres": "tyres"}
SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
CANVAS_SIZE = 800


def find_text_band_top(image: Image.Image) -> int | None:
    grayscale = image.convert("L")
    width, height = grayscale.size
    first_scan_row = int(height * 0.80)
    row_threshold = max(8, int(width * 0.035))
    active_rows: list[int] = []

    for y in range(first_scan_row, height):
        dark_pixels = sum(grayscale.getpixel((x, y)) < 70 for x in range(width))
        if dark_pixels >= row_threshold:
            active_rows.append(y)

    if len(active_rows) < 4:
        return None

    return active_rows[0]


def trim_to_product(image: Image.Image) -> Image.Image:
    rgb = image.convert("RGB")
    bounds = rgb.convert("L").point(lambda value: 255 if value < 232 else 0).getbbox()

    if bounds is None:
        raise ValueError("No visible product pixels found")

    left, top, right, bottom = bounds
    padding = max(8, int(max(right - left, bottom - top) * 0.05))
    left = max(0, left - padding)
    top = max(0, top - padding)
    right = min(rgb.width, right + padding)
    bottom = min(rgb.height, bottom + padding)
    return rgb.crop((left, top, right, bottom))


def make_square_image(image: Image.Image) -> Image.Image:
    target_size = int(CANVAS_SIZE * 0.88)
    scale = min(target_size / image.width, target_size / image.height)
    dimensions = (round(image.width * scale), round(image.height * scale))
    image = image.resize(dimensions, Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (CANVAS_SIZE, CANVAS_SIZE), "white")
    position = ((CANVAS_SIZE - image.width) // 2, (CANVAS_SIZE - image.height) // 2)
    canvas.paste(image, position)
    return canvas


def clean_image(source: Path, destination: Path) -> bool:
    with Image.open(source) as original:
        image = original.convert("RGB")
        text_band_top = find_text_band_top(image)
        if text_band_top is not None:
            crop_bottom = max(int(image.height * 0.68), text_band_top - int(image.height * 0.055))
            image = image.crop((0, 0, image.width, crop_bottom))
            print(f"Cropped lower text band from {source.name} at y={crop_bottom}")
        else:
            print(f"No lower text band detected in {source.name}; kept the full image")

        cleaned = make_square_image(trim_to_product(image))
        destination.parent.mkdir(parents=True, exist_ok=True)
        cleaned.save(destination, format="WEBP", quality=92, method=6)

        needs_review = text_band_top is not None and text_band_top < int(original.height * 0.76)
        if needs_review:
            print(f"MANUAL REVIEW: possible text/photo overlap in {source}")
        return needs_review


def main() -> None:
    review_files: list[Path] = []
    processed = 0

    for source_category, output_category in OUTPUT_DIRECTORIES.items():
        source_directory = ORIGINALS_ROOT / source_category
        if not source_directory.exists():
            continue

        for source in sorted(source_directory.iterdir()):
            if not source.is_file() or source.suffix.lower() not in SUPPORTED_EXTENSIONS:
                continue

            destination = IMAGE_ROOT / output_category / f"{source.stem}.webp"
            if clean_image(source, destination):
                review_files.append(source)
            processed += 1

    if processed == 0:
        raise FileNotFoundError(
            f"No supported product images found under {ORIGINALS_ROOT / 'tyres'} "
            f"or {ORIGINALS_ROOT / 'rims'}"
        )

    print(f"Created {processed} clean product image(s).")
    if review_files:
        print("Images needing manual crop review:")
        for source in review_files:
            print(f"  - {source.relative_to(PROJECT_ROOT)}")
    else:
        print("No possible text/photo overlaps were detected.")


if __name__ == "__main__":
    main()
