from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ComponentStatus(BaseModel):
    database_connected: bool
    upload_dir_exists: bool
    ai_model_loaded: bool
    ai_demo_mode: bool


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    service: str
    version: str
    environment: str
    timestamp: datetime = Field(description="Current UTC timestamp")
    components: ComponentStatus
