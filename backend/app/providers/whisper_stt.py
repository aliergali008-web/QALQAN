"""OpenAI Whisper API speech-to-text. Accepts mp3/wav/m4a/webm bytes directly
(no ffmpeg). Raises ProviderUnavailable without a key, ProviderError on failure.
"""

import logging

from .. import config
from .base import ProviderError, ProviderUnavailable

logger = logging.getLogger("qalqan.whisper")

_ALLOWED_SUFFIXES = {".mp3", ".wav", ".m4a", ".webm", ".ogg", ".mp4", ".mpga", ".mpeg", ".flac"}


def _client():
    if not config.OPENAI_API_KEY:
        raise ProviderUnavailable("OPENAI_API_KEY is not set")
    from openai import OpenAI
    return OpenAI(api_key=config.OPENAI_API_KEY, max_retries=1, timeout=60.0)


def allowed_filename(filename: str) -> bool:
    name = (filename or "").lower()
    return any(name.endswith(sfx) for sfx in _ALLOWED_SUFFIXES)


def transcribe(audio_bytes: bytes, filename: str) -> tuple[str, str]:
    """Returns (transcript, language). Language auto-detected (kk/ru/...)."""
    client = _client()
    safe_name = filename if allowed_filename(filename) else "audio.webm"
    try:
        result = client.audio.transcriptions.create(
            model="whisper-1",
            file=(safe_name, audio_bytes),
            response_format="verbose_json",
        )
        text = (result.text or "").strip()
        language = getattr(result, "language", "") or ""
        if not text:
            raise ProviderError("empty transcript")
        return text, language
    except ProviderError:
        raise
    except Exception as exc:
        raise ProviderError(str(exc)) from exc
