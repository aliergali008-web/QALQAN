from unittest.mock import patch

from ..providers.base import ProviderError, ProviderUnavailable
from ..schemas import ClassificationResult

DEMO = {"X-Demo-Mode": "1"}

SCAM_TEXT = "Служба безопасности банка: назовите код из СМС срочно"
SAFE_TEXT = "CDEK: Ваш заказ №123 доставлен в пункт выдачи."

CACHED_TEXT = (
    "Здравствуйте! Срок действия вашей SIM-карты истекает сегодня. "
    "Чтобы не потерять номер, продиктуйте код из СМС, которое сейчас придёт. "
    "Продление бесплатное."
)


def test_demo_cache_hit_and_no_provider_call(client):
    with patch("app.providers.anthropic_llm.classify") as mock_llm:
        resp = client.post("/api/check/text", json={"text": CACHED_TEXT}, headers=DEMO)
    assert resp.status_code == 200
    body = resp.json()
    assert body["source"] == "cache"
    assert body["verdict"] == "scam"
    mock_llm.assert_not_called()


def test_demo_miss_falls_to_heuristic(client):
    resp = client.post("/api/check/text", json={"text": SCAM_TEXT}, headers=DEMO)
    assert resp.status_code == 200
    assert resp.json()["source"] == "heuristic"
    assert resp.json()["verdict"] == "scam"


def test_scam_writes_event_safe_does_not(client):
    client.post("/api/check/text", json={"text": SCAM_TEXT}, headers=DEMO)
    client.post("/api/check/text", json={"text": SAFE_TEXT}, headers=DEMO)
    events = client.get("/api/events").json()["events"]
    assert len(events) == 1
    assert events[0]["verdict"] == "scam"
    assert events[0]["money_at_risk_kzt"] > 0

    stats = client.get("/api/stats").json()
    assert stats["attempts_blocked"] == 1


def test_events_cursor(client):
    client.post("/api/check/text", json={"text": SCAM_TEXT}, headers=DEMO)
    latest = client.get("/api/events").json()["latest_id"]
    assert client.get(f"/api/events?after_id={latest}").json()["events"] == []
    client.post("/api/check/text", json={"text": SCAM_TEXT + "!!"}, headers=DEMO)
    newer = client.get(f"/api/events?after_id={latest}").json()["events"]
    assert len(newer) == 1


def test_live_without_key_returns_503(client):
    with patch("app.providers.anthropic_llm.classify", side_effect=ProviderUnavailable("no key")):
        resp = client.post("/api/check/text", json={"text": SCAM_TEXT})
    assert resp.status_code == 503
    body = resp.json()
    assert body["error_code"] == "no_api_key"
    assert body["message_kk"] and body["message_ru"]


def test_live_provider_error_falls_back_to_heuristic(client):
    with patch("app.providers.anthropic_llm.classify", side_effect=ProviderError("api down")):
        resp = client.post("/api/check/text", json={"text": SCAM_TEXT})
    assert resp.status_code == 200
    assert resp.json()["source"] == "heuristic"
    assert resp.json()["verdict"] == "scam"


def test_live_valid_result_passes_through(client):
    fake = ClassificationResult(
        verdict="scam", confidence=91, scam_type="sim_reissue",
        matched_pattern="x / y", dangerous_phrases=["код"],
        explanation_kk="a", explanation_ru="b", advice_kk="c", advice_ru="d",
        source="live",
    )
    with patch("app.providers.anthropic_llm.classify", return_value=fake):
        resp = client.post("/api/check/text", json={"text": SCAM_TEXT})
    assert resp.status_code == 200
    assert resp.json()["source"] == "live"
    assert resp.json()["confidence"] == 91


def test_family_members_seeded(client):
    members = client.get("/api/family/members").json()
    assert [m["name_kk"] for m in members] == ["Әже", "Ата", "Мен"]
