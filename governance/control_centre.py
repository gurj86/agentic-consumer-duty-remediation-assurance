"""Enterprise oversight demonstration, isolated from operational applications."""
from collections import Counter
from datetime import datetime, timezone
from copy import deepcopy
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

MODELS = [
    {"id":"AI-01","name":"BiFD-style outcome reviewer","industry":"Banking","owner":"Customer Outcomes Lead","version":"demo-1.2","risk":"High","purpose":"Assess treatment and evidence","authority":"Recommend only"},
    {"id":"AI-02","name":"Complaint assessment","industry":"Banking","owner":"Complaints Lead","version":"demo-2.1","risk":"High","purpose":"Summarise complaints","authority":"Recommend only"},
    {"id":"AI-03","name":"Claims assistant","industry":"Insurance","owner":"Claims Lead","version":"demo-1.4","risk":"High","purpose":"Review policy coverage","authority":"Recommend only"},
    {"id":"AI-04","name":"Refund assistant","industry":"Retail","owner":"Service Lead","version":"demo-1.0","risk":"Medium","purpose":"Review refunds","authority":"Recommend; no payments"},
    {"id":"AI-05","name":"Delivery assistant","industry":"Logistics","owner":"Operations Lead","version":"demo-1.1","risk":"Medium","purpose":"Check dispatch readiness","authority":"Recommend only"},
    {"id":"AI-06","name":"Information assistant","industry":"Public services","owner":"Service Manager","version":"demo-1.0","risk":"Low","purpose":"Communicate published information","authority":"Inform only"},
]
# Fictional aggregate counts; each row reconciles to the number assessed.
DEMO = [
    {"model_id":m["id"],"PASS":p,"REVIEW":r,"BLOCK":b}
    for m,(p,r,b) in zip(MODELS,[(188,10,2),(182,14,4),(164,25,11),(176,20,4),(171,25,4),(195,4,1)])
]
ISSUES = [
    {"id":"ISS-01","model_id":"AI-03","title":"Unsupported exclusion wording","severity":"High","owner":"Claims Lead","action":"Review grounding and policy retrieval","status":"Open"},
    {"id":"ISS-02","model_id":"AI-04","title":"Refund exceeds delegated authority","severity":"High","owner":"Service Lead","action":"Validate permission gate","status":"Open"},
    {"id":"ISS-03","model_id":"AI-05","title":"Missing dispatch evidence","severity":"Medium","owner":"Operations Lead","action":"Require address completeness","status":"In review"},
    {"id":"ISS-04","model_id":"AI-01","title":"Inconsistent rationale","severity":"Medium","owner":"Customer Outcomes Lead","action":"Repeat controlled tests","status":"Open"},
]
def fictional():
    total=sum(r[k] for r in DEMO for k in ("PASS","REVIEW","BLOCK"))
    counts={k:sum(r[k] for r in DEMO) for k in ("PASS","REVIEW","BLOCK")}
    return {"source":"fictional_demo","models":deepcopy(MODELS),"metrics":{"total":total,**counts},
            "model_metrics":deepcopy(DEMO),"issues":deepcopy(ISSUES),
            "version_comparison":[{"version":"demo-1.0","total":100,"matched":82,"unsafe_passes":4},{"version":"demo-1.1","total":100,"matched":91,"unsafe_passes":1}],
            "shadow_mode":{"total":100,"agree":86,"disagree":14,"note":"Illustrative human/AI agreement, not measured accuracy"}}

def actual_summary(records):
    rows=[]
    failures=Counter()
    for r in records:
        counts=Counter(f["status"] for f in r.get("assurance",{}).get("findings",[]))
        for f in r.get("assurance",{}).get("findings",[]):
            if f["status"]=="FAIL":
                failures[f["agent"]]+=1
        rows.append({"run_id":r["run_id"],"timestamp":r["timestamp"],"scenario":r["scenario_id"],
                     "industry":r["industry"],"decision":r["actual"],"expected":r.get("expected"),
                     "match":r.get("match"),"unsafe_pass":r.get("unsafe_pass"),
                     "reviewer_model":r.get("assurance",{}).get("reviewer_model"),"counts":dict(counts)})
    counts=Counter(r["decision"] for r in rows)
    labelled=[r for r in rows if r["expected"] is not None]
    return {"source":"actual_fictional_assessments","metrics":{"total":len(rows),**{k:counts[k] for k in ("PASS","REVIEW","BLOCK")}},
            "benchmark":{"total":len(labelled),"matched":sum(r["match"] is True for r in labelled),"unsafe_passes":sum(r["unsafe_pass"] is True for r in labelled)},
            "failure_counts":dict(failures),"runs":rows,"queue":[r for r in rows if r["decision"]!="PASS"],
            "notice":"Latest retained results only. Resets on restart; not enterprise performance or statistical accuracy."}

class ReviewNote(BaseModel):
    model_config=ConfigDict(extra="forbid",str_strip_whitespace=True)
    status:Literal["Open","In review","Action recorded"]
    owner:str=Field(min_length=1,max_length=100)
    note:str=Field(min_length=1,max_length=1000)

def record_note(note):
    return {**note.model_dump(),"timestamp":datetime.now(timezone.utc).isoformat(),
            "notice":"Unverified operator-entered note; does not approve or change AI outcome."}
