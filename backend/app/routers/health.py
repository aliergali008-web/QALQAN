from fastapi import APIRouter

from .. import config
from ..services import demo_cache

router = APIRouter()


@router.get("/api/health")
def health() -> dict:
    """Pre-flight check: presenter hits this before going on stage."""
    return {
        "ok": True,
        "anthropic_key": bool(config.ANTHROPIC_API_KEY),
        "openai_key": bool(config.OPENAI_API_KEY),
        "demo_examples": demo_cache.example_count(),
        "call_script": demo_cache.call_script_available(),
    }
