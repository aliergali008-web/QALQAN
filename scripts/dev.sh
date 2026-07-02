#!/usr/bin/env bash
# Run backend (:8000) and frontend (:5175) together. Ctrl+C stops both.
set -e
cd "$(dirname "$0")/.."

trap 'kill 0' EXIT INT TERM

(cd backend && python -m uvicorn app.main:app --port 8000) &
(cd frontend && npm run dev) &

wait
