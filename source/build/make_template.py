# Construit le classeur modèle (styles + graphiques) que la page remplit à l'export.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.chart.series import SeriesLabel
import sys

INK = "1D2433"; SOFT = "5B6475"; LINE = "D9DCE3"; HEAD = "1F3B57"; BAND = "EEF2F6"
F = "Arial"
EUR = '#,##0.00 €;[Red]-#,##0.00 €;"–"'
EUR0 = '#,##0 €;[Red]-#,##0 €;"–"'
PCT = '0.0%;[Red]-0.0%;"–"'
DATE = 'dd/mm/yyyy'
MON = 'mmm yyyy'
thin = Side(style="thin", color=LINE)

def head(c):
    c.font = Font(name=F, bold=True, color="FFFFFF", size=10)
    c.fill = PatternFill("solid", fgColor=HEAD)
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

def cell(ws, ref, fmt=None, bold=False, color=INK, align=None, fill=None):
    c = ws[ref]
    c.font = Font(name=F, size=10, bold=bold, color=color)
    if fmt: c.number_format = fmt
    if align: c.alignment = Alignment(horizontal=align, vertical="center")
    if fill: c.fill = PatternFill("solid", fgColor=fill)
    c.border = Border(bottom=thin)
    return c

def title(ws, text, sub):
    ws["A1"] = text; ws["A1"].font = Font(name=F, size=16, bold=True, color=INK)
    ws["A2"] = sub; ws["A2"].font = Font(name=F, size=10, color=SOFT)

wb = Workbook()

# ---------------- Tableau de bord ----------------
ws = wb.active; ws.title = "Tableau de bord"
ws.sheet_view.showGridLines = False
title(ws, "Ardoise — suivi de mes comptes", "Export")
hdr = ["Mois", "Revenus réels", "Dépenses réelles", "Épargné", "Taux d'épargne", "Épargne cumulée", "Mis de côté (livrets, PEA…)", "Trésorerie fin de mois", "Patrimoine fin de mois"]
for i, h in enumerate(hdr):
    c = ws.cell(row=4, column=i + 1, value=h); head(c)
ws.row_dimensions[4].height = 30
fmts = [MON, EUR, EUR, EUR, PCT, EUR, EUR, EUR, EUR]
for i, f in enumerate(fmts):
    col = chr(65 + i)
    cell(ws, f"{col}5", fmt=f, bold=(i in (0, 3)), align="left" if i == 0 else "right")
# ligne total (style)
for i, f in enumerate(fmts):
    col = chr(65 + i)
    cell(ws, f"{col}6", fmt=(PCT if i == 4 else EUR) if i else None, bold=True, fill=BAND, align="left" if i == 0 else "right")
