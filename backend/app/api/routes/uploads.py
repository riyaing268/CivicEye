from fastapi import APIRouter, File, UploadFile, status

from app.schemas.upload import UploadResponse
from app.services.upload_service import save_validated_image

router = APIRouter(prefix="/uploads", tags=["Uploads"])


@router.post(
    "/image",
    response_model=UploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload and validate a road image",
)
async def upload_road_image(file: UploadFile = File(...)) -> UploadResponse:
    """Validate file type, size, and image integrity before saving."""
    return await save_validated_image(file)
