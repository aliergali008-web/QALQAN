"""Transcription front door: demo mode matches the prepared clip by filename
(zero API calls); live mode uses the Whisper API."""

from ..providers import whisper_stt
from . import demo_cache


def transcribe(audio_bytes: bytes, filename: str, demo: bool) -> tuple[str, str, dict | None]:
    """Returns (transcript, language, cached_example_or_None)."""
    if demo:
        hit = demo_cache.match_audio(filename)
        if hit:
            return hit["transcript"], hit.get("language", "ru"), hit
        # Demo-mode upload of an unknown file: no network allowed, so be honest
        # in both languages rather than calling the API.
        return "", "", None
    text, language = whisper_stt.transcribe(audio_bytes, filename)
    return text, language, None
