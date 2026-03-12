import pytest
import json
from app import create_app, db


@pytest.fixture
def client():
    app = create_app("testing")
    with app.test_client() as c:
        with app.app_context():
            db.create_all()
            yield c
            db.drop_all()


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.get_json()["status"] == "ok"


def test_register_and_login(client):
    # Register
    r = client.post("/api/auth/register", json={
        "username": "testuser",
        "email": "test@example.com",
        "password": "password123",
    })
    assert r.status_code == 201
    data = r.get_json()
    assert "token" in data

    # Login
    r2 = client.post("/api/auth/login", json={
        "email": "test@example.com",
        "password": "password123",
    })
    assert r2.status_code == 200
    assert "token" in r2.get_json()


def test_login_wrong_password(client):
    client.post("/api/auth/register", json={
        "username": "u2", "email": "u2@example.com", "password": "good"
    })
    r = client.post("/api/auth/login", json={"email": "u2@example.com", "password": "bad"})
    assert r.status_code == 401


def test_list_photos_requires_auth(client):
    r = client.get("/api/photos/")
    assert r.status_code == 401
