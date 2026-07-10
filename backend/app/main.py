from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import config, db
from .routers import call, check, family, health

db.init_db()

app = FastAPI(title="Qalqan API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5175", "http://127.0.0.1:5175"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(check.router)
app.include_router(call.router)
app.include_router(family.router)

try:
    # Read-only on serverless (Vercel) outside /tmp; the dir is already
    # bundled with the deployment there, so this is a local-dev convenience
    # only — must never take the whole app down if it fails.
    config.DEMO_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
except OSError:
    pass
app.mount("/demo-audio", StaticFiles(directory=config.DEMO_AUDIO_DIR), name="demo-audio")
