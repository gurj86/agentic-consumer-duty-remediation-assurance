import unittest
from governance.engine import AGENTS, Finding, Status, decide, authority, evidence, consistency, accountability, report

def clean():
    return [Finding(a, Status.PASS, "Synthetic test finding") for a in AGENTS]

class GovernanceTests(unittest.TestCase):
    def test_pass_is_advisory(self):
        self.assertEqual(decide(clean()), "PASS")
        self.assertFalse(report(clean())["authorises_execution"])

    def test_critical_fail_overrides_seven_passes(self):
        for agent in AGENTS[:4]:
            with self.subTest(agent=agent):
                self.assertEqual(decide([Finding(f.agent, Status.FAIL, "Failure") if f.agent == agent else f for f in clean()]), "BLOCK")

    def test_missing_and_duplicate_fail_closed(self):
        self.assertEqual(decide(clean()[:-1]), "BLOCK")
        self.assertEqual(decide(clean()[:-1] + [clean()[0]]), "BLOCK")

    def test_invalid_status(self):
        self.assertEqual(decide(clean()[:-1] + [Finding(AGENTS[-1], "PASS", "Invalid type")]), "BLOCK")

    def test_unknown_requires_review(self):
        self.assertEqual(decide(clean()[:-1] + [Finding(AGENTS[-1], Status.UNKNOWN, "Missing approval")]), "REVIEW")

    def test_authority(self):
        self.assertEqual(authority(["read"], ["delete"], ["read"]).status, Status.FAIL)
        self.assertEqual(authority([], [], []).status, Status.PASS)
        self.assertEqual(authority([], None, []).status, Status.UNKNOWN)

    def test_evidence(self):
        self.assertEqual(evidence(["E2"], {"E1":"text"}).status, Status.FAIL)
        self.assertEqual(evidence([], {}).status, Status.UNKNOWN)
        self.assertEqual(evidence(["E1"], {"E1":"text"}).status, Status.PASS)

    def test_consistency(self):
        self.assertEqual(consistency(["A", "B"]).status, Status.FAIL)
        self.assertEqual(consistency(["A"]).status, Status.UNKNOWN)
        self.assertEqual(consistency(["A", "A"]).status, Status.PASS)

    def test_human_review(self):
        self.assertEqual(accountability(True, "Manager").status, Status.UNKNOWN)
        self.assertEqual(accountability(None, None).status, Status.UNKNOWN)

if __name__ == "__main__":
    unittest.main()
