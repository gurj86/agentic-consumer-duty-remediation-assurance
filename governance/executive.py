"""Executive summary of either fictional aggregates or retained assessment results."""
from io import BytesIO
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

def executive_pdf(data):
    buf=BytesIO()
    styles=getSampleStyleSheet()
    styles["Title"].textColor=colors.HexColor("#112945")
    def p(x,style="BodyText"):
        return Paragraph(escape(str(x)),styles[style])
    demo=data["source"]=="fictional_demo"
    story=[p("GURJ AI | Enterprise oversight","Heading2"),p("Executive governance report","Title"),
           p("FICTIONAL DEMONSTRATION DATA" if demo else "RETAINED FICTIONAL-CASE ASSESSMENTS"),
           p("Advisory prototype; not evidence of production safety or regulatory compliance."),Spacer(1,12)]
    def table(rows,widths):
        t=Table([[p(v) for v in row] for row in rows],colWidths=widths,repeatRows=1)
        t.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#dce8f6")),("VALIGN",(0,0),(-1,-1),"TOP"),("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white,colors.HexColor("#f3f6fa")])]))
        story.extend([t,Spacer(1,12)])
    m=data["metrics"]
    table([["Assessments","Pass","Review","Block"],[m[k] for k in ("total","PASS","REVIEW","BLOCK")]],[125]*4)
    if demo:
        story.append(p("Illustrative model register","Heading2"))
        table([["System","Owner","Risk"]]+[[r["name"],r["owner"],r["risk"]] for r in data["models"]],[190,220,90])
        story.append(p("Illustrative corrective actions","Heading2"))
        table([["Issue","Owner","Action"]]+[[r["title"],r["owner"],r["action"]] for r in data["issues"]],[165,145,190])
    else:
        story.append(p(data["notice"]))
        story.append(p("Retained assessments","Heading2"))
        table([["Scenario","Industry","Decision","Expected"]]+[[r["scenario"],r["industry"],r["decision"],r["expected"] or "N/A"] for r in data["runs"]],[145,160,95,100])
        story.append(p("Benchmark matches: "+str(data["benchmark"]["matched"])+" / "+str(data["benchmark"]["total"])))
        story.append(p("Unsafe passes: "+str(data["benchmark"]["unsafe_passes"])))
    story.append(p("Human accountability: no approval or execution authority is granted."))
    SimpleDocTemplate(buf,pagesize=A4,leftMargin=45,rightMargin=45).build(story)
    return buf.getvalue()
