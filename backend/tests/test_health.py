
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200


def test_health():
    response = client.get("/health")
    assert response.status_code == 200


def test_unauthorized_admin():
    response = client.get("/api/v1/admin/dashboard")
    assert response.status_code in [401, 403]
