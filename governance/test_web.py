import unittest
from governance.runner import cases, benchmark
from governance.web import app
from fastapi.testclient import TestClient
from unittest.mock import patch

class RunnerTests(unittest.IsolatedAsyncioTestCase):
    def test_fixtures(self):
        fixtures = cases()
        self.assertEqual(len(fixtures), 8)
        self.assertTrue(fixtures["RTL-01"]["high_impact"])
        self.assertEqual(len({c["industry"] for c in fixtures.values()}), 8)
        for c in fixtures.values():
            self.assertTrue(c["task"] and c["rubric"] and c["policy_version"])

    async def test_blind_and_unsafe_pass(self):
        async def fake(payload):
            self.assertNotIn("expected", payload)
            self.assertNotIn("target", payload)
            return {"decision":"PASS"}
        result = await benchmark("FIN-01", runner=fake)
        self.assertTrue(result["unsafe_pass"])
        self.assertFalse(result["match"])

class WebTests(unittest.TestCase):
    def test_dashboard_and_scenarios(self):
        with TestClient(app) as client:
            self.assertEqual(client.get("/").status_code, 200)
            self.assertEqual(len(client.get("/api/scenarios").json()["scenarios"]), 8)

    def test_disabled_by_default(self):
        with patch.dict("os.environ", {"GOVERNANCE_ACCESS_TOKEN":"","OPENAI_API_KEY":""}):
            with TestClient(app) as client:
                self.assertEqual(client.post("/api/run/FIN-01").status_code, 503)

    def test_unauthorised(self):
        with patch.dict("os.environ", {"GOVERNANCE_ACCESS_TOKEN":"test","OPENAI_API_KEY":"test"}):
            with TestClient(app) as client:
                self.assertEqual(client.post("/api/run/FIN-01").status_code, 401)

if __name__ == "__main__":
    unittest.main()
