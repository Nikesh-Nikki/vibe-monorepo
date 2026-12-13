# vibe-monorepo

A mock monorepo with two apps in one repository:

- **frontend/**: a small Node UI server (no dependencies) that serves a static page and proxies `/api/*` to the backend.
- **backend/**: a Python FastAPI service that connects to Supabase Postgres.

## Folder structure

```
vibe-monorepo/
├── backend/
│   ├── main.py            FastAPI app: /api/health, /api/db
│   └── requirements.txt   fastapi, uvicorn, psycopg
├── frontend/
│   ├── server.js          serves public/ and proxies /api/* to the backend
│   ├── public/index.html  page with two test buttons
│   └── package.json
├── .env.example           template for DB_URL
├── .gitignore             ignores .env, .venv, node_modules
└── Makefile               setup / backend / frontend shortcuts
```

## Configuration

The backend needs one environment variable, `DB_URL`, a Supabase Postgres connection string:

```
DB_URL=postgresql://postgres.<ref>:<password>@aws-1-us-east-1.pooler.supabase.com:5432/postgres
```

It refuses to start if `DB_URL` is missing. URL-encode special characters in the password (`@`, `/`, `:`).

The frontend has two optional variables:

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | UI server port |
| `BACKEND_URL` | `http://127.0.0.1:8000` | where `/api/*` is proxied |

## Run it

One-time setup:

```bash
cp .env.example .env     # put your real password in DB_URL
make setup               # creates .venv and installs backend deps
```

Terminal 1, backend (port 8000):

```bash
make backend
```

Terminal 2, UI (port 3000):

```bash
make frontend
```

Open http://localhost:3000 and click **Check Supabase DB**.

Without make:

```bash
# backend
cd backend && DB_URL='postgresql://...' ../.venv/bin/uvicorn main:app --reload --port 8000
# frontend
cd frontend && node server.js
```

## Endpoints

| Method | Path | Returns |
|---|---|---|
| GET | `/api/health` | `{"status":"ok"}` |
| GET | `/api/db` | Supabase server time and version, or 503 if the connection fails |

## How requests flow

```
Browser -> :3000 (frontend/server.js) --/api/*--> :8000 (FastAPI) --> Supabase
                  \--- everything else: static files from public/
```

The browser only talks to the UI server, so no CORS setup is needed. In a real deployment the
proxy role is usually played by an ingress, gateway, or Vercel rewrite instead of app code.

## See also

`vibe-next` is the same app built as a single Next.js project, with the UI and endpoints served by one server.
