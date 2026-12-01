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
    governance: {concerns: [review.challenge], challenged_questions: ["Q10"]}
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
  assert.match(preview, /A note for youThanks for taking time/);
  assert.match(preview, /What we still need to check.*Q19/);
  assert.match(preview, /Case feedback.*QA outcome: Fail/);
  assert.match(preview, /Practice & follow-up.*Five-minute exercise.*Practise the budget/);
  assert.match(preview, /What could the customer afford after essential costs/);
  assert.match(preview, /Agree the next stepActionOwnerCheck-in date/);
  assert.equal(get("coach-pack-content").children.length, 3);
  const continuation = get("coach-pack-content").children[2].textContent;
  assert.match(continuation, /Case context: Customer verbally agreed/);
  assert.match(continuation, /Discuss: What else would you ask/);
  assert.match(continuation, /QA questions: Q15 Evidence-based decision/);
  assert.doesNotMatch(preview, /assessment rationale|Potential root cause|CASE\.investigation/);
  assert.match(preview, /Review affordability before agreeing a payment/);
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
  get("clear").onclick();
  assert.equal(get("results").hidden, true);
  // Sample QA is available only for the complete, unchanged primary fictional case.
  get("load-primary").onclick();
  responseBody={...responseBody,findings:Array.from({length:20},(_,i)=>({...responseBody.findings[0],question_id:"Q"+String(i+1).padStart(2,"0"),status:"Pass"}))};
  get("synthetic").checked=true;
  await get("run").onclick();
  assert.equal(get("sample-qa-controls").hidden,false);
  const callsBefore=requestCount;
  get("load-sample-qa").onclick();
  assert.equal(requestCount,callsBefore);
  assert.equal(run("reviewedFindings().length"),20);
  assert.equal(run("lastResult.findings.find(f=>f.question_id==='Q05').status"),"Pass");
  assert.equal(run("reviewedFindings().find(f=>f.question_id==='Q05').status"),"Fail");
  assert.match(run("reviewedFindings().find(f=>f.question_id==='Q05').rationale"),/£200.*£120/);
  assert.match(run("reviewedFindings().find(f=>f.question_id==='Q01').rationale"),/Reduced working hours/);
  assert.equal(get("decision").value,"Fail");
  assert.equal(run("report()"),null);
  get("sample-qa-approved").checked=true;
  assert.match(run("report().review_source"),/Simulated/);
  assert.equal(run("report().reviewed_findings.length"),20);
  assert.ok(run("reviewedFindings().every(f=>f.evidence.every(e=>e.excerpt))"));
  const row=get("finding-review-list").children[4];
  row.children[6].value="Edited fictional rationale.";
  row.children[6].oninput();
  assert.equal(get("sample-qa-approved").checked,false);
  assert.equal(run("report()"),null);
  get("sample-qa-approved").checked=true;
  assert.equal(run("reviewedFindings().find(f=>f.question_id==='Q05').rationale"),"Edited fictional rationale.");
  get("case-investigation").value="Modified fictional budget";
  assert.equal(run("sampleQAEligible()"),false);
  assert.equal(run("report()"),null);
  get("clear").onclick();
  assert.equal(get("sample-qa-controls").hidden,true);
  assert.equal(get("sample-qa-approved").checked,false);
  console.log("BiFD demo loading, evidence, filtering, governance, sample QA and mocked live review passed.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
