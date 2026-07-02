"""Red-team hardening: stage failure modes must degrade, never 500.

Covers: corrupt demo JSON files, missing call script mid-call, DB write
failure during the wow moment, and the double-tap race on scripted turns.
"""

import sqlite3
import threading

import pytest

from .. import config, db
from ..schemas import ClassificationResult
from ..services import call_agent, demo_cache, events


@pytest.fixture()
def restore_demo_cache():
    yield
    demo_cache._examples.cache_clear()


def test_corrupt_examples_json_degrades_to_empty(tmp_path, monkeypatch, restore_demo_cache):
    bad = tmp_path / "examples.json"
    bad.write_text("{not json", encoding="utf-8")
    monkeypatch.setattr(demo_cache, "_EXAMPLES_PATH", bad)
    demo_cache._examples.cache_clear()

    assert demo_cache._examples() == []
    assert demo_cache.example_count() == 0
    assert demo_cache.match_text("anything") is None


def test_examples_json_wrong_shape_degrades(tmp_path, monkeypatch, restore_demo_cache):
    bad = tmp_path / "examples.json"
    bad.write_text('{"kind": "text"}', encoding="utf-8")  # dict, not list
    monkeypatch.setattr(demo_cache, "_EXAMPLES_PATH", bad)
    demo_cache._examples.cache_clear()

    assert demo_cache._examples() == []


def test_corrupt_call_script_reads_as_unavailable(tmp_path, monkeypatch):
    bad = tmp_path / "call_script.json"
    bad.write_text("[[[", encoding="utf-8")
    monkeypatch.setattr(demo_cache, "_CALL_SCRIPT_PATH", bad)

    assert demo_cache.load_call_script() is None
    assert demo_cache.call_script_available() is False


def test_empty_turns_call_script_reads_as_unavailable(tmp_path, monkeypatch):
    bad = tmp_path / "call_script.json"
    bad.write_text('{"turns": []}', encoding="utf-8")
    monkeypatch.setattr(demo_cache, "_CALL_SCRIPT_PATH", bad)

    assert demo_cache.load_call_script() is None
    assert demo_cache.call_script_available() is False


def test_missing_call_script_returns_503_not_500(client, tmp_path, monkeypatch):
    started = client.post("/api/call/start", headers={"X-Demo-Mode": "1"})
    session_id = started.json()["session_id"]

    monkeypatch.setattr(demo_cache, "_CALL_SCRIPT_PATH", tmp_path / "missing.json")
    res = client.post(
        "/api/call/turn",
        data={"session_id": session_id},
        headers={"X-Demo-Mode": "1"},
    )
    assert res.status_code == 503
    body = res.json()
    assert body["error_code"] == "demo_script_missing"
    assert body["message_kk"] and body["message_ru"]


def test_event_write_failure_never_raises(monkeypatch):
    def broken_conn():
        raise sqlite3.OperationalError("database is locked")

    monkeypatch.setattr(db, "get_conn", broken_conn)
    result = ClassificationResult(
        verdict="scam", confidence=95, scam_type="otp_phishing",
        explanation_kk="x", explanation_ru="x", advice_kk="x", advice_ru="x",
    )
    assert events.write_event("text", result, "snippet") is None


def test_demo_turn_double_tap_does_not_skip_turns(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DB_PATH", tmp_path / "race.db")
    db.init_db()
    session = call_agent.get_session(
        call_agent.start(demo=True)["session_id"]
    )
    script_turns = demo_cache.load_call_script()["turns"]

    results: list[dict] = []
    barrier = threading.Barrier(2)

    def tap():
        barrier.wait()
        results.append(call_agent.demo_turn(session))

    threads = [threading.Thread(target=tap) for _ in range(2)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    # Both scripted turns served in order — neither skipped nor duplicated.
    assert sorted(r["turn"] for r in results) == [1, 2]
    served = sorted(r["caller_text"] for r in results)
    expected = sorted(t["caller_text"] for t in script_turns[:2])
    assert served == expected


def test_health_reports_demo_audio_files(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert isinstance(body["demo_audio_files"], list)
    assert body["demo_examples"] == 5
    assert body["call_script"] is True
