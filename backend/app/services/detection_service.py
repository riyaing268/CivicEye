import logging
from pathlib import Path
from typing import Any

from app.core.config import get_settings
from app.schemas.detection import (
    DAMAGE_CLASS_LABELS,
    BoundingBox,
    DetectionItem,
    DetectionStatusResponse,
)

logger = logging.getLogger("civiceye.detection")


class RoadDamageDetector:
    """Modular YOLO inference wrapper kept separate from FastAPI route handlers.

    If trained weights are not available or ultralytics is not installed, this
    service stays in a clearly labelled demo mode and NEVER fabricates fake
    predictions or confidence scores.
    """

    def __init__(self) -> None:
        self._model: Any = None
        self._loaded_path: Path | None = None

    def _try_load_model(self) -> bool:
        settings = get_settings()
        model_path = settings.yolo_model_file

        if self._model is not None and self._loaded_path == model_path:
            return True

        if not model_path.exists() or not model_path.is_file():
            return False

        try:
            from ultralytics import YOLO
        except ImportError:
            logger.warning(
                "YOLO weights found at %s, but 'ultralytics' is not installed.", model_path
            )
            return False

        try:
            self._model = YOLO(str(model_path))
            self._loaded_path = model_path
            logger.info("Loaded YOLO model from %s", model_path)
            return True
        except Exception as exc:
            logger.exception("Failed to load YOLO model from %s: %s", model_path, exc)
            self._model = None
            self._loaded_path = None
            return False

    def get_status(self) -> DetectionStatusResponse:
        settings = get_settings()
        model_path = settings.yolo_model_file
        exists = model_path.exists() and model_path.is_file()
        loaded = self._try_load_model() if exists else False

        if loaded:
            message = "Trained YOLO model is loaded and ready for real inference."
        elif exists:
            message = (
                "Model weights file exists, but could not be loaded (check ultralytics installation). "
                "Running in labelled demo mode with no fake predictions."
            )
        else:
            message = (
                "No trained YOLO model found at the configured path. "
                "Running in clearly labelled demo mode — no fake predictions are returned."
            )

        return DetectionStatusResponse(
            model_path=str(model_path),
            model_file_exists=exists,
            model_loaded=loaded,
            demo_mode=not loaded,
            classes=DAMAGE_CLASS_LABELS,
            message=message,
        )

    def predict(self, image_path: Path, conf: float = 0.25) -> tuple[bool, list[DetectionItem], str]:
        """Run detection on an image path.

        Returns (model_loaded, detections, status_message).
        When no model is loaded, returns (False, [], explanatory_message).
        """
        if not self._try_load_model():
            return (
                False,
                [],
                "DEMO MODE (no trained model loaded): Place trained RDD2022 YOLO weights at "
                f"'{get_settings().yolo_model_path}' to enable real road damage detection. "
                "No fake detections were generated.",
            )

        results = self._model.predict(source=str(image_path), conf=conf, verbose=False)
        result = results[0]
        names = getattr(self._model, "names", {})

        detections: list[DetectionItem] = []
        for box in result.boxes:
            cls_id = int(box.cls.item())
            cls_name = names.get(cls_id, str(cls_id)) if isinstance(names, dict) else str(cls_id)
            label = DAMAGE_CLASS_LABELS.get(cls_name, cls_name)
            x1, y1, x2, y2 = [round(float(v), 2) for v in box.xyxy[0].tolist()]
            detections.append(
                DetectionItem(
                    class_name=cls_name,
                    label=label,
                    confidence=round(float(box.conf.item()), 4),
                    bounding_box=BoundingBox(x1=x1, y1=y1, x2=x2, y2=y2),
                )
            )

        msg = (
            f"Detected {len(detections)} road damage region(s)."
            if detections
            else "No road damage detected above the confidence threshold."
        )
        return True, detections, msg


detector = RoadDamageDetector()
