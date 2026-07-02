.PHONY: dev backend frontend install test e2e seed

install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install
	cd e2e && npm install

dev:
	bash scripts/dev.sh

backend:
	cd backend && python -m uvicorn app.main:app --port 8000 --reload

frontend:
	cd frontend && npm run dev

test:
	cd backend && python -m pytest app/tests -q

e2e:
	cd e2e && npx playwright test

seed:
	cd backend && python -c "from app.db import reset_db; reset_db()"
