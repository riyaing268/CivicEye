"""Convert RDD2022 Pascal VOC XML annotations to YOLO format and split into train/val/test.

Usage:
    python ml/scripts/prepare_yolo_dataset.py `
        --input-dir ml/data/raw `
        --output-dir ml/data/processed `
        --train-ratio 0.7 --val-ratio 0.2 --test-ratio 0.1 --seed 42
"""

from __future__ import annotations

import argparse
import random
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

CLASS_TO_ID = {
    "D00": 0,  # Longitudinal Crack
    "D10": 1,  # Transverse Crack
    "D20": 2,  # Alligator Crack
    "D40": 3,  # Pothole
}

IMAGE_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp")


def find_matching_image(xml_path: Path, filename_hint: str | None) -> Path | None:
    """Locate the image file corresponding to a VOC XML annotation."""
    candidates: list[Path] = []
    # Standard RDD2022 layout: .../annotations/xmls/X.xml -> .../images/X.jpg
    if xml_path.parent.name == "xmls" and xml_path.parent.parent.name == "annotations":
        images_dir = xml_path.parent.parent.parent / "images"
        if filename_hint:
            candidates.append(images_dir / filename_hint)
        for ext in IMAGE_EXTENSIONS:
            candidates.append(images_dir / f"{xml_path.stem}{ext}")

    # Same directory fallback
    if filename_hint:
        candidates.append(xml_path.parent / filename_hint)
    for ext in IMAGE_EXTENSIONS:
        candidates.append(xml_path.parent / f"{xml_path.stem}{ext}")

    for candidate in candidates:
        if candidate.exists() and candidate.is_file():
            return candidate
    return None


def voc_to_yolo_lines(xml_path: Path) -> tuple[str | None, list[str]]:
    """Convert target-class boxes in a Pascal VOC XML file to YOLO txt lines."""
    tree = ET.parse(xml_path)
    root = tree.getroot()

    filename_el = root.find("filename")
    filename_hint = filename_el.text.strip() if filename_el is not None and filename_el.text else None

    size_el = root.find("size")
    if size_el is None:
        return filename_hint, []

    img_w = float(size_el.findtext("width", default="0"))
    img_h = float(size_el.findtext("height", default="0"))
    if img_w <= 0 or img_h <= 0:
        return filename_hint, []

    lines: list[str] = []
    for obj in root.findall("object"):
        cls_name = obj.findtext("name", default="").strip()
        if cls_name not in CLASS_TO_ID:
            continue

        bndbox = obj.find("bndbox")
        if bndbox is None:
            continue

        xmin = max(0.0, min(img_w, float(bndbox.findtext("xmin", default="0"))))
        ymin = max(0.0, min(img_h, float(bndbox.findtext("ymin", default="0"))))
        xmax = max(0.0, min(img_w, float(bndbox.findtext("xmax", default="0"))))
        ymax = max(0.0, min(img_h, float(bndbox.findtext("ymax", default="0"))))

        box_w = xmax - xmin
        box_h = ymax - ymin
        if box_w <= 1.0 or box_h <= 1.0:
            continue

        x_center = (xmin + xmax) / 2.0 / img_w
        y_center = (ymin + ymax) / 2.0 / img_h
        norm_w = box_w / img_w
        norm_h = box_h / img_h

        class_id = CLASS_TO_ID[cls_name]
        lines.append(f"{class_id} {x_center:.6f} {y_center:.6f} {norm_w:.6f} {norm_h:.6f}")

    return filename_hint, lines


def write_data_yaml(output_dir: Path) -> Path:
    yaml_path = output_dir / "data.yaml"
    content = (
        f"path: {output_dir.resolve().as_posix()}\n"
        "train: images/train\n"
        "val: images/val\n"
        "test: images/test\n\n"
        "names:\n"
        "  0: D00  # Longitudinal Crack\n"
        "  1: D10  # Transverse Crack\n"
        "  2: D20  # Alligator Crack\n"
        "  3: D40  # Pothole\n"
    )
    yaml_path.write_text(content, encoding="utf-8")
    return yaml_path


def prepare_dataset(
    input_dir: Path,
    output_dir: Path,
    train_ratio: float,
    val_ratio: float,
    test_ratio: float,
    seed: int,
    keep_empty: bool = False,
) -> dict[str, int]:
    total_ratio = train_ratio + val_ratio + test_ratio
    if abs(total_ratio - 1.0) > 1e-6:
        raise ValueError(f"Split ratios must sum to 1.0, got {total_ratio:.4f}")

    xml_files = sorted(input_dir.rglob("*.xml"))
    samples: list[tuple[Path, list[str], str]] = []

    skipped_missing_image = 0
    skipped_empty = 0

    for idx, xml_path in enumerate(xml_files):
        filename_hint, lines = voc_to_yolo_lines(xml_path)
        if not lines and not keep_empty:
            skipped_empty += 1
            continue

        img_path = find_matching_image(xml_path, filename_hint)
        if img_path is None:
            skipped_missing_image += 1
            continue

        # Include country/parent prefix to avoid filename collisions across RDD2022 subsets.
        prefix = xml_path.stem
        unique_stem = f"{idx:06d}_{prefix}"
        samples.append((img_path, lines, unique_stem))

    rng = random.Random(seed)
    rng.shuffle(samples)

    n = len(samples)
    train_end = int(n * train_ratio)
    val_end = train_end + int(n * val_ratio)

    splits = {
        "train": samples[:train_end],
        "val": samples[train_end:val_end],
        "test": samples[val_end:],
    }

    for split_name, split_samples in splits.items():
        img_dir = output_dir / "images" / split_name
        lbl_dir = output_dir / "labels" / split_name
        img_dir.mkdir(parents=True, exist_ok=True)
        lbl_dir.mkdir(parents=True, exist_ok=True)

        for img_path, lines, unique_stem in split_samples:
            dest_img = img_dir / f"{unique_stem}{img_path.suffix.lower()}"
            dest_lbl = lbl_dir / f"{unique_stem}.txt"
            shutil.copy2(img_path, dest_img)
            dest_lbl.write_text("\n".join(lines), encoding="utf-8")

    write_data_yaml(output_dir)

    return {
        "total_xml_scanned": len(xml_files),
        "train": len(splits["train"]),
        "val": len(splits["val"]),
        "test": len(splits["test"]),
        "skipped_empty": skipped_empty,
        "skipped_missing_image": skipped_missing_image,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare RDD2022 dataset in YOLO format.")
    parser.add_argument("--input-dir", type=Path, default=Path("ml/data/raw"))
    parser.add_argument("--output-dir", type=Path, default=Path("ml/data/processed"))
    parser.add_argument("--train-ratio", type=float, default=0.7)
    parser.add_argument("--val-ratio", type=float, default=0.2)
    parser.add_argument("--test-ratio", type=float, default=0.1)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument(
        "--keep-empty",
        action="store_true",
        help="Keep background images with no target-class bounding boxes.",
    )
    args = parser.parse_args()

    stats = prepare_dataset(
        input_dir=args.input_dir,
        output_dir=args.output_dir,
        train_ratio=args.train_ratio,
        val_ratio=args.val_ratio,
        test_ratio=args.test_ratio,
        seed=args.seed,
        keep_empty=args.keep_empty,
    )
    print("Dataset preparation complete:")
    for key, value in stats.items():
        print(f"  {key}: {value}")
    print(f"  data_yaml: {args.output_dir / 'data.yaml'}")


if __name__ == "__main__":
    main()
