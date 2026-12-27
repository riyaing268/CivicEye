"""Run single-image road damage inference using trained YOLO weights.

Usage:
    python ml/scripts/predict_sample.py `
        --weights ml/models/best.pt `
        --image path/to/road.jpg `
        --conf 0.25 `
        --save-annotated ml/runs/sample_pred.jpg
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Predict road damage on a single image.")
    parser.add_argument("--weights", type=Path, default=Path("ml/models/best.pt"))
    parser.add_argument("--image", type=Path, required=True)
    parser.add_argument("--conf", type=float, default=0.25)
    parser.add_argument("--save-annotated", type=Path, default=None)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.weights.exists():
        raise FileNotFoundError(f"Weights not found at '{args.weights}'.")
    if not args.image.exists():
        raise FileNotFoundError(f"Image not found at '{args.image}'.")

    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise SystemExit(
            "Missing dependency 'ultralytics'. Install it with: pip install ultralytics"
        ) from exc

    model = YOLO(str(args.weights))
    results = model.predict(source=str(args.image), conf=args.conf, verbose=False)
    result = results[0]

    detections: list[dict] = []
    names = model.names
    for box in result.boxes:
        cls_id = int(box.cls.item())
        cls_name = names.get(cls_id, str(cls_id)) if isinstance(names, dict) else str(cls_id)
        x1, y1, x2, y2 = [round(float(v), 2) for v in box.xyxy[0].tolist()]
        detections.append(
            {
                "class_name": cls_name,
                "confidence": round(float(box.conf.item()), 4),
                "bounding_box": {"x1": x1, "y1": y1, "x2": x2, "y2": y2},
            }
        )

    print(json.dumps({"image": str(args.image), "detections": detections}, indent=2))

    if args.save_annotated is not None:
        args.save_annotated.parent.mkdir(parents=True, exist_ok=True)
        result.save(filename=str(args.save_annotated))
        print(f"Saved annotated image to: {args.save_annotated}")


if __name__ == "__main__":
    main()
