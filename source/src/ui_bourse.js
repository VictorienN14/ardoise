/* ---------------------------------------------------------------- bourse (PEA BoursoBank) */
const pct = (v, d = 1) => (v == null || !isFinite(v) ? "–" : (v >= 0 ? "+" : "") + (v * 100).toFixed(d).replace(".", ",") + " %");
const qtyFR = (q) => String(Math.round(q * 1e4) / 1e4).replace(".", ",");
const mult = (m) => (m == null || !isFinite(m) ? "–" : "× " + m.toFixed(2).replace(".", ","));
const tone = (v) => (v == null ? "" : v >= 0 ? "pos" : "neg");
// TRI annualisé ; sur moins d'un mois il n'a pas de sens : on montre le rendement réel et sa durée
const heldDays = (p) => (p.first ? Math.round((Date.parse((p.open ? todayISO() : p.last) + "T12:00:00Z") - Date.parse(p.first + "T12:00:00Z")) / 864e5) : null);
const triTxt = (p) => { const n = heldDays(p); if (n != null && n < 30 && p.ret != null) return `${pct(p.ret)}<div class="sub">en ${n || 1} jour${n > 1 ? "s" : ""}</div>`; return pct(p.tri); };
const triTone = (p) => { const n = heldDays(p); return tone(n != null && n < 30 ? p.ret : p.tri); };
/* secteur et logo d'une ligne */
const SECT_CASH = "Espèces";
const sectOf = (p) => E.SECTORS[p.sector] || { label: "Secteur à choisir", color: "--ink3", icon: "tag" };
function pfAvatar(p) {
  const S = sectOf(p), logos = data.settings.pfLogos !== false;
  const inner = logos && p.domain ? `<img src="https://icons.duckduckgo.com/ip3/${esc(p.domain)}.ico" alt="" loading="lazy" onerror="this.replaceWith(document.createRange().createContextualFragment(this.dataset.f))" data-f='${ic(S.icon).replace(/'/g, "&#39;")}'>` : ic(S.icon);
  return `<button class="av sm avbtn pfav" type="button" data-sect="${esc(p.isin)}" style="--fc:var(${S.color})" title="${esc(S.label)} · changer le secteur ou le logo">${inner}</button>`;
}
function sectorDialog(isin) {
  const P = E.portfolio(data), PF = E.computePortfolio(data), p = PF.list.find((x) => x.isin === isin); if (!p) return;
  const L = (P.lines[isin] = P.lines[isin] || { name: p.name, ticker: "", kind: p.line.kind || "Action" });
  let cur = p.sector;
  dialog(p.name, `<div class="eyebrow" style="margin-bottom:6px">Secteur</div>
    <div class="sectpick">${Object.entries(E.SECTORS).map(([k, S]) => `<button type="button" class="sectb${k === cur ? " on" : ""}" data-k="${k}" style="--fc:var(${S.color})"><span class="av sm">${ic(S.icon)}</span>${esc(S.label)}</button>`).join("")}</div>
    <label class="field" style="margin-top:12px">Site de la société, pour le logo<input id="sDom" value="${esc(L.domain || p.domain || "")}" placeholder="ex. airliquide.com" autocomplete="off"></label>
    <label class="switch" style="margin-top:10px"><input type="checkbox" id="sLogos"${data.settings.pfLogos !== false ? " checked" : ""}> <span>Logos des sociétés <span class="muted">(DuckDuckGo)</span></span></label>`,
  [{ label: "Annuler" }, { label: "Enregistrer", primary: true, fn: () => {
    if (cur) L.sector = cur;
    const dom = $("#sDom").value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
    if (dom && !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(dom)) { toast("Site incorrect (ex. airliquide.com)."); return true; }
    L.domain = dom || null; data.settings.pfLogos = $("#sLogos").checked;
    after("Ligne mise à jour.");
  } }]);
  $$(".sectb").forEach((b) => (b.onclick = () => { cur = b.dataset.k; $$(".sectb").forEach((x) => x.classList.toggle("on", x === b)); }));
}
function lineLinks(p) {
  if (/^NOM:/.test(p.isin)) return "";
  const nm = encodeURIComponent(p.line.name || p.name);
  const fiche = p.line.kind === "ETF" ? `https://www.justetf.com/fr/etf-profile.html?isin=${p.isin}` : `https://www.boursorama.com/recherche/?query=${p.isin}`;
  return `<span class="links"><a href="${fiche}" target="_blank" rel="noopener">Fiche</a><a href="https://news.google.com/search?q=${nm}&hl=fr&gl=FR&ceid=FR:fr" target="_blank" rel="noopener">Actualités</a></span>`;
}
function renderBourse(main) {
  const P = E.portfolio(data), PF = E.computePortfolio(data), T = PF.totals;
  const key = (data.settings.market || {}).key || "";
  if (!PF.hasData) {
    main.innerHTML = `<section class="panel pad empty"><h2>Ton PEA</h2><p>Dépose tes documents BoursoBank avec « Importer » ; tu peux sélectionner tout ton dossier d'un coup :</p>
      <ul class="soft" style="text-align:left;max-width:520px;margin:8px auto"><li>avis d'opéré (achats et ventes) ;</li><li>relevés espèces (versements, coupons, frais) ;</li><li>relevés titres (quantités et cours en fin de mois) ;</li><li>relevés de coupons et relevés annuels de frais.</li></ul>
      <p class="soft">Ardoise en déduit tes positions, ton prix de revient, tes plus-values, dividendes, frais et ton rendement. Tout est lu sur ton appareil.</p></section>`;
    return;
  }
  // un même écart répété sur les relevés suivants ne se corrige qu'une fois
  const seenFix = new Set();
  for (const c of PF.checks) for (const r of c.rows) { const k = r.isin + "|" + (r.expected - r.computed); r.repeat = seenFix.has(k); seenFix.add(k); }
  const orphanN = PF.orphans.length;
  const ko = PF.checks.filter((c) => !c.ok && c.rows.some((r) => !r.repeat) || c.cashOk === false), stmKo = PF.stmChecks.filter((s) => !s.ok || s.hole);
  // répartition par secteur des lignes ouvertes (au dernier cours connu), plus les espèces
  const bySect = {};
  for (const p of PF.open) if (p.value > 0) { const k = sectOf(p).label; bySect[k] = (bySect[k] || 0) + p.value; }
  const sectList = Object.entries(bySect).sort((a, b) => b[1] - a[1]);
  if (T.cash > 0.5) sectList.push([SECT_CASH, T.cash]);
  const sectSum = sectList.reduce((a, [, v]) => a + v, 0);
  const sectColor = (lab) => (lab === SECT_CASH ? "var(--ink3)" : `var(${(Object.values(E.SECTORS).find((S) => S.label === lab) || { color: "--ink3" }).color})`);
  const sectIcon = (lab) => (lab === SECT_CASH ? "piggy" : (Object.values(E.SECTORS).find((S) => S.label === lab) || { icon: "tag" }).icon);
  if (ui.pfSector && !bySect[ui.pfSector]) ui.pfSector = null;
  // équilibre actions en direct / ETF / espèces
  const isEtf = (p) => p.sector === "etf" || p.line.kind === "ETF";
  const mix = [
    { k: "Actions en direct", c: "var(--c1)", v: PF.open.filter((p) => !isEtf(p)).reduce((a, p) => a + (p.value || 0), 0), n: PF.open.filter((p) => !isEtf(p)).length },
    { k: "ETF", c: "var(--c9)", v: PF.open.filter(isEtf).reduce((a, p) => a + (p.value || 0), 0), n: PF.open.filter(isEtf).length },
    { k: "Espèces", c: "var(--ink3)", v: Math.max(0, T.cash || 0), n: null },
  ].filter((m) => m.v > 0.5);
  const mixSum = mix.reduce((a, m) => a + m.v, 0);
  const openShown = ui.pfSector ? PF.open.filter((p) => sectOf(p).label === ui.pfSector) : PF.open;
  const asOf = T.cashDate || PF.list.map((p) => p.priceDate).filter(Boolean).sort().pop();
  const years = PF.byYear;
  main.innerHTML = `
    ${subHead("Mon PEA", `BoursoBank · ${PF.first ? "depuis le " + esc(dFR(PF.first)) : ""}`)}
    ${ko.length || stmKo.length || orphanN ? `<button class="alert linkish" id="toChecks" type="button"><span>⚠</span><div><b>Contrôle : ${ko.length + stmKo.length + orphanN} point${ko.length + stmKo.length + orphanN > 1 ? "s" : ""} à regarder.</b> ${ko.length ? "Des quantités ne collent pas avec un relevé titres" : "Un relevé espèces manque ou ne tombe pas juste"} : les chiffres de la ligne concernée peuvent être faux. Voir le détail ›</div></button>` : ""}
    <section class="ledger six">
      <div><div class="k">Valeur du PEA</div><div class="v num big">${esc(eur0(T.value))}</div><div class="s">${T.cash != null ? `dont ${esc(eur0(T.cash))} d'espèces` : "positions seules"}${T.unpriced ? ` · ${T.unpriced} ligne${T.unpriced > 1 ? "s" : ""} sans cours` : ""}</div></div>
      <div><div class="k">Investi</div><div class="v num">${esc(eur0(T.hasCash ? T.netDeposits : T.cost))}</div><div class="s">${T.hasCash ? `versements nets ${esc(eur0(T.deposits - T.withdrawals))}${T.departCost ? ` + ${esc(eur0(T.departCost))} de titres d'avant tes documents` : ""}${Math.abs(T.initCash) > 0.5 ? ` + ${esc(eur0(T.initCash))} d'espèces au départ` : ""}` : "prix de revient des lignes"}</div></div>
      <div><div class="k">Gain total</div><div class="v num ${tone(T.gain)}">${esc(signed(T.gain).replace(/,\d\d/, ""))}</div><div class="s">${T.gainPct != null ? pct(T.gainPct) + " sur l'investi" : "réalisé + latent + dividendes"}</div></div>
      <div><div class="k">Rendement annuel (TRI)</div><div class="v num ${tone(T.tri)}">${T.tri != null ? pct(T.tri) : "–"}</div><div class="s">${T.tri != null ? "tient compte des dates de chaque versement" : T.unpriced ? "il manque le cours d'une ligne" : "pas encore calculable"}</div></div>
      <div><div class="k">Dividendes perçus</div><div class="v num">${esc(eur0(T.dividends))}</div><div class="s">nets, depuis le début</div></div>
      <div><div class="k">Frais payés</div><div class="v num">${esc(eur0(T.fees))}</div><div class="s">courtage et taxes${T.accountFees ? ", frais du compte" : ""}${T.productFees ? ` · + ${esc(eur0(T.productFees))} de frais d'ETF` : ""}</div></div>
    </section>
    ${sectList.length ? `<section class="panel pad" style="margin-top:14px"><div class="chart-head"><div><div class="ttl"><h2>Répartition par secteur</h2>${IBTN}</div><div class="sub">Lignes au dernier cours connu, et espèces</div><div class="sub infotxt" hidden>Glisse le doigt autour de l'anneau pour lire chaque secteur ; touche un secteur pour n'afficher que ses lignes. Le secteur d'une ligne se change en touchant son icône.</div></div></div>
      <div class="pfmix"><div class="donut-wrap"><div class="chart" id="pfDonut"></div><div class="famlist" id="pfSect">${sectList.map(([f, v]) => `<div class="fam-i${ui.pfSector === f ? " on" : ""}" data-sectf="${esc(f)}" role="button" tabindex="0"><span class="av sm" style="--fc:${sectColor(f)}">${ic(sectIcon(f))}</span><span>${esc(f)}</span><span class="v">${esc(eur0(v))}</span><span class="p">${Math.round((v / sectSum) * 100)} %</span></div>`).join("")}</div></div>
      ${mixSum > 0 ? `<div class="mixbox"><h3>Actions, ETF et espèces</h3>
        <div class="mixbar" role="img" aria-label="${esc(mix.map((m) => m.k + " " + Math.round((m.v / mixSum) * 100) + " %").join(", "))}">${mix.map((m) => `<span style="flex:${m.v} 1 0;background:${m.c}" title="${esc(m.k)} · ${esc(eur0(m.v))}"></span>`).join("")}</div>
        <div class="mixrows">${mix.map((m) => `<div class="mixr"><i style="background:${m.c}"></i><span>${esc(m.k)}${m.n != null ? `<span class="muted"> · ${m.n} ligne${m.n > 1 ? "s" : ""}</span>` : ""}</span><b>${esc(eur0(m.v))}</b><span class="p">${Math.round((m.v / mixSum) * 100)} %</span></div>`).join("")}</div>
        <p class="sub" style="margin:10px 0 0">${mix.find((m) => m.k === "ETF") ? `Les ETF sont déjà diversifiés : ${Math.round(((mix.find((m) => m.k === "ETF") || { v: 0 }).v / mixSum) * 100)} % de ton PEA suit un indice entier.` : "Aucun ETF : ton PEA repose uniquement sur des sociétés choisies une à une."}</p></div>` : ""}</div></section>` : ""}
    ${PF.series.length > 1 ? `<section class="panel pad" style="margin-top:14px"><div class="chart-head"><div><div class="ttl"><h2>Valeur et sommes investies</h2>${IBTN}</div><div class="sub">Fin de chaque mois${asOf ? " · dernier point au " + esc(dFR(asOf)) : ""}</div><div class="sub infotxt" hidden>La valeur compte chaque ligne au dernier cours connu à cette date (avis d'opéré, relevé titres ou cours saisi) plus les espèces. L'écart entre les deux courbes, c'est ton gain.</div></div>
      <div class="legend"><span><i style="background:var(--c1)"></i>Valeur du PEA</span><span><i class="dash"></i>Investi</span></div></div>
      <div class="chart" id="pfChart" style="height:240px"></div></section>` : ""}
    <section class="panel pad" style="margin-top:14px">
      <div class="chart-head"><div><div class="ttl"><h2>Lignes en portefeuille</h2>${IBTN}</div><div class="sub">${ui.pfSector ? `<button class="chip on" id="clrSect" type="button">${esc(ui.pfSector)} ✕</button> ` : ""}Touche une ligne pour son détail, son icône pour son secteur</div><div class="sub infotxt" hidden>Le prix de revient inclut les frais d'achat. Le rendement total additionne plus-value latente, plus-values réalisées et dividendes, rapportés à tout ce que tu as investi dans la ligne. Le multiple compare ce que la ligne t'a rendu ou vaut à ce que tu y as mis. Cours : modifiable à la main, ou automatique avec une clé EODHD.</div></div>
        <div class="row"><button class="btn small" id="mkSet" type="button">${key ? "Cours automatiques : activés" : "Cours automatiques"}</button>${key ? `<button class="btn small primary" id="mkRefresh" type="button">Actualiser les cours</button>` : ""}</div></div>
      <div class="tablewrap"><table class="pf stack"><thead><tr><th>Valeur</th><th>Quantité</th><th>Prix de revient</th><th>Cours</th><th>Valeur</th><th>+/- latente</th><th>Dividendes</th><th>Rendement total</th><th>TRI</th></tr></thead><tbody>
      ${openShown.map((p) => `<tr class="pfrow${ui.pfOpen === p.isin ? " on" : ""}" data-pf="${esc(p.isin)}">
        <td><div class="opcell">${pfAvatar(p)}<div><span class="nm">${esc(p.name)}</span><div class="sub">${esc(p.line.kind || "")}${/^NOM:/.test(p.isin) ? " · ISIN inconnu" : " · " + esc(p.isin)}${lineLinks(p)}</div></div></div></td>
        <td>${esc(qtyFR(p.qty))}</td><td>${p.pru != null ? esc(eur(p.pru)) : "–"}</td>
        <td><input type="number" step="0.001" inputmode="decimal" data-price="${esc(p.isin)}" value="${p.price != null ? p.price : ""}" placeholder="cours" aria-label="Cours de ${esc(p.name)}"><div class="sub">${p.priceDate ? esc(dFR(p.priceDate.slice(0, 10))) + " · " + esc(p.priceSrc || "") : "aucun cours"}</div></td>
        <td><b>${p.value != null ? esc(eur(p.value)) : "–"}</b></td>
        <td class="${tone(p.latent)}">${p.latent != null ? esc(signed(p.latent)) + `<div class="sub">${pct(p.cost ? p.latent / p.cost : null)}</div>` : "–"}</td>
        <td>${p.dividends ? esc(eur(p.dividends)) : "–"}</td>
        <td class="${tone(p.gain)}">${p.gain != null ? esc(signed(p.gain)) + `<div class="sub">${pct(p.ret)}</div>` : "–"}</td>
        <td class="${triTone(p)}">${triTxt(p)}</td></tr>
        ${ui.pfOpen === p.isin ? `<tr class="pfdet"><td colspan="9">${lineDetail(p)}</td></tr>` : ""}`).join("") || `<tr><td colspan="9" class="muted">Aucune position ouverte.</td></tr>`}
      </tbody></table></div>
    </section>
    ${PF.closed.length ? `<section class="panel pad" style="margin-top:14px"><div class="ttl"><h2>Lignes soldées</h2></div>
      <div class="tablewrap"><table class="pf stack"><thead><tr><th>Valeur</th><th>Détention</th><th>Investi</th><th>Récupéré</th><th>Dividendes</th><th>Frais</th><th>Plus-value</th><th>Multiple</th><th>TRI</th></tr></thead><tbody>
      ${PF.closed.map((p) => `<tr class="pfrow${ui.pfOpen === p.isin ? " on" : ""}" data-pf="${esc(p.isin)}"><td><div class="opcell">${pfAvatar(p)}<div><span class="nm">${esc(p.name)}</span><div class="sub">${p.buys} achat${p.buys > 1 ? "s" : ""} · ${p.sells} vente${p.sells > 1 ? "s" : ""}</div></div></div></td>
        <td>${esc(dFR(p.first))}<div class="sub">→ ${esc(dFR(p.last))}</div></td><td>${esc(eur(p.invested))}</td><td>${esc(eur(p.proceeds))}</td><td>${p.dividends ? esc(eur(p.dividends)) : "–"}</td><td>${esc(eur(p.fees))}${p.feesUnknown ? `<div class="sub">${p.feesUnknown} sans avis</div>` : ""}</td>
        <td class="${tone(p.realized)}">${esc(signed(p.realized))}</td><td>${mult(p.multiple)}</td><td class="${triTone(p)}">${triTxt(p)}</td></tr>
        ${ui.pfOpen === p.isin ? `<tr class="pfdet"><td colspan="9">${lineDetail(p)}</td></tr>` : ""}`).join("")}
      </tbody></table></div></section>` : ""}
    <section class="panel pad" style="margin-top:14px"><div class="ttl"><h2>Par année</h2>${IBTN}</div><div class="sub infotxt" hidden>Courtage et taxe sur les transactions (TTF) viennent de tes avis d'opéré ; les frais du compte de tes relevés espèces. Les frais d'ETF ne sont pas prélevés : ils sont déjà dans le cours de l'ETF, BoursoBank les indique dans le relevé annuel de frais.</div>
      <div class="tablewrap"><table class="ftab stack"><thead><tr><th>Année</th><th>Versé</th><th>Dividendes</th><th>Courtage</th><th>TTF</th><th>Frais du compte</th><th>Frais d'ETF</th><th>Total frais</th></tr></thead><tbody>
      ${years.map((y) => { const tot = y.courtage + y.ttf + y.compte + y.produits; return `<tr><td><b>${esc(y.year)}</b>${y.stmt ? `<div class="sub">relevé BoursoBank : ${esc(eur(y.stmt.total))}</div>` : ""}</td><td>${y.invested ? esc(eur(y.invested)) : "–"}</td><td>${y.dividends ? esc(eur(y.dividends)) : "–"}</td><td>${esc(eur(y.courtage))}</td><td>${esc(eur(y.ttf))}</td><td>${y.compte ? esc(eur(y.compte)) : "–"}</td><td>${y.produits ? esc(eur(y.produits)) : "–"}</td><td><b>${esc(eur(tot))}</b></td></tr>`; }).join("")}
      </tbody></table></div></section>
    <section class="panel pad" style="margin-top:14px" id="pfChecks"><div class="ttl"><h2>Contrôle</h2>${IBTN}</div><div class="sub infotxt" hidden>À chaque relevé titres, Ardoise compare les quantités qu'il reconstitue à partir de tes ordres avec celles du relevé, et ton solde espèces calculé avec celui imprimé. Un écart signale un document manquant, des actions gratuites ou des titres détenus avant tes premiers documents.</div>
      ${PF.checks.length ? PF.checks.map((c) => `<div class="pfchk ${c.ok ? "ok" : "ko"}"><div class="h"><b>Relevé titres du ${esc(dFR(c.date))}</b> ${c.ok ? `<span class="st ok">✓ tout correspond</span>` : `<span class="st ko">${c.rows.length ? c.rows.length + " écart" + (c.rows.length > 1 ? "s" : "") : ""}${c.cashOk === false ? (c.rows.length ? " · " : "") + "espèces" : ""}</span>`}</div>
        ${c.rows.map((r) => `<div class="r"><span>${esc(r.name)}</span><span class="muted">relevé ${esc(qtyFR(r.expected))} · calculé ${esc(qtyFR(r.computed))}</span>${r.repeat ? `<span class="muted">même écart qu'au relevé précédent</span>` : r.fix ? `<button class="btn small" data-fix="${esc(JSON.stringify({ ...r.fix, isin: r.isin, name: r.name }))}" type="button">Corriger…</button>` : `<span class="muted">${r.computed > r.expected ? "une vente manque (avis ou relevé espèces)" : ""}</span>`}</div>`).join("")}
        ${c.cashOk === false ? `<div class="r"><span>Espèces</span><span class="muted">relevé ${esc(eur(c.cash))} · calculé ${esc(eur(c.cashComputed))}</span><span class="muted">un relevé espèces manque ?</span></div>` : ""}</div>`).join("") : `<p class="muted">Aucun relevé titres importé : ajoute-en au moins un pour vérifier tes quantités.</p>`}
      ${PF.stmChecks.filter((s) => !s.ok || s.hole).map((s) => `<div class="pfchk ko"><div class="h"><b>Relevé espèces ${esc(dFR(s.from))} → ${esc(dFR(s.to))}</b> <span class="st ko">${s.hole ? "relevé manquant juste avant" : s.gap ? "solde de départ différent du relevé précédent" : "ne tombe pas juste"}</span></div></div>`).join("")}
      ${PF.implied.length ? `<div class="pfchk"><div class="h"><b>Titres sans document</b> <span class="muted">déduits du relevé titres du ${esc(dFR(PF.implied[0].from))}</span></div>${PF.implied.map((e) => `<div class="r"><span>${esc(e.name)}</span><span class="muted">${esc(qtyFR(e.qty))} titre${e.qty > 1 ? "s" : ""} · ${e.late ? `apparu${e.qty > 1 ? "s" : ""} entre le ${esc(dFR(e.between[0]))} et le ${esc(dFR(e.between[1]))}${e.type === "gratuite" ? ", compté" + (e.qty > 1 ? "s" : "") + " comme action" + (e.qty > 1 ? "s" : "") + " gratuite" + (e.qty > 1 ? "s" : "") : ` · prix de revient ${esc(eur(e.qty ? e.cost / e.qty : 0))}`}` : `détenu${e.qty > 1 ? "s" : ""} avant tes premiers documents · prix de revient ${esc(eur(e.qty ? e.cost / e.qty : 0))}`}</span></div>`).join("")}<p class="sub" style="margin:6px 0 0 12px">Un avis d'opéré ou d'opération sur titres manque probablement à ces dates : importe-le pour remplacer cette estimation.</p></div>` : ""}
      ${PF.orphans.length ? `<div class="pfchk ko"><div class="h"><b>Opérations du relevé espèces sans avis d'opéré</b> <span class="st ko">${PF.orphans.length}</span></div>${PF.orphans.map((r) => `<div class="r"><span>${esc(dFR(r.date))}</span><span class="muted">${r.kind === "achat" ? "achat" : "vente"} ${esc(r.name || "")} · ${esc(eur(Math.abs(r.amount)))} · quantité illisible : ajoute l'avis d'opéré de ce jour-là</span></div>`).join("")}</div>` : ""}
      ${PF.ostLog.length ? `<details class="pfchk"><summary><b>Opérations sur titres</b> <span class="muted">${PF.ostLog.length} · ce qu'Ardoise en a fait</span></summary>${PF.ostLog.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((o) => `<div class="r"><span>${esc(dFR(o.date))}</span><span class="muted">${esc(o.type)} · ${esc(o.name || o.isin || "")}</span><span>${o.effect === "gratuite" ? `+${esc(qtyFR(o.credited))} titre${o.credited > 1 ? "s" : ""} sur « ${esc(o.lineName || "")} »` : o.effect === "ratio" ? `${o.num} pour ${o.den} sur « ${esc(o.lineName || "")} »` : o.effect === "doublon" ? "même regroupement, déjà compté" : o.effect === "info" ? "information, sans effet sur les quantités" : `<span class="neg">non prise en compte</span>`}</span></div>`).join("")}</details>` : ""}
      ${PF.ost.filter((o) => !o.handled).map((o) => `<div class="pfchk ko"><div class="h"><b>Opération sur titres du ${esc(dFR(o.date))}</b> <span class="st ko">non prise en compte</span></div><div class="r"><span>${esc(o.name || o.isin)}</span><span class="muted">${esc(o.type)} : envoie-moi ce document pour qu'Ardoise apprenne à le lire</span></div></div>`).join("")}
      ${(P.adjust || []).length ? `<h3 style="margin:14px 0 6px;font-size:13px">Corrections ajoutées</h3>${P.adjust.map((a) => `<div class="pfchk"><div class="r"><span>${esc(a.name)}</span><span class="muted">${a.kind === "gratuite" ? "actions gratuites" : "position d'avant tes documents"} · ${esc(qtyFR(a.qty))} au ${esc(dFR(a.date))}${a.cost ? " · " + esc(eur(a.cost)) : ""}</span><button class="btn ghost small" data-unadj="${esc(a.id)}" type="button">Retirer</button></div></div>`).join("")}` : ""}
    </section>`;
  $$("[data-price]").forEach((i) => { i.onclick = (e) => e.stopPropagation(); i.onchange = () => { const v = parseFloat(String(i.value).replace(",", ".")), k = i.dataset.price; P.lines[k] = P.lines[k] || { name: k.replace(/^NOM:/, ""), ticker: "", kind: "Action" }; P.lines[k].price = Number.isFinite(v) && v > 0 ? { value: v, date: todayISO(), source: "saisi" } : null; after("Cours enregistré."); }; });
  $$("[data-pf]").forEach((r) => (r.onclick = (e) => { if (e.target.closest("a,input,button")) return; ui.pfOpen = ui.pfOpen === r.dataset.pf ? null : r.dataset.pf; render(); }));
  $$("[data-fix]").forEach((b) => (b.onclick = () => fixDialog(JSON.parse(b.dataset.fix))));
  $$("[data-unadj]").forEach((b) => (b.onclick = () => { E.delAdjust(data, b.dataset.unadj); after("Correction retirée."); }));
  const tc = $("#toChecks"); if (tc) tc.onclick = () => $("#pfChecks").scrollIntoView({ behavior: "smooth" });
  $("#mkSet").onclick = marketDialog;
  $$("[data-sect]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); sectorDialog(b.dataset.sect); }));
  const pickSect = (f) => { if (f === SECT_CASH) return; ui.pfSector = ui.pfSector === f ? null : f; render(); };
  $$("[data-sectf]").forEach((r) => { r.onclick = () => pickSect(r.dataset.sectf); r.onkeydown = (e) => { if (e.key === "Enter") pickSect(r.dataset.sectf); }; });
  const cs = $("#clrSect"); if (cs) cs.onclick = () => { ui.pfSector = null; render(); };
  if (sectList.length) drawDonut(sectList, sectSum, { box: "#pfDonut", list: "#pfSect", color: sectColor, word: "en portefeuille", aria: "Répartition du portefeuille par secteur", pick: pickSect, seen: "pfDonutSeen" });
  const mr = $("#mkRefresh"); if (mr) mr.onclick = () => refreshMarket(false);
  if (PF.series.length > 1) drawPfChart(PF.series);
}
function lineDetail(p) {
  const evs = p.events.slice().reverse();
  const lab = { achat: "Achat", vente: "Vente", div: "Dividende", depart: "Position de départ", gratuite: "Actions gratuites", droits: "Droits de souscription" };
  const labOf = (e) => (e.implied && e.late ? (e.type === "gratuite" ? "Titre apparu sans document (action gratuite ?)" : "Titres apparus sans document") : e.type === "droits" ? (e.side === "vente" ? "Vente de droits de souscription" : "Achat de droits de souscription") : e.implied ? "Détenus avant tes documents" : e.type === "ratio" ? `${e.num < e.den ? "Regroupement" : "Division"} : ${e.num} pour ${e.den}` : e.ost ? "Actions gratuites (opération sur titres)" : lab[e.type] || e.type);
  return `<div class="pfd">
    <div class="pfd-k">
      <div><span>Achats</span><b>${p.buys}</b></div><div><span>Investi</span><b>${esc(eur(p.invested))}</b></div><div><span>Récupéré</span><b>${esc(eur(p.proceeds))}</b></div>
      <div><span>Dividendes</span><b>${esc(eur(p.dividends))}</b></div><div><span>Frais</span><b>${esc(eur(p.fees))}</b></div><div><span>Plus-values réalisées</span><b class="${tone(p.realized)}">${esc(signed(p.realized))}</b></div>
      <div><span>Multiple</span><b>${mult(p.multiple)}</b></div><div><span>TRI</span><b class="${triTone(p)}">${triTxt(p)}</b></div><div><span>Première opération</span><b>${p.first ? esc(dFR(p.first)) : "–"}</b></div>
    </div>
    <table class="ftab pfev"><thead><tr><th>Date</th><th>Opération</th><th>Quantité</th><th>Cours</th><th>Frais</th><th>Montant</th><th>Plus-value</th></tr></thead><tbody>
    ${evs.map((e) => `<tr><td>${esc(dFR(e.date))}</td><td>${labOf(e)}${e.t && e.t.src === "espèces" ? ` <span class="muted">(relevé espèces)</span>` : ""}</td><td>${e.qty != null ? esc(qtyFR(e.qty)) : "–"}</td><td>${e.t && e.t.price ? esc(eur(e.t.price)) : "–"}</td><td>${e.fees != null ? esc(eur(e.fees)) : "–"}</td><td>${e.type === "ratio" ? "–" : esc(eur(e.net != null ? e.net : e.cost || 0))}</td><td class="${tone(e.realized)}">${e.realized != null ? esc(signed(e.realized)) : ""}</td></tr>`).join("")}
    </tbody></table></div>`;
}
function fixDialog(f) {
  const pru = f.pru || 0;
  dialog("Corriger · " + f.name, `<p class="soft">Le relevé titres du ${esc(dFR(f.snapDate))} indique ${esc(qtyFR(f.qty))} titre${f.qty > 1 ? "s" : ""} de plus que ce qu'Ardoise reconstitue. D'où viennent-ils ?</p>
    <label class="check"><input type="radio" name="fk" value="depart"${f.kind === "depart" ? " checked" : ""}> <span><b>Détenus avant mes premiers documents</b> (ou un avis manquant). Comptés au prix de revient du relevé, ${esc(eur(pru))}.</span></label>
    <label class="check" style="margin-top:6px"><input type="radio" name="fk" value="gratuite"${f.kind === "gratuite" ? " checked" : ""}> <span><b>Actions gratuites</b> (prime de fidélité, attribution) : coût nul.</span></label>
    <div class="acc-2" style="margin-top:10px"><label class="field">Quantité<input id="fxQ" type="number" step="0.0001" value="${f.qty}"></label><label class="field">À la date du<input id="fxD" type="date" value="${f.kind === "depart" ? f.date : f.snapDate}"></label></div>`,
  [{ label: "Annuler" }, { label: "Ajouter", primary: true, fn: () => {
    const kind = ($("input[name=fk]:checked") || {}).value || f.kind, q = parseFloat(String($("#fxQ").value).replace(",", "."));
    if (!(q > 0) || !$("#fxD").value) { toast("Quantité ou date incorrecte."); return true; }
    E.addAdjust(data, { date: $("#fxD").value, isin: f.isin, name: f.name, qty: q, cost: kind === "gratuite" ? 0 : q * pru, kind });
    after("Correction ajoutée.");
  } }]);
  $$("input[name=fk]").forEach((r) => (r.onchange = () => { $("#fxD").value = r.value === "depart" ? f.date : f.snapDate; }));
}
/* courbe valeur / investi, avec lecture au doigt ou à la souris */
function drawPfChart(S) {
  const el = $("#pfChart"); if (!el) return;
  const W = el.clientWidth || 600, H = el.clientHeight || 240, pl = 46, pr = 8, pt = 12, pb = 22;
  // échelle : 4 graduations rondes (1, 2 ou 5 × 10ⁿ)
  const vals = S.flatMap((s) => [s.value, s.invested]), raw = Math.max(...vals) || 1, min = Math.min(0, ...vals);
  const st0 = raw / 4, mag = Math.pow(10, Math.floor(Math.log10(st0))), stp = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((v) => v >= st0) || st0;
  const max = Math.ceil(raw / stp) * stp, ticks = []; for (let v = 0; v <= max + 1e-9; v += stp) ticks.push(v);
  const kfmt = (v) => (v >= 1000 ? (Math.round((v / 1000) * 10) / 10).toString().replace(".", ",") + " k€" : Math.round(v) + " €");
  const x = (i) => pl + (i * (W - pl - pr)) / Math.max(1, S.length - 1), y = (v) => pt + (1 - (v - min) / (max - min)) * (H - pt - pb);
  const path = (k) => S.map((s, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(s[k]).toFixed(1)).join("");
  const area = path("value") + `L${x(S.length - 1).toFixed(1)},${y(min).toFixed(1)}L${x(0).toFixed(1)},${y(min).toFixed(1)}Z`;
  const step = Math.max(1, Math.ceil(S.length / (W < 500 ? 4 : 8)));
  const mon = (d) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { month: "short", year: "2-digit" }).replace(".", "");
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Valeur du PEA et sommes investies, fin de chaque mois">
    ${ticks.map((v) => `<line x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line2)" stroke-width="1"/><text x="${pl - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${kfmt(v)}</text>`).join("")}
    <path d="${area}" fill="var(--c1)" opacity=".08"/>
    <path d="${path("invested")}" fill="none" stroke="var(--ink3)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="${path("value")}" fill="none" stroke="var(--c1)" stroke-width="2"/>
    ${S.map((s, i) => ((i % step === 0 && S.length - 1 - i >= step * 0.7) || i === S.length - 1 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? "start" : i === S.length - 1 ? "end" : "middle"}" >${mon(s.date)}</text>` : "")).join("")}
    <line id="pfX" y1="${pt}" y2="${H - pb}" stroke="var(--line)" visibility="hidden"/><circle id="pfDot" r="4" fill="var(--c1)" stroke="var(--panel)" stroke-width="2" visibility="hidden"/></svg>
    <div class="tip" id="pfTip" hidden></div>`;
  const svg = el.querySelector("svg"), tip = $("#pfTip"), X = $("#pfX"), dot = $("#pfDot");
  const show = (cx) => {
    const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(S.length - 1, Math.round(((cx - r.left - pl) / (W - pl - pr)) * (S.length - 1)))), s = S[i];
    X.setAttribute("x1", x(i)); X.setAttribute("x2", x(i)); X.setAttribute("visibility", "visible");
    dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(s.value)); dot.setAttribute("visibility", "visible");
    tip.hidden = false; tip.innerHTML = `<b>${esc(dFR(s.date))}</b><div>Valeur ${esc(eur0(s.value))}</div><div class="muted">Investi ${esc(eur0(s.invested))}</div><div class="${tone(s.value - s.invested)}">${esc(signed(s.value - s.invested).replace(/,\d\d/, ""))}</div>`;
    const tx = Math.min(Math.max(x(i) - tip.offsetWidth / 2, 0), W - tip.offsetWidth); tip.style.left = tx + "px"; tip.style.top = "0px";
  };
  const hide = () => { tip.hidden = true; X.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); };
  svg.onpointermove = (e) => show(e.clientX); svg.onpointerdown = (e) => show(e.clientX); svg.onpointerleave = hide;
}
function marketDialog() {
  const m = data.settings.market || {};
  dialog("Cours automatiques", `<p>Ardoise peut récupérer les cours (différés de 15 minutes) chez <b>EODHD</b>, avec une clé gratuite : 20 requêtes par jour, une par ligne à chaque actualisation. Ardoise appelle EODHD directement depuis ton appareil, avec les seuls codes de cotation (jamais tes quantités ni tes montants).</p>
    <ol class="soft" style="margin:0 0 6px;padding-left:18px"><li>Crée un compte gratuit sur eodhd.com.</li><li>Copie ta clé « API token » depuis ton tableau de bord.</li><li>Colle-la ici. Elle est enregistrée avec tes données et sert sur tous tes appareils.</li></ol>
    <input class="inl" id="mkKey" value="${esc(m.key || "")}" placeholder="Clé API EODHD" style="width:100%">`, [
    { label: "Annuler" },
    { label: "Enregistrer", primary: true, fn: () => { data.settings.market = { ...m, key: $("#mkKey").value.trim() }; after(data.settings.market.key ? "Clé enregistrée." : "Clé retirée."); } },
  ]);
}
async function refreshMarket(silent) {
  const P = E.portfolio(data), PF = E.computePortfolio(data), key = (data.settings.market || {}).key;
  if (!key) return;
  const todo = PF.open.filter((p) => p.line.ticker);
  if (!todo.length) { if (!silent) toast("Aucune ligne n'a de code de cotation connu."); return; }
  let ok = 0; const fail = [];
  for (const p of todo) {
    try {
      const r = await fetch(`https://eodhd.com/api/real-time/${encodeURIComponent(p.line.ticker)}?api_token=${encodeURIComponent(key)}&fmt=json`);
      if (!r.ok) throw new Error(r.status === 402 || r.status === 429 ? "quota du jour atteint" : "erreur " + r.status);
      const j = await r.json(); const v = parseFloat(j.close);
      if (!Number.isFinite(v) || v <= 0) throw new Error("cours introuvable");
      P.lines[p.isin].price = { value: v, date: j.timestamp ? new Date(j.timestamp * 1000).toISOString().slice(0, 10) : todayISO(), source: "EODHD" };
      ok++;
    } catch (e) { fail.push(p.name + " (" + (e.message === "Failed to fetch" ? "service injoignable" : e.message) + ")"); }
  }
  recompute(); markDirty();
  if (!silent || fail.length) toast(ok ? `${ok} cours mis à jour${fail.length ? " · échec : " + fail.join(", ") : "."}` : "Aucun cours récupéré : " + fail.join(", "));
  render();
}
