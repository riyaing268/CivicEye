import io
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

from app.core.config import get_settings
from app.main import app

client = TestClient(app)


def _make_png_bytes(size: tuple[int, int] = (64, 48)) -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", size, color=(15, 23, 42))
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_detection_status_reports_demo_mode_without_weights(monkeypatch, tmp_path: Path) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "yolo_model_path", str(tmp_path / "missing_best.pt"))

    response = client.get("/api/v1/detection/status")
    assert response.status_code == 200
    payload = response.json()
    assert payload["model_file_exists"] is False
    assert payload["model_loaded"] is False
    assert payload["demo_mode"] is True
    assert set(payload["classes"].keys()) == {"D00", "D10", "D20", "D40"}


def test_predict_returns_labelled_demo_mode_with_no_fake_boxes(
    monkeypatch, tmp_path: Path
) -> None:
    settings = get_settings()
    monkeypatch.setattr(settings, "upload_dir", str(tmp_path / "uploads"))
    monkeypatch.setattr(settings, "yolo_model_path", str(tmp_path / "missing_best.pt"))

    response = client.post(
        "/api/v1/detection/predict?conf=0.3",
        files={"file": ("sample.png", _make_png_bytes(), "image/png")},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["model_loaded"] is False
    assert payload["demo_mode"] is True
    assert payload["detections"] == []
    assert payload["confidence_threshold"] == 0.3
    assert "DEMO MODE" in payload["message"]
    assert payload["image_url"].startswith("/uploads/")


def test_predict_rejects_invalid_image() -> None:
    response = client.post(
        "/api/v1/detection/predict",
        files={"file": ("bad.txt", b"not an image", "text/plain")},
    )
    assert response.status_code == 400
