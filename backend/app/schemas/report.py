from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ReportStatus = Literal["pending", "in_progress", "resolved", "rejected"]


class BoundingBoxInput(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectionCreate(BaseModel):
    class_name: str = Field(max_length=50)
    confidence: float = Field(ge=0.0, le=1.0)
    bounding_box: BoundingBoxInput


class ReportCreate(BaseModel):
    image_url: str = Field(min_length=1, max_length=500)
    latitude: float | None = Field(default=None, ge=-90.0, le=90.0)
    longitude: float | None = Field(default=None, ge=-180.0, le=180.0)
    damage_type: str = Field(default="pending_detection", max_length=50)
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    detections: list[DetectionCreate] = Field(default_factory=list)


class DetectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    class_name: str
    confidence: float
    bounding_box: dict


class StatusHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    old_status: str
    new_status: str
    updated_at: datetime


class ReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    image_url: str
    latitude: float | None
    longitude: float | None
    damage_type: str
    confidence: float | None
    status: str
    created_at: datetime
    detections: list[DetectionOut] = []
    status_history: list[StatusHistoryOut] = []


class ReportStatsResponse(BaseModel):
    total: int
    pending: int
    in_progress: int
    resolved: int
    rejected: int


class StatusUpdateRequest(BaseModel):
    status: ReportStatus
