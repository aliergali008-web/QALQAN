from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from . import config, db
from .routers import call, check, family, health

db.init_db()

app = FastAPI(title="Qalqan API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(check.router)
app.include_router(call.router)
app.include_router(family.router)

config.DEMO_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/demo-audio", StaticFiles(directory=config.DEMO_AUDIO_DIR), name="demo-audio")
