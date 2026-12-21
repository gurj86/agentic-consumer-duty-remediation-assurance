"""Offline control tests: no API calls. Run python -m unittest test_bifd -v."""
import unittest
from unittest.mock import AsyncMock, patch
from types import SimpleNamespace
from bifd_workflow import (BiFDInput, Finding, Evidence, QUESTIONS, SPECIALISTS,
    SpecialistResult, Summary, Governance, validate_input, validate_findings, overall, run_bifd,
    KNOWLEDGE, AGENT_SOURCES, grounding)

def case(text="Recorded monthly disposable income of £120."):
    return BiFDInput(agreement="PCP",synthetic_confirmed=True,case={"investigation":text})

def finding(q="Q05",status="Pass",excerpt="£120",source="CASE.investigation"):
    return Finding(question_id=q,status=status,rationale="Illustrative assessment",
        evidence=[Evidence(source=source,excerpt=excerpt)],reference="CONC 7.3",reviewer_action="Verify.")

class Controls(unittest.TestCase):
    def test_source_assignment(self):
        self.assertEqual(set(AGENT_SOURCES), {name for name, _ in SPECIALISTS} | {"Lead QA","Independent governance"})
        for name, ids in AGENT_SOURCES.items():
            self.assertTrue(ids)
            self.assertTrue(set(ids) <= set(KNOWLEDGE))
            for key in ids:
                self.assertIn(KNOWLEDGE[key][2],grounding(name))
    def test_reference_not_supplied(self):
        f=finding()
        f.reference="DRN-5634627"
        self.assertEqual(validate_findings([f],["Q05"],validate_input(case()),AGENT_SOURCES["Affordability"])[0].status,"Further review")
    def test_reference_supplied(self):
        f=finding()
        f.reference="DRN-6129262"
        self.assertEqual(validate_findings([f],["Q05"],validate_input(case()),AGENT_SOURCES["Affordability"])[0].status,"Pass")
    def test_fabricated_quote(self):
        self.assertEqual(validate_findings([finding(excerpt="£900")],["Q05"],validate_input(case()))[0].status,"Further review")
    def test_fake_source(self):
        self.assertEqual(validate_findings([finding(source="CALL-9.notes")],["Q05"],validate_input(case()))[0].status,"Further review")
    def test_real_quote(self):
        self.assertEqual(validate_findings([finding()],["Q05"],validate_input(case()))[0].status,"Pass")
    def test_no_evidence(self):
        f=finding();f.evidence=[]
        self.assertEqual(validate_findings([f],["Q05"],validate_input(case()))[0].status,"Further review")
    def test_duplicate(self):
        self.assertEqual(validate_findings([finding(),finding()],["Q05"],validate_input(case()))[0].status,"Further review")
    def test_missing(self):
        self.assertEqual(validate_findings([],["Q05"],validate_input(case()))[0].status,"Further review")
    def test_incomplete_overall(self):
        self.assertEqual(overall([finding()]),"Further review")
    def test_complete_pass(self):
        self.assertEqual(overall([finding(q) for q in QUESTIONS]),"Pass")
    def test_fail_precedence(self):
        self.assertEqual(overall([finding(q,"Fail" if q=="Q05" else "Pass") for q in QUESTIONS]),"Fail")
    def test_all_na_not_pass(self):
        self.assertEqual(overall([finding(q,"Not applicable") for q in QUESTIONS]),"Further review")
    def test_pii(self):
        for text in ["demo@example.invalid","07123 456789","123456789"]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                validate_input(case(text))
    def test_empty(self):
        with self.assertRaises(ValueError):validate_input(case(""))
    def test_confirmation(self):
        with self.assertRaises(ValueError):
            BiFDInput(agreement="PCP",synthetic_confirmed=False,case={})
    def test_extra_field(self):
        with self.assertRaises(ValueError):
            BiFDInput(agreement="PCP",synthetic_confirmed=True,case={"name":"fictional"})
    def test_call_source(self):
        c=BiFDInput(agreement="PCP",synthetic_confirmed=True,case={},calls=[{"notes":"Fictional call"}])
        self.assertEqual(validate_input(c),{"CALL-1.notes":"Fictional call"})

