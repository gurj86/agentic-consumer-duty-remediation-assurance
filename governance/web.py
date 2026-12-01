"""Isolated FastAPI application. Start with uvicorn governance.web:app."""
import asyncio
import hmac
import os
from collections import OrderedDict
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, FileResponse, Response
from governance.runner import cases, benchmark
from governance.workspace import CustomCase, assess_custom, sample_consistency
from governance.reporting import pdf_report

app = FastAPI(title="GURJ AI Governance", docs_url=None, redoc_url=None, openapi_url=None)
BASE = Path(__file__).resolve().parent
gate = asyncio.Lock()
calls_reserved = 0
MAX_CALLS = 80
reports = OrderedDict()

def authorise(request):
    token = os.getenv("GOVERNANCE_ACCESS_TOKEN", "")
    supplied = request.headers.get("Authorization", "")
    if not token:
        raise HTTPException(503, "Access is disabled.")
    if not hmac.compare_digest(supplied.encode(), ("Bearer "+token).encode()):
        raise HTTPException(401, "Access token required.")

async def execute(request, operation, calls):
    global calls_reserved
    if not os.getenv("GOVERNANCE_ACCESS_TOKEN") or not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(503, "Live assessments are disabled.")
    authorise(request)
    if gate.locked():
        raise HTTPException(429, "An assessment is already running.")
    async with gate:
        if calls_reserved + calls > MAX_CALLS:
            raise HTTPException(429, "Process model-call budget exhausted.")
        calls_reserved += calls
        try:
            result = await operation()
            reports[result["run_id"]] = result
            while len(reports)>10:
                reports.popitem(last=False)
            return result
        except Exception:
            raise HTTPException(502, "Assessment failed; no assurance decision issued.")

@app.get("/", response_class=HTMLResponse)
async def dashboard():
    return FileResponse(BASE / "dashboard.html", media_type="text/html", headers={"Cache-Control":"no-store"})

@app.get("/health")
async def health():
    return {"status":"ok","module":"governance","version":"0.4.0","live_enabled":bool(os.getenv("GOVERNANCE_ACCESS_TOKEN") and os.getenv("OPENAI_API_KEY"))}

@app.get("/api/scenarios")
async def scenarios():
    return {"scenarios": list(cases().values()), "notice":"All inputs and repeat records are fictional."}

@app.post("/api/run/{case_id}")
async def run(case_id: str, request: Request):
    if case_id not in cases():
        raise HTTPException(404, "Unknown fictional scenario.")
    return await execute(request, lambda: benchmark(case_id), 8)

@app.post("/api/custom")
async def custom(case: CustomCase, request: Request):
    return await execute(request, lambda: assess_custom(case), 8)

@app.post("/api/consistency/{case_id}")
async def consistency(case_id: str, request: Request):
    if case_id not in cases():
        raise HTTPException(404, "Unknown fictional scenario.")
    return await execute(request, lambda: sample_consistency(case_id), 11)

@app.get("/api/report/{run_id}.pdf")
async def report(run_id: str, request: Request):
    authorise(request)
    result = reports.get(run_id)
    if result is None:
        raise HTTPException(404, "Report not available; session may have expired.")
    return Response(pdf_report(result), media_type="application/pdf",
                    headers={"Content-Disposition": 'attachment; filename="governance-assurance.pdf"',
                             "Cache-Control":"no-store"})
