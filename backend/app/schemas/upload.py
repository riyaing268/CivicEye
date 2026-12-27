from pydantic import BaseModel, Field


class UploadResponse(BaseModel):
    filename: str = Field(description="Server-generated unique filename")
    original_filename: str = Field(description="Sanitized original filename")
    content_type: str
    size_bytes: int
    width: int
    height: int
    url: str = Field(description="Relative URL path to access the uploaded image")
