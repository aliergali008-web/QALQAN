import os
from pathlib import Path

from dotenv import load_dotenv

# Repo root is two levels up from this file (backend/app/config.py)
ROOT_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = ROOT_DIR / "data"
SCAM_SCRIPTS_DIR = DATA_DIR / "scam_scripts"
DEMO_AUDIO_DIR = DATA_DIR / "demo_audio"
DEMO_CACHE_DIR = DATA_DIR / "demo_cache"
SEED_DIR = DATA_DIR / "seed"
PROMPTS_DIR = Path(__file__).resolve().parent / "prompts"

load_dotenv(ROOT_DIR / ".env")

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")
MODEL = os.environ.get("QALQAN_MODEL", "claude-sonnet-5")

# Serverless (Vercel) ships a read-only filesystem outside /tmp; VERCEL=1 is
# set automatically in that runtime. /tmp is ephemeral per instance there —
# fine for a public showcase deploy, not for the real stage demo (see
# DEMO.md, which always runs locally).
_default_db_path = "/tmp/qalqan.db" if os.environ.get("VERCEL") else str(ROOT_DIR / "backend" / "qalqan.db")
DB_PATH = Path(os.environ.get("QALQAN_DB_PATH", _default_db_path))

MAX_AUDIO_BYTES = 25 * 1024 * 1024  # Whisper API hard limit
