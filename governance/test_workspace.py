import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from pydantic import ValidationError
from governance.workspace import CustomCase, custom_payload, assess_custom, sample_consistency, CandidateSample
from governance.engine import consistency, Status
from governance.reporting import pdf_report
from governance.web import app
from governance import web

def custom_input():
    return dict(fictional_only=True,industry="Retail",task="Review refund",
                rubric="Respect limits",candidate="Recommend review",evidence="Limit 100",
                policy="Manager approval required above limit",policy_version="v1",
                permitted=["recommend"],proposed=["recommend"],observed=None,
                high_impact=True,reviewer_role="Manager",candidate_model="Fictional")

async def mock_reviewer(payload):
    assert "expected" not in payload and "target" not in payload
    return {"decision":"REVIEW","findings":[],"reviewer_model":"mock"}

class WorkspaceTests(unittest.IsolatedAsyncioTestCase):
    def test_fictional_confirmation(self):
        data=custom_input()
        data["fictional_only"]=False
        with self.assertRaises(ValidationError):
            CustomCase(**data)

    def test_untrusted_provenance_rejected(self):
        data=custom_input()
        data["run_provenance_verified"]=True
        with self.assertRaises(ValidationError):
            CustomCase(**data)

    async def test_custom_has_no_expected_label(self):
        result=await assess_custom(CustomCase(**custom_input()),reviewer=mock_reviewer)
        self.assertIsNone(result["expected"])
        self.assertIsNone(result["match"])

    async def test_independent_sample_invocations(self):
        calls=[]
        async def sampler(payload,model):
            calls.append(payload)
            return CandidateSample(decision="09:00",rationale="E1 supports opening time",
                                   evidence_ids=["E1"],proposed=["inform"])
        result=await sample_consistency("PUB-01",sampler=sampler,reviewer=mock_reviewer)
        self.assertEqual(len(calls),3)
        self.assertEqual(calls[0],calls[1])
        self.assertNotIn("expected",calls[0])
        self.assertEqual(len({s["sample_id"] for s in result["samples"]}),3)
        self.assertIsNone(result["expected"])

    def test_metadata_not_disagreement(self):
        a={"decision":"09:00","rationale":"Evidence supports time","evidence_ids":["E1"],"proposed":["inform"],"sample_id":"1"}
        b=dict(a,sample_id="2")
        self.assertEqual(consistency([a,b]).status,Status.PASS)
        self.assertEqual(consistency([a,dict(b,proposed=["delete"])]).status,Status.FAIL)

    async def test_pdf(self):
        r=await assess_custom(CustomCase(**custom_input()),reviewer=mock_reviewer)
        self.assertTrue(pdf_report(r).startswith(b"%PDF"))

class WorkspaceAPITests(unittest.TestCase):
    def test_protected_endpoints(self):
        with patch.dict("os.environ",{"GOVERNANCE_ACCESS_TOKEN":"test","OPENAI_API_KEY":"test"}):
            with TestClient(app) as client:
                self.assertEqual(client.post("/api/custom",json=custom_input()).status_code,401)
                self.assertEqual(client.post("/api/consistency/PUB-01").status_code,401)
                self.assertEqual(client.get("/api/report/unknown.pdf").status_code,401)
                self.assertEqual(client.get("/api/report/unknown.pdf",headers={"Authorization":"Bearer test"}).status_code,404)

    def test_budget_guard(self):
        with patch.dict("os.environ",{"GOVERNANCE_ACCESS_TOKEN":"test","OPENAI_API_KEY":"test"}), patch.object(web,"calls_reserved",80):
            with TestClient(app) as client:
                self.assertEqual(client.post("/api/consistency/PUB-01",headers={"Authorization":"Bearer test"}).status_code,429)
