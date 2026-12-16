import pytest
from fastapi.testclient import TestClient
import database
import main
import routes.settings
@pytest.fixture
def client(tmp_path, monkeypatch):
    test_database = tmp_path / "test_cloudops.db"
    # Use an isolated database for every test
    monkeypatch.setattr(database, "DATABASE_PATH", test_database)
    # Prevent background scheduler activity during tests
    monkeypatch.setattr(main, "start_scheduler", lambda: None)
    monkeypatch.setattr(main, "stop_scheduler", lambda: None)
    monkeypatch.setattr(routes.settings, "configure_scheduler", lambda: None)
    with TestClient(main.app) as test_client:
        yield test_client
