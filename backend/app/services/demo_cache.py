"""Loads prepared demo examples so the stage demo never depends on the network.

examples.json entries: {id, kind: "text"|"audio", match_text?, match_filename?,
transcript?, result: ClassificationResult}. call_script.json holds the scripted
F3 exchange. Both live in data/demo_cache/.
"""

import json
import logging
import re
import unicodedata
from functools import lru_cache

from .. import config

logger = logging.getLogger("qalqan.demo_cache")

_EXAMPLES_PATH = config.DEMO_CACHE_DIR / "examples.json"
_CALL_SCRIPT_PATH = config.DEMO_CACHE_DIR / "call_script.json"

_PUNCT_RE = re.compile(r"[^\w\s]", re.UNICODE)
_WS_RE = re.compile(r"\s+")


def normalize(text: str) -> str:
    """Normalize text so paste artifacts (smart quotes, stray whitespace,
    invisible chars) still hit the cache."""
    text = unicodedata.normalize("NFC", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) not in ("Cf", "Cc") or ch in "\n\t")
    text = text.lower()
    text = _PUNCT_RE.sub("", text)
    text = _WS_RE.sub(" ", text)
    return text.strip()


@lru_cache(maxsize=1)
def _examples() -> list[dict]:
    """A hand-edited typo in examples.json must degrade (cache misses fall to
    the heuristic; /api/health shows demo_examples: 0) — never 500 on stage."""
    if not _EXAMPLES_PATH.exists():
        return []
    try:
        data = json.loads(_EXAMPLES_PATH.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        logger.error("examples.json unreadable (%s); demo cache disabled", exc)
        return []
    if not isinstance(data, list):
        logger.error("examples.json is not a list; demo cache disabled")
        return []
    return data


def example_count() -> int:
    return len(_examples())


def call_script_available() -> bool:
    return load_call_script() is not None


def load_call_script() -> dict | None:
    """Returns the script only if it is well-formed with at least one turn, so
    a corrupt/empty file reads as 'unavailable' in the /api/health pre-flight
    instead of crashing mid-call on stage."""
    if not _CALL_SCRIPT_PATH.exists():
        return None
    try:
        script = json.loads(_CALL_SCRIPT_PATH.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        logger.error("call_script.json unreadable (%s)", exc)
        return None
    if not isinstance(script, dict) or not isinstance(script.get("turns"), list) or not script["turns"]:
        logger.error("call_script.json malformed (no turns)")
        return None
    return script


def match_text(text: str) -> dict | None:
    """Exact match on normalized text against prepared text examples."""
    needle = normalize(text)
    for ex in _examples():
        if ex.get("kind") == "text" and normalize(ex.get("match_text", "")) == needle:
            return ex
    return None


def match_audio(filename: str) -> dict | None:
    """Match uploaded audio by filename against prepared audio examples."""
    name = (filename or "").strip().lower()
    for ex in _examples():
        if ex.get("kind") == "audio" and ex.get("match_filename", "").lower() == name:
            return ex
    return None