class Workflow(unittest.IsolatedAsyncioTestCase):
    async def test_governance_rebuilds_summary(self):
        outputs=[SpecialistResult(findings=[finding(q) for q in ids]) for _,ids in SPECIALISTS]
        outputs += [Summary(rationale="Draft",actual_harm="Unsupported claim",potential_harm="Unknown",feedback="Draft"),
                    Governance(concerns=["Unsupported harm"],challenged_questions=["Q05"],summary_supported=False)]
        with patch("bifd_workflow.Runner.run",new=AsyncMock(side_effect=[SimpleNamespace(final_output=x) for x in outputs])) as runner:
            activity=[]
            events=[]
            result=await run_bifd(case(), activity=activity.append, progress=lambda name,state: events.append((name,state)))
        self.assertEqual([e["target"] for e in activity if e["type"]=="handover"],["Lead QA","Independent governance"])
        self.assertEqual(activity[-1]["questions"],["Q05"])
        self.assertEqual(sum(len(e["matched"]) for e in activity if e["type"]=="checked"),20)
        self.assertNotIn("£120",str(activity))
        self.assertEqual(runner.await_count,8)
        for name in AGENT_SOURCES:
            self.assertLess(events.index((name,"running")),events.index((name,"complete")))
        self.assertEqual(events[-4:],[("Lead QA","running"),("Lead QA","complete"),("Independent governance","running"),("Independent governance","complete")])
        self.assertEqual(result.agent_sources,AGENT_SOURCES)
        for call in runner.await_args_list:
            agent=call.args[0]
            self.assertIn(grounding(agent.name),agent.instructions)
        self.assertEqual(result.recommendation,"Further review")
        self.assertEqual(len(result.findings),20)
        self.assertIn("unresolved",result.summary.feedback.lower())
        self.assertEqual([f.question_id for f in result.original_challenged_findings],["Q05"])
        self.assertEqual(result.original_challenged_findings[0].status,"Pass")
        self.assertNotIn("Unsupported claim",result.summary.actual_harm)
    async def test_unchallenged_failure_retained(self):
        outputs=[SpecialistResult(findings=[finding(q,"Fail" if q=="Q04" else "Pass") for q in ids]) for _,ids in SPECIALISTS]
        outputs += [Summary(rationale="Draft",actual_harm="Unsupported claim",potential_harm="Unknown",feedback="Draft"),
                    Governance(concerns=["Unsupported harm"],challenged_questions=["Q05"],summary_supported=False)]
        with patch("bifd_workflow.Runner.run",new=AsyncMock(side_effect=[SimpleNamespace(final_output=x) for x in outputs])):
            result=await run_bifd(case())
        self.assertEqual(result.recommendation,"Fail")
        self.assertIn("Q04",result.summary.feedback)
        self.assertNotIn("Unsupported claim",result.summary.actual_harm)
    async def test_invalid_governance_id_does_not_blanket_downgrade(self):
        outputs=[SpecialistResult(findings=[finding(q,"Fail" if q=="Q05" else "Pass") for q in ids]) for _,ids in SPECIALISTS]
        outputs += [Summary(rationale="Draft",actual_harm="Unknown",potential_harm="Unknown",feedback="Draft"),
                    Governance(concerns=[],challenged_questions=["Q21","Q14","Q14"],summary_supported=True,
                               question_explanations=[{"question_id":"Q14","explanation":"Check the consistency of records."}])]
        with patch("bifd_workflow.Runner.run",new=AsyncMock(side_effect=[SimpleNamespace(final_output=x) for x in outputs])):
            result=await run_bifd(case())
        self.assertEqual(result.recommendation,"Fail")
        self.assertEqual(result.governance.challenged_questions,["Q14"])
        self.assertFalse(result.governance.summary_supported)
        self.assertTrue(any("unknown question identifiers" in c for c in result.governance.concerns))
        self.assertEqual([f.question_id for f in result.original_challenged_findings],["Q14"])
        by_id={f.question_id:f for f in result.findings}
        self.assertEqual(by_id["Q05"].status,"Fail")
        self.assertEqual(by_id["Q14"].status,"Further review")
        self.assertEqual(by_id["Q14"].evidence[0].excerpt,"£120")
        self.assertIn("Check the consistency",by_id["Q14"].rationale)
        self.assertEqual(sum(f.status=="Further review" for f in result.findings),1)
    async def test_invalid_id_only_prevents_unqualified_pass(self):
        outputs=[SpecialistResult(findings=[finding(q) for q in ids]) for _,ids in SPECIALISTS]
        outputs += [Summary(rationale="Draft",actual_harm="Unknown",potential_harm="Unknown",feedback="Draft"),
                    Governance(concerns=[],challenged_questions=["Q99"],summary_supported=True)]
        with patch("bifd_workflow.Runner.run",new=AsyncMock(side_effect=[SimpleNamespace(final_output=x) for x in outputs])):
            result=await run_bifd(case())
        self.assertEqual(result.recommendation,"Further review")
        self.assertTrue(all(f.status=="Pass" for f in result.findings))
        self.assertFalse(result.original_challenged_findings)
    async def test_valid_full_challenge_not_suppressed(self):
        outputs=[SpecialistResult(findings=[finding(q) for q in ids]) for _,ids in SPECIALISTS]
        outputs += [Summary(rationale="Draft",actual_harm="Unknown",potential_harm="Unknown",feedback="Draft"),
                    Governance(concerns=[],challenged_questions=list(QUESTIONS),summary_supported=False)]
        with patch("bifd_workflow.Runner.run",new=AsyncMock(side_effect=[SimpleNamespace(final_output=x) for x in outputs])):
            result=await run_bifd(case())
        self.assertTrue(all(f.status=="Further review" for f in result.findings))
        self.assertTrue(any("entire assessment" in c for c in result.governance.concerns))
        self.assertTrue(any("lacks a question-specific explanation" in c for c in result.governance.concerns))
    async def test_model_failure_stops_review(self):
        with patch("bifd_workflow.Runner.run",new=AsyncMock(side_effect=RuntimeError("simulated outage"))):
            events=[]
            with self.assertRaises(RuntimeError):await run_bifd(case(),progress=lambda name,state:events.append((name,state)))
            self.assertTrue(any(state=="failed" for _,state in events))
            self.assertFalse(any(state=="complete" for _,state in events))

