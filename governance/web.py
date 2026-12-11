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
from governance.control_centre import fictional, actual_summary, ReviewNote, record_note
from governance.executive import executive_pdf
from governance.comparison import CASES, configured_models, compare
from pydantic import BaseModel, ConfigDict

app = FastAPI(title="GURJ AI Governance", docs_url=None, redoc_url=None, openapi_url=None)
BASE = Path(__file__).resolve().parent
gate = asyncio.Lock()
calls_reserved = 0
MAX_CALLS = 80
reports = OrderedDict()
review_notes = {}
issue_notes = {}

def authorise(request):
    token = os.getenv("GOVERNANCE_ACCESS_TOKEN", "")
    supplied = request.headers.get("Authorization", "")
    if not token:
        raise HTTPException(503, "Access is disabled.")
    if not hmac.compare_digest(supplied.encode(), ("Bearer "+token).encode()):
        raise HTTPException(401, "Access token required.")

async def execute(request, operation, calls, store=None):
    if store is None:
        store = reports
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
            store[result["run_id"]] = result
            while len(store)>10:
                old_id, _ = store.popitem(last=False)
                if store is reports:
                    review_notes.pop(old_id, None)
            return result
        except Exception:
            raise HTTPException(502, "Assessment failed; no assurance decision issued.")

@app.get("/", response_class=HTMLResponse)
async def dashboard():
    return FileResponse(BASE / "dashboard.html", media_type="text/html", headers={"Cache-Control":"no-store"})

@app.get("/health")
async def health():
    return {"status":"ok","module":"governance","version":"0.6.0","live_enabled":bool(os.getenv("GOVERNANCE_ACCESS_TOKEN") and os.getenv("OPENAI_API_KEY"))}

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

@app.get("/control-centre", response_class=HTMLResponse)
async def control_centre():
    return FileResponse(BASE / "control_centre.html", media_type="text/html", headers={"Cache-Control":"no-store"})

@app.get("/api/control/demo")
async def control_demo():
    return fictional()

@app.get("/api/control/actual")
async def control_actual(request: Request):
    authorise(request)
    return {**actual_summary(list(reports.values())), "review_notes":review_notes, "issue_notes":issue_notes}

@app.post("/api/control/review/{run_id}")
async def control_review(run_id: str, note: ReviewNote, request: Request):
    authorise(request)
    if run_id not in reports or reports[run_id]["actual"] == "PASS":
        raise HTTPException(404,"Flagged assessment unavailable")
    review_notes[run_id] = record_note(note)
    return review_notes[run_id]

@app.post("/api/control/issue/{issue_id}")
async def control_issue(issue_id: str, note: ReviewNote, request: Request):
    authorise(request)
    if issue_id not in {i["id"] for i in fictional()["issues"]}:
        raise HTTPException(404,"Unknown demonstration issue")
    issue_notes[issue_id] = record_note(note)
    return issue_notes[issue_id]

@app.get("/api/control/executive.pdf")
async def control_pdf(request: Request, source: str = "actual"):
    authorise(request)
    if source not in ("actual","demo"):
        raise HTTPException(400,"Unknown report source")
    data = fictional() if source == "demo" else actual_summary(list(reports.values()))
    return Response(executive_pdf(data), media_type="application/pdf",
                    headers={"Content-Disposition":'attachment; filename="governance-executive.pdf"',"Cache-Control":"no-store"})

comparison_reports = OrderedDict()
class ComparisonRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    models: list[str]

@app.get("/model-lab")
async def model_lab():
    return FileResponse(BASE / "model_lab.html", media_type="text/html", headers={"Cache-Control":"no-store"})

@app.get("/api/comparison/config")
async def comparison_config(request: Request):
    authorise(request)
    return {"models":configured_models(),"cases":CASES,"reserved_calls_per_run":36}

@app.post("/api/comparison/{case_id}")
async def comparison_run(case_id: str, body: ComparisonRequest, request: Request):
    authorise(request)
    if case_id not in CASES or len(body.models)!=2 or len(set(body.models))!=2 or not set(body.models).issubset(configured_models()):
        raise HTTPException(400,"Select two distinct configured models and a known case")
    return await execute(request, lambda:compare(case_id,body.models),36,store=comparison_reports)

@app.get("/api/comparison-results")
async def comparison_results(request: Request):
    authorise(request)
    return list(comparison_reports.values())
