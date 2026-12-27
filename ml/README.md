# CivicEye ML Workspace

This directory holds scripts, dataset configuration, and artifacts for **RDD2022** road damage detection with **YOLO**.

## Structure

- `data/raw/` – Extract the downloaded RDD2022 dataset here (ignored by git).
- `data/processed/` – Output YOLO-formatted `images/`, `labels/`, and `data.yaml` (ignored by git).
- `models/` – Trained YOLO weights such as `best.pt` and `eval_metrics.json` (ignored by git).
- `scripts/` – Exploration, preprocessing, training, evaluation, and sample inference scripts.
- `data.yaml` – Template YOLO config for the 4 target classes.

## Target Classes (RDD2022)

| Class ID | Code | Damage Type |
|---|---|---|
| `0` | `D00` | Longitudinal Crack |
| `1` | `D10` | Transverse Crack |
| `2` | `D20` | Alligator Crack |
| `3` | `D40` | Pothole |

## Phase 5: Exploration & Preprocessing

1. Download RDD2022 from the official dataset release and extract it into `ml/data/raw/` (e.g., `ml/data/raw/India/train/images` and `ml/data/raw/India/train/annotations/xmls`).
2. Run exploration:
   ```powershell
   python ml/scripts/explore_rdd2022.py --input-dir ml/data/raw
   ```
3. Convert Pascal VOC XML annotations to normalized YOLO format and split (70/20/10):
   ```powershell
   python ml/scripts/prepare_yolo_dataset.py --input-dir ml/data/raw --output-dir ml/data/processed
   ```

## Phase 6: YOLO Training & Evaluation

> **Note:** Training YOLO requires `ultralytics` + PyTorch (GPU strongly recommended; Google Colab / Kaggle is a great free option). On local Windows machines, Python 3.11 or 3.12 usually has the smoothest PyTorch wheel compatibility.

1. Train the model (copies `best.pt` to `ml/models/best.pt`):
   ```powershell
   python ml/scripts/train_yolo.py --data ml/data/processed/data.yaml --model yolov8n.pt --epochs 50 --imgsz 640 --batch 16
   ```
2. Evaluate on `val` or `test` split (saves `ml/models/eval_metrics.json`):
   ```powershell
   python ml/scripts/evaluate_yolo.py --weights ml/models/best.pt --data ml/data/processed/data.yaml --split test
   ```
3. Test single-image prediction:
   ```powershell
   python ml/scripts/predict_sample.py --weights ml/models/best.pt --image path/to/road.jpg --save-annotated ml/runs/sample_pred.jpg
   ```
