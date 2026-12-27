"""Train a YOLO road-damage detection model on the prepared RDD2022 dataset.

Usage:
    python ml/scripts/train_yolo.py `
        --data ml/data/processed/data.yaml `
        --model yolov8n.pt `
        --epochs 50 `
        --imgsz 640 `
        --batch 16
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train YOLO on RDD2022 dataset.")
    parser.add_argument(
        "--data",
        type=Path,
        default=Path("ml/data/processed/data.yaml"),
        help="Path to YOLO data.yaml generated in Phase 5.",
    )
    parser.add_argument(
        "--model",
        type=str,
        default="yolov8n.pt",
        help="Base pretrained YOLO checkpoint (e.g., yolov8n.pt, yolov8s.pt, yolo11n.pt).",
    )
    parser.add_argument("--epochs", type=int, default=50)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--batch", type=int, default=16)
    parser.add_argument("--device", type=str, default="", help="Device: '', 'cpu', '0', etc.")
    parser.add_argument("--project", type=Path, default=Path("ml/runs"))
    parser.add_argument("--name", type=str, default="civiceye_rdd2022")
    parser.add_argument(
        "--export-best",
        type=Path,
        default=Path("ml/models/best.pt"),
        help="Destination path to copy best.pt after training finishes.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.data.exists():
        raise FileNotFoundError(
            f"Dataset config not found at '{args.data}'. Run Phase 5 prepare_yolo_dataset.py first."
        )

    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise SystemExit(
            "Missing dependency 'ultralytics'. Install it with: pip install ultralytics"
        ) from exc

    model = YOLO(args.model)
    train_kwargs: dict = {
        "data": str(args.data),
        "epochs": args.epochs,
        "imgsz": args.imgsz,
        "batch": args.batch,
        "project": str(args.project),
        "name": args.name,
        "exist_ok": True,
    }
    if args.device:
        train_kwargs["device"] = args.device

    results = model.train(**train_kwargs)

    save_dir = Path(results.save_dir)
    best_weights = save_dir / "weights" / "best.pt"
    if best_weights.exists() and args.export_best is not None:
        args.export_best.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(best_weights, args.export_best)
        print(f"Exported best weights to: {args.export_best}")
    else:
        print(f"Training finished. Check outputs under: {save_dir}")


if __name__ == "__main__":
    main()
