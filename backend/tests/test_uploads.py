import io
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

from app.core.config import get_settings
from app.main import app

client = TestClient(app)


def _make_image_bytes(fmt: str = "PNG", size: tuple[int, int] = (32, 24)) -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", size, color=(30, 64, 175))
    img.save(buf, format=fmt)
    return buf.getvalue()


def test_upload_valid_png(monkeypatch, tmp_path: Path) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "upload_dir", str(tmp_path))

    image_bytes = _make_image_bytes("PNG", (64, 48))
    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("road.png", image_bytes, "image/png")},
    )
    assert response.status_code == 201
    payload = response.json()
    assert payload["width"] == 64
    assert payload["height"] == 48
    assert payload["content_type"] == "image/png"
    assert payload["url"].startswith("/uploads/")
    assert (tmp_path / payload["filename"]).exists()


def test_upload_rejects_unsupported_extension() -> None:
    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert response.status_code == 400
    assert response.json()["error"] is True


def test_upload_rejects_spoofed_image() -> None:
    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("fake.jpg", b"not actually a jpeg", "image/jpeg")},
    )
    assert response.status_code == 400
    assert "Invalid or corrupted" in response.json()["detail"]


def test_upload_rejects_oversized_file(monkeypatch) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "max_upload_size_mb", 0)

    image_bytes = _make_image_bytes("JPEG", (16, 16))
    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("big.jpg", image_bytes, "image/jpeg")},
    )
    assert response.status_code == 413
