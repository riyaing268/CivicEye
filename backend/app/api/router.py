from fastapi import APIRouter

from app.api.routes.auth import router as auth_router
from app.api.routes.detection import router as detection_router
from app.api.routes.health import router as health_router
from app.api.routes.reports import router as reports_router
from app.api.routes.uploads import router as uploads_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(uploads_router)
api_router.include_router(detection_router)
api_router.include_router(auth_router)
api_router.include_router(reports_router)