for col, w in zip("ABCDEFGHI", [12, 15, 16, 14, 13, 16, 17, 17, 17]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = "A5"

# ---------------- Synthèse (familles dépliables) ----------------
wc = wb.create_sheet("Synthèse")
wc.sheet_view.showGridLines = False
wc.sheet_properties.outlinePr.summaryBelow = False
wc.sheet_format.outlineLevelRow = 1
title(wc, "Synthèse de mes comptes", "Cliquer sur les + / − à gauche pour déplier ou replier les familles")
for i, h in enumerate(["Intitulés", "Total", "Moyenne / mois", "M1"]):
    c = wc.cell(row=4, column=i + 1, value=h); head(c)
wc["D4"].number_format = MON
wc.row_dimensions[4].height = 30
EUR0S = '#,##0\u00a0€;[Red]-#,##0\u00a0€;"–"'
from openpyxl.styles import Alignment as Al
def proto(row, bold=False, fill=None, color=INK, indent=0, size=10, fmt=EUR0S, top=False):
    for col in "ABCD":
        c = wc[f"{col}{row}"]
        c.font = Font(name=F, size=size, bold=bold, color=color)
        if fill: c.fill = PatternFill("solid", fgColor=fill)
        if col != "A": c.number_format = fmt
        c.alignment = Al(horizontal="left" if col == "A" else "right", vertical="center", indent=indent if col == "A" else 0)
        c.border = Border(bottom=thin, top=Side(style="thin", color=INK) if top else None)
proto(5, bold=True, fill="DCE3EA", color=HEAD)          # en-tête de section
proto(6, bold=True)                                       # famille
proto(7, color=SOFT, indent=2)                            # catégorie
proto(8, bold=True, fill=BAND, top=True)                  # total
proto(9, bold=True, fill="E3F2E8", color="0F5F30", size=11, top=True)  # résultat
wc.column_dimensions["A"].width = 34; wc.column_dimensions["B"].width = 13; wc.column_dimensions["C"].width = 14
for i in range(4, 40):
    wc.column_dimensions[chr(64 + i) if i <= 26 else "A" + chr(64 + i - 26)].width = 11
wc.freeze_panes = "D5"

# ---------------- Transactions ----------------
wt = wb.create_sheet("Transactions")
th = ["Date", "Mois imputé", "Compte", "Libellé", "Catégorie", "Type", "Montant", "Statut", "Rapprochement", "Note", "Revenu réel", "Dépense réelle", "Mis de côté", "Libellé de la banque", "Famille", "Vérifiée"]
for i, h in enumerate(th):
    c = wt.cell(row=1, column=i + 1, value=h); head(c)
wt.row_dimensions[1].height = 28
tf = [DATE, MON, None, None, None, None, EUR, None, None, None, EUR, EUR, EUR, None, None, None]
for i, f in enumerate(tf):
    col = chr(65 + i)
    cell(wt, f"{col}2", fmt=f, align="right" if f in (EUR,) else ("center" if f in (DATE, MON) else "left"), color=SOFT if col in "KLMN" else INK)
for col, w in zip("ABCDEFGHIJKLMNOP", [11, 11, 22, 40, 26, 24, 13, 24, 13, 24, 13, 13, 13, 60, 22, 10]):
    wt.column_dimensions[col].width = w
wt.freeze_panes = "A2"
wt.auto_filter.ref = "A1:P2"

# ---------------- Trésorerie ----------------
wr = wb.create_sheet("Trésorerie")
rh = ["Date", "Société Générale", "Revolut", "Trésorerie", "Épargne", "Bourse", "Crypto", "Patrimoine"]
for i, h in enumerate(rh):
    c = wr.cell(row=1, column=i + 1, value=h); head(c)
wr.row_dimensions[1].height = 28
for i in range(8):
    col = chr(65 + i)
    cell(wr, f"{col}2", fmt=DATE if i == 0 else EUR, align="center" if i == 0 else "right", bold=col in "DH")
for col in "ABCDEFGH": wr.column_dimensions[col].width = 15
wr.freeze_panes = "A2"

# ---------------- Frais & remboursements ----------------
wf = wb.create_sheet("Frais & remboursements")
fh = ["Rapprochement", "Nature", "Catégorie", "Mois", "Dépensé", "Remboursé", "Reste à ma charge", "Statut", "Opérations"]
for i, h in enumerate(fh):
    c = wf.cell(row=1, column=i + 1, value=h); head(c)
wf.row_dimensions[1].height = 28
ff = [None, None, None, MON, EUR, EUR, EUR, None, None]
for i, f in enumerate(ff):
    col = chr(65 + i)
    cell(wf, f"{col}2", fmt=f, align="right" if f == EUR else "left")
for col, w in zip("ABCDEFGHI", [14, 18, 20, 11, 13, 13, 16, 28, 80]):
    wf.column_dimensions[col].width = w
wf.freeze_panes = "A2"

# ---------------- Patrimoine ----------------
wp = wb.create_sheet("Patrimoine")
wp.sheet_view.showGridLines = False
title(wp, "Patrimoine par actif", "")
ph = ["Actif", "Famille", "Établissement", "Valeur", "Part", "Source de la valeur"]
for i, h in enumerate(ph):
    c = wp.cell(row=4, column=i + 1, value=h); head(c)
pf = [None, None, None, EUR, PCT, None]
for i, f in enumerate(pf):
    col = chr(65 + i)
    cell(wp, f"{col}5", fmt=f, align="right" if f else "left")
    cell(wp, f"{col}6", fmt=f, bold=True, fill=BAND, align="right" if f else "left")
for col, w in zip("ABCDEF", [34, 14, 18, 15, 10, 50]):
    wp.column_dimensions[col].width = w

# ---------------- Graphiques (plages ajustées à l'export) ----------------
NM = 12  # nombre de mois provisoire
bc = BarChart(); bc.type = "col"; bc.grouping = "clustered"
bc.title = "Revenus et dépenses réels par mois"; bc.y_axis.title = None; bc.height = 7.5; bc.width = 18
data = Reference(ws, min_col=2, max_col=3, min_row=4, max_row=4 + NM)
bc.add_data(data, titles_from_data=True)
bc.set_categories(Reference(ws, min_col=1, min_row=5, max_row=4 + NM))
bc.y_axis.number_format = '#,##0 €'; bc.x_axis.number_format = 'mmm yy'
bc.series[0].graphicalProperties.solidFill = "2A78D6"; bc.series[0].graphicalProperties.line.noFill = True
bc.series[1].graphicalProperties.solidFill = "EB6834"; bc.series[1].graphicalProperties.line.noFill = True
bc.gapWidth = 60; bc.legend.position = "b"
bc.y_axis.majorGridlines.spPr = None
ws.add_chart(bc, "K4")

lc = LineChart(); lc.title = "Trésorerie et patrimoine, jour par jour"; lc.height = 7.5; lc.width = 18
ND = 120
d2 = Reference(wr, min_col=4, min_row=1, max_row=1 + ND); d3 = Reference(wr, min_col=8, min_row=1, max_row=1 + ND)
lc.add_data(d3, titles_from_data=True); lc.add_data(d2, titles_from_data=True)
lc.set_categories(Reference(wr, min_col=1, min_row=2, max_row=1 + ND))
lc.y_axis.number_format = '#,##0 €'; lc.x_axis.number_format = 'dd/mm'
for s, col in zip(lc.series, ["1BAF7A", "2A78D6"]):
    s.graphicalProperties.line.solidFill = col; s.graphicalProperties.line.width = 22000; s.smooth = False
lc.legend.position = "b"
ws.add_chart(lc, "K20")

sc = LineChart(); sc.title = "Épargne cumulée depuis le début du suivi"; sc.height = 7.5; sc.width = 18
sc.add_data(Reference(ws, min_col=6, min_row=4, max_row=4 + NM), titles_from_data=True)
sc.set_categories(Reference(ws, min_col=1, min_row=5, max_row=4 + NM))
sc.series[0].graphicalProperties.line.solidFill = "6250D6"; sc.series[0].graphicalProperties.line.width = 22000; sc.series[0].smooth = False
sc.y_axis.number_format = '#,##0 €'; sc.x_axis.number_format = 'mmm yy'; sc.legend = None
ws.add_chart(sc, "K36")

# ---------------- Familles (données du graphique empilé) ----------------
wfa = wb.create_sheet("Familles")
wfa.sheet_view.showGridLines = False
title(wfa, "Dépenses réelles par famille et par mois", "Sert au graphique « Dépenses par famille » du tableau de bord")
NFAM = 10
for i in range(NFAM + 1):
    c = wfa.cell(row=4, column=i + 1, value="Mois" if i == 0 else f"F{i}"); head(c)
cell(wfa, "A5", fmt=MON, align="left")
for i in range(1, NFAM + 1):
    cell(wfa, f"{chr(65 + i)}5", fmt=EUR, align="right")
wfa.column_dimensions["A"].width = 12
for i in range(1, NFAM + 1): wfa.column_dimensions[chr(65 + i)].width = 16
fc = BarChart(); fc.type = "col"; fc.grouping = "stacked"; fc.overlap = 100
fc.title = "Dépenses réelles par famille"; fc.height = 7.5; fc.width = 18
fc.add_data(Reference(wfa, min_col=2, max_col=1 + NFAM, min_row=4, max_row=4 + NM), titles_from_data=True)
fc.set_categories(Reference(wfa, min_col=1, min_row=5, max_row=4 + NM))
palette = ["2A78D6", "1BAF7A", "EB6834", "6250D6", "E87BA4", "008300", "EDA100", "8A919E", "5B6475", "B4362E"]
for s_, col in zip(fc.series, palette):
    s_.graphicalProperties.solidFill = col; s_.graphicalProperties.line.noFill = True
fc.y_axis.number_format = '#,##0 €'; fc.x_axis.number_format = 'mmm yy'; fc.legend.position = "r"; fc.gapWidth = 60
ws.add_chart(fc, "K52")

wb.calculation.fullCalcOnLoad = True
wb.save(sys.argv[1])
print("ok")