class CoachingTests(unittest.IsolatedAsyncioTestCase):
    def input(self):
        from bifd_workflow import CoachingInput
        return CoachingInput(synthetic_confirmed=True,human_review_confirmed=True,
            findings=[finding("Q05","Fail")],human_decision="Fail",human_rationale="Reviewed fictional evidence.")
    async def test_coaching_does_not_change_qa(self):
        from bifd_workflow import run_coaching,CoachingResult,CoachingAdvice
        c=self.input()
        original=c.model_dump()
        out=CoachingResult(recommendations=[CoachingAdvice(question_ids=["Q05"],potential_root_cause="Unclear",priority="High",feedback="Review budget",learning_activity="Practice fictional scenarios",success_measure="Evidence recorded",followup="Review next sample")])
        with patch("bifd_workflow.Runner.run",new=AsyncMock(return_value=SimpleNamespace(final_output=out))) as runner:
            result=await run_coaching(c)
        self.assertEqual(runner.await_count,1)
        self.assertEqual(result.recommendations[0].question_ids,["Q05"])
        self.assertEqual(c.model_dump(),original)
    async def test_coaching_groups_more_than_three_failures(self):
        from bifd_workflow import CoachingInput, CoachingAdvice, CoachingResult, run_coaching
        case = CoachingInput.model_validate({
            **self.input().model_dump(),
            "findings": [finding(q, "Fail") for q in ("Q04", "Q05", "Q06", "Q07", "Q15")],
        })
        groups = [["Q15"], ["Q04", "Q05"], ["Q06", "Q07"]]
        result = CoachingResult(recommendations=[
            CoachingAdvice(question_ids=group, potential_root_cause="Unclear", priority="High",
                           feedback="Review evidence", learning_activity="Practise using the fictional case",
                           success_measure="Record the rationale", followup="Review the next fictional case")
            for group in groups
        ])
        with patch("bifd_workflow.Runner.run", new=AsyncMock(return_value=SimpleNamespace(final_output=result))) as runner:
            self.assertEqual(await run_coaching(case), result)
        runner.assert_awaited_once()
        self.assertEqual(set().union(*(item.question_ids for item in result.recommendations)),
                         {"Q04", "Q05", "Q06", "Q07", "Q15"})

    def test_reject_unresolved(self):
        from bifd_workflow import validate_coaching
        c=self.input();c.findings[0].status="Further review"
        with self.assertRaises(ValueError):validate_coaching(c)
    def test_reject_identifier(self):
        from bifd_workflow import validate_coaching
        c=self.input();c.human_rationale="demo@example.invalid"
        with self.assertRaises(ValueError):validate_coaching(c)
    async def test_reject_unassigned_output(self):
        from bifd_workflow import run_coaching,CoachingResult,CoachingAdvice
        out=CoachingResult(recommendations=[CoachingAdvice(question_ids=["Q99"],potential_root_cause="Unclear",priority="Low",feedback="Review",learning_activity="Practice",success_measure="Check",followup="Review")])
        with patch("bifd_workflow.Runner.run",new=AsyncMock(return_value=SimpleNamespace(final_output=out))):
            with self.assertRaises(ValueError):await run_coaching(self.input())

if __name__=="__main__":unittest.main()

