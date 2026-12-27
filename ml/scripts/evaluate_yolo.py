"""Evaluate trained YOLO weights on the RDD2022 val or test split.

Usage:
    python ml/scripts/evaluate_yolo.py `
        --weights ml/models/best.pt `
        --data ml/data/processed/data.yaml `
        --split test
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Evaluate trained YOLO road-damage weights.")
    parser.add_argument("--weights", type=Path, default=Path("ml/models/best.pt"))
    parser.add_argument("--data", type=Path, default=Path("ml/data/processed/data.yaml"))
    parser.add_argument("--split", choices=("val", "test"), default="val")
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--device", type=str, default="")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("ml/models/eval_metrics.json"),
        help="Path to write JSON evaluation metrics.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.weights.exists():
        raise FileNotFoundError(
            f"Weights not found at '{args.weights}'. Train a model in Phase 6 first."
        )
    if not args.data.exists():
        raise FileNotFoundError(f"Dataset config not found at '{args.data}'.")

    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise SystemExit(
            "Missing dependency 'ultralytics'. Install it with: pip install ultralytics"
        ) from exc

    model = YOLO(str(args.weights))
    val_kwargs: dict = {
        "data": str(args.data),
        "split": args.split,
        "imgsz": args.imgsz,
    }
    if args.device:
        val_kwargs["device"] = args.device

    metrics = model.val(**val_kwargs)
    box = metrics.box

    names = model.names
    per_class_map50: dict[str, float] = {}
    if hasattr(box, "ap50") and box.ap50 is not None:
        for idx, ap in enumerate(box.ap50):
            label = names.get(idx, str(idx)) if isinstance(names, dict) else str(idx)
            per_class_map50[label] = round(float(ap), 4)

    report = {
        "weights": str(args.weights),
        "split": args.split,
        "precision": round(float(box.mp), 4),
        "recall": round(float(box.mr), 4),
        "mAP50": round(float(box.map50), 4),
        "mAP50_95": round(float(box.map), 4),
        "per_class_ap50": per_class_map50,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    print(f"\nSaved metrics to: {args.output}")


if __name__ == "__main__":
    main()
