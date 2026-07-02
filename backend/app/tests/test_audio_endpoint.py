import io
from unittest.mock import patch

from ..providers.base import ProviderError, ProviderUnavailable

DEMO = {"X-Demo-Mode": "1"}


def _upload(client, filename, content=b"fake-audio-bytes", headers=None):
    return client.post(
        "/api/check/audio",
        files={"file": (filename, io.BytesIO(content), "audio/mpeg")},
        headers=headers or {},
    )


def test_demo_prepared_clip_matches_by_filename(client):
    with patch("app.providers.whisper_stt.transcribe") as mock_stt:
        resp = _upload(client, "demo_voice_message.mp3", headers=DEMO)
    assert resp.status_code == 200
    body = resp.json()
    assert body["result"]["source"] == "cache"
    assert body["result"]["verdict"] == "scam"
    assert "SIM" in body["transcript"]
    mock_stt.assert_not_called()

    # The scam event lands in the feed.
    events = client.get("/api/events").json()["events"]
    assert events and events[0]["source"] == "audio"


def test_demo_unknown_file_is_honest_404(client):
    resp = _upload(client, "random_recording.mp3", headers=DEMO)
    assert resp.status_code == 404
    assert resp.json()["error_code"] == "demo_unknown_audio"


def test_live_transcribe_then_classify(client):
    with patch(
        "app.providers.whisper_stt.transcribe",
        return_value=("Назовите код из СМС срочно, служба безопасности", "ru"),
    ):
        with patch("app.providers.anthropic_llm.classify", side_effect=ProviderError("down")):
            resp = _upload(client, "call.m4a")
    assert resp.status_code == 200
    body = resp.json()
    assert body["result"]["verdict"] == "scam"  # heuristic fallback on LLM error
    assert body["language"] == "ru"


def test_live_without_openai_key_returns_503(client):
    with patch("app.providers.whisper_stt.transcribe", side_effect=ProviderUnavailable("no key")):
        resp = _upload(client, "call.mp3")
    assert resp.status_code == 503
    assert resp.json()["error_code"] == "no_api_key"


def test_oversized_upload_rejected(client, monkeypatch):
    from .. import config
    monkeypatch.setattr(config, "MAX_AUDIO_BYTES", 10)
    resp = _upload(client, "big.mp3", content=b"x" * 100, headers=DEMO)
    assert resp.status_code == 413
    assert resp.json()["error_code"] == "audio_too_large"
