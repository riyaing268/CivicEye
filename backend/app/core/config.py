from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env file."""

    app_name: str = "CivicEye API"
    app_env: str = "development"
    app_version: str = "0.1.0"
    debug: bool = True
    api_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Security configuration (Phase 9 — override SECRET_KEY in backend/.env for production)
    secret_key: str = "dev-only-insecure-secret-change-in-env-before-deployment"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Database configuration (Phase 8: SQLite default for local dev; use PostgreSQL in prod)
    database_url: str = "sqlite:///./civiceye.db"

    # Storage & upload configuration (enforced in Phase 4)
    upload_dir: str = "uploads"
    max_upload_size_mb: int = 10

    # AI detection configuration (integrated in Phase 7)
    yolo_model_path: str = "../ml/models/best.pt"
    ai_demo_mode: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def upload_path(self) -> Path:
        return Path(self.upload_dir)

    @property
    def yolo_model_file(self) -> Path:
        return Path(self.yolo_model_path)


@lru_cache
def get_settings() -> Settings:
    return Settings()
