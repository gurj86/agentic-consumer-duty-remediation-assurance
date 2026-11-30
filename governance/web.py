"""Isolated FastAPI application. Start with uvicorn governance.web:app."""
import asyncio
import hmac
import os
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, FileResponse
from governance.runner import cases, benchmark

app = FastAPI(title="GURJ AI Governance", docs_url=None, redoc_url=None, openapi_url=None)
BASE = Path(__file__).resolve().parent
gate = asyncio.Lock()
runs_started = 0

@app.get("/", response_class=HTMLResponse)
async def dashboard():
    return FileResponse(BASE / "dashboard.html", media_type="text/html")

@app.get("/health")
async def health():
    return {"status":"ok","module":"governance","live_enabled":bool(os.getenv("GOVERNANCE_ACCESS_TOKEN") and os.getenv("OPENAI_API_KEY"))}

@app.get("/api/scenarios")
async def scenarios():
    return {"scenarios": list(cases().values()), "notice":"All inputs and repeat records are fictional."}

@app.post("/api/run/{case_id}")
async def run(case_id: str, request: Request):
    global runs_started
    token = os.getenv("GOVERNANCE_ACCESS_TOKEN", "")
    supplied = request.headers.get("Authorization", "")
    if not token or not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(503, "Live assessments are disabled.")
    if not hmac.compare_digest(supplied.encode(), ("Bearer "+token).encode()):
        raise HTTPException(401, "Access token required.")
    if case_id not in cases():
        raise HTTPException(404, "Unknown fictional scenario.")
    if gate.locked():
        raise HTTPException(429, "An assessment is already running.")
    async with gate:
        if runs_started >= 10:
            raise HTTPException(429, "Session assessment budget exhausted.")
        runs_started += 1
        try:
            return await benchmark(case_id)
        except Exception:
            raise HTTPException(502, "Assessment failed; no assurance decision issued.")
