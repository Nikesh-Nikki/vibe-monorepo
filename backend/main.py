import os
from contextlib import asynccontextmanager

import psycopg
from fastapi import FastAPI, HTTPException

DB_URL = os.environ.get("DB_URL")


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not DB_URL:
        raise RuntimeError(
            "DB_URL is not set. Expected e.g. "
            "postgresql://postgres.<ref>:<password>@aws-1-us-east-1.pooler.supabase.com:5432/postgres"
        )
    yield


app = FastAPI(title="vibe-backend", lifespan=lifespan)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/db")
def db_check():
    """Connects to Supabase Postgres and returns server time + version."""
    try:
        with psycopg.connect(DB_URL, connect_timeout=5) as conn:
            row = conn.execute("select now(), version()").fetchone()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB connection failed: {e}")
    return {"connected": True, "now": row[0].isoformat(), "version": row[1]}
