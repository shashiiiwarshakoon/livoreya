from fastapi.testclient import TestClient

from app import __version__
from app.main import create_app


def test_health_reports_ok_and_version() -> None:
    client = TestClient(create_app())
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "version": __version__, "models_loaded": False}


def test_unknown_route_is_404() -> None:
    client = TestClient(create_app())
    assert client.get("/nothing").status_code == 404
