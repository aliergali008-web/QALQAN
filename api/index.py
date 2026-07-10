"""Vercel Python entrypoint: re-exports the FastAPI app from backend/app/main.py.

Vercel's Python runtime looks for a module-level `app` (ASGI callable) in
this file. `backend/` isn't a package by itself, so it's added to sys.path
first; the import then resolves exactly like running `uvicorn app.main:app`
from inside backend/.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app.main import app  # noqa: E402
