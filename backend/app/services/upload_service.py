import io
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings
from app.schemas.upload import UploadResponse

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_PIL_FORMATS = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}


async def save_validated_image(file: UploadFile) -> UploadResponse:
    """Validate an uploaded file is a safe, supported image and save it to disk."""
    settings = get_settings()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024

    raw_name = Path(file.filename or "").name
    ext = Path(raw_name).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext or 'none'}'. Allowed: JPG, JPEG, PNG, WEBP.",
        )

    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported content type '{file.content_type}'. Allowed: image/jpeg, image/png, image/webp.",
        )

    # Read up to max_bytes + 1 so we detect oversized files without buffering unbounded data.
    data = await file.read(max_bytes + 1)
    if len(data) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {settings.max_upload_size_mb} MB.",
        )

    # Verify actual image bytes with Pillow so spoofed extensions are rejected.
    try:
        with Image.open(io.BytesIO(data)) as img:
            img.verify()
        with Image.open(io.BytesIO(data)) as img:
            pil_format = (img.format or "").upper()
            width, height = img.size
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or corrupted image file.",
        ) from exc

    if pil_format not in ALLOWED_PIL_FORMATS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format '{pil_format or 'unknown'}'. Allowed: JPEG, PNG, WEBP.",
        )

    safe_ext = ALLOWED_PIL_FORMATS[pil_format]
    unique_filename = f"{uuid.uuid4().hex}{safe_ext}"

    upload_dir = settings.upload_path
    upload_dir.mkdir(parents=True, exist_ok=True)
    destination = upload_dir / unique_filename
    destination.write_bytes(data)

    return UploadResponse(
        filename=unique_filename,
        original_filename=raw_name,
        content_type=f"image/{pil_format.lower()}",
        size_bytes=len(data),
        width=width,
        height=height,
        url=f"/uploads/{unique_filename}",
    )
