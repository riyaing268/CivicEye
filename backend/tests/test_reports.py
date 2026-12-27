from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models.user import User


@pytest.fixture()
def report_client() -> Generator[tuple[TestClient, sessionmaker], None, None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    def override_get_db() -> Generator[Session, None, None]:
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client, TestingSession
    app.dependency_overrides.clear()


def _register_and_login(client: TestClient, email: str, password: str = "password123") -> str:
    client.post(
        "/api/v1/auth/register",
        json={"name": email.split("@")[0], "email": email, "password": password},
    )
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return res.json()["access_token"]


def test_citizen_report_lifecycle_and_admin_update(
    report_client: tuple[TestClient, sessionmaker],
) -> None:
    client, TestingSession = report_client

    citizen_token = _register_and_login(client, "citizen1@example.com")
    other_token = _register_and_login(client, "citizen2@example.com")

    # Submit report with 1 detection and GPS coords
    create_res = client.post(
        "/api/v1/reports",
        headers={"Authorization": f"Bearer {citizen_token}"},
        json={
            "image_url": "/uploads/test.jpg",
            "latitude": 18.5204,
            "longitude": 73.8567,
            "damage_type": "pending_detection",
            "detections": [
                {
                    "class_name": "D40",
                    "confidence": 0.91,
                    "bounding_box": {"x1": 10, "y1": 20, "x2": 100, "y2": 80},
                }
            ],
        },
    )
    assert create_res.status_code == 201
    report = create_res.json()
    report_id = report["id"]
    assert report["damage_type"] == "D40"
    assert report["confidence"] == 0.91
    assert report["status"] == "pending"
    assert len(report["detections"]) == 1
    assert len(report["status_history"]) == 1

    # Citizen sees their report and stats
    my_reports = client.get(
        "/api/v1/reports/my", headers={"Authorization": f"Bearer {citizen_token}"}
    )
    assert my_reports.status_code == 200
    assert len(my_reports.json()) == 1

    my_stats = client.get(
        "/api/v1/reports/my/stats", headers={"Authorization": f"Bearer {citizen_token}"}
    )
    assert my_stats.status_code == 200
    assert my_stats.json() == {
        "total": 1,
        "pending": 1,
        "in_progress": 0,
        "resolved": 0,
        "rejected": 0,
    }

    # Another citizen cannot view this report
    forbidden = client.get(
        f"/api/v1/reports/{report_id}", headers={"Authorization": f"Bearer {other_token}"}
    )
    assert forbidden.status_code == 403

    # Create admin and update report status
    with TestingSession() as db:
        db.add(
            User(
                name="Admin",
                email="admin@example.com",
                password_hash=hash_password("adminpass123"),
                role="admin",
            )
        )
        db.commit()

    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "adminpass123"},
    ).json()["access_token"]

    all_reports = client.get(
        "/api/v1/reports?status=pending&damage_type=D40",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert all_reports.status_code == 200
    assert len(all_reports.json()) == 1

    patch_res = client.patch(
        f"/api/v1/reports/{report_id}/status",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"status": "resolved"},
    )
    assert patch_res.status_code == 200
    updated = patch_res.json()
    assert updated["status"] == "resolved"
    assert len(updated["status_history"]) == 2
    assert updated["status_history"][-1]["old_status"] == "pending"
    assert updated["status_history"][-1]["new_status"] == "resolved"
