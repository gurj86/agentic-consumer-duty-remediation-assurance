const demoCases = [
  {
    id: "BIFD-DEMO-FAIL", title: "Unaffordable repayment plan", theme: "Affordability",
    agreement: "PCP", recommendation: "Fail",
    notes: {
      circumstances: "Fictional customer had reduced working hours and missed two instalments.",
      investigation: "Recorded monthly disposable income of £120.",
      actions: "Agreed £200 monthly repayment for six months.",
      rationale: "Customer verbally agreed, so handler considered the plan affordable.",
      forbearance: "QA checked the full arrangement call and linked contact notes. The handler did not discuss any alternative repayment or support options.",
      vulnerability: "Customer reported difficulty paying essential bills.",
      followup: "QA checked the call, arrangement notice and follow-up diary. The handler did not agree a review date, and no review was booked.",
      outcome: "Subsequent outcome not yet known.",
      observations: "QA listened to the complete arrangement call and checked the affordability record, linked contact notes, arrangement notice and follow-up diary. No later payment or contact history was available."
    },
    call: {
      purpose: "Initial arrears discussion",
      notes: "Customer described difficulty meeting essential bills.",
      support: "The customer said essential bills were difficult to pay. No further budget questions or alternative support options were discussed before the arrangement was agreed.",
      commitments: "Customer agreed to £200 monthly.",
      timestamps: "03:10 — essential bills discussed; 06:20 — arrangement agreed.",
      differences: "Call observations do not establish affordability."
    },
    findings: [
      ["Q01", "Pass", "circumstances", "Reduced hours and missed instalments were recorded.", "CONC 7.3"],
      ["Q05", "Fail", "actions", "The £200 monthly commitment exceeds recorded disposable income by £80.", "CONC 7.3", "Reassess the budget and agree a sustainable option.", "investigation"],
      ["Q06", "Fail", "forbearance", "QA checked the full call and linked notes and confirmed alternatives were not discussed.", "CONC 7.3", "Discuss and record suitable alternatives before agreeing a payment."],
      ["Q15", "Fail", "rationale", "Verbal agreement was treated as affordability despite the documented £80 shortfall.", "CONC 7.3", "Document the evidence supporting the decision.", "investigation"],
      ["Q17", "Fail", "followup", "The complete call, arrangement notice and diary show no review was agreed or booked.", "PRIN 2A", "Agree, record and book a review so the plan can be checked."],
      ["Q19", "Further review", "outcome", "Subsequent outcome is unknown.", "PRIN 2A", "Check payment and contact history before attributing detriment."]
    ],
    summary: {
      rationale: "The documented arrangement exceeds the stated monthly budget by £80. The rationale relies on verbal agreement rather than the budget.",
      actual_harm: "Unknown. Subsequent events are unavailable.",
      potential_harm: "The customer may miss payments or divert money from essential bills.",
      feedback: "Recheck the budget, discuss sustainable alternatives and record the agreed follow-up."
    }
  },
  {
    id: "BIFD-DEMO-PASS", title: "Sustainable temporary support", theme: "Forbearance",
    agreement: "Hire purchase", recommendation: "Pass",
    notes: {
      circumstances: "The customer reported a temporary reduction in shifts and requested help before the next instalment.",
      investigation: "The handler confirmed income and essential costs with the customer, leaving £160 per month after priority commitments.",
      actions: "A £90 monthly plan was agreed for two months, leaving £70 above the recorded budget for essentials and priority commitments.",
      rationale: "The customer expected shifts to recover within two months. The handler confirmed the £90 amount allowed for variable household costs.",
      forbearance: "The handler compared a short payment pause with reduced instalments and offered independent debt advice. The customer preferred the reduced plan.",
      vulnerability: "The handler asked whether health, communication or other circumstances affected access to support. The customer requested written information and confirmed email was suitable.",
      followup: "Written confirmation was sent and a review was booked before the plan ended. The customer was given a route to ask for an earlier review.",
      outcome: "At the scheduled review both reduced payments had cleared. The customer reported essential bills were up to date and confirmed shifts had recovered.",
      observations: "QA checked the full call, affordability record, dispatch log and scheduled review notes. The records agree on the budget, terms, written confirmation and review date."
    },
    call: {
      purpose: "Discuss temporary income reduction and support.",
      notes: "The handler acknowledged the difficulty, asked open questions about the budget, and gave the customer time to consider the options.",
      support: "The handler explained the duration, remaining arrears and how the arrangement would be reported. The customer accurately repeated the amount and review date.",
      commitments: "Written confirmation and a review before expiry were agreed.",
      timestamps: "04:20 — budget discussed; 09:15 — options compared; 12:40 — customer confirmed understanding."
    },
    findings: [
      ["Q01", "Pass", "circumstances", "The income shock and request for support were identified.", "CONC 7.3"],
      ["Q02", "Pass", "investigation", "The budget included essential and priority commitments.", "CONC 7.3"],
      ["Q03", "Pass", "CALL-1.notes", "Open questions let the customer explain their budget.", "CONC 7.3"],
      ["Q04", "Pass", "investigation", "Income and essential costs were confirmed before setting the payment.", "CONC 7.3"],
      ["Q05", "Pass", "actions", "The payment leaves a £70 buffer after essential and priority costs.", "CONC 7.3"],
      ["Q06", "Pass", "forbearance", "A payment pause and a reduced plan were compared.", "CONC 7.3"],
      ["Q07", "Pass", "rationale", "The duration and amount reflect temporary reduced shifts and variable costs.", "CONC 7.3"],
      ["Q08", "Pass", "vulnerability", "The handler checked for barriers to accessing support.", "FG21/1"],
      ["Q09", "Pass", "vulnerability", "The preferred communication format and channel were checked.", "FG21/1"],
      ["Q10", "Pass", "followup", "The agreed written information was sent.", "FG21/1"],
      ["Q11", "Pass", "CALL-1.notes", "The handler acknowledged the difficulty and allowed time to consider options.", "PRIN 2A"],
      ["Q12", "Pass", "CALL-1.support", "The handler explained implications and checked understanding.", "PRIN 2A"],
      ["Q13", "Pass", "forbearance", "Independent debt advice was offered.", "CONC 7.3"],
      ["Q14", "Pass", "observations", "The material terms agree across records.", "PRIN 2A"],
      ["Q15", "Pass", "rationale", "The recorded rationale connects duration and amount to the circumstances.", "CONC 7.3"],
      ["Q16", "Pass", "followup", "Confirmation and review booking were completed.", "PRIN 2A"],
      ["Q17", "Pass", "followup", "A review was booked with a route to request earlier help.", "CONC 7.3"],
      ["Q18", "Pass", "actions", "The repayment was set below the available budget.", "PRIN 2A"],
      ["Q19", "Pass", "outcome", "Follow-up supports absence of evidenced detriment in the review period.", "PRIN 2A"],
      ["Q20", "Pass", "outcome", "Follow-up supports a sustainable outcome over the period assessed.", "PRIN 2A", null, "actions"]
    ],
    summary: {
      rationale: "The temporary arrangement was budgeted, explained and reviewed. The notes support the customer's preference for written information.",
      actual_harm: "No detriment attributable to the handling is evidenced in the period reviewed.",
      potential_harm: "Income could remain reduced. The booked review and earlier contact route supported reassessment.",
      feedback: "Continue recording the budget buffer, the options discussed and the confirmation of understanding."
    }
  },
  {
    id: "BIFD-DEMO-REVIEW", title: "Support adjustment still unverified", theme: "Vulnerability support",
    agreement: "PCP", recommendation: "Further review",
    notes: {
      circumstances: "The customer reported reduced income and requested temporary help.",
      investigation: "The verified monthly budget left £110 after essential bills and priority commitments.",
      actions: "An interim monthly payment of £55 was agreed pending a review in four weeks.",
      vulnerability: "The customer requested a written summary because concentrating during calls was difficult.",
      followup: "The handler recorded that written confirmation would be sent. The outbound message history was unavailable to the reviewer.",
      outcome: "The review date has not been reached.",
      observations: "QA checked the call and case notes. The outbound message history was unavailable, so QA could confirm the promise of a written summary but could not confirm delivery."
    },
    call: {
      purpose: "Discuss reduced payments and communication needs.",
      notes: "The handler acknowledged the communication request and checked which written format was preferred.",
      commitments: "The handler promised a written summary.",
      timestamps: "05:30 — communication preference discussed; 08:10 — written summary promised."
    },
    findings: [
      ["Q04", "Pass", "investigation", "A verified budget was recorded.", "CONC 7.3"],
      ["Q05", "Pass", "actions", "The interim amount leaves £55 of the verified monthly budget available.", "CONC 7.3", null, "investigation"],
      ["Q08", "Pass", "vulnerability", "The communication need was identified.", "FG21/1"],
      ["Q09", "Pass", "CALL-1.notes", "The handler explored the preferred format.", "FG21/1"],
      ["Q10", "Further review", "followup", "The agreed adjustment is recorded, but delivery cannot be verified.", "FG21/1", "Check the outbound message and confirm the format."],
      ["Q16", "Further review", "followup", "Completion of the commitment is unverified.", "PRIN 2A", "Obtain the dispatch record."],
      ["Q19", "Further review", "outcome", "There is insufficient follow-up evidence to assess detriment.", "PRIN 2A", "Review subsequent contacts and outcomes."]
    ],
    original: ["Q10", "Pass", "CALL-1.commitments", "The original assessment treated the promise of a written summary as evidence of delivery.", "FG21/1"],
    challenge: "Q10: The call confirms a promise. The outbound history needed to establish delivery was unavailable.",
    summary: {
      rationale: "The interim payment has budget support. The evidence leaves delivery of the agreed communication adjustment unresolved.",
      actual_harm: "Unknown. No subsequent outcome is available.",
      potential_harm: "Without the written summary the customer may have difficulty retaining the arrangement details.",
      feedback: "Verify dispatch and format before closing the support finding."
    }
  },
{"id":"BIFD-DEMO-004","title":"Insufficient financial investigation","theme":"Investigation","agreement":"PCP","recommendation":"Fail","notes":{"circumstances":"Customer reported a permanent reduction in income.","investigation":"Handler confirmed that no budget questions were asked.","actions":"Handler required the full contractual instalment.","rationale":"The handler expressly relied on the original application income.","forbearance":"No current affordability assessment was undertaken.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer reported a permanent reduction in income.","support":"No current affordability assessment was undertaken.","commitments":"Handler required the full contractual instalment."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q03","Fail","investigation","The recorded admission establishes that current circumstances were not explored.","CONC 7.3","Obtain an updated budget and reassess support."]],"summary":{"rationale":"The recorded admission establishes that current circumstances were not explored.","actual_harm":"Not established from the selected evidence.","potential_harm":"Review the risk associated with the documented deficiency.","feedback":"Obtain an updated budget and reassess support."}},
{"id":"BIFD-DEMO-005","title":"Support after redundancy","theme":"Forbearance","agreement":"PCP","recommendation":"Pass","notes":{"circumstances":"Customer reported redundancy and requested temporary help.","investigation":"Current benefits and essential expenditure were reviewed; available monthly income after essentials was £100.","actions":"Agreed £40 for one month with an early review.","rationale":"Amount leaves £60 for variable expenditure; customer preferred temporary reduction.","forbearance":"Payment pause and reduced payments were explained; customer chose reduction.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer reported redundancy and requested temporary help.","support":"Payment pause and reduced payments were explained; customer chose reduction.","commitments":"Agreed £40 for one month with an early review."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q07","Pass","rationale","The temporary plan reflects the verified budget and customer preference.","CONC 7.3","Reinforce evidence-based support selection."]],"summary":{"rationale":"The temporary plan reflects the verified budget and customer preference.","actual_harm":"Not established from the selected evidence.","potential_harm":"No additional harm conclusion inferred.","feedback":"Reinforce evidence-based support selection."}},
{"id":"BIFD-DEMO-006","title":"Incomplete call evidence","theme":"Call quality","agreement":"PCP","recommendation":"Further review","notes":{"circumstances":"Customer contacted the lender about arrears.","investigation":"A budget was recorded but call audio and detailed listening notes were unavailable.","actions":"A temporary plan was recorded.","rationale":"The note does not establish what explanation was provided.","forbearance":"No linked communication record was available.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer contacted the lender about arrears.","support":"No linked communication record was available.","commitments":"A temporary plan was recorded."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q12","Further review","rationale","The explanation cannot be assessed from the supplied record.","PRIN 2A","Retrieve the call and confirmation before grading."]],"summary":{"rationale":"The explanation cannot be assessed from the supplied record.","actual_harm":"Not established from the selected evidence.","potential_harm":"No additional harm conclusion inferred.","feedback":"Retrieve the call and confirmation before grading."}},
{"id":"BIFD-DEMO-007","title":"Alternative support explicitly refused","theme":"Forbearance","agreement":"PCP","recommendation":"Fail","notes":{"circumstances":"Customer reported a temporary loss of income.","investigation":"Current disposable income was £60.","actions":"Handler demanded £180 per month.","rationale":"Handler stated only contractual payments could be considered.","forbearance":"The handler expressly refused to discuss any alternative despite the disclosed difficulty.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer reported a temporary loss of income.","support":"The handler expressly refused to discuss any alternative despite the disclosed difficulty.","commitments":"Handler demanded £180 per month."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q06","Fail","forbearance","The record confirms alternatives were not considered.","CONC 7.3","Review available support and the customer's circumstances."]],"summary":{"rationale":"The record confirms alternatives were not considered.","actual_harm":"Not established from the selected evidence.","potential_harm":"Review the risk associated with the documented deficiency.","feedback":"Review available support and the customer's circumstances."}},
{"id":"BIFD-DEMO-008","title":"Communication adjustment provided","theme":"Vulnerability support","agreement":"PCP","recommendation":"Pass","notes":{"circumstances":"Customer requested extra time and written information because calls were difficult.","investigation":"Handler explored preferred communication format and budget.","actions":"A written summary was sent and extra time allowed.","rationale":"Customer confirmed the accessible format met their needs.","forbearance":"A temporary affordable plan and review were agreed.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer requested extra time and written information because calls were difficult.","support":"A temporary affordable plan and review were agreed.","commitments":"A written summary was sent and extra time allowed."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q10","Pass","actions","The agreed adjustment was delivered and acknowledged.","FG21/1","Reinforce recording and confirming adjustments."]],"summary":{"rationale":"The agreed adjustment was delivered and acknowledged.","actual_harm":"Not established from the selected evidence.","potential_harm":"No additional harm conclusion inferred.","feedback":"Reinforce recording and confirming adjustments."}},
{"id":"BIFD-DEMO-009","title":"Missed promised follow-up","theme":"Call quality","agreement":"PCP","recommendation":"Fail","notes":{"circumstances":"Customer requested a callback to discuss support.","investigation":"Handler documented a callback due within two days.","actions":"The callback was not made; the handler confirmed the omission.","rationale":"No alternative contact was arranged.","forbearance":"A temporary arrangement remained under review.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer requested a callback to discuss support.","support":"A temporary arrangement remained under review.","commitments":"The callback was not made; the handler confirmed the omission."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q16","Fail","actions","The evidence confirms the agreed callback was not completed.","PRIN 2A","Review commitment tracking and arrange contact."]],"summary":{"rationale":"The evidence confirms the agreed callback was not completed.","actual_harm":"Not established from the selected evidence.","potential_harm":"Review the risk associated with the documented deficiency.","feedback":"Review commitment tracking and arrange contact."}},
{"id":"BIFD-DEMO-010","title":"Appropriate debt advice referral","theme":"Forbearance","agreement":"PCP","recommendation":"Pass","notes":{"circumstances":"Customer disclosed several priority debts.","investigation":"Handler explored current income and expenditure.","actions":"Independent debt advice was offered and details sent.","rationale":"Customer chose to seek advice before agreeing a longer plan.","forbearance":"An affordable interim arrangement and review were recorded.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer disclosed several priority debts.","support":"An affordable interim arrangement and review were recorded.","commitments":"Independent debt advice was offered and details sent."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q13","Pass","actions","The evidence confirms appropriate signposting was provided.","CONC 7.3","Reinforce clear signposting and follow-up."]],"summary":{"rationale":"The evidence confirms appropriate signposting was provided.","actual_harm":"Not established from the selected evidence.","potential_harm":"No additional harm conclusion inferred.","feedback":"Reinforce clear signposting and follow-up."}},
{"id":"BIFD-DEMO-011","title":"Unverified subsequent detriment","theme":"Customer outcomes","agreement":"PCP","recommendation":"Further review","notes":{"circumstances":"Customer reported arrears and temporary income loss.","investigation":"Initial budget was documented.","actions":"A reduced payment was agreed.","rationale":"Later records were unavailable to the reviewer.","forbearance":"A review was scheduled; completion is unverified.","outcome":"Other subsequent outcomes not supplied."},"call":{"purpose":"Fictional support discussion","notes":"Customer reported arrears and temporary income loss.","support":"A review was scheduled; completion is unverified.","commitments":"A reduced payment was agreed."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q19","Further review","rationale","Subsequent detriment and attribution cannot be determined.","PRIN 2A","Obtain later records before concluding harm."]],"summary":{"rationale":"Subsequent detriment and attribution cannot be determined.","actual_harm":"Not established from the selected evidence.","potential_harm":"No additional harm conclusion inferred.","feedback":"Obtain later records before concluding harm."}},
{"id":"BIFD-DEMO-012","title":"Documented avoidable financial detriment","theme":"Customer outcomes","agreement":"PCP","recommendation":"Fail","notes":{"circumstances":"Customer reported difficulty meeting essential expenditure.","investigation":"Verified disposable income was £70.","actions":"Handler agreed £170 monthly and declined a lower payment.","rationale":"The documented review confirmed the unaffordable plan caused an avoidable £25 fee, which was later refunded.","forbearance":"No affordable alternative was discussed.","outcome":"The documented £25 fee was refunded; other effects are unknown."},"call":{"purpose":"Fictional support discussion","notes":"Customer reported difficulty meeting essential expenditure.","support":"No affordable alternative was discussed.","commitments":"Handler agreed £170 monthly and declined a lower payment."},"findings":[["Q01","Pass","circumstances","Financial difficulty was recorded.","CONC 7.3"],["Q19","Fail","rationale","The documented review attributes a specific fee to the unsuitable arrangement.","PRIN 2A","Review the decision, remedy and prevention controls."]],"summary":{"rationale":"The documented review attributes a specific fee to the unsuitable arrangement.","actual_harm":"Documented £25 fee attributed to the arrangement and later refunded.","potential_harm":"Review the risk associated with the documented deficiency.","feedback":"Review the decision, remedy and prevention controls."}}
];

function affordabilityCoachingGuide(findings) {
  const demo = demoCases.find(item => item.id === "BIFD-DEMO-FAIL");
  if ($("ref").value !== demo.id || $("agreement").value !== demo.agreement ||
      fields.some(([key]) => $("case-" + key).value.trim() !== (demo.notes[key] || "")) ||
      $("calls").children.length !== 1 ||
      callFields.some(([key]) => $($("calls").children[0].dataset.prefix + key).value.trim() !== (demo.call[key] || ""))) return null;

  const baseline = findings.filter(f => !f.evidence.some(item => item.source === "QA reviewer notes"));
  const ids = new Set(baseline.map(f => f.question_id));
  if (!ids.has("Q04") && !ids.has("Q05")) return null;
  const budget = demo.notes.investigation.match(/£\d+/)[0];
  const payment = demo.notes.actions.match(/£\d+/)[0];
  const priorities = [
    {ids: ["Q02","Q03","Q04","Q05","Q18","Q20"], title: "Check what the customer can afford",
     action: "Check what is left after essential costs. Ask which bills the customer might struggle to pay if they agree to the proposed payment."},
    {ids: ["Q06","Q07","Q08","Q09","Q10","Q13","Q16","Q17"], title: "Explore support and agree a review",
     action: "Ask what support would help. Talk through a lower payment or another suitable option, then agree when to check how it is working."},
    {ids: ["Q12","Q14","Q15"], title: "Record why the plan is suitable",
     action: "Write down the budget, the choices discussed and why the agreed plan suits the customer. Record who will follow up and when."}
  ].map(item => ({...item, ids: item.ids.filter(id => ids.has(id))})).filter(item => item.ids.length);
  const facts = ["The agreed payment was " + payment + " a month, against " + budget + " in recorded disposable income. The customer reported difficulty paying essential bills."];
  if (ids.has("Q06")) facts.push("No alternative support options were recorded. QA checked the whole call and confirmed that none were discussed.");
  if (ids.has("Q17")) facts.push("No review date was agreed or recorded in the sources QA checked.");
  return {
    facts, priorities,
    practice: "Role-play the call. Check the customer's budget, discuss a sustainable alternative and write the case note.",
    checks: [
      "Does the payment fit the budget after essential costs?",
      "Were the support options explained?",
      "Does the case note explain the decision and agreed follow-up?"
    ]
  };
}

function demoFinding(demo, [question_id, status, source, rationale, reference, action, extraSource]) {
  const evidence = [source, extraSource].filter(Boolean).map(key => key.startsWith("CALL-1.")
    ? {source: key, excerpt: demo.call[key.slice(7)]}
    : {source: "CASE." + key, excerpt: demo.notes[key]});
  return {question_id, status, rationale, reference, evidence, reviewer_action: action || "Verify against the cited evidence during human QA."};
}

function loadSampleEvidence(demo) {
  clearCase();
  $("ref").value = demo.id;
  $("agreement").value = demo.agreement;
  for (const [key] of fields) $("case-" + key).value = demo.notes[key] || "";
  $("calls").replaceChildren();
  addCall(demo.call);
  $("sample-status").textContent = demo.title + " loaded. Confirm the fictional data and run the review when ready.";
}

function showSimulatedCase(demo) {
  const findings = demo.findings.map(row => demoFinding(demo, row));
  const original = demo.original ? [demoFinding(demo, demo.original)] : [];
  const result = {
    original_challenged_findings: original,
    governance: {concerns: demo.challenge ? [demo.challenge] : []}
  };
  const panel = $("mi-case-result");
  $("mi-case-title").textContent = demo.title;
  panel.replaceChildren();
  line(panel, "Synthetic reference", demo.id);
  line(panel, "Simulated recommendation", demo.recommendation);
  line(panel, "QA rationale", demo.summary.rationale);
  line(panel, "Actual harm evidence", demo.summary.actual_harm);
  line(panel, "Potential harm", demo.summary.potential_harm);
  line(panel, "Draft handler feedback", demo.summary.feedback);
  line(panel, "Illustrative scope", findings.length + " of " + questions.length + " testing questions shown.");

  const evidence = document.createElement("details");
  const heading = document.createElement("summary");
  heading.textContent = "Case evidence and call listening";
  evidence.append(heading);
  line(evidence, "Agreement type", demo.agreement);
  for (const [key, label] of fields) if (demo.notes[key]) line(evidence, label, demo.notes[key]);
  for (const [key, label] of callFields) if (demo.call[key]) line(evidence, label, demo.call[key]);
  panel.append(evidence);
  for (const finding of findings) {
    const card = document.createElement("article");
    card.className = "finding";
    const title = document.createElement("h3");
    title.textContent = finding.question_id + " — " + questions[Number(finding.question_id.slice(1)) - 1];
    card.append(title);
    line(card, "Finding", finding.status);
    line(card, "Rationale", finding.rationale);
    for (const item of finding.evidence) line(card, item.source, item.excerpt);
    line(card, "Reference", finding.reference);
    line(card, "Reviewer action", finding.reviewer_action);
    appendDecisionTrail(card, finding, result);
    panel.append(card);
  }
  $("mi-case").showModal();
}

const outcomeStyles = {"Pass": "pass", "Fail": "fail", "Further review": "review"};
const outcomes = Object.keys(outcomeStyles);
const themes = [...new Set(demoCases.map(demo => demo.theme))];

function demoButton(text, handler, className = "secondary") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = className;
  button.onclick = handler;
  return button;
}

function chartRow(label, count, total, handler, selected) {
  const row = demoButton(label + " · " + count, handler, "chart-row");
  row.setAttribute("aria-pressed", selected);
  const track = document.createElement("span");
  track.className = "chart-track";
  track.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  fill.style.width = (total ? count / total * 100 : 0) + "%";
  track.append(fill);
  row.append(track);
  return row;
}

function updateDashboard(focusTarget) {
  const outcome = $("demo-outcome").value;
  const theme = $("demo-theme").value;
  const byTheme = demoCases.filter(demo => !theme || demo.theme === theme);
  const byOutcome = demoCases.filter(demo => !outcome || demo.recommendation === outcome);
  const visible = byTheme.filter(demo => !outcome || demo.recommendation === outcome);
  $("demo-total").textContent = visible.length + " of " + demoCases.length + " synthetic cases shown";
  $("demo-kpis").replaceChildren();
  $("outcome-chart").replaceChildren();
  $("theme-chart").replaceChildren();
  $("demo-matches").replaceChildren();

  const filter = (id, value, source) => {
    $(id).value = $(id).value === value ? "" : value;
    updateDashboard(source);
  };
  for (const name of outcomes) {
    const count = byTheme.filter(demo => demo.recommendation === name).length;
    const selected = outcome === name;
    const selectOutcome = source => () => filter("demo-outcome", name, source);
    const kpi = demoButton(name, selectOutcome("kpi-" + outcomeStyles[name]), "demo-kpi " + outcomeStyles[name]);
    kpi.id = "kpi-" + outcomeStyles[name];
    kpi.setAttribute("aria-pressed", selected);
    const number = document.createElement("strong");
    number.textContent = count;
    kpi.prepend(number);
    $("demo-kpis").append(kpi);
    const rowId = "chart-" + outcomeStyles[name];
    const row = chartRow(name, count, byTheme.length, selectOutcome(rowId), selected);
    row.id = rowId;
    $("outcome-chart").append(row);
  }
  for (const [index, name] of themes.entries()) {
    const count = byOutcome.filter(demo => demo.theme === name).length;
    const rowId = "theme-chart-" + index;
    const row = chartRow(name, count, byOutcome.length, () => filter("demo-theme", name, rowId), theme === name);
    row.id = rowId;
    $("theme-chart").append(row);
  }
  for (const demo of visible) {
    const item = document.createElement("li");
    item.append(demoButton(demo.title + " · " + demo.recommendation, () => showSimulatedCase(demo)));
    $("demo-matches").append(item);
  }
  const rows=visible.flatMap(demo=>demo.findings);
  const fails=rows.filter(f=>f[1]==="Fail");
  const gaps=rows.filter(f=>f[1]==="Further review");
  const training=$("training-kpis"),chart=$("training-chart");training.replaceChildren();chart.replaceChildren();
  for(const [label,value] of [["Potential coaching findings",fails.length],["Unresolved evidence gaps",gaps.length],["Cases with governance intervention",visible.filter(d=>d.original).length]]){
    const item=document.createElement("div");item.className="count";line(item,label,value);training.append(item);
  }
  const counts=coachingThemes.map(t=>({title:t.title,count:fails.filter(f=>t.ids.includes(Number(f[0].slice(1)))).length})).filter(t=>t.count).sort((a,b)=>b.count-a.count);
  for(const t of counts){const p=document.createElement("div");p.className="chart-row";line(p,t.title,t.count);const track=document.createElement("span");track.className="chart-track";const bar=document.createElement("span");bar.style.width=(100*t.count/Math.max(1,fails.length))+"%";track.append(bar);p.append(track);chart.append(p);}
  $("training-insight").textContent=counts.length?"Leading potential learning theme: "+counts[0].title+". Validate whether the cause is people, process, policy, technology or missing evidence before assigning training.":"No failed selected findings in this filtered population.";
  $("demo-empty").hidden = Boolean(visible.length);
  if (focusTarget) $(focusTarget).focus();
}

const primaryDemo = demoCases.find(demo => demo.id === "BIFD-DEMO-FAIL");
const sampleSelect = $("live-sample");
$("load-primary").onclick = () => loadSampleEvidence(primaryDemo);
for (const demo of demoCases.filter(demo => demo !== primaryDemo)) {
  sampleSelect.add(new Option(demo.title, demo.id));
}
sampleSelect.onchange = () => { $("load-other").disabled = !sampleSelect.value; };
$("load-other").onclick = () => {
  const demo = demoCases.find(item => item.id === sampleSelect.value);
  if (demo) loadSampleEvidence(demo);
};
for (const [id, names] of [["demo-outcome", outcomes], ["demo-theme", themes]]) {
  const select = $(id);
  for (const name of names) select.add(new Option(name, name));
  select.onchange = () => updateDashboard();
}
$("demo-reset").onclick = () => {
  $("demo-outcome").value = "";
  $("demo-theme").value = "";
  updateDashboard();
};
updateDashboard();
