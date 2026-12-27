from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import get_settings
from app.db.session import check_db_connection
from app.schemas.health import ComponentStatus, HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="Service health check")
def health_check() -> HealthResponse:
    """Return service health metadata and current component readiness."""
    settings = get_settings()
    db_ok = check_db_connection()
    upload_dir_exists = settings.upload_path.exists() and settings.upload_path.is_dir()
    ai_model_loaded = settings.yolo_model_file.exists() and settings.yolo_model_file.is_file()

    return HealthResponse(
        status="ok" if db_ok else "degraded",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc),
        components=ComponentStatus(
            database_connected=db_ok,
            upload_dir_exists=upload_dir_exists,
            ai_model_loaded=ai_model_loaded,
            ai_demo_mode=settings.ai_demo_mode,
        ),
    )
