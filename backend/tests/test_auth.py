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
def auth_client() -> Generator[tuple[TestClient, sessionmaker], None, None]:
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


def test_register_login_and_me_flow(auth_client: tuple[TestClient, sessionmaker]) -> None:
    client, _ = auth_client

    reg = client.post(
        "/api/v1/auth/register",
        json={"name": "Priya Patel", "email": "Priya@Example.com", "password": "strongpassword123"},
    )
    assert reg.status_code == 201
    user_data = reg.json()
    assert user_data["email"] == "priya@example.com"
    assert user_data["role"] == "citizen"
    assert "password_hash" not in user_data

    # Duplicate email rejected
    dup = client.post(
        "/api/v1/auth/register",
        json={"name": "Priya Again", "email": "priya@example.com", "password": "strongpassword123"},
    )
    assert dup.status_code == 409

    # Wrong password rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "priya@example.com", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # Valid login returns JWT
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "priya@example.com", "password": "strongpassword123"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    # /me requires auth
    assert client.get("/api/v1/auth/me").status_code == 401

    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "priya@example.com"

    # Citizen cannot access admin endpoint
    admin_res = client.get(
        "/api/v1/auth/admin-check", headers={"Authorization": f"Bearer {token}"}
    )
    assert admin_res.status_code == 403


def test_admin_can_access_admin_check(auth_client: tuple[TestClient, sessionmaker]) -> None:
    client, TestingSession = auth_client

    with TestingSession() as db:
        admin = User(
            name="Admin User",
            email="admin@civiceye.local",
            password_hash=hash_password("adminsecure123"),
            role="admin",
        )
        db.add(admin)
        db.commit()

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civiceye.local", "password": "adminsecure123"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    res = client.get("/api/v1/auth/admin-check", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["admin_email"] == "admin@civiceye.local"
