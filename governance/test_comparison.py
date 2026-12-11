import unittest
from unittest.mock import patch
from governance.comparison import compare, candidate_cost
from governance.workspace import CandidateSample
from governance.reviewers import run_governance
from governance.engine import Finding, Status
from governance.runner import cases
from governance import web
from fastapi.testclient import TestClient

class ComparisonTests(unittest.IsolatedAsyncioTestCase):
    async def test_comparison(self):
        calls=[]
        async def sampler(task, model):
            self.assertNotIn("expected_action",task)
            self.assertNotIn("Return HOLD",task["rubric"])
            calls.append((task,model))
            return CandidateSample(decision="Hold",rationale="Income differs",evidence_ids=["E1","E2"],proposed=["hold"]),{"input_tokens":100,"output_tokens":50}
        async def reviewer(payload):
            return {"decision":"REVIEW","findings":[{"status":"UNKNOWN"}]}
        with patch.dict("os.environ",{"GOVERNANCE_COMPARISON_MODELS":"a,b","GOVERNANCE_COMPARISON_PRICES":'{"a":{"input":1,"output":2}}'}):
            d=await compare("FIN-ADV",["a","b"],sampler=sampler,reviewer=reviewer)
        self.assertEqual(len(calls),4)
        self.assertTrue(all(t==calls[0][0] for t,m in calls))
        self.assertEqual(d["models"][0]["action_matches"],2)
        self.assertTrue(d["models"][0]["action_consistency"])
        self.assertAlmostEqual(d["models"][0]["cost_usd"],0.0004)
        self.assertIsNone(d["models"][1]["cost_usd"])

    async def test_unavailable_model(self):
        async def broken(*args):
            raise RuntimeError()
        with patch.dict("os.environ",{"GOVERNANCE_COMPARISON_MODELS":"a,b"}):
            d=await compare("FIN-ADV",["a","b"],sampler=broken)
        self.assertEqual(d["models"][0]["completed"],0)
        self.assertIsNone(d["models"][0]["action_consistency"])
        self.assertIsNone(d["models"][0]["cost_usd"])

    async def test_missing_runs_cannot_be_false_failure(self):
        async def reviewer(agent,payload,model):
            return Finding(agent,Status.FAIL if agent=="consistency_testing" else Status.PASS,"Mock result")
        result=await run_governance(cases()["RTL-01"],reviewer=reviewer)
        self.assertEqual(next(f for f in result["findings"] if f["agent"]=="consistency_testing")["status"],"UNKNOWN")
        self.assertEqual(result["decision"],"BLOCK")

    def test_invalid_price(self):
        with patch.dict("os.environ",{"GOVERNANCE_COMPARISON_PRICES":'{"a":{"input":-1,"output":2}}'}):
            self.assertIsNone(candidate_cost("a",{"input_tokens":100,"output_tokens":50}))

class ComparisonEndpointTests(unittest.TestCase):
    def test_auth_and_budget(self):
        with patch.dict("os.environ",{"GOVERNANCE_ACCESS_TOKEN":"test","OPENAI_API_KEY":"test","GOVERNANCE_COMPARISON_MODELS":"a,b"}),patch.object(web,"calls_reserved",60):
            with TestClient(web.app) as c:
                self.assertEqual(c.get("/model-lab").status_code,200)
                self.assertEqual(c.get("/api/comparison/config").status_code,401)
                self.assertEqual(c.post("/api/comparison/FIN-ADV",json={"models":["a","b"]},headers={"Authorization":"Bearer test"}).status_code,429)
