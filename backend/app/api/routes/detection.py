from fastapi import APIRouter, File, Query, UploadFile

from app.core.config import get_settings
from app.schemas.detection import DetectionResponse, DetectionStatusResponse
from app.services.detection_service import detector
from app.services.upload_service import save_validated_image

router = APIRouter(prefix="/detection", tags=["AI Detection"])


@router.get(
    "/status",
    response_model=DetectionStatusResponse,
    summary="Check AI model readiness and demo mode status",
)
def detection_status() -> DetectionStatusResponse:
    return detector.get_status()


@router.post(
    "/predict",
    response_model=DetectionResponse,
    summary="Upload a road image and run damage detection",
)
async def predict_damage(
    file: UploadFile = File(...),
    conf: float = Query(default=0.25, ge=0.05, le=0.95, description="Confidence threshold"),
) -> DetectionResponse:
    """Validate and save an uploaded image, then run the modular YOLO detector.

    If trained weights are not available, returns clearly labelled demo mode with
    an empty detections list instead of fabricating predictions.
    """
    uploaded = await save_validated_image(file)
    image_path = get_settings().upload_path / uploaded.filename
    model_loaded, detections, message = detector.predict(image_path=image_path, conf=conf)

    return DetectionResponse(
        image_url=uploaded.url,
        image_filename=uploaded.filename,
        image_width=uploaded.width,
        image_height=uploaded.height,
        model_loaded=model_loaded,
        demo_mode=not model_loaded,
        confidence_threshold=conf,
        detections=detections,
        message=message,
    )
