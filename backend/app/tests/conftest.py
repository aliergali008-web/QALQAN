import pytest
from fastapi.testclient import TestClient

from .. import config, db


@pytest.fixture()
def client(tmp_path, monkeypatch):
    """TestClient with an isolated, freshly-seeded database."""
    monkeypatch.setattr(config, "DB_PATH", tmp_path / "test.db")
    db.init_db()
    from ..main import app
    return TestClient(app)
