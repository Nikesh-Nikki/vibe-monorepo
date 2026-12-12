.PHONY: setup backend frontend

setup:
	python3 -m venv .venv
	.venv/bin/pip install -r backend/requirements.txt

backend:
	set -a; . ./.env; set +a; cd backend && ../.venv/bin/uvicorn main:app --reload --port 8000

frontend:
	cd frontend && node server.js
