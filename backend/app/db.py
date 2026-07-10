import json
import sqlite3
from contextlib import contextmanager

from . import config

_SCHEMA = """
CREATE TABLE IF NOT EXISTS family_members (
  id INTEGER PRIMARY KEY,
  name_kk TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('protected', 'guardian')),
  avatar_emoji TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  source TEXT NOT NULL CHECK (source IN ('text', 'audio', 'call')),
  verdict TEXT NOT NULL,
  confidence INTEGER NOT NULL,
  scam_type TEXT NOT NULL,
  snippet TEXT NOT NULL DEFAULT '',
  money_at_risk_kzt INTEGER NOT NULL DEFAULT 0,
  member_id INTEGER REFERENCES family_members(id),
  payload_json TEXT NOT NULL DEFAULT '{}'
);
"""

_FALLBACK_FAMILY = [
    {"id": 1, "name_kk": "Әже", "name_ru": "Бабушка", "role": "protected", "avatar_emoji": "👵"},
    {"id": 2, "name_kk": "Ата", "name_ru": "Дедушка", "role": "protected", "avatar_emoji": "👴"},
    {"id": 3, "name_kk": "Мен", "name_ru": "Я", "role": "guardian", "avatar_emoji": "🧑"},
]


@contextmanager
def get_conn():
    conn = sqlite3.connect(config.DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def _seed_family(conn: sqlite3.Connection) -> None:
    count = conn.execute("SELECT COUNT(*) FROM family_members").fetchone()[0]
    if count:
        return
    seed_path = config.SEED_DIR / "family.json"
    members = _FALLBACK_FAMILY
    if seed_path.exists():
        members = json.loads(seed_path.read_text(encoding="utf-8"))
    conn.executemany(
        "INSERT INTO family_members (id, name_kk, name_ru, role, avatar_emoji) VALUES (:id, :name_kk, :name_ru, :role, :avatar_emoji)",
        members,
    )


def init_db() -> None:
    config.DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with get_conn() as conn:
        conn.executescript(_SCHEMA)
        _seed_family(conn)


def reset_db() -> None:
    if config.DB_PATH.exists():
        config.DB_PATH.unlink()
    init_db()
