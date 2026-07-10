from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest

from .. import config
from ..providers import anthropic_llm
from ..providers.base import ProviderError, ProviderUnavailable

VALID_INPUT = {
    "verdict": "scam", "confidence": 95, "scam_type": "sim_reissue",
    "matched_pattern": "x / y", "dangerous_phrases": ["код"],
    "explanation_kk": "kk", "explanation_ru": "ru",
    "advice_kk": "kk", "advice_ru": "ru",
}


def _tool_response(data, tool="report_verdict"):
    block = SimpleNamespace(type="tool_use", name=tool, input=data, id="tu_1")
    return SimpleNamespace(content=[block])


def _client_returning(*responses):
    client = MagicMock()
    client.messages.create.side_effect = list(responses)
    return client


def test_no_key_raises_unavailable(monkeypatch):
    monkeypatch.setattr(config, "ANTHROPIC_API_KEY", "")
    with pytest.raises(ProviderUnavailable):
        anthropic_llm.classify("текст")


def test_valid_tool_output_passes(monkeypatch):
    client = _client_returning(_tool_response(VALID_INPUT))
    with patch.object(anthropic_llm, "_client", return_value=client):
        result = anthropic_llm.classify("текст")
    assert result.verdict == "scam"
    assert result.source == "live"


def test_invalid_then_valid_retries_with_feedback(monkeypatch):
    bad = {**VALID_INPUT, "confidence": 300}  # out of range
    client = _client_returning(_tool_response(bad), _tool_response(VALID_INPUT))
    with patch.object(anthropic_llm, "_client", return_value=client):
        result = anthropic_llm.classify("текст")
    assert result.confidence == 95
    assert client.messages.create.call_count == 2
    # Retry carried the error feedback as a tool_result turn.
    retry_messages = client.messages.create.call_args_list[1].kwargs["messages"]
    assert retry_messages[-1]["content"][0]["type"] == "tool_result"
    assert retry_messages[-1]["content"][0]["is_error"] is True


def test_invalid_twice_raises_provider_error(monkeypatch):
    bad = {**VALID_INPUT, "verdict": "banana"}
    client = _client_returning(_tool_response(bad), _tool_response(bad))
    with patch.object(anthropic_llm, "_client", return_value=client):
        with pytest.raises(ProviderError):
            anthropic_llm.classify("текст")


def test_network_error_wrapped_as_provider_error(monkeypatch):
    client = MagicMock()
    client.messages.create.side_effect = RuntimeError("connection reset")
    with patch.object(anthropic_llm, "_client", return_value=client):
        with pytest.raises(ProviderError):
            anthropic_llm.classify("текст")


def test_agent_turn_returns_dict_and_validates_required(monkeypatch):
    agent_data = {
        "reply": "Кто вы?", "verdict": "suspicious", "confidence": 60,
        "scam_type": "none", "end_call": False, "dangerous_phrases": [],
        "explanation_kk": "kk", "explanation_ru": "ru", "advice_kk": "kk", "advice_ru": "ru",
    }
    client = _client_returning(_tool_response(agent_data, tool="agent_turn"))
    with patch.object(anthropic_llm, "_client", return_value=client):
        data = anthropic_llm.agent_turn([{"speaker": "caller", "text": "Это банк"}])
    assert data["reply"] == "Кто вы?"


def test_agent_turn_missing_fields_raises(monkeypatch):
    client = _client_returning(_tool_response({"reply": "..."}, tool="agent_turn"))
    with patch.object(anthropic_llm, "_client", return_value=client):
        with pytest.raises(ProviderError):
            anthropic_llm.agent_turn([{"speaker": "caller", "text": "Это банк"}])
