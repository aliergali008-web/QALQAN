"""F3 call sessions: live agent turns and the scripted demo exchange, both
served through the same endpoints so the UI and the alert/notification path
are identical on stage.

Live-mode resilience: if the LLM fails mid-call, canned probe lines keep the
conversation going and the accumulated transcript is classified by the offline
heuristic at the end — the call flow cannot die on stage.
"""

import logging
import threading
import uuid

from ..providers.base import ProviderError, ProviderUnavailable
from ..schemas import ClassificationResult
from . import demo_cache, events, heuristic

logger = logging.getLogger("qalqan.call")

MAX_CALLER_TURNS = 4

GREETING_RU = ("Алло, здравствуйте. Я помощник и отвечаю на звонки владельца этого номера. "
               "Представьтесь, пожалуйста: кто вы и по какому вопросу?")
GREETING_KK = ("Алло, сәлеметсіз бе. Мен көмекшімін, осы нөмір иесінің қоңырауларына жауап беремін. "
               "Танысайық: сіз кімсіз және қандай мәселе бойынша қоңырау шалып тұрсыз?")

# Canned probes if the LLM is unreachable mid-call (indexed by caller turn).
_FALLBACK_PROBES = [
    "Уточните, пожалуйста: из какой вы организации?",
    "По какому конкретно вопросу вы звоните?",
    "Оставьте номер заявки, владелец сам перезвонит по официальному номеру.",
]
_FALLBACK_CLOSE_SCAM = ("Я не называю никаких кодов и не даю информацию. "
                        "Этот разговор передан семье владельца. Прощайте.")
_FALLBACK_CLOSE_UNCLEAR = "Владелец перезвонит вам сам. Всего доброго."

_sessions: dict[str, dict] = {}

# ponytail: one global lock, per-session locks if concurrent calls ever matter.
# Guards the scripted demo path against a double-tap race: two overlapping
# /api/call/turn requests would both read the same turn index and skip a
# scripted turn on stage. The lock body is pure in-memory work (no network).
_demo_turn_lock = threading.Lock()


def start(demo: bool) -> dict:
    session_id = uuid.uuid4().hex
    _sessions[session_id] = {
        "demo": demo,
        "turn": 0,
        "history": [],  # {"speaker": "caller"|"agent", "text": str}
        "ended": False,
    }
    return {"session_id": session_id, "greeting_ru": GREETING_RU, "greeting_kk": GREETING_KK}


def get_session(session_id: str) -> dict | None:
    return _sessions.get(session_id)


def _finalize(session: dict, result: ClassificationResult) -> None:
    session["ended"] = True
    transcript = " / ".join(
        m["text"] for m in session["history"] if m["speaker"] == "caller"
    )
    events.write_event("call", result, transcript or "(қоңырау / звонок)")


def demo_turn(session: dict) -> dict:
    """Serve the next scripted turn; uploaded audio (if any) is ignored."""
    script = demo_cache.load_call_script()
    if not script:
        raise RuntimeError("call_script.json is missing or malformed")
    with _demo_turn_lock:
        idx = session["turn"]
        turns = script["turns"]
        idx = min(idx, len(turns) - 1)  # extra taps replay the final turn safely
        turn = turns[idx]
        session["turn"] += 1
        session["history"].append({"speaker": "caller", "text": turn["caller_text"]})
        session["history"].append({"speaker": "agent", "text": turn["agent_reply_ru"]})

        result = None
        if turn.get("end_call") and not session["ended"]:
            result = ClassificationResult.model_validate(turn["result"])
            result.source = "cache"
            _finalize(session, result)

    return {
        "caller_text": turn["caller_text"],
        "caller_audio": turn.get("caller_audio"),
        "agent_reply": turn["agent_reply_ru"],
        "agent_reply_kk": turn.get("agent_reply_kk", ""),
        "verdict_so_far": turn.get("verdict_so_far", "suspicious"),
        "end_call": bool(turn.get("end_call")),
        "turn": session["turn"],
        "result": result.model_dump() if result else None,
    }


def live_turn(session: dict, caller_text: str) -> dict:
    session["turn"] += 1
    session["history"].append({"speaker": "caller", "text": caller_text})

    try:
        from ..providers import anthropic_llm
        data = anthropic_llm.agent_turn(session["history"])
    except ProviderUnavailable:
        raise
    except ProviderError as exc:
        logger.warning("agent LLM failed (%s); canned fallback", exc)
        data = _fallback_turn(session)

    # Force the turn cap regardless of what the model decided.
    if session["turn"] >= MAX_CALLER_TURNS:
        data["end_call"] = True

    session["history"].append({"speaker": "agent", "text": data["reply"]})

    result = None
    if data["end_call"] and not session["ended"]:
        result = ClassificationResult(
            verdict=data["verdict"],
            confidence=data["confidence"],
            scam_type=data["scam_type"],
            matched_pattern=data.get("matched_pattern", ""),
            dangerous_phrases=data["dangerous_phrases"][:6],
            explanation_kk=data["explanation_kk"],
            explanation_ru=data["explanation_ru"],
            advice_kk=data["advice_kk"],
            advice_ru=data["advice_ru"],
            source="live",
        )
        _finalize(session, result)

    return {
        "caller_text": caller_text,
        "caller_audio": None,
        "agent_reply": data["reply"],
        "agent_reply_kk": "",
        "verdict_so_far": data["verdict"],
        "end_call": data["end_call"],
        "turn": session["turn"],
        "result": result.model_dump() if result else None,
    }


def _fallback_turn(session: dict) -> dict:
    """LLM unreachable: probe with canned lines, classify the accumulated
    caller transcript with the offline heuristic."""
    caller_text = " ".join(m["text"] for m in session["history"] if m["speaker"] == "caller")
    assessment = heuristic.classify(caller_text)
    is_last = session["turn"] >= MAX_CALLER_TURNS
    if assessment.verdict == "scam":
        reply, end = _FALLBACK_CLOSE_SCAM, True
    elif is_last:
        reply, end = _FALLBACK_CLOSE_UNCLEAR, True
        if assessment.verdict == "safe":
            # Unclear caller, not provably safe — report as suspicious.
            assessment.verdict = "suspicious"
            assessment.confidence = 55
    else:
        reply, end = _FALLBACK_PROBES[min(session["turn"] - 1, len(_FALLBACK_PROBES) - 1)], False
    return {
        "reply": reply,
        "verdict": assessment.verdict,
        "confidence": assessment.confidence,
        "scam_type": assessment.scam_type,
        "end_call": end,
        "dangerous_phrases": assessment.dangerous_phrases,
        "explanation_kk": assessment.explanation_kk,
        "explanation_ru": assessment.explanation_ru,
        "advice_kk": assessment.advice_kk,
        "advice_ru": assessment.advice_ru,
    }
