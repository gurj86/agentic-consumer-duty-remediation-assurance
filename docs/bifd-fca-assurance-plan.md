# BiFD AI assurance enhancement — controlled delivery plan
Baseline review: 2026-12-14. Synthetic demonstration only. No FCA approval or certification.
Source: https://www.fca.org.uk/publications/good-poor-practice/ai-financial-services (published 2026-10-19; updated 2026-12-01).
The FCA examples are illustrative, not new rules. Applicability of Handbook provisions depends on the firm and use case.

## Scope and baseline
- bifd_workflow.py: six specialists, lead QA, independent AI governance, exact excerpt validation, deterministic recommendation, targeted governance challenge and optional coaching. Governance is AI challenge, not independent human validation.
- bifd.html: manual confirmation/override with rationale, fictional-only declaration, local report, coaching preview. No durable assessment audit database.
- bifd_demo.js: 12 authored MI simulations; selected questions are not comprehensive benchmarks.
- evaluation.html and app.py /api/evaluation: separate portfolio benchmark harness covering Consumer Duty, motor finance and remediation, with expected recommendation, traceability counts and volatile history. Not BiFD question-level independent validation. Leave untouched, including any separately hosted evaluation product.
- PR 27: previous proposed summary, evidence labels and agreement metrics not present in inspected main. Reconcile before integration; do not duplicate. Exact excerpt matching is not semantic sufficiency.
- No live model test performed in baseline review; provider revision, Render settings and deployment not verified.

## Control map and delivery gates
| FCA publication | Existing evidence | Gap / proposed change | Phase |
|---|---|---|---|
| 3.4 case N, 3.2 case K | reviewer override; exact excerpt checking | blind independent baseline before AI reveal; separate author, adjudicator, evidence and reasoning rubric, missed risks | 1 |
| 2.2, 3.3, 3.5 | original challenged findings, workflow and grounding versions, local PDF | run identity, UTC start/end, requested model identifier (not assumed provider snapshot), methodology and case versions, human events and local export; immutable production storage is a future gap | 1 |
| 2.1 case B, 2.3 | vulnerability agent, fictional MI cases | paired counterfactual tests with invariant and expected-change assertions; distinguish legitimate support differences from unjustified treatment | 2 |
| 3.5 case P, 3.3 case M | deterministic QA outcome | business-defined validated thresholds and critical-miss escalation; no green without adequate denominator and completed validation | 3 |
| 1.1, 3.1, 4 | curated CONC 7.3, PRIN 2A, FG21/1 and FOS references; timeout and synthetic boundary | mapping with control evidence, applicability, gaps, owner and retest; production resilience, supplier oversight, access, incident response remain open | 4 |

## Acceptance and release
Phase 1: add isolated BiFD assurance module; reference assessments must be locked before live AI results are visible. Do not present pre-authored examples as actual independent reviewers. Keep original AI and human outputs separate; adjudication records reasons without rewriting baseline. Report agreement with denominator, missed critical risks, evidence integrity vs semantic relevance, rubric results; unassessed measures unavailable. Local export only, synthetic data, no names or employer records; disclose lack of authenticated identity or immutable storage. Preserve existing QA/coaching and MI.
Phase 2: use paired scenarios with predeclared expected invariants and justified changes. No inference of group fairness from tiny synthetic samples. Repeat runs for probabilistic variation, track model/version, explicit cost cap.
Phase 3: separate QA case outcome from AI performance RAG; validated configurable criteria, version and owner; critical misses override favourable average; insufficient coverage cannot be green. Escalation simulated only, no automated customer action.
Phase 4: publish traceability map with statuses implemented/partial/planned, source and test evidence, limitations and firm-specific applicability. Review CONC 7.3, PRIN 2A, FG21/1, SYSC and DISP where relevant; distinguish guidance, rules and illustrative cases.
Each phase: separate PR, offline unit and frontend regression tests, review diffs against current main, synthetic live smoke test after approved deployment, record results. Never modify the separate evaluation application or shared evaluation endpoints. Do not change default model or hosting in this programme. No customer data or production claims. No deployment of untested code.
