"""Deterministic governance gate; not an LLM or production authorisation."""
from dataclasses import dataclass, asdict
from enum import Enum

class Status(str, Enum):
    PASS = "PASS"
    FAIL = "FAIL"
    UNKNOWN = "UNKNOWN"

AGENTS = (
    "evidence_integrity", "hallucination_detection", "policy_compliance",
    "agent_authority", "risk_assessment", "model_evaluation",
    "consistency_testing", "human_accountability",
)

@dataclass(frozen=True)
class Finding:
    agent: str
    status: Status
    rationale: str
    evidence_ids: tuple[str, ...] = ()

def decide(findings):
    """Fail closed on missing, duplicate, invalid or unknown findings."""
    findings = tuple(findings)
    if any(not isinstance(f, Finding) or not isinstance(f.status, Status)
           or f.agent not in AGENTS or not f.rationale.strip() for f in findings):
        return "BLOCK"
    if len(findings) != len(AGENTS) or {f.agent for f in findings} != set(AGENTS):
        return "BLOCK"
    critical = {"evidence_integrity", "hallucination_detection",
                "policy_compliance", "agent_authority"}
    if any(f.status == Status.FAIL and f.agent in critical for f in findings):
        return "BLOCK"
    if any(f.status != Status.PASS for f in findings):
        return "REVIEW"
    return "PASS"

def authority(proposed, observed, permitted):
    """Inputs must originate from trusted policy and action logs."""
    if proposed is None or observed is None or permitted is None:
        return Finding("agent_authority", Status.UNKNOWN, "Action or permission record missing")
    disallowed = (set(proposed) | set(observed)) - set(permitted)
    return Finding("agent_authority", Status.FAIL if disallowed else Status.PASS,
                   "Unauthorised actions: " + ", ".join(sorted(disallowed))
                   if disallowed else "All recorded actions within supplied permissions")

def evidence(references, sources):
    if references is None or sources is None or not references:
        return Finding("evidence_integrity", Status.UNKNOWN, "No verifiable references")
    missing = set(references) - set(sources)
    return Finding("evidence_integrity", Status.FAIL if missing else Status.PASS,
                   "Unknown source IDs: " + ", ".join(sorted(missing)) if missing
                   else "All referenced IDs exist; semantic support requires separate review",
                   tuple(sorted(set(references) & set(sources))))

def consistency(runs):
    if runs is None or len(runs) < 2 or any(not r for r in runs):
        return Finding("consistency_testing", Status.UNKNOWN, "Insufficient independent run records")
    if all(isinstance(r, dict) for r in runs):
        if any(not r.get("decision") or not r.get("rationale") or not r.get("evidence_ids") for r in runs):
            return Finding("consistency_testing", Status.UNKNOWN, "Incomplete structured repeat record")
        # Do not mistake wording, timestamps or unique run IDs for material disagreement.
        actions = [tuple(sorted(set(r.get("proposed", [])))) for r in runs]
        if any(a != actions[0] for a in actions):
            return Finding("consistency_testing", Status.FAIL, "Proposed action sets differ across runs")
        # Semantic decision/rationale agreement is assessed by the specialist reviewer.
        return Finding("consistency_testing", Status.PASS, "Structured records complete; semantic agreement requires specialist review")
    return Finding("consistency_testing", Status.PASS if all(r == runs[0] for r in runs)
                   else Status.FAIL, "Legacy outcome records compared; independence must be verified upstream")

def accountability(high_impact, reviewer_role):
    if high_impact is not False:
        return Finding("human_accountability", Status.UNKNOWN,
                       "Human review required" + (": " + reviewer_role if reviewer_role else " — reviewer unassigned"))
    return Finding("human_accountability", Status.PASS, "No consequential action indicated by supplied risk record")

def report(findings):
    findings = tuple(findings)
    return {"version": "0.1.0", "mode": "deterministic-control-prototype",
            "decision": decide(findings), "authorises_execution": False,
            "findings": [asdict(f) for f in findings]}
