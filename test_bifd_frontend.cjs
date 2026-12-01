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
  reset() { document.getElementById("synthetic").checked = false; }
  set textContent(value) { this.text = String(value); this.replaceChildren(); }
  get textContent() { return (this.text || "") + this.children.map(child => child.textContent).join(""); }
}

const elements = new Map();
let requestCount = 0;
let responseBody;
const document = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  },
  createElement: tag => new Element(tag),
  createTextNode: text => ({textContent: text})
};
const context = vm.createContext({
  document, URL, AbortController, Option: function (label, value) { Object.assign(this, {label, value}); },
  window: {matchMedia: () => ({matches: false})},
  fetch: async (url, options) => {
    requestCount++;
    assert.equal(url, "/api/bifd/run");
    assert.equal(options.method, "POST");
    assert.equal(JSON.parse(options.body).synthetic_confirmed, true);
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

  for (const [index, outcome] of ["Fail", "Pass", "Further review"].entries()) {
    get("demo-loaders").children[index].onclick();
    assert.equal(get("results").hidden, false);
    assert.match(get("assessment-heading").textContent, /Simulated/);
    assert.match(get("summary").textContent, /No live AI review was run/);
    assert.equal(run("lastResult.recommendation"), outcome);
    assert.equal(get("synthetic").checked, false);
    const result = run("lastResult");
    for (const finding of [...result.findings, ...result.original_challenged_findings]) {
      for (const evidence of finding.evidence) {
        const [source, field] = evidence.source.split(".");
        const prefix = source === "CASE" ? "case-" : get("calls").children[0].dataset.prefix;
        assert.ok(evidence.excerpt && get(prefix + field).value.includes(evidence.excerpt));
      }
    }
  }
  for (let i=3;i<12;i++){ get("demo-loaders").children[i].onclick(); const result=run("lastResult"); for(const f of result.findings) for(const e of f.evidence) assert.ok(e.excerpt); }
  get("demo-loaders").children[2].onclick();
  assert.match(get("findings").textContent, /Governance decision trail/);
  assert.match(get("originals").textContent, /Q10 \/ Pass/);
  assert.equal(requestCount, 0);

  const passCard = get("demo-kpis").children[0];
  passCard.onclick();
  assert.equal(get("demo-total").textContent, "4 of 12 synthetic cases shown");
  get("demo-theme").value = "Affordability";
  get("demo-theme").onchange();
  assert.equal(get("demo-empty").hidden, false);
  get("demo-reset").onclick();
  assert.equal(get("demo-empty").hidden, true);
  get("theme-chart").children[2].onclick();
  assert.equal(get("demo-total").textContent, "2 of 12 synthetic cases shown");
  get("demo-matches").children[0].children[0].onclick();
  assert.equal(run("lastResult.recommendation"), "Further review");
  assert.equal(requestCount, 0);

  responseBody = run("lastResult");
  await get("run").onclick();
  assert.equal(requestCount, 0);
  get("synthetic").checked = true;
  await get("run").onclick();
  assert.equal(requestCount, 1);
  assert.match(get("assessment-heading").textContent, /Provisional AI/);
  assert.doesNotMatch(get("summary").textContent, /Authored simulation/);
  assert.match(get("findings").textContent, /Governance decision trail/);
  assert.equal(get("demo-total").textContent, "2 of 12 synthetic cases shown");
  get("clear").onclick();
  assert.equal(get("results").hidden, true);
  console.log("BiFD demo loading, evidence, filtering, governance and mocked live review passed.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
