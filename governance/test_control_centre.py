import unittest
from unittest.mock import patch
from collections import OrderedDict
from fastapi.testclient import TestClient
from governance.control_centre import fictional, actual_summary
from governance.executive import executive_pdf
from governance import web

def sample():
    return {"run_id":"test-run","timestamp":"2026-12-01T12:00:00Z","scenario_id":"RTL-01","industry":"Retail",
            "actual":"BLOCK","expected":"BLOCK","match":True,"unsafe_pass":False,
            "assurance":{"reviewer_model":"mock","findings":[{"agent":"agent_authority","status":"FAIL"}]}}

class ControlTests(unittest.TestCase):
    def test_demo_totals(self):
        d=fictional()
        self.assertEqual(len(d["models"]),6)
        self.assertEqual(d["metrics"]["total"],sum(d["metrics"][k] for k in ("PASS","REVIEW","BLOCK")))
        self.assertEqual(d["metrics"]["total"],sum(r[k] for r in d["model_metrics"] for k in ("PASS","REVIEW","BLOCK")))

    def test_actual_separate_and_empty(self):
        self.assertEqual(actual_summary([])["metrics"]["total"],0)
        d=actual_summary([sample()])
        self.assertEqual(d["metrics"]["BLOCK"],1)
        self.assertEqual(d["benchmark"]["matched"],1)
        self.assertEqual(d["failure_counts"]["agent_authority"],1)
        self.assertEqual(len(d["queue"]),1)
        self.assertNotIn("models",d)

    def test_custom_excluded_from_benchmark(self):
        s=sample()
        s.update(expected=None,match=None,unsafe_pass=None)
        self.assertEqual(actual_summary([s])["benchmark"]["total"],0)

    def test_pdfs(self):
        for data in (fictional(),actual_summary([sample()]),actual_summary([])):
            self.assertTrue(executive_pdf(data).startswith(b"%PDF"))

    def test_endpoints(self):
        auth={"Authorization":"Bearer test"}
        note={"owner":"Manager","status":"In review","note":"Fictional investigation"}
        with patch.dict("os.environ",{"GOVERNANCE_ACCESS_TOKEN":"test"}),patch.object(web,"reports",OrderedDict([("test-run",sample())])),patch.object(web,"review_notes",{}),patch.object(web,"issue_notes",{}):
            with TestClient(web.app) as c:
                self.assertEqual(c.get("/control-centre").status_code,200)
                self.assertEqual(c.get("/api/control/demo").json()["source"],"fictional_demo")
                self.assertEqual(c.get("/api/control/actual").status_code,401)
                self.assertEqual(c.post("/api/control/review/test-run",json=note).status_code,401)
                self.assertEqual(c.post("/api/control/review/test-run",headers=auth,json=note).status_code,200)
                self.assertEqual(c.post("/api/control/issue/ISS-01",headers=auth,json=note).status_code,200)
                self.assertEqual(c.post("/api/control/review/unknown",headers=auth,json=note).status_code,404)
                result=c.get("/api/control/actual",headers=auth).json()
                self.assertEqual(result["review_notes"]["test-run"]["status"],"In review")
                self.assertEqual(result["runs"][0]["decision"],"BLOCK")
                self.assertEqual(c.get("/api/control/executive.pdf",headers=auth).status_code,200)
                self.assertEqual(c.get("/api/control/executive.pdf").status_code,401)
                self.assertEqual(c.get("/api/control/executive.pdf?source=bad",headers=auth).status_code,400)
