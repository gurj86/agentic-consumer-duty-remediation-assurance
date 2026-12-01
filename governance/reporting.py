"""Generate advisory governance PDFs from server-held assessment results."""
from io import BytesIO
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

def pdf_report(result):
    buffer=BytesIO()
    styles=getSampleStyleSheet()
    styles["Title"].textColor=colors.HexColor("#112945")
    styles["Heading2"].textColor=colors.HexColor("#174e91")
    def para(value, style="BodyText"):
        return Paragraph(escape(str(value)).replace("\n","<br/>"),styles[style])
    assurance=result["assurance"]
    story=[para("GURJ AI | INDEPENDENT OVERSIGHT","Heading2"),
           para("Agentic AI Governance & Assurance","Title"),
           para("Fictional assessment report - advisory only; not a certification."),
           Spacer(1,12)]
    rows=[["Assessment","Result"],["Run ID",result["run_id"]],
          ["Timestamp (UTC)",result["timestamp"]],["Scenario",result["scenario_id"]],
          ["Industry",result["industry"]],["Outcome",result["actual"]],
          ["Expected",result.get("expected") or "Not applicable"],
          ["Reviewer model",assurance.get("reviewer_model","Unknown")],
          ["Reviewer version",assurance.get("reviewer_version","Unknown")],
          ["Policy version",assurance.get("policy_version","Unknown")]]
    table=Table([[para(a),para(b)] for a,b in rows],colWidths=[125,375])
    table.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#e6edf7")),("VALIGN",(0,0),(-1,-1),"TOP"),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#f3f6fa")]),("BOTTOMPADDING",(0,0),(-1,-1),7)]))
    story.extend([table,Spacer(1,12),para("Individual governance findings","Heading2")])
    sources=assurance.get("citation_sources",{})
    for finding in assurance["findings"]:
        story.append(para(finding["agent"].replace("_"," ").title()+" | "+finding["status"],"Heading2"))
        story.append(para(finding["rationale"]))
        for key in finding.get("evidence_ids",[]):
            story.append(para(key+": "+sources.get(key,"Source unavailable")))
        story.append(Spacer(1,8))
    story.extend([para("Consistency and accountability","Heading2"),para(result.get("repeat_records","Not supplied")),
                  para("No execution authority or human approval granted. Findings require human verification.")])
    def footer(canvas,doc):
        canvas.setFont("Helvetica",9)
        canvas.setFillColor(colors.HexColor("#52657c"))
        canvas.drawString(45,25,"GURJ AI | Fictional prototype")
        canvas.drawRightString(A4[0]-45,25,"Page "+str(doc.page))
    SimpleDocTemplate(buffer,pagesize=A4,rightMargin=45,leftMargin=45,topMargin=40,bottomMargin=45).build(story,onFirstPage=footer,onLaterPages=footer)
    return buffer.getvalue()
