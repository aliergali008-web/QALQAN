from fastapi import APIRouter

from .. import config
from ..services import demo_cache

router = APIRouter()


@router.get("/api/health")
def health() -> dict:
    """Pre-flight check: presenter hits this before going on stage."""
    demo_audio = []
    if config.DEMO_AUDIO_DIR.is_dir():
        demo_audio = sorted(p.name for p in config.DEMO_AUDIO_DIR.glob("*.mp3"))
    return {
        "ok": True,
        "anthropic_key": bool(config.ANTHROPIC_API_KEY),
        "openai_key": bool(config.OPENAI_API_KEY),
        "demo_examples": demo_cache.example_count(),
        "call_script": demo_cache.call_script_available(),
        # Rehearsal aid: which scammer/demo recordings are actually on disk
        # (missing files fall back to TTS, so this is informative, not fatal).
        "demo_audio_files": demo_audio,
    }
