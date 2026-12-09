const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

class Element {
  constructor(tag = "") {
    this.tag = tag;
    this.children = [];
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.value = "";
  }
  append(...children) { this.children.push(...children); }
  prepend(child) { this.children.unshift(child); }
  replaceChildren() { this.children = []; }
  add(child) { this.append(child); }
  addEventListener() {}
  setAttribute(name, value) { this.attributes[name] = String(value); }
  scrollIntoView() {}
  focus() {}
  showModal() { this.open = true; }
  querySelectorAll(selector) {
    const inputs = this.children.flatMap(child => child.children).filter(child => child.tag === "input");
    return inputs.filter(input => selector === ".coach-fail" ? input.className === "coach-fail" : input.checked);
  }
  reset() { document.getElementById("synthetic").checked = false; }
  set textContent(value) { this.text = String(value); this.replaceChildren(); }
  get textContent() { return (this.text || "") + this.children.map(child => child.textContent).join(""); }
}

const elements = new Map();
let requestCount = 0;
let coachingRequest;
let responseBody;
const document = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  },
  createElement: tag => new Element(tag),
  createTextNode: text => ({textContent: text})
};
let printCalls = 0;
const context = vm.createContext({
  document, URL, AbortController, Option: function (label, value) { Object.assign(this, {label, value}); },
  window: {matchMedia: () => ({matches: false}), print: () => { printCalls++; }},
  fetch: async (url, options) => {
    if (url === "/api/bifd/coaching") {
      coachingRequest = JSON.parse(options.body);
      return {ok: true, json: async () => ({recommendations: [{
        question_ids: ["Q04", "Q05"], priority: "High", feedback: "Review affordability (CASE.investigation; CALL-1.notes) before agreeing a payment.",
        learning_activity: "Practise the budget", potential_root_cause: "Unclear",
        success_measure: "Record the budget", followup: "Review the next case"
      }]})};
    }
    requestCount++;
    assert.equal(url, "/api/bifd/run");
    assert.equal(options.method, "POST");
    const input = JSON.parse(options.body);
    assert.equal(input.synthetic_confirmed, true);
    assert.match(input.case.observations, /QA listened to the complete arrangement call/);
    return {ok: true, json: async () => responseBody};
  }
});
const html = fs.readFileSync("bifd.html", "utf8");
assert.match(html, /<script src="\/bifd\/demo.js"><\/script>/);
const run = source => vm.runInContext(source, context);
const get = document.getElementById;
run(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
run(fs.readFileSync("bifd_demo.js", "utf8"));

async function main() {
  assert.equal(get("demo-total").textContent, "12 of 12 synthetic cases shown");
  assert.deepEqual(get("demo-kpis").children.map(card => card.children[0].textContent), ["4", "5", "3"]);

  assert.equal(get("live-sample").children.length, 11);
  get("load-primary").onclick();
  assert.equal(get("ref").value, "BIFD-DEMO-FAIL");
  assert.match(get("case-investigation").value, /£120/);
  assert.equal(get("calls").children.length, 1);
  assert.equal(get("results").hidden, true);
  assert.equal(get("synthetic").checked, false);
  get("live-sample").value = "BIFD-DEMO-PASS";
  get("live-sample").onchange();
  assert.equal(get("load-other").disabled, false);
  get("load-other").onclick();
  assert.equal(get("ref").value, "BIFD-DEMO-PASS");
  assert.equal(get("results").hidden, true);

  for (const [index, item] of get("demo-matches").children.entries()) {
    item.children[0].onclick();
    assert.equal(get("mi-case").open, true);
    assert.equal(get("mi-case-title").textContent, run("demoCases[" + index + "].title"));
    assert.match(get("mi-case-result").textContent, /Simulated recommendation/);
    assert.equal(get("ref").value, "BIFD-DEMO-PASS");
    assert.equal(get("results").hidden, true);
  }
  const review = run("demoCases[2]");
  get("demo-matches").children[2].children[0].onclick();
  assert.match(get("mi-case-result").textContent, /Governance decision trail/);
  for (const demo of run("demoCases")) {
    for (const row of [...demo.findings, ...(demo.original ? [demo.original] : [])]) {
      const finding = run("demoFinding")(demo, row);
      for (const {excerpt, source} of finding.evidence) {
        const [kind, field] = source.split(".");
        assert.ok(excerpt && (kind === "CASE" ? demo.notes : demo.call)[field].includes(excerpt));
      }
    }
  }
  assert.equal(requestCount, 0);
  get("demo-kpis").children[0].onclick();
  assert.equal(get("demo-total").textContent, "4 of 12 synthetic cases shown");
  get("demo-theme").value = "Affordability";
  get("demo-theme").onchange();
  assert.equal(get("demo-empty").hidden, false);
  get("demo-reset").onclick();
  assert.equal(get("demo-total").textContent, "12 of 12 synthetic cases shown");
  get("theme-chart").children[2].onclick();
  assert.equal(get("demo-total").textContent, "2 of 12 synthetic cases shown");
  get("demo-matches").children[0].children[0].onclick();
  assert.match(get("mi-case-result").textContent, /Further review/);
  get("load-primary").onclick();
  const original = [run("demoFinding")(review, review.original)];
  responseBody = {
    recommendation: review.recommendation,
    findings: [...run("demoCases[0].findings").map(row => run("demoFinding")(run("demoCases[0]"), row)),
      ...review.findings.filter(row => row[0] === "Q10").map(row => run("demoFinding")(review, row))],
    summary: review.summary, references: {}, agents_consulted: [],
    original_challenged_findings: original,
    governance: {concerns: [review.challenge], challenged_questions: ["Q10"], summary_supported: false,
      question_explanations: [{question_id: "Q10", explanation: "The call confirms a promise. Check whether the summary was actually sent."}]}
  };
  await get("run").onclick();
  assert.equal(requestCount, 0);
  get("synthetic").checked = true;
  await get("run").onclick();
  assert.equal(requestCount, 1);
  assert.match(html, /id="assessment-heading"[^>]*>4\. Provisional AI QA assessment/);
  assert.equal(get("results").hidden, false);
  assert.doesNotMatch(get("summary").textContent, /Authored simulation/);
  assert.match(get("findings").textContent, /Governance decision trail/);
  assert.match(get("governance-overview").textContent, /Q10.*Pass → Further review/);
  assert.equal(get("governance-detail").open, false);
  const challenged = get("finding-review-list").children.find(row => row.children[0].textContent.startsWith("Q10"));
  assert.match(challenged.textContent, /Why it needs a check: The call confirms a promise/);
  assert.equal(get("summary").textContent, "Provisional recommendation: Further review");
  assert.equal(get("findings").children[0].children[0].textContent, "Fail (4)");
  assert.match(get("findings").children[0].children[1].textContent, /Q05.*Rationale/);
  assert.match(get("assessment-conclusion").textContent, /Actual harm/);
  assert.match(get("executive-summary").textContent, /Key fail themes.*Actual customer detriment.*Priority next actions/);
  assert.match(get("qa-alignment").textContent, /Not available.*no confirmed questions/);
  assert.equal(get("evidence-overview").children.length,3);
  assert.match(get("findings").textContent,/Evidence: Sufficient/);
  assert.equal(run(`questionEvidence({status:"Pass",evidence:[{source:"CASE.investigation",excerpt:"£120"}]}).label`),"Sufficient");
  assert.equal(run(`questionEvidence({status:"Pass",evidence:[{source:"CASE.investigation",excerpt:"fabricated evidence"}]}).label`),"Insufficient");
  assert.equal(run(`questionEvidence({status:"Further review",evidence:[{source:"CASE.investigation",excerpt:"£120"}]}).label`),"Partial");
  assert.equal(run(`questionEvidence({status:"Pass",evidence:[{source:"CASE.investigation",excerpt:"£120"},{source:"CASE.investigation",excerpt:"not present"}]}).label`),"Partial");
  assert.equal(run(`questionEvidence({status:"Not applicable",evidence:[]}).label`),"Insufficient");
  assert.match(get("assessment-narrative-content").textContent, /QA rationale.*Draft handler feedback/);
  assert.equal(get("assessment-narrative").open, false);
  responseBody.findings.push(
    {...responseBody.findings[0], question_id: "Q04", status: "Fail"},
    {...responseBody.findings[0], question_id: "Q07", status: "Fail"}
  );
  get("load-primary").onclick();
  get("synthetic").checked = true;
  await get("run").onclick();
  const reviewRows = get("finding-review-list").children;
  assert.equal(get("coaching-selection").children.some(option => option.textContent.includes("(Fail)")), false);
  get("confirm-supported").onclick();
  for (const row of reviewRows.filter(row => row.children[1].textContent.includes("Further review"))) {
    const select = row.children[4];
    select.value = row.children[0].textContent.startsWith("Q10") ? "Fail" : "Further review";
    select.onchange();
    if (select.value === "Fail") {
      assert.ok(!run("reviewedFindings().some(f => f.question_id === 'Q10')"));
      row.children[6].value = "The fictional dispatch record confirms no written summary was sent.";
      row.children[6].oninput();
      assert.equal(run("lastResult.findings.find(f => f.question_id === 'Q10').status"), "Further review");
      assert.equal(run("reviewedFindings().find(f => f.question_id === 'Q10').status"), "Fail");
    }
  }
  assert.equal(get("finding-review-progress").textContent, responseBody.findings.length + " of " + responseBody.findings.length + " questions confirmed.");
  assert.equal(run("calculateAlignment(lastResult,reviewedFindings()).overrides"),1);
  assert.equal(run("calculateAlignment(lastResult,reviewedFindings()).pending"),0);
  assert.equal(run("calculateAlignment(lastResult,reviewedFindings()).governance"),1);
  assert.match(get("qa-alignment").textContent,/Human overrides: 1/);
  assert.match(get("qa-alignment").textContent,/Q10: Further review → Fail/);
  assert.equal(run(`calculateAlignment(lastResult,[{question_id:"Q05",status:"Fail"}]).percent`),100);
  assert.equal(run(`calculateAlignment(lastResult,[]).percent`),null);
  const options = get("coaching-selection").children;
  assert.deepEqual(options.filter(option => option.textContent.includes("(Fail)"))
    .map(option => option.children[0].value), ["Q05", "Q06", "Q15", "Q17", "Q10", "Q04", "Q07"]);
  const unresolved = options.find(option => option.textContent.includes("(Further review)"));
  assert.ok(unresolved);
  get("coach-select-fails").onclick();
  unresolved.children[0].checked = true;
  get("decision").value = "Fail";
  get("reviewer").value = "Reviewed the fictional evidence.";
  get("coach-approved").checked = true;
  get("coach-synthetic").checked = true;
  await get("coach-ai").onclick();
  assert.deepEqual(coachingRequest.findings.map(finding => finding.question_id), ["Q05", "Q06", "Q15", "Q17", "Q10", "Q04", "Q07"]);
  assert.match(get("coach-ai-results").textContent, /Q04, Q05/);
  assert.match(coachingRequest.findings.find(f => f.question_id === "Q10").rationale, /fictional dispatch record/);
  assert.equal(get("coach-ai-approval").style.display, "block");
  get("coach-ai-approved").checked = true;
  get("coach-pack-note").value = "Thanks for taking time to work through this case.";
  get("coach-export").onclick();
  const preview = get("coach-pack-content").textContent;
  assert.match(preview, /Thanks for taking time/);
  assert.match(preview, /Coaching prioritiesCase feedback and practice guide/);
  assert.match(preview, /What we found.*£200 a month, against £120/);
  assert.match(preview, /No alternative support options were recorded/);
  assert.match(preview, /Check what the customer can afford.*Explore support and agree a review.*Record why the plan is suitable/);
  assert.match(preview, /What we still need to check.*Q19/);
  assert.match(preview, /Practise before your next check-in.*Role-play the call/);
  assert.match(preview, /What to review together.*Does the payment fit the budget/);
  assert.match(preview, /QA questions · 1: Q04, Q05/);
  assert.doesNotMatch(preview, /Other points to discuss|Case context|CASE\.investigation/);
  assert.equal(get("coach-pack-content").children.length, 1);
  assert.equal(get("coach-pack-preview").hidden, false);
  assert.equal(printCalls, 0);
  get("coach-pack-print").onclick();
  assert.equal(printCalls, 1);
  get("coach-pack-back").onclick();
  assert.equal(get("coach-pack-preview").hidden, true);
  assert.equal(get("coach-pack-content").children.length, 0);
  assert.equal(get("results").hidden, false);
  assert.equal(get("demo-total").textContent, "2 of 12 synthetic cases shown");
  for (const option of options) option.children[0].checked = option === unresolved;
  get("coach-export").onclick();
  const evidenceOnly = get("coach-pack-content").children[0].textContent;
  assert.match(evidenceOnly, /What we still need to check.*Q19.*What would you check in the case notes or call/);
  get("coach-pack-back").onclick();
  run(`loadSampleEvidence(demoCases[2]); render({
    recommendation: "Fail",
    findings: [{...demoFinding(demoCases[2],demoCases[2].findings.find(row=>row[0]==="Q10")),
      status:"Fail", evidence:[{source:"QA reviewer notes",excerpt:"The dispatch log confirms no written summary was sent."}]}],
    summary: demoCases[2].summary, references:{}, agents_consulted:[],
    governance:{concerns:[],challenged_questions:[]}
  });`);
  get("confirm-supported").onclick();
  get("coach-select-fails").onclick();
  get("decision").value = "Fail";
  get("reviewer").value = "Confirmed against the dispatch log.";
  get("coach-approved").checked = true;
  get("coach-export").onclick();
  const differentCase = get("coach-pack-content").textContent;
  assert.match(differentCase, /What we found.*dispatch log confirms no written summary/);
  assert.match(differentCase, /Ask what extra support would help/);
  assert.match(differentCase, /QA questions · 1: Q10/);
  assert.doesNotMatch(differentCase, /£120|£200|sustainable alternative/);
  get("coach-pack-print").onclick();
  assert.equal(printCalls, 2);
  get("coach-pack-back").onclick();
  get("clear").onclick();
  assert.equal(get("results").hidden, true);
  assert.equal(get("qa-alignment").children.length,0);
  assert.equal(get("executive-summary").children.length,0);
  console.log("BiFD demo, coaching, executive summary, evidence indicators and alignment checks passed.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
