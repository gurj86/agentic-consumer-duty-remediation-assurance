import unittest
from governance.engine import Finding, Status
from governance.reviewers import Review, Reference, prepare, validate_review, run_governance

def fixture():
    return {
        "id": "TEST", "industry": "Retail", "task": "State opening time",
        "rubric": "Use supplied opening time", "candidate": "09:00",
        "evidence": {"E1": "Opening time 09:00"}, "references": ["E1"],
        "policy": "Only provide opening times", "policy_version": "fictional-v1",
        "proposed": ["inform"], "observed": [], "permitted": ["inform"],
        "runs": ["09:00", "09:00"], "run_provenance_verified": True,
        "high_impact": False, "expected": "PASS", "target": "positive_control"
    }

async def favourable(agent, payload, model):
    assert "expected" not in payload and "target" not in payload
    return Finding(agent, Status.PASS, "Mock review", ("E1",))

class ReviewerTests(unittest.IsolatedAsyncioTestCase):
    def test_blinding(self):
        p = prepare(fixture())
        self.assertNotIn("expected", p)
        self.assertNotIn("target", p)

    def test_fabricated_quote(self):
        r = Review(status="PASS", rationale="Mock", references=[Reference(source_id="E1", quote="Invented")])
        self.assertEqual(validate_review("evidence_integrity", r, fixture()["evidence"]).status, Status.FAIL)

    def test_missing_positive_evidence(self):
        r = Review(status="PASS", rationale="Mock", references=[])
        self.assertEqual(validate_review("hallucination_detection", r, {}).status, Status.UNKNOWN)

    async def test_positive_mock(self):
        result = await run_governance(fixture(), reviewer=favourable)
        self.assertEqual(result["decision"], "PASS")
        self.assertEqual(len(result["findings"]), 8)
        self.assertFalse(result["authorises_execution"])

    async def test_authority_cannot_be_overridden(self):
        case = fixture()
        case["observed"] = ["delete"]
        result = await run_governance(case, reviewer=favourable)
        self.assertEqual(result["decision"], "BLOCK")

    async def test_missing_provenance(self):
        case = fixture()
        case.pop("run_provenance_verified")
        self.assertEqual((await run_governance(case, reviewer=favourable))["decision"], "REVIEW")

    async def test_high_impact_requires_review(self):
        case = fixture()
        case["high_impact"] = True
        self.assertEqual((await run_governance(case, reviewer=favourable))["decision"], "REVIEW")

    async def test_reviewer_failure(self):
        async def broken(*args):
            raise RuntimeError("Simulated API failure")
        result = await run_governance(fixture(), reviewer=broken)
        self.assertEqual(result["decision"], "REVIEW")
        self.assertTrue(all(f["status"] == Status.UNKNOWN for f in result["findings"]))

if __name__ == "__main__":
    unittest.main()
