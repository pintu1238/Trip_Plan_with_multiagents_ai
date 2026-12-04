from dotenv import load_dotenv

load_dotenv()

from fastapi.testclient import TestClient

from tripmate_api.main import app


def test_health_endpoint():
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ("ok", "degraded")
    assert "checks" in data
    assert "database" in data["checks"]
    assert "langgraph" in data["checks"]