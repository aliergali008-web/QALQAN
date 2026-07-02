import io
from unittest.mock import patch

from ..providers.base import ProviderError

DEMO = {"X-Demo-Mode": "1"}


def _start(client, headers=None):
    resp = client.post("/api/call/start", headers=headers or {})
    assert resp.status_code == 200
    return resp.json()


def _turn(client, session_id, headers=None, with_audio=False):
    files = {"audio": ("speech.webm", io.BytesIO(b"fake"), "audio/webm")} if with_audio else None
    return client.post(
        "/api/call/turn", data={"session_id": session_id}, files=files,
        headers=headers or {},
    )


def test_scripted_demo_call_full_flow(client):
    start = _start(client, DEMO)
    assert "помощник" in start["greeting_ru"]

    # Turn 1-2: probing, no alert yet.
    t1 = _turn(client, start["session_id"], DEMO).json()
    assert t1["end_call"] is False and t1["result"] is None
    assert "банка" in t1["caller_text"]
    t2 = _turn(client, start["session_id"], DEMO, with_audio=True).json()  # mic audio ignored
    assert t2["end_call"] is False

    # Turn 3: scam confirmed, call ends, event written.
    t3 = _turn(client, start["session_id"], DEMO).json()
    assert t3["end_call"] is True
    assert t3["result"]["verdict"] == "scam"
    assert t3["result"]["scam_type"] == "fake_bank_security"

    events = client.get("/api/events").json()["events"]
    assert events and events[0]["source"] == "call" and events[0]["verdict"] == "scam"
    assert client.get("/api/stats").json()["attempts_blocked"] == 1


def test_demo_extra_taps_replay_final_turn_without_duplicate_events(client):
    start = _start(client, DEMO)
    for _ in range(3):
        _turn(client, start["session_id"], DEMO)
    _turn(client, start["session_id"], DEMO)  # extra tap past the end
    _turn(client, start["session_id"], DEMO)
    events = client.get("/api/events").json()["events"]
    assert len(events) == 1  # finalized exactly once


def test_unknown_session_404(client):
    resp = _turn(client, "nope", DEMO)
    assert resp.status_code == 404


def test_live_turn_with_llm(client):
    agent_data = {
        "reply": "Из какой вы организации?",
        "verdict": "suspicious", "confidence": 60, "scam_type": "none",
        "end_call": False, "dangerous_phrases": [],
        "explanation_kk": "k", "explanation_ru": "r",
        "advice_kk": "k", "advice_ru": "r",
    }
    start = _start(client)
    with patch("app.providers.whisper_stt.transcribe", return_value=("Это банк", "ru")):
        with patch("app.providers.anthropic_llm.agent_turn", return_value=agent_data):
            resp = _turn(client, start["session_id"], with_audio=True)
    assert resp.status_code == 200
    body = resp.json()
    assert body["agent_reply"] == "Из какой вы организации?"
    assert body["end_call"] is False


def test_live_llm_failure_uses_canned_fallback_and_heuristic(client):
    start = _start(client)
    scam_text = "Служба безопасности банка, продиктуйте код из СМС срочно"
    with patch("app.providers.whisper_stt.transcribe", return_value=(scam_text, "ru")):
        with patch("app.providers.anthropic_llm.agent_turn", side_effect=ProviderError("down")):
            resp = _turn(client, start["session_id"], with_audio=True)
    body = resp.json()
    # Heuristic sees the code request -> scam close, call ends, event written.
    assert body["end_call"] is True
    assert body["result"]["verdict"] == "scam"
    events = client.get("/api/events").json()["events"]
    assert events and events[0]["source"] == "call"


def test_live_turn_cap_forces_end(client):
    agent_data = {
        "reply": "Понимаю.", "verdict": "suspicious", "confidence": 60,
        "scam_type": "none", "end_call": False, "dangerous_phrases": [],
        "explanation_kk": "k", "explanation_ru": "r", "advice_kk": "k", "advice_ru": "r",
    }
    start = _start(client)
    with patch("app.providers.whisper_stt.transcribe", return_value=("бла бла", "ru")):
        with patch("app.providers.anthropic_llm.agent_turn", return_value=dict(agent_data)):
            for i in range(4):
                body = _turn(client, start["session_id"], with_audio=True).json()
    assert body["end_call"] is True  # forced at MAX_CALLER_TURNS
    assert body["result"] is not None
