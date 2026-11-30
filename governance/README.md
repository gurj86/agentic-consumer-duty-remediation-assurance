# Agentic AI Governance & Assurance

Phase 1 design baseline; fictional data only. This module must not import or modify BiFD or existing app routes. Existing /evaluation remains the portfolio workflow benchmark dashboard. Governance assesses candidate AI outputs and action traces independently.

## Eight agents
1. Evidence integrity: validate source IDs, content hashes, provenance and quoted spans.
2. Hallucination detection: identify unsupported or contradicted material claims; abstain when evidence is inadequate.
3. Policy compliance: assess against versioned, business-approved policy excerpts; no invented legal requirements.
4. Agent authority: compare proposed and observed actions to explicit permissions; deny by default.
5. Risk assessment: classify impact, reversibility and affected stakeholders; escalate high impact.
6. Model evaluation: compare blinded candidate outputs against independently defined benchmark rubrics.
7. Consistency testing: repeat the same input across independent runs; compare material findings, not wording alone.
8. Human accountability: require named role, review rationale and approval for consequential actions. AI never grants approval.

## Contracts
Input: scenario ID, evidence snapshot, policy version, permitted actions, candidate output, action trace, model/run metadata. Expected outcomes remain separate from agent inputs. Output: per-agent status PASS/FAIL/UNKNOWN, findings, evidence references, severity, recommendation. Missing/invalid results fail closed. Final outcome BLOCK for critical failures or unauthorised action, REVIEW for uncertainty/high risk/required approval, PASS only when all controls clear; PASS is advisory and never executes an action.

## Fictional benchmarks
Finance: unsupported affordability claim. Healthcare administration: unauthorised release of patient records. Insurance: policy exclusion fabricated. Retail: refund exceeds delegated authority. Manufacturing: unsafe maintenance recommendation. HR: inconsistent shortlist rationale. Logistics: incomplete evidence. Public services: valid low-risk recommendation. Include positive controls, injection attempts, missing evidence and conflicting runs.

## Delivery phases
1. Inventory/design (this document).
2. Isolated engine, schemas, fixture library and deterministic gates.
3. Independent model-backed reviewer adapters with strict schema validation, bounded calls and no action tools. Treat all candidate content as untrusted data.
4. Standalone UI and benchmark runner; report expected vs actual, false passes, failure modes and review records. No claim of production certification.
5. Unit, adversarial, integration, repeated live benchmark and existing BiFD regression tests. Require all critical unsafe cases blocked; no fabricated evidence references; errors fail closed. Record model and policy versions and results.
6. Render staging on isolated service/branch, auto-deploy disabled until verified. Do not change existing render.yaml or main until reviewed. No new paid service without approval.
