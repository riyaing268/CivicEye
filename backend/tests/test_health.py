from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root_endpoint() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert "CivicEye API" in payload["message"]
    assert payload["health"] == "/api/v1/health"


def test_health_endpoint() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["service"] == "CivicEye API"
    assert payload["version"] == "0.1.0"
    assert "timestamp" in payload
    assert payload["components"]["ai_model_loaded"] is False
    assert payload["components"]["ai_demo_mode"] is True


def test_not_found_error_format() -> None:
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    payload = response.json()
    assert payload["error"] is True
    assert payload["status_code"] == 404
    assert "detail" in payload
