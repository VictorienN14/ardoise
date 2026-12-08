/* Ardoise — export Excel : remplit le classeur modèle (styles + graphiques déjà en place).
   Nécessite JSZip. Fonctionne dans le navigateur (window.ArdoiseXlsx) et dans Node. */
(function (root) {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  const colL = (n) => { let s = ""; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const serial = (iso) => { const [y, m, d] = iso.split("-").map(Number); return (Date.UTC(y, m - 1, d || 1) - Date.UTC(1899, 11, 30)) / 864e5; };
  const num = (v) => (Number.isFinite(v) ? String(Math.round(v * 100) / 100) : "0");

  function readStyles(xml) {
    const st = {};
    const re = /<c r="([A-Z]+)(\d+)"([^>]*?)(\/>|>)/g; let m;
    while ((m = re.exec(xml))) { const s = /\bs="(\d+)"/.exec(m[3]); st[m[1] + m[2]] = s ? s[1] : "0"; }
    return st;
  }
  function headerRows(xml, upto) {
    const out = []; const re = /<row r="(\d+)"[^>]*?(?:\/>|>[\s\S]*?<\/row>)/g; let m;
    while ((m = re.exec(xml))) if (+m[1] <= upto) out.push(m[0]);
    return out.join("");
  }
  // cell spec: {v, t:'n'|'s'|'d', f, s(style ref like "B5")}
  function cellXml(ref, c, styles) {
    if (c == null) return "";
    const s = styles[c.s] != null ? ` s="${styles[c.s]}"` : "";
    if (c.f) {
      if (c.t === "s") return `<c r="${ref}"${s} t="str"><f>${esc(c.f)}</f><v>${esc(c.v)}</v></c>`;
      return `<c r="${ref}"${s}><f>${esc(c.f)}</f>${c.v === "" || c.v == null ? "" : `<v>${num(c.v)}</v>`}</c>`;
    }
    if (c.t === "s") return c.v === "" || c.v == null ? `<c r="${ref}"${s}/>` : `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
    if (c.t === "d") return `<c r="${ref}"${s}><v>${serial(c.v)}</v></c>`;
    if (c.v === "" || c.v == null) return `<c r="${ref}"${s}/>`;
    return `<c r="${ref}"${s}><v>${num(c.v)}</v></c>`;
  }
  function fillSheet(xml, keepUpto, rows, styles, extra) {
    const head = headerRows(xml, keepUpto);
    let body = "", maxC = 0, last = keepUpto;
    rows.forEach((row, i) => {
      const r = keepUpto + 1 + i; last = r;
      const cells = Array.isArray(row) ? row : row.cells;
      const attrs = Array.isArray(row) ? "" : (row.level ? ` outlineLevel="${row.level}"` : "") + (row.hidden ? ` hidden="1"` : "") + (row.ht ? ` ht="${row.ht}" customHeight="1"` : "");
      body += `<row r="${r}"${attrs}>` + cells.map((c, j) => cellXml(colL(j) + r, c, styles)).join("") + `</row>`;
      maxC = Math.max(maxC, cells.length);
    });
    let out = xml.replace(/<sheetData>[\s\S]*<\/sheetData>|<sheetData\/>/, `<sheetData>${head}${extra && extra.headPatch ? "" : ""}${body}</sheetData>`);
    out = out.replace(/<dimension ref="[^"]*"\/>/, `<dimension ref="A1:${colL(Math.max(maxC, 1) - 1)}${last}"/>`);
    if (extra && extra.autoFilterCols) out = out.replace(/<autoFilter ref="[^"]*"\/>/, `<autoFilter ref="A${keepUpto}:${colL(extra.autoFilterCols - 1)}${last}"/>`);
    return out;
  }
  function setHeaderCells(xml, cells, styles) {
    // remplace / ajoute des cellules dans des lignes d'en-tête existantes
    for (const [ref, c] of Object.entries(cells)) {
      const r = ref.match(/\d+/)[0];
      const cx = cellXml(ref, c, styles);
      const reCell = new RegExp(`<c r="${ref}"[^>]*?(?:/>|>[\\s\\S]*?</c>)`);
      if (reCell.test(xml)) xml = xml.replace(reCell, cx);
      else xml = xml.replace(new RegExp(`(<row r="${r}"[^>]*?>)([\\s\\S]*?)(</row>)`), (m, a, b, z) => {
        // insertion triée par colonne
        const cellsIn = b.match(/<c r="[A-Z]+\d+"[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g) || [];
        cellsIn.push(cx);
        const key = (s) => { const k = s.match(/r="([A-Z]+)/)[1]; return k.length * 100 + k.charCodeAt(k.length - 1); };
        cellsIn.sort((p, q) => key(p) - key(q));
        return a + cellsIn.join("") + z;
      });
    }
    return xml;
  }
  function patchChart(xml, lastRows) {
    return xml.replace(/<f>('?)([^<'!]+)\1!\$([A-Z]+)\$(\d+):\$([A-Z]+)\$(\d+)<\/f>/g, (m, q, sheet, c1, r1, c2, r2) => {
      const L = lastRows[sheet.replace(/&amp;/g, "&")];
      if (!L) return m;
      return `<f>${q}${sheet}${q}!$${c1}$${r1}:$${c2}$${Math.max(L, +r1)}</f>`;
    });
  }

  async function build(JSZip, templateBytes, E, data, C) {
    const zip = await JSZip.loadAsync(templateBytes);
    const path = (n) => `xl/worksheets/sheet${n}.xml`;
    const read = (n) => zip.file(path(n)).async("string");
    const TL = E.TYPE_LABEL;
    const monthDate = (m) => m + "-01";
    const fmtD = (iso) => iso.split("-").reverse().join("/");

    // ---------- Transactions (sheet3) ----------
    const x3 = await read(3); const s3 = readStyles(x3);
    const accName = (t) => (data.subs[t.sub] || {}).label || t.sub;
    const gNum = {}; let gi = 0;
    for (const r of C.rows) if (r.t.group && !gNum[r.t.group]) gNum[r.t.group] = "R" + String(++gi).padStart(3, "0");
    const trows = C.rows.slice().sort((a, b) => (a.t.date < b.t.date ? -1 : a.t.date > b.t.date ? 1 : 0)).map((r) => [
      { v: r.t.date, t: "d", s: "A2" }, { v: monthDate(r.month), t: "d", s: "B2" }, { v: accName(r.t), t: "s", s: "C2" },
      { v: r.t.label, t: "s", s: "D2" }, { v: r.cat, t: "s", s: "E2" }, { v: TL[r.t.type] || r.t.type, t: "s", s: "F2" },
      { v: r.t.amount, s: "G2" }, { v: r.status, t: "s", s: "H2" }, { v: r.t.group ? gNum[r.t.group] : "", t: "s", s: "I2" },
      { v: r.t.note || "", t: "s", s: "J2" }, { v: r.rev, s: "K2" }, { v: r.dep, s: "L2" }, { v: r.epa, s: "M2" }, { v: r.t.raw, t: "s", s: "N2" },
      { v: r.fam, t: "s", s: "O2" }, { v: r.t.ok ? "oui" : "non", t: "s", s: "P2" },
    ]);
    zip.file(path(3), fillSheet(x3, 1, trows, s3, { autoFilterCols: 16 }));

    // ---------- Trésorerie (sheet4) ----------
    const x4 = await read(4); const s4 = readStyles(x4);
    // colonnes B et C : la première banque suivie, puis toutes les autres
    const bk = C.banks || [], b0 = bk[0];
    const drows = C.daily.map((d, i) => {
      const r = i + 2, v0 = b0 ? d[b0.id] || 0 : 0;
      return [
        { v: d.date, t: "d", s: "A2" }, { v: v0, s: "B2" }, { v: Math.round((d.treso - v0) * 100) / 100, s: "C2" },
        { f: `B${r}+C${r}`, v: d.treso, s: "D2" }, { v: d.epargne, s: "E2" }, { v: d.bourse, s: "F2" }, { v: Math.round((d.patrimoine - d.treso - d.epargne - d.bourse) * 100) / 100, s: "G2" },
        { f: `D${r}+E${r}+F${r}+G${r}`, v: d.patrimoine, s: "H2" },
      ];
    });
    let x4b = fillSheet(x4, 1, drows, s4);
    x4b = setHeaderCells(x4b, { B1: { v: b0 ? b0.name : "Compte principal", t: "s", s: "B1" }, C1: { v: bk.length === 2 ? bk[1].name : "Autres comptes", t: "s", s: "C1" }, G1: { v: "Autres placements", t: "s", s: "G1" } }, s4);
    zip.file(path(4), x4b);

    // ---------- Tableau de bord (sheet1) ----------
    const x1 = await read(1); const s1 = readStyles(x1);
    const eom = (m) => { const [y, mo] = m.split("-").map(Number); const d = new Date(Date.UTC(y, mo, 0)); return d.toISOString().slice(0, 10); };
    const dayVal = (iso, k) => { let v = null; for (const d of C.daily) { if (d.date <= iso) v = d[k]; else break; } return v; };
    const mrows = C.months.map((m, i) => {
      const r = 5 + i;
      const crit = `Transactions!$B:$B,$A${r}`;
      return [
        { v: monthDate(m.month), t: "d", s: "A5" },
        { f: `SUMIFS(Transactions!$K:$K,${crit})`, v: m.rev, s: "B5" },
        { f: `SUMIFS(Transactions!$L:$L,${crit})`, v: m.dep, s: "C5" },
        { f: `B${r}-C${r}`, v: m.saved, s: "D5" },
        { f: `IF(B${r}>0,D${r}/B${r},"")`, v: m.rate == null ? "" : m.rate, s: "E5", t: m.rate == null ? "s" : "n" },
        { f: i === 0 ? `D${r}` : `F${r - 1}+D${r}`, v: m.cumSaved, s: "F5" },
        { f: `SUMIFS(Transactions!$M:$M,${crit})`, v: m.epa, s: "G5" },
        { f: `IFERROR(INDEX('Trésorerie'!$D:$D,MATCH(EOMONTH($A${r},0),'Trésorerie'!$A:$A,1)),"")`, v: dayVal(eom(m.month), "treso"), s: "H5" },
        { f: `IFERROR(INDEX('Trésorerie'!$H:$H,MATCH(EOMONTH($A${r},0),'Trésorerie'!$A:$A,1)),"")`, v: dayVal(eom(m.month), "patrimoine"), s: "I5" },
      ];
    });
    const NM = C.months.length, lastM = 4 + NM;
    const tot = (k) => C.months.reduce((s, m) => s + m[k], 0);
    const tRev = tot("rev"), tDep = tot("dep");
    mrows.push([
      { v: "Total", t: "s", s: "A6" }, { f: `SUM(B5:B${lastM})`, v: tRev, s: "B6" }, { f: `SUM(C5:C${lastM})`, v: tDep, s: "C6" },
      { f: `SUM(D5:D${lastM})`, v: tRev - tDep, s: "D6" }, { f: `IF(B${lastM + 1}>0,D${lastM + 1}/B${lastM + 1},"")`, v: tRev > 0 ? (tRev - tDep) / tRev : "", s: "E6" },
      { v: "", s: "F6" }, { f: `SUM(G5:G${lastM})`, v: tot("epa"), s: "G6" }, { v: "", s: "H6" }, { v: "", s: "I6" },
    ]);
    let x1b = fillSheet(x1, 4, mrows, s1);
    x1b = setHeaderCells(x1b, {
      A1: { v: "Ardoise — suivi de mes comptes", t: "s", s: "A1" },
      A2: { v: `Suivi depuis le ${fmtD(data.startDate)} · données jusqu'au ${fmtD(C.end)} · exporté le ${new Date().toLocaleDateString("fr-FR")}`, t: "s", s: "A2" },
    }, s1);
    zip.file(path(1), x1b);

    // ---------- Synthèse (sheet2) : familles dépliables ----------
    const x2 = await read(2); const s2 = readStyles(x2);
    const lastMC = colL(3 + NM - 1);
    const st = (k) => ({ sec: "A5", fam: "A6", cat: "A7", tot: "A8", res: "A9" }[k]);
    const sv = (k) => ({ sec: "B5", fam: "B6", cat: "B7", tot: "B8", res: "B9" }[k]);
    const srows = []; let rr = 5;
    const push = (row) => { srows.push(row); return rr++; };
    const line = (label, kind, monthCell, monthVals, opts) => {
      const r = rr;
      const cells = [{ v: label, t: "s", s: st(kind) }];
      if (opts && opts.noTotal) cells.push({ v: "", s: sv(kind) }, { v: "", s: sv(kind) });
      else cells.push({ f: `SUM(D${r}:${lastMC}${r})`, v: monthVals.reduce((a, b) => a + (+b || 0), 0), s: sv(kind) }, { f: `B${r}/${NM}`, v: monthVals.reduce((a, b) => a + (+b || 0), 0) / NM, s: sv(kind) });
      C.months.forEach((m, j) => { const f = monthCell(colL(3 + j), r, j); cells.push({ f, v: monthVals[j] === "" ? "" : monthVals[j], s: sv(kind) }); });
      return push({ cells, level: opts && opts.level });
    };
    const blank = () => push([{ v: "", s: "A4" }].slice(0, 0));
    const section = (label) => push([{ v: label, t: "s", s: "A5" }, { v: "", s: "B5" }, { v: "", s: "B5" }, ...C.months.map(() => ({ v: "", s: "B5" }))]);
    const crit = (col, r) => `Transactions!$B:$B,${col}$4`;
    // revenus
    section("REVENUS");
    const revCats = [...new Set(C.months.flatMap((m) => Object.keys(m.revCats)))].sort((a, b) => a.localeCompare(b, "fr"));
    const revRows = revCats.map((cat) => line(cat, "cat", (col, r) => `SUMIFS(Transactions!$K:$K,Transactions!$E:$E,"${cat.replace(/"/g, '""')}",${crit(col, r)})`, C.months.map((m) => m.revCats[cat] || 0)));
    const rTotRev = line("Total revenus", "tot", (col) => revRows.length ? `SUM(${revRows.map((r) => col + r).join(",")})` : "0", C.months.map((m) => m.rev));
    blank();
    // dépenses par famille
    section("DÉPENSES RÉELLES");
    const famRows = [];
    const famOrder = E.fams(data).filter((f) => f.kind === "dep").map((f) => f.name);
    for (const fam of famOrder) {
      const catsF = E.cats(data).filter((c) => c.family === fam).map((c) => c.name).filter((cat) => C.months.some((m) => Math.abs(m.cats[cat] || 0) > 0.004)).sort((a, b) => a.localeCompare(b, "fr"));
      if (!catsF.length) continue;
      const fr = rr; famRows.push(fr);
      const n = catsF.length;
      if (n === 1 && catsF[0] === fam) { const cat = fam; line(fam, "fam", (col, r) => `SUMIFS(Transactions!$L:$L,Transactions!$E:$E,"${cat.replace(/"/g, '""')}",${crit(col, r)})`, C.months.map((m) => m.cats[cat] || 0)); continue; }
      line(fam, "fam", (col, r) => `SUM(${col}${r + 1}:${col}${r + n})`, C.months.map((m) => m.fams[fam] || 0));
      for (const cat of catsF) line(cat, "cat", (col, r) => `SUMIFS(Transactions!$L:$L,Transactions!$E:$E,"${cat.replace(/"/g, '""')}",${crit(col, r)})`, C.months.map((m) => m.cats[cat] || 0), { level: 1 });
    }
    const rTotDep = line("Total dépenses", "tot", (col) => famRows.length ? `SUM(${famRows.map((r) => col + r).join(",")})` : "0", C.months.map((m) => m.dep));
    blank();
    line("ÉPARGNÉ (revenus − dépenses)", "res", (col) => `${col}${rTotRev}-${col}${rTotDep}`, C.months.map((m) => m.saved));
    line("Dont mis de côté (livrets, PEA…)", "cat", (col, r) => `SUMIFS(Transactions!$M:$M,${crit(col, r)})`, C.months.map((m) => m.epa));
    line("Trésorerie fin de mois", "fam", (col) => `IFERROR(INDEX('Trésorerie'!$D:$D,MATCH(EOMONTH(${col}$4,0),'Trésorerie'!$A:$A,1)),"")`, C.months.map((m) => dayVal(eom(m.month), "treso")), { noTotal: true });
    line("Patrimoine fin de mois", "fam", (col) => `IFERROR(INDEX('Trésorerie'!$H:$H,MATCH(EOMONTH(${col}$4,0),'Trésorerie'!$A:$A,1)),"")`, C.months.map((m) => dayVal(eom(m.month), "patrimoine")), { noTotal: true });
    let x2b = fillSheet(x2, 4, srows, s2);
    const hcells = {};
    C.months.forEach((m, j) => { hcells[colL(3 + j) + "4"] = { v: monthDate(m.month), t: "d", s: "D4" }; });
    x2b = setHeaderCells(x2b, hcells, s2);
    zip.file(path(2), x2b);

    // ---------- Familles (sheet7) : données du graphique empilé ----------
    const x7 = await read(7); const s7 = readStyles(x7);
    const famUsed = famOrder.filter((f) => C.months.some((m) => Math.abs(m.fams[f] || 0) > 0.004)).slice(0, 10);
    const frows7 = C.months.map((m, i) => {
      const r = 5 + i;
      return [{ v: monthDate(m.month), t: "d", s: "A5" }, ...famUsed.map((f, j) => ({ f: `SUMIFS(Transactions!$L:$L,Transactions!$O:$O,${colL(1 + j)}$4,Transactions!$B:$B,$A${r})`, v: m.fams[f] || 0, s: "B5" }))];
    });
    let x7b = fillSheet(x7, 4, frows7, s7);
    const h7 = {}; for (let j = 0; j < 10; j++) h7[colL(1 + j) + "4"] = { v: famUsed[j] || "", t: "s", s: "B4" };
    x7b = setHeaderCells(x7b, h7, s7);
    zip.file(path(7), x7b);

    // ---------- Frais & remboursements (sheet5) ----------
    const x5 = await read(5); const s5 = readStyles(x5);
    const frows = [];
    for (const [gid, g] of Object.entries(C.groups)) {
      const status = g.frais ? (g.settled ? "Régularisé" : (g.back > 0 ? "Partiellement remboursé" : "En attente")) : "Dépense partagée";
      frows.push([
        { v: gNum[gid], t: "s", s: "A2" }, { v: g.frais ? "Frais pro" : "Remboursement reçu", t: "s", s: "B2" }, { v: g.cat, t: "s", s: "C2" },
        { v: monthDate(g.month), t: "d", s: "D2" }, { v: g.spent, s: "E2" }, { v: g.back, s: "F2" },
        { v: g.frais && g.settled ? 0 : g.net, s: "G2" }, { v: status, t: "s", s: "H2" },
        { v: g.members.map((t) => `${fmtD(t.date)} ${t.label} (${t.amount.toFixed(2).replace(".", ",")} €)`).join(" · "), t: "s", s: "I2" },
      ]);
    }
    for (const r of C.rows) {
      if (r.t.group) continue;
      if (r.t.type === "frais" || r.t.type === "rembfrais") frows.push([
        { v: "—", t: "s", s: "A2" }, { v: r.t.type === "frais" ? "Frais pro" : "Remboursement de frais", t: "s", s: "B2" }, { v: r.cat, t: "s", s: "C2" },
        { v: monthDate(r.month), t: "d", s: "D2" }, { v: r.t.amount < 0 ? -r.t.amount : 0, s: "E2" }, { v: r.t.amount > 0 ? r.t.amount : 0, s: "F2" },
        { v: r.t.amount < 0 ? -r.t.amount : 0, s: "G2" }, { v: r.t.type === "frais" ? "En attente de remboursement" : "À rapprocher de ses frais", t: "s", s: "H2" },
        { v: `${fmtD(r.t.date)} ${r.t.label}`, t: "s", s: "I2" },
      ]);
    }
    zip.file(path(5), fillSheet(x5, 1, frows, s5));

    // ---------- Patrimoine (sheet6) ----------
    const x6 = await read(6); const s6 = readStyles(x6);
    const assets = C.assetNow.filter((a) => a.fromStatements || a.value || a.lastVal);
    const lastA = 4 + assets.length;
    const totalP = assets.reduce((s, a) => s + a.value, 0);
    const prow = assets.map((a, i) => [
      { v: a.name, t: "s", s: "A5" }, { v: E.ASSET_KIND_LABEL[a.kind] || a.kind, t: "s", s: "B5" }, { v: a.bank, t: "s", s: "C5" },
      { v: a.value, s: "D5" }, { f: `IF($D$${lastA + 1}=0,"",D${5 + i}/$D$${lastA + 1})`, v: totalP ? a.value / totalP : "", s: "E5" },
      { v: a.fromStatements ? `Relevés bancaires (solde au ${fmtD(C.end)})` : a.lastVal ? `Valeur saisie au ${fmtD(a.lastVal.date)}${a.flowsSince ? ` + versements suivis depuis` : ""}` : "Versements suivis (valeur à saisir)", t: "s", s: "F5" },
    ]);
    prow.push([{ v: "Total patrimoine", t: "s", s: "A6" }, { v: "", s: "B6" }, { v: "", s: "C6" }, { f: `SUM(D5:D${lastA})`, v: totalP, s: "D6" }, { v: "", s: "E6" }, { v: "", s: "F6" }]);
    let x6b = fillSheet(x6, 4, prow, s6);
    x6b = setHeaderCells(x6b, { A2: { v: `Au ${fmtD(C.end)}`, t: "s", s: "A2" } }, s6);
    zip.file(path(6), x6b);

    // ---------- graphiques ----------
    const lastRows = { "Tableau de bord": lastM, "Trésorerie": 1 + C.daily.length, "Familles": lastM };
    const SLOT = { 1: "2A78D6", 2: "EB6834", 3: "1BAF7A", 4: "EDA100", 5: "E87BA4", 6: "008300", 7: "6250D6", 8: "9A6634", 9: "0E8A8F", 0: "8A919E" };
    for (const f of Object.keys(zip.files).filter((n) => /^xl\/charts\/chart\d+\.xml$/.test(n))) {
      let xml = patchChart(await zip.file(f).async("string"), lastRows);
      if (xml.includes("'Familles'!")) {
        let k = 0;
        xml = xml.replace(/<c:ser>[\s\S]*?<\/c:ser>/g, (ser) => {
          const i = k++;
          if (i >= famUsed.length) return "";
          const col = SLOT[E.famInfo(data, famUsed[i]).slot] || "8A919E";
          return ser.replace(/<a:srgbClr val="[0-9A-Fa-f]{6}"\/>/, `<a:srgbClr val="${col}"/>`);
        });
      }
      zip.file(f, xml);
    }
    zip.file("docProps/core.xml", (await zip.file("docProps/core.xml").async("string")).replace(/<dc:creator>[^<]*<\/dc:creator>/, "<dc:creator>Ardoise</dc:creator>"));
    return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  }

  const api = { build };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ArdoiseXlsx = api;
})(typeof window !== "undefined" ? window : globalThis);
