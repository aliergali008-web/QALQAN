"""Anthropic provider: classification via forced tool-use so the model's output
is schema-validated JSON, never free text. One retry with the validation error
appended; a second failure raises ProviderError (callers fall back to the
offline heuristic).
"""

import logging

from pydantic import ValidationError

from .. import config
from ..schemas import ClassificationResult
from ..services import prompt_loader
from .base import ProviderError, ProviderUnavailable

logger = logging.getLogger("qalqan.anthropic")

_CLASSIFY_TOOL = {
    "name": "report_verdict",
    "description": "Report the fraud-classification verdict for the analyzed message.",
    "input_schema": {
        "type": "object",
        "properties": {
            "verdict": {"type": "string", "enum": ["scam", "suspicious", "safe"]},
            "confidence": {"type": "integer", "minimum": 0, "maximum": 100},
            "scam_type": {
                "type": "string",
                "enum": [
                    "fake_bank_security", "sim_reissue", "otp_phishing",
                    "fake_authority", "fake_courier", "kaspi_payout",
                    "relative_trouble", "investment_pyramid", "other_scam", "none",
                ],
            },
            "matched_pattern": {"type": "string"},
            "dangerous_phrases": {
                "type": "array", "items": {"type": "string"},
                "description": "Exact substrings quoted verbatim from the input",
            },
            "explanation_kk": {"type": "string"},
            "explanation_ru": {"type": "string"},
            "advice_kk": {"type": "string"},
            "advice_ru": {"type": "string"},
        },
        "required": [
            "verdict", "confidence", "scam_type", "matched_pattern",
            "dangerous_phrases", "explanation_kk", "explanation_ru",
            "advice_kk", "advice_ru",
        ],
    },
}


def _client():
    if not config.ANTHROPIC_API_KEY:
        raise ProviderUnavailable("ANTHROPIC_API_KEY is not set")
    import anthropic
    return anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY, max_retries=1, timeout=30.0)


def _extract_tool_input(response, tool_name: str) -> dict:
    for block in response.content:
        if block.type == "tool_use" and block.name == tool_name:
            return block.input
    raise ProviderError("model returned no tool_use block")


_AGENT_TOOL = {
    "name": "agent_turn",
    "description": "Produce your next spoken line and the current whole-conversation fraud assessment.",
    "input_schema": {
        "type": "object",
        "properties": {
            "reply": {"type": "string", "description": "Next spoken line, 1-2 sentences, caller's language"},
            "verdict": {"type": "string", "enum": ["scam", "suspicious", "safe"]},
            "confidence": {"type": "integer", "minimum": 0, "maximum": 100},
            "scam_type": {
                "type": "string",
                "enum": [
                    "fake_bank_security", "sim_reissue", "otp_phishing",
                    "fake_authority", "fake_courier", "kaspi_payout",
                    "relative_trouble", "investment_pyramid", "other_scam", "none",
                ],
            },
            "end_call": {"type": "boolean"},
            "dangerous_phrases": {"type": "array", "items": {"type": "string"}},
            "explanation_kk": {"type": "string"},
            "explanation_ru": {"type": "string"},
            "advice_kk": {"type": "string"},
            "advice_ru": {"type": "string"},
        },
        "required": [
            "reply", "verdict", "confidence", "scam_type", "end_call",
            "dangerous_phrases", "explanation_kk", "explanation_ru",
            "advice_kk", "advice_ru",
        ],
    },
}


def agent_turn(conversation: list[dict]) -> dict:
    """One answering-agent turn. `conversation` alternates
    {"speaker": "caller"|"agent", "text": ...}; last entry is the caller.
    Returns the validated agent_turn tool input as a dict."""
    client = _client()
    system = prompt_loader.agent_system_prompt()
    lines = "\n".join(
        f"[{'CALLER' if m['speaker'] == 'caller' else 'YOU'}]: {m['text']}"
        for m in conversation
    )
    turn_no = sum(1 for m in conversation if m["speaker"] == "caller")
    messages = [{
        "role": "user",
        "content": (
            f"<call_transcript_so_far>\n{lines}\n</call_transcript_so_far>\n"
            f"This is caller turn {turn_no} of 4 maximum. Produce your agent_turn."
        ),
    }]
    try:
        response = client.messages.create(
            model=config.MODEL,
            max_tokens=800,
            temperature=0.7,
            system=system,
            messages=messages,
            tools=[_AGENT_TOOL],
            tool_choice={"type": "tool", "name": "agent_turn"},
        )
    except Exception as exc:
        raise ProviderError(str(exc)) from exc
    data = _extract_tool_input(response, "agent_turn")
    required = _AGENT_TOOL["input_schema"]["required"]
    missing = [k for k in required if k not in data]
    if missing:
        raise ProviderError(f"agent_turn missing fields: {missing}")
    return data


def _request(client, system: str, messages: list):
    try:
        return client.messages.create(
            model=config.MODEL,
            max_tokens=1000,
            temperature=0,
            system=system,
            messages=messages,
            tools=[_CLASSIFY_TOOL],
            tool_choice={"type": "tool", "name": "report_verdict"},
        )
    except Exception as exc:  # network errors, API errors
        raise ProviderError(str(exc)) from exc


def _validate(data: dict) -> ClassificationResult:
    return ClassificationResult.model_validate({**data, "source": "live"})


def classify(text: str) -> ClassificationResult:
    client = _client()
    system = prompt_loader.classifier_system_prompt()
    messages = [{"role": "user", "content": f"<message_to_check>\n{text}\n</message_to_check>"}]

    response = _request(client, system, messages)
    try:
        return _validate(_extract_tool_input(response, "report_verdict"))
    except (ValidationError, ProviderError) as exc:
        logger.warning("classify attempt 1 invalid (%s); retrying with feedback", exc)

    # Retry once, feeding the validation error back as a tool_result so the
    # model corrects itself rather than reproducing the same output at temp 0.
    tool_use_id = next(
        (b.id for b in response.content if b.type == "tool_use"), None
    )
    if tool_use_id:
        messages = messages + [
            {"role": "assistant", "content": response.content},
            {"role": "user", "content": [{
                "type": "tool_result",
                "tool_use_id": tool_use_id,
                "is_error": True,
                "content": "Invalid input for report_verdict. Call report_verdict "
                           "again with an input that matches the schema exactly.",
            }]},
        ]
    response = _request(client, system, messages)
    try:
        return _validate(_extract_tool_input(response, "report_verdict"))
    except (ValidationError, ProviderError) as exc:
        raise ProviderError(f"validation failed after retry: {exc}") from exc
