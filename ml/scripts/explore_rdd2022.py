"""Explore an RDD2022 dataset directory in Pascal VOC XML format.

Usage:
    python ml/scripts/explore_rdd2022.py --input-dir ml/data/raw
"""

from __future__ import annotations

import argparse
import json
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path

TARGET_CLASSES = ("D00", "D10", "D20", "D40")
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def parse_voc_xml(xml_path: Path) -> tuple[str | None, int, int, list[str]]:
    """Return (filename, width, height, class_names) from a Pascal VOC XML file."""
    tree = ET.parse(xml_path)
    root = tree.getroot()

    filename_el = root.find("filename")
    filename = filename_el.text.strip() if filename_el is not None and filename_el.text else None

    size_el = root.find("size")
    width = int(size_el.findtext("width", default="0")) if size_el is not None else 0
    height = int(size_el.findtext("height", default="0")) if size_el is not None else 0

    classes: list[str] = []
    for obj in root.findall("object"):
        name = obj.findtext("name", default="").strip()
        if name:
            classes.append(name)

    return filename, width, height, classes


def explore_dataset(input_dir: Path, report_path: Path | None = None) -> dict:
    if not input_dir.exists():
        raise FileNotFoundError(f"Input directory does not exist: {input_dir}")

    xml_files = sorted(input_dir.rglob("*.xml"))
    image_files = sorted(
        p for p in input_dir.rglob("*") if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS
    )

    class_counts: Counter[str] = Counter()
    target_counts: Counter[str] = Counter()
    ignored_counts: Counter[str] = Counter()
    resolutions: Counter[str] = Counter()
    empty_xml_count = 0
    invalid_xml_count = 0

    for xml_path in xml_files:
        try:
            _, width, height, classes = parse_voc_xml(xml_path)
        except (ET.ParseError, ValueError):
            invalid_xml_count += 1
            continue

        if width > 0 and height > 0:
            resolutions[f"{width}x{height}"] += 1

        if not classes:
            empty_xml_count += 1
            continue

        for cls in classes:
            class_counts[cls] += 1
            if cls in TARGET_CLASSES:
                target_counts[cls] += 1
            else:
                ignored_counts[cls] += 1

    summary = {
        "input_dir": str(input_dir),
        "total_images_found": len(image_files),
        "total_xml_annotations": len(xml_files),
        "empty_annotations": empty_xml_count,
        "invalid_annotations": invalid_xml_count,
        "target_class_boxes": {cls: target_counts.get(cls, 0) for cls in TARGET_CLASSES},
        "total_target_boxes": sum(target_counts.values()),
        "ignored_class_boxes": dict(ignored_counts.most_common()),
        "top_resolutions": dict(resolutions.most_common(10)),
    }

    if report_path is not None:
        report_path.parent.mkdir(parents=True, exist_ok=True)
        report_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Explore RDD2022 Pascal VOC annotations.")
    parser.add_argument(
        "--input-dir",
        type=Path,
        default=Path("ml/data/raw"),
        help="Path to extracted RDD2022 dataset root.",
    )
    parser.add_argument(
        "--report",
        type=Path,
        default=Path("ml/data/exploration_summary.json"),
        help="Where to write the JSON summary report.",
    )
    args = parser.parse_args()

    summary = explore_dataset(args.input_dir, args.report)
    print(json.dumps(summary, indent=2))
    print(f"\nSaved summary report to: {args.report}")


if __name__ == "__main__":
    main()
