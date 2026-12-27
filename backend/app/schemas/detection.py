from pydantic import BaseModel, Field


DAMAGE_CLASS_LABELS: dict[str, str] = {
    "D00": "Longitudinal Crack",
    "D10": "Transverse Crack",
    "D20": "Alligator Crack",
    "D40": "Pothole",
}


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectionItem(BaseModel):
    class_name: str = Field(description="RDD2022 class code (e.g., D00, D10, D20, D40)")
    label: str = Field(description="Human-readable damage name")
    confidence: float = Field(ge=0.0, le=1.0)
    bounding_box: BoundingBox


class DetectionStatusResponse(BaseModel):
    model_path: str
    model_file_exists: bool
    model_loaded: bool
    demo_mode: bool
    classes: dict[str, str]
    message: str


class DetectionResponse(BaseModel):
    image_url: str
    image_filename: str
    image_width: int
    image_height: int
    model_loaded: bool
    demo_mode: bool
    confidence_threshold: float
    detections: list[DetectionItem]
    message: str
