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
const sectOf = (p) => E.SECTORS[p.sector] || { label: "Secteur à choisir", color: "var(--ink3)", icon: "tag" };
function pfAvatar(p, big) {
  const S = sectOf(p), logos = data.settings.pfLogos !== false;
  const mono = `<span class="mono${String(p.mono || "").length > 3 ? " l4" : ""}">${esc(p.mono || "?")}</span>`;
  const inner = logos && p.domain ? `<img src="https://icons.duckduckgo.com/ip3/${esc(p.domain)}.ico" alt="" loading="lazy" onerror="this.parentNode.classList.add('nologo');this.replaceWith(document.createRange().createContextualFragment(this.dataset.f))" data-f='${mono.replace(/'/g, "&#39;")}'>` : mono;
  return `<span class="pfav${big ? " big" : ""}${logos && p.domain ? "" : " nologo"}" style="--fc:${S.color}" title="${esc(S.label)}">${inner}</span>`;
}
function sectorDialog(isin) {
  const P = E.portfolio(data), PF = E.computePortfolio(data), p = PF.list.find((x) => x.isin === isin); if (!p) return;
  const L = (P.lines[isin] = P.lines[isin] || { name: p.name, ticker: "", kind: p.line.kind || "Action" });
  let cur = p.sector;
  dialog(p.name, `<div class="eyebrow" style="margin-bottom:6px">Secteur</div>
    ${(() => { const all = Object.entries(E.SECTORS), n = {}; for (const [, S] of all) n[S.fam] = (n[S.fam] || 0) + 1;
      const groups = [...new Set(all.map(([, S]) => (n[S.fam] > 1 ? S.fam : "Autres secteurs")))].sort((a, b) => (a === "Autres secteurs") - (b === "Autres secteurs"));
      const btn = ([k, S]) => `<button type="button" class="sectb${k === cur ? " on" : ""}" data-k="${k}" style="--fc:${S.color}"><span class="av sm">${ic(S.icon)}</span>${esc(S.label)}</button>`;
      return groups.map((g) => `<div class="sectfam">${esc(g)}</div><div class="sectpick">${all.filter(([, S]) => (n[S.fam] > 1 ? S.fam : "Autres secteurs") === g).map(btn).join("")}</div>`).join(""); })()}
    <div class="eyebrow" style="margin:14px 0 6px">Logo</div>
    <label class="check"><input type="radio" name="sLg" value="logo"${L.noLogo ? "" : " checked"}> <span>Icône du site de la société</span></label>
    <label class="field" style="margin:6px 0 0 24px">Site<input id="sDom" value="${esc(L.domain || (L.noLogo ? "" : p.domain) || "")}" placeholder="ex. airliquide.com" autocomplete="off"></label>
    <label class="check" style="margin-top:6px"><input type="radio" name="sLg" value="none"${L.noLogo ? " checked" : ""}> <span>Pas de logo : initiales sur la couleur du secteur <span class="pfav" style="--fc:${(E.SECTORS[cur] || { color: "var(--ink3)" }).color};width:24px;height:24px;vertical-align:middle"><span class="mono" style="font-size:9px">${esc(p.mono)}</span></span></span></label>
    <label class="switch" style="margin-top:12px"><input type="checkbox" id="sLogos"${data.settings.pfLogos !== false ? " checked" : ""}> <span>Logos pour toutes les sociétés <span class="muted">(fournis par DuckDuckGo)</span></span></label>`,
  [{ label: "Annuler" }, { label: "Enregistrer", primary: true, fn: () => {
    if (cur) L.sector = cur;
    const dom = $("#sDom").value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
    if (dom && !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(dom)) { toast("Site incorrect (ex. airliquide.com)."); return true; }
    L.noLogo = ($("input[name=sLg]:checked") || {}).value === "none";
    L.domain = dom || null; data.settings.pfLogos = $("#sLogos").checked;
    after("Ligne mise à jour.");
  } }]);
  $$(".sectb").forEach((b) => (b.onclick = () => { cur = b.dataset.k; $$(".sectb").forEach((x) => x.classList.toggle("on", x === b)); }));
}
function renderBourse(main) {
  if (ui.bView === "pistes") { renderPistes(main); main.insertAdjacentHTML("afterbegin", bourseSwitch()); bindBourseSwitch(); return; }
  renderPortfolioView(main); main.insertAdjacentHTML("afterbegin", bourseSwitch()); bindBourseSwitch();
}
const bourseSwitch = () => `<div class="bsw" role="tablist" aria-label="Bourse">${[["pf", "Mon portefeuille"], ["pistes", "Pistes"]].map(([k, l]) => `<button type="button" role="tab" data-bv="${k}" aria-selected="${(ui.bView || "pf") === k}" class="${(ui.bView || "pf") === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
function bindBourseSwitch() { $$("[data-bv]").forEach((b) => (b.onclick = () => { ui.bView = b.dataset.bv; ui.wOpen = null; render(); window.scrollTo(0, 0); })); }
function renderPortfolioView(main) {
  const P = E.portfolio(data), PF = E.computePortfolio(data), T = PF.totals;
  const mk = data.settings.market || {}, key = mk.robot ? "on" : "";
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
  const sectColor = (lab) => (lab === SECT_CASH ? "var(--ink3)" : (Object.values(E.SECTORS).find((S) => S.label === lab) || { color: "var(--ink3)" }).color);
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
  const srt = ui.pfSort || "valeur";
  const openSorted = openShown.slice().sort((a, b) => (srt === "nom" ? a.name.localeCompare(b.name, "fr") : srt === "perf" ? (b.cost ? b.latent / b.cost : -1e9) - (a.cost ? a.latent / a.cost : -1e9) : (b.value || 0) - (a.value || 0)));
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
    ${PF.series.length > 1 ? `<section class="panel pad" style="margin-top:14px"><div class="chart-head"><div><div class="ttl"><h2>Valeur et sommes investies</h2>${IBTN}</div><div class="sub">${PF.seriesFine.some((x) => x.daily) ? "Chaque jour de bourse depuis le " + esc(dFR(PF.seriesFine.find((x) => x.daily).date)) + ", fin de chaque mois avant" : "Fin de chaque mois"}${T.cashDate ? " · espèces connues jusqu'au " + esc(dFR(T.cashDate)) : ""}</div><div class="sub infotxt" hidden>La valeur compte chaque ligne au cours de clôture de ce jour-là (relevé par le robot), sinon au dernier cours connu (avis d'opéré, relevé titres ou cours saisi), plus les espèces. Les cours relevés sont gardés : la courbe s'enrichit jour après jour. Un document importé en retard corrige aussi les jours passés. L'écart entre les deux courbes, c'est ton gain.</div></div>
      <div class="seg" id="pfRange" role="group" aria-label="Période">${[["1m", "1 mois"], ["6m", "6 mois"], ["1a", "1 an"], ["tout", "Tout"]].map(([k, l]) => `<button type="button" data-rg="${k}" class="${(ui.pfRange || "tout") === k ? "on" : ""}" aria-pressed="${(ui.pfRange || "tout") === k}">${l}</button>`).join("")}</div>
      <div class="legend"><span><i style="background:var(--c1)"></i>Valeur du PEA</span><span><i class="dash"></i>Investi</span></div></div>
      <div class="chart" id="pfChart" style="height:240px"></div></section>` : ""}
    <section class="panel pad" style="margin-top:14px">
      <div class="chart-head"><div><div class="ttl"><h2>Lignes en portefeuille</h2>${IBTN}</div><div class="sub">${ui.pfSector ? `<button class="chip on" id="clrSect" type="button">${esc(ui.pfSector)} ✕</button> ` : ""}${openShown.length} ligne${openShown.length > 1 ? "s" : ""} · touche une ligne pour son détail</div><div class="sub infotxt" hidden>Le prix de revient inclut les frais d'achat. Le rendement total additionne plus-value latente, plus-values réalisées et dividendes, rapportés à tout ce que tu as investi dans la ligne. Le multiple compare ce que la ligne t'a rendu ou vaut à ce que tu y as mis. Avec les cours automatiques, un robot GitHub relève chaque soir de semaine les cours de clôture, qu'Ardoise lit à l'ouverture. Tu peux aussi saisir un cours à la main, à n'importe quelle date.</div></div>
        <div class="row pfbar"><label class="sortsel"><span class="lg">Trier</span> <select id="pfSort" aria-label="Trier">${[["valeur", "par valeur"], ["perf", "par variation"], ["nom", "par nom"]].map(([k, l]) => `<option value="${k}"${(ui.pfSort || "valeur") === k ? " selected" : ""}>${l}</option>`).join("")}</select></label><button class="btn small" id="mkSet" type="button"><span class="lg">Cours automatiques</span><span class="sm">Cours auto</span>${key ? " ✓" : ""}</button>${key ? `<button class="btn small primary" id="mkRefresh" type="button" aria-label="Actualiser les cours"><span class="lg">Actualiser</span><span class="sm" aria-hidden="true">↻</span></button>` : ""}</div></div>
      ${key ? `<p class="sub" style="margin:-4px 0 8px">${mk.maj ? "Cours de clôture relevés par le robot le " + esc(dFR(mk.maj.slice(0, 10))) + " à " + esc(new Date(mk.maj).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })) : "Cours automatiques activés"}${mk.lastMsg ? " · " + esc(mk.lastMsg) : ""}</p>` : ""}
      <div class="tablewrap pf-desk"><table class="pf"><thead><tr><th>Valeur</th><th>Quantité</th><th>Prix de revient</th><th>Cours</th><th>Valeur</th><th>+/- latente</th><th>Dividendes</th><th>Rendement total</th><th>TRI</th></tr></thead><tbody>
      ${openSorted.map((p) => `<tr class="pfrow${ui.pfOpen === p.isin ? " on" : ""}" data-pf="${esc(p.isin)}">
        <td><div class="opcell">${pfAvatar(p)}<div><span class="nm">${esc(p.name)}</span><div class="sub">${esc(sectOf(p).label)}${/^NOM:/.test(p.isin) ? " · ISIN inconnu" : " · " + esc(p.isin)}</div></div></div></td>
        <td>${esc(qtyFR(p.qty))}</td><td>${p.pru != null ? esc(eur(p.pru)) : "–"}</td>
        <td>${p.price != null ? esc(eur(p.price)) : "–"}<div class="sub">${p.priceDate ? esc(dFR(p.priceDate.slice(0, 10))) + " · " + esc(p.priceSrc || "") : "aucun cours"}</div></td>
        <td><b>${p.value != null ? esc(eur(p.value)) : "–"}</b></td>
        <td class="${tone(p.latent)}">${p.latent != null ? esc(signed(p.latent)) + `<div class="sub">${pct(p.cost ? p.latent / p.cost : null)}</div>` : "–"}</td>
        <td>${p.dividends ? esc(eur(p.dividends)) : "–"}</td>
        <td class="${tone(p.gain)}">${p.gain != null ? esc(signed(p.gain)) + `<div class="sub">${pct(p.ret)}</div>` : "–"}</td>
        <td class="${triTone(p)}">${triTxt(p)}</td></tr>
        ${ui.pfOpen === p.isin ? `<tr class="pfdet"><td colspan="9">${lineDetail(p)}</td></tr>` : ""}`).join("") || `<tr><td colspan="9" class="muted">Aucune position ouverte.</td></tr>`}
      </tbody></table></div>
      <div class="pfcards">${openSorted.map((p) => pfCard(p, T.value)).join("") || `<p class="muted">Aucune position ouverte.</p>`}</div>
    </section>
    ${PF.closed.length ? `<section class="panel pad" style="margin-top:14px"><div class="ttl"><h2>Lignes soldées</h2></div><div class="sub">${PF.closed.length} ligne${PF.closed.length > 1 ? "s" : ""} vendue${PF.closed.length > 1 ? "s" : ""}</div>
      <div class="tablewrap pf-desk"><table class="pf"><thead><tr><th>Valeur</th><th>Détention</th><th>Investi</th><th>Récupéré</th><th>Dividendes</th><th>Frais</th><th>Plus-value</th><th>Multiple</th><th>TRI</th></tr></thead><tbody>
      ${PF.closed.map((p) => `<tr class="pfrow${ui.pfOpen === p.isin ? " on" : ""}" data-pf="${esc(p.isin)}"><td><div class="opcell">${pfAvatar(p)}<div><span class="nm">${esc(p.name)}</span><div class="sub">${p.buys} achat${p.buys > 1 ? "s" : ""} · ${p.sells} vente${p.sells > 1 ? "s" : ""}</div></div></div></td>
        <td>${esc(dFR(p.first))}<div class="sub">→ ${esc(dFR(p.last))}</div></td><td>${esc(eur(p.invested))}</td><td>${esc(eur(p.proceeds))}</td><td>${p.dividends ? esc(eur(p.dividends)) : "–"}</td><td>${esc(eur(p.fees))}${p.feesUnknown ? `<div class="sub">${p.feesUnknown} sans avis</div>` : ""}</td>
        <td class="${tone(p.realized)}">${esc(signed(p.realized))}</td><td>${mult(p.multiple)}</td><td class="${triTone(p)}">${triTxt(p)}</td></tr>
        ${ui.pfOpen === p.isin ? `<tr class="pfdet"><td colspan="9">${lineDetail(p)}</td></tr>` : ""}`).join("")}
      </tbody></table></div>
      <div class="pfcards">${PF.closed.map((p) => pfCard(p, T.value)).join("")}</div></section>` : ""}
    <section class="panel pad" style="margin-top:14px"><div class="ttl"><h2>Par année</h2>${IBTN}</div><div class="sub infotxt" hidden>Courtage et taxe sur les transactions (TTF) viennent de tes avis d'opéré ; les frais du compte de tes relevés espèces. Les frais d'ETF ne sont pas prélevés : ils sont déjà dans le cours de l'ETF, BoursoBank les indique dans le relevé annuel de frais.</div>
      <div class="tablewrap yrtab"><table class="ftab stack"><thead><tr><th>Année</th><th>Versé</th><th>Dividendes</th><th>Courtage</th><th>TTF</th><th>Frais du compte</th><th>Frais d'ETF</th><th>Total frais</th></tr></thead><tbody>
      ${years.map((y) => { const tot = y.courtage + y.ttf + y.compte + y.produits; return `<tr><td><b>${esc(y.year)}</b>${y.stmt ? `<div class="sub">relevé BoursoBank : ${esc(eur(y.stmt.total))}</div>` : ""}</td><td>${y.invested ? esc(eur(y.invested)) : "–"}</td><td>${y.dividends ? esc(eur(y.dividends)) : "–"}</td><td>${esc(eur(y.courtage))}</td><td>${esc(eur(y.ttf))}</td><td>${y.compte ? esc(eur(y.compte)) : "–"}</td><td>${y.produits ? esc(eur(y.produits)) : "–"}</td><td><b>${esc(eur(tot))}</b></td></tr>`; }).join("")}
      </tbody></table></div>
      <div class="yrlist"><div class="yrh"><span></span><span>Versé</span><span>Dividendes</span><span>Frais</span><span></span></div>
      ${years.map((y) => { const tot = y.courtage + y.ttf + y.compte + y.produits; const z = (v) => (v ? esc(eur0(v)) : "–"); return `<details class="yrc"><summary><b>${esc(y.year)}</b><span>${z(y.invested)}</span><span>${z(y.dividends)}</span><span class="tot">${esc(eur(tot))}</span><span class="chv">›</span></summary>
        <div class="yrd"><div><span>Courtage</span><b>${esc(eur(y.courtage))}</b></div><div><span>TTF</span><b>${esc(eur(y.ttf))}</b></div><div><span>Frais du compte</span><b>${y.compte ? esc(eur(y.compte)) : "–"}</b></div><div><span>Frais d'ETF</span><b>${y.produits ? esc(eur(y.produits)) : "–"}</b></div>${y.stmt ? `<div class="full"><span>Relevé annuel BoursoBank</span><b>${esc(eur(y.stmt.total))}</b></div>` : ""}</div></details>`; }).join("")}</div></section>
    <p class="chkfoot">${ko.length || stmKo.length || orphanN ? `<span class="st ko">⚠ ${ko.length + stmKo.length + orphanN} point${ko.length + stmKo.length + orphanN > 1 ? "s" : ""} à regarder</span>` : `<span class="st ok">✓</span> ${PF.checks.length + PF.stmChecks.length} relevé${PF.checks.length + PF.stmChecks.length > 1 ? "s" : ""} vérifié${PF.checks.length + PF.stmChecks.length > 1 ? "s" : ""}, tout correspond`} · <button class="linkbtn" data-tochecks type="button">Voir le détail</button></p>
    </section>`;
  const nameOf = (k) => (PF.list.find((x) => x.isin === k) || {}).name || k;
  $$("[data-price]").forEach((i) => { i.onclick = (e) => e.stopPropagation(); i.onchange = () => { const v = parseFloat(String(i.value).replace(",", ".")); if (!(v > 0)) return; const r = E.addLinePrice(data, i.dataset.price, todayISO(), v, "saisi"); if (r.error) return toast(r.error); after("Cours du jour enregistré."); }; });
  $$("[data-pf]").forEach((r) => {
    const open = (e) => { if (e.target.closest("a,input,button,details,.pfd")) return; ui.pfOpen = ui.pfOpen === r.dataset.pf ? null : r.dataset.pf; ui.pfAllOps = null; render(); };
    r.onclick = open; r.onkeydown = (e) => { if (e.key === "Enter" && e.target === r) open(e); };
  });
  $$("[data-addprice]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); priceDialog(b.dataset.addprice, nameOf(b.dataset.addprice)); }));
  $$("[data-delprice]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const [k, d, src] = b.dataset.delprice.split("|"); E.delLinePrice(data, k, d, src); after("Cours retiré."); }));
  $$("[data-tick]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); tickerDialog(b.dataset.tick, nameOf(b.dataset.tick)); }));
  $$("[data-allops]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); ui.pfAllOps = ui.pfAllOps === b.dataset.allops ? null : b.dataset.allops; render(); }));
  const so = $("#pfSort"); if (so) so.onchange = () => { ui.pfSort = so.value; render(); };
  $$("#toChecks,[data-tochecks]").forEach((b) => (b.onclick = () => { ui.focusPea = true; go("set"); }));
  $("#mkSet").onclick = marketDialog;
  $$("[data-sect]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); sectorDialog(b.dataset.sect); }));
  const pickSect = (f) => { if (f === SECT_CASH) return; ui.pfSector = ui.pfSector === f ? null : f; render(); };
  $$("[data-sectf]").forEach((r) => { r.onclick = () => pickSect(r.dataset.sectf); r.onkeydown = (e) => { if (e.key === "Enter") pickSect(r.dataset.sectf); }; });
  const cs = $("#clrSect"); if (cs) cs.onclick = () => { ui.pfSector = null; render(); };
  if (sectList.length) drawDonut(sectList, sectSum, { box: "#pfDonut", list: "#pfSect", color: sectColor, word: "en portefeuille", aria: "Répartition du portefeuille par secteur", pick: pickSect, seen: "pfDonutSeen" });
  const mr = $("#mkRefresh"); if (mr) mr.onclick = () => refreshMarket(false);
  $$("[data-rg]").forEach((b) => (b.onclick = () => { ui.pfRange = b.dataset.rg; $$("[data-rg]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); drawPfChart(pfRangeSeries(PF)); }));
  if (PF.series.length > 1) drawPfChart(pfRangeSeries(PF));
}
// points de la période choisie
function pfRangeSeries(PF) {
  const S = PF.seriesFine.length > 1 ? PF.seriesFine : PF.series, last = S[S.length - 1].date;
  const back = { "1m": 31, "6m": 183, "1a": 366 }[ui.pfRange || "tout"];
  if (!back) return S;
  const from = new Date(Date.parse(last + "T12:00:00Z") - back * 864e5).toISOString().slice(0, 10);
  const i = S.findIndex((x) => x.date >= from);
  return i < 0 || S.length - i < 2 ? S.slice(-2) : S.slice(i);
}
/* carte d'une ligne sur téléphone (maquette validée) */
function pfCard(p, total) {
  const on = ui.pfOpen === p.isin, S = sectOf(p);
  const sub = p.open ? `${esc(qtyFR(p.qty))} × ${p.price != null ? esc(eur(p.price)) : "?"}${p.priceDate ? " · " + esc(dFR(p.priceDate.slice(0, 10)).slice(0, 5)) : ""}` : `${esc(dFR(p.first))} → ${esc(dFR(p.last))}`;
  const big = p.open ? (p.value != null ? esc(eur0(p.value)) : "–") : esc(signed(p.realized).replace(/,\d\d/, ""));
  const chipV = p.open ? (p.cost ? p.latent / p.cost : null) : p.ret;
  const w = p.open && total > 0 && p.value ? Math.max(1, Math.round((p.value / total) * 100)) : 0;
  return `<div class="pfcard${on ? " on" : ""}${p.open ? "" : " shut"}" data-pf="${esc(p.isin)}" role="button" tabindex="0" aria-expanded="${on}">
    <div class="pfc-row">${pfAvatar(p, true)}<div class="pfc-mid"><div class="nm">${esc(p.name)}</div><div class="sub">${sub}</div></div>
      <div class="pfc-r"><b class="${p.open ? "" : tone(p.realized)}">${big}</b>${chipV != null && isFinite(chipV) ? `<span class="pchip ${tone(chipV)}">${pct(chipV)}</span>` : ""}</div></div>
    ${w ? `<div class="pfc-w" style="--fc:${S.color}"><i style="width:${w}%"></i></div>` : ""}
    ${on ? `<div class="pfc-det">${lineDetail(p)}</div>` : ""}</div>`;
}
/* détail d'une ligne : chiffres clés, cours, secteur, liens, opérations (PC et téléphone) */
function lineDetail(p) {
  const evs = p.events.slice().reverse();
  const lab = { achat: "Achat", vente: "Vente", div: "Dividende", depart: "Position de départ", gratuite: "Actions gratuites", droits: "Droits de souscription" };
  const labOf = (e) => (e.implied && e.late ? (e.type === "gratuite" ? "Titre apparu sans document (action gratuite ?)" : "Titres apparus sans document") : e.type === "droits" ? (e.side === "vente" ? "Vente de droits de souscription" : "Achat de droits de souscription") : e.implied ? "Détenus avant tes documents" : e.type === "ratio" ? `${e.num < e.den ? "Regroupement" : "Division"} : ${e.num} pour ${e.den}` : e.ost ? "Actions gratuites (opération sur titres)" : lab[e.type] || e.type);
  const S = sectOf(p), all = ui.pfAllOps === p.isin, shown = all ? evs : evs.slice(0, 3);
  const k = p.open
    ? [["Prix de revient", p.pru != null ? eur(p.pru) : "–"], ["Plus-value", p.latent != null ? signed(p.latent) : "–", tone(p.latent)], ["TRI", triTxt(p), triTone(p), true], ["Investi", eur(p.invested)], ["Dividendes", p.dividends ? eur(p.dividends) : "–"], ["Frais", eur(p.fees)]]
    : [["Investi", eur(p.invested)], ["Récupéré", eur(p.proceeds)], ["Plus-value", signed(p.realized), tone(p.realized)], ["Multiple", mult(p.multiple)], ["TRI", triTxt(p), triTone(p), true], ["Dividendes", p.dividends ? eur(p.dividends) : "–"]];
  if (p.open && (p.sells || p.realized)) k.push(["Plus-values réalisées", signed(p.realized), tone(p.realized)], ["Multiple", mult(p.multiple)]);
  const known = p.prices || [];
  const fiche = p.line.kind === "ETF" || p.sector === "etf" ? `https://www.justetf.com/fr/etf-profile.html?isin=${p.isin}` : `https://www.boursorama.com/recherche/?query=${p.isin}`;
  const tick = (E.portfolio(data).lines[p.isin] || {}).ticker || "";
  return `<div class="pfd">
    <div class="pfd-k">${k.map(([l, v, t, raw]) => `<div><span>${l}</span><b class="${t || ""}">${raw ? v : esc(v)}</b></div>`).join("")}</div>
    ${p.open ? `<div class="pfd-price"><input type="number" step="0.001" inputmode="decimal" data-price="${esc(p.isin)}" value="${p.price != null ? p.price : ""}" placeholder="cours" aria-label="Cours du jour de ${esc(p.name)}"><span class="s">${p.priceDate ? "Cours du " + esc(dFR(p.priceDate.slice(0, 10))) + "<br>" + esc(p.priceSrc || "") : "Aucun cours connu"}</span><button class="linkbtn" type="button" data-addprice="${esc(p.isin)}">+ Cours à une date</button></div>` : ""}
    <div class="pfd-acts"><button class="sectchip" type="button" data-sect="${esc(p.isin)}" style="--fc:${S.color}">${ic(S.icon)} ${esc(S.label)} ›</button>${/^NOM:/.test(p.isin) ? "" : `<a class="pill" href="${fiche}" target="_blank" rel="noopener">Fiche</a><a class="pill" href="https://news.google.com/search?q=${encodeURIComponent(p.line.name || p.name)}&hl=fr&gl=FR&ceid=FR:fr" target="_blank" rel="noopener">Actualités</a>`}${p.open ? `<button class="pill" type="button" data-tick="${esc(p.isin)}">${tick ? "Cotation " + esc(tick) : "Code de cotation ?"}</button>` : ""}</div>
    ${known.length ? `<details class="pfd-known"><summary>Cours connus <span class="muted">${known.length}</span></summary>${known.slice(0, 40).map((x) => `<div class="r"><span>${esc(dFR(x.date))}</span><b>${esc(eur(x.value))}</b><span class="muted">${esc(x.src)}</span>${x.src === "saisi" ? `<button class="linkbtn" type="button" data-delprice="${esc(p.isin)}|${esc(x.date)}|${esc(x.src)}">Retirer</button>` : "<span></span>"}</div>`).join("")}${known.length > 40 ? `<p class="sub">… et ${known.length - 40} plus anciens</p>` : ""}</details>` : ""}
    <div class="pfd-ops">${shown.map((e) => `<div><span class="d">${esc(dFR(e.date))}</span><span>${labOf(e)}${e.qty != null && e.type !== "div" ? " · " + esc(qtyFR(e.qty)) : ""}${e.t && e.t.price ? `<span class="muted"> à ${esc(eur(e.t.price))}</span>` : ""}${e.t && e.t.src === "espèces" ? ` <span class="muted">(relevé espèces)</span>` : ""}</span><span class="a">${e.type === "ratio" ? "–" : esc(eur(e.net != null ? e.net : e.cost || 0))}${e.realized != null ? `<span class="${tone(e.realized)}"> ${esc(signed(e.realized))}</span>` : ""}</span></div>`).join("")}</div>
    ${evs.length > 3 ? `<button class="linkbtn more" type="button" data-allops="${esc(p.isin)}">${all ? "Réduire" : `Voir les ${evs.length} opérations ›`}</button>` : ""}
  </div>`;
}
function priceDialog(isin, name) {
  dialog("Cours à une date · " + name, `<div class="acc-2"><label class="field">Date<input id="pdD" type="date" max="${todayISO()}" value="${todayISO()}"></label><label class="field">Cours (€)<input id="pdV" type="number" step="0.001" inputmode="decimal" placeholder="0,00"></label></div>
    <p class="sub" style="margin:8px 0 0">Sert seulement à valoriser la ligne à cette date (courbe, TRI) : quantités, prix de revient et plus-values réalisées ne changent pas.</p>`,
  [{ label: "Annuler" }, { label: "Ajouter", primary: true, fn: () => {
    const r = E.addLinePrice(data, isin, $("#pdD").value, parseFloat(String($("#pdV").value).replace(",", ".")), "saisi");
    if (r.error) { toast(r.error); return true; }
    after("Cours ajouté.");
  } }]);
  setTimeout(() => $("#pdV").focus(), 30);
}
function tickerDialog(isin, name) {
  const L = (E.portfolio(data).lines[isin] = E.portfolio(data).lines[isin] || { name, ticker: "", kind: "Action" });
  dialog("Code de cotation · " + name, `<p class="soft" style="margin-top:0">Le code sous lequel EODHD connaît la ligne, suivi de la place de cotation : par exemple <b>AI.PA</b> pour Air Liquide à Paris. Il sert aux cours automatiques.</p>
    <label class="field">Code<input id="tkV" value="${esc(L.ticker || "")}" placeholder="ex. AI.PA" autocomplete="off" autocapitalize="characters"></label>`,
  [{ label: "Annuler" }, { label: "Enregistrer", primary: true, fn: () => {
    const v = $("#tkV").value.trim().toUpperCase();
    if (v && !/^[A-Z0-9][A-Z0-9.\-]{0,15}\.[A-Z]{1,5}$/.test(v)) { toast("Code incorrect (ex. AI.PA)."); return true; }
    L.ticker = v; after(v ? "Code enregistré." : "Code retiré.");
  } }]);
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
  const el = $("#pfChart"); if (!el || S.length < 2) return;
  const W = el.clientWidth || 600, H = el.clientHeight || 240, pl = 46, pr = 8, pt = 12, pb = 22;
  const T = (d) => Date.parse(d + "T12:00:00Z"), t0 = T(S[0].date), t1 = T(S[S.length - 1].date), span = Math.max(1, t1 - t0), days = span / 864e5;
  // échelle : depuis 0 sur une longue période, resserrée autour des valeurs sur une courte (sinon la courbe paraît plate)
  const vals = S.flatMap((s) => [s.value, s.invested]), hi = Math.max(...vals) || 1, lo0 = Math.min(...vals);
  const zero = days > 400 || lo0 < 0 || lo0 < hi * 0.35, lo = zero ? Math.min(0, lo0) : lo0 - (hi - lo0) * 0.12;
  const st0 = (hi - lo) / 4 || 1, mag = Math.pow(10, Math.floor(Math.log10(st0))), stp = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((v) => v >= st0) || st0;
  const min = Math.floor(lo / stp) * stp, max = Math.ceil(hi / stp) * stp, ticks = []; for (let v = min; v <= max + 1e-9; v += stp) ticks.push(v);
  const kfmt = (v) => (Math.abs(v) >= 1000 ? (Math.round((v / 1000) * 10) / 10).toString().replace(".", ",") + " k€" : Math.round(v) + " €");
  const xT = (t) => pl + ((t - t0) / span) * (W - pl - pr), x = (i) => xT(T(S[i].date)), y = (v) => pt + (1 - (v - min) / (max - min || 1)) * (H - pt - pb);
  const path = (k) => S.map((s, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(s[k]).toFixed(1)).join("");
  const area = path("value") + `L${x(S.length - 1).toFixed(1)},${y(Math.max(min, 0) > 0 ? min : 0).toFixed(1)}L${x(0).toFixed(1)},${y(Math.max(min, 0) > 0 ? min : 0).toFixed(1)}Z`;
  // graduations du temps : jours sur un mois, mois sinon, années sur une longue période
  const nT = W < 500 ? 4 : 7, marks = [];
  for (let k = 0; k < nT; k++) marks.push(t0 + (span * k) / (nT - 1));
  const lab = (t) => { const d = new Date(t); return days <= 45 ? d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).replace(".", "") : d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" }).replace(".", ""); };
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="Valeur du PEA et sommes investies du ${esc(dFR(S[0].date))} au ${esc(dFR(S[S.length - 1].date))}">
    ${ticks.map((v) => `<line x1="${pl}" x2="${W - pr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--line2)" stroke-width="1"/><text x="${pl - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${kfmt(v)}</text>`).join("")}
    <path d="${area}" fill="var(--c1)" opacity=".08"/>
    <path d="${path("invested")}" fill="none" stroke="var(--ink3)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="${path("value")}" fill="none" stroke="var(--c1)" stroke-width="2" stroke-linejoin="round"/>
    ${marks.map((t, k) => `<text x="${xT(t).toFixed(1)}" y="${H - 6}" text-anchor="${k === 0 ? "start" : k === nT - 1 ? "end" : "middle"}">${lab(t)}</text>`).join("")}
    <line id="pfX" y1="${pt}" y2="${H - pb}" stroke="var(--line)" visibility="hidden"/><circle id="pfDot" r="4" fill="var(--c1)" stroke="var(--panel)" stroke-width="2" visibility="hidden"/></svg>
    <div class="tip" id="pfTip" hidden></div>`;
  const svg = el.querySelector("svg"), tip = $("#pfTip"), X = $("#pfX"), dot = $("#pfDot");
  const show = (cx) => {
    const r = svg.getBoundingClientRect(), t = t0 + ((cx - r.left - pl) / (W - pl - pr)) * span;
    let i = 0, best = Infinity; S.forEach((s, k) => { const dd = Math.abs(T(s.date) - t); if (dd < best) { best = dd; i = k; } });
    const s = S[i], prev = i > 0 && S[i - 1].daily && s.daily ? S[i - 1] : null;
    // variation du jour : seulement le mouvement des cours (un versement ou un achat du jour n'en fait pas partie)
    const move = prev ? r2pf(s.value - prev.value - (s.invested - prev.invested)) : null;
    X.setAttribute("x1", x(i)); X.setAttribute("x2", x(i)); X.setAttribute("visibility", "visible");
    dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(s.value)); dot.setAttribute("visibility", "visible");
    tip.hidden = false; tip.innerHTML = `<b>${esc(dFR(s.date))}</b><div>Valeur ${esc(eur0(s.value))}</div>${move != null ? `<div class="${tone(move)}">${esc(signed(move).replace(/,\d\d/, ""))} sur la journée</div>` : ""}<div class="muted">Investi ${esc(eur0(s.invested))}</div><div class="${tone(s.value - s.invested)}">Gain ${esc(signed(s.value - s.invested).replace(/,\d\d/, ""))}</div>`;
    const tx = Math.min(Math.max(x(i) - tip.offsetWidth / 2, 0), W - tip.offsetWidth); tip.style.left = tx + "px"; tip.style.top = "0px";
  };
  const hide = () => { tip.hidden = true; X.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); };
  svg.onpointermove = (e) => show(e.clientX); svg.onpointerdown = (e) => show(e.clientX); svg.onpointerleave = hide;
}
const r2pf = (v) => Math.round(v * 100) / 100;
/* cours automatiques : un robot GitHub (dans le dépôt privé de données) relève chaque soir les cours
   de clôture chez EODHD ; Ardoise envoie la liste des codes et lit les cours à l'ouverture.
   EODHD refuse les appels directs depuis une page web, d'où ce relais. */
const ROBOT_FILE = "cours-bourse.yml";
function robotYml() {
  const S = "$" + "{{ secrets.EODHD_KEY }}";
  return `# Robot des cours de bourse pour Ardoise.
# Chaque soir de semaine vers 23h20 (heure de Paris), après la clôture des bourses
# européennes et américaine, il relève chez EODHD les cours de clôture des codes
# listés dans cours/codes.json (écrit par Ardoise) et les range dans cours/cours.json.
# La clé EODHD est lue dans le secret EODHD_KEY du dépôt.
name: Cours de bourse
on:
  schedule:
    - cron: "23 22 * * 1-5"
  workflow_dispatch:
permissions:
  contents: write
concurrency: cours-bourse
jobs:
  cours:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - name: Cours de clôture (EODHD)
        env:
          EODHD_KEY: ${S}
        run: |
          python3 - <<'PY'
          import json, os, re, datetime, urllib.request, urllib.parse, urllib.error
          key = os.environ.get("EODHD_KEY", "").strip()
          os.makedirs("cours", exist_ok=True)
          def load(p, d):
              try:
                  with open(p, encoding="utf-8") as f:
                      return json.load(f)
              except Exception:
                  return d
          codes = load("cours/codes.json", {}).get("lignes", [])
          old = load("cours/cours.json", {})
          cours, err = old.get("cours", {}), {}
          today = datetime.datetime.utcnow().date()
          limit = (today - datetime.timedelta(days=365)).isoformat()
          if not key:
              err["*"] = "clé EODHD absente (secret EODHD_KEY)"
          if not codes:
              err["*"] = "aucun code reçu d'Ardoise (cours/codes.json)"
          calls = 0
          for l in codes:
              code = str(l.get("code", "")).strip().upper()
              if not key or not re.fullmatch(r"[A-Z0-9][A-Z0-9.-]{0,15}[.][A-Z]{1,5}", code):
                  continue
              if calls >= 19:
                  err[code] = "quota du jour, suite demain"
                  continue
              rows = cours.get(code, [])
              start = max(str(l.get("depuis") or limit), limit)
              if rows:
                  nxt = (datetime.date.fromisoformat(rows[-1][0]) + datetime.timedelta(days=1)).isoformat()
                  # historique déjà couvert (à 10 jours près : week-ends, fériés) : seulement les jours suivants
                  if rows[0][0] <= (datetime.date.fromisoformat(start) + datetime.timedelta(days=10)).isoformat():
                      start = nxt
              if start > today.isoformat():
                  continue
              url = "https://eodhd.com/api/eod/" + urllib.parse.quote(code) + "?" + urllib.parse.urlencode({"api_token": key, "fmt": "json", "from": start})
              calls += 1
              try:
                  with urllib.request.urlopen(url, timeout=30) as r:
                      got = json.load(r)
              except urllib.error.HTTPError as e:
                  err[code] = {401: "clé refusée", 403: "clé refusée", 402: "quota du jour atteint", 429: "quota du jour atteint", 404: "code inconnu"}.get(e.code, "erreur %d" % e.code)
                  continue
              except Exception:
                  err[code] = "EODHD injoignable"
                  continue
              if not isinstance(got, list):
                  err[code] = "réponse inattendue"
                  continue
              known = {d: v for d, v in rows}
              for x in got:
                  try:
                      d, v = str(x["date"])[:10], float(x["close"])
                  except Exception:
                      continue
                  if v > 0:
                      known[d] = round(v, 4)
              if not known:
                  err[code] = "aucun cours, code à vérifier"
              cours[code] = [list(t) for t in sorted(known.items())][-800:]
          out = {"maj": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"), "cours": cours, "erreurs": err}
          with open("cours/cours.json", "w", encoding="utf-8") as f:
              json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
          PY
      - name: Enregistrer
        run: |
          git config user.name "Ardoise (robot des cours)"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add cours/cours.json
          git diff --cached --quiet && exit 0
          git commit -qm "Cours de bourse du $(date +%d/%m/%Y)"
          for i in 1 2 3; do git push -q && exit 0; git pull -q --rebase; done
          exit 1
`;
}
const ghPathUrl = (path) => { const c = GH.cfg(); return GH.url({ ...c, path }); };
async function ghGetJson(path) {
  const c = GH.cfg(), u = ghPathUrl(path);
  const r = await GH.req("GET", u, null, null, c);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("GitHub a répondu " + r.status);
  const meta = await r.json();
  const text = meta.content && meta.encoding === "base64" ? GH.dec(meta.content) : await (await GH.req("GET", u, null, { Accept: "application/vnd.github.raw+json" }, c)).text();
  return { sha: meta.sha, json: JSON.parse(text || "{}") };
}
async function ghPutJson(path, obj, message) {
  const c = GH.cfg(), u = ghPathUrl(path), pause = (ms) => new Promise((r) => setTimeout(r, ms));
  // deux écritures simultanées dans le dépôt (enregistrement des données, robot) : GitHub répond 409, on attend et on réessaie
  for (let k = 0; k < 4; k++) {
    while (store.saving) await pause(300);
    const cur = await GH.req("GET", u, null, null, c);
    const sha = cur.ok ? (await cur.json()).sha : null;
    const r = await GH.req("PUT", u, { message, content: GH.enc(JSON.stringify(obj, null, 1)), ...(sha ? { sha } : {}) }, null, c);
    if (r.ok) return;
    if (r.status !== 409 && r.status !== 422) throw new Error("GitHub a répondu " + r.status + " en écrivant " + path);
    await pause(1500 * (k + 1));
  }
  throw new Error("GitHub occupé, nouvel essai à la prochaine ouverture");
}
async function marketDialog() {
  const m = data.settings.market || {};
  if (store.mode !== "gh") {
    dialog("Cours automatiques", `<p style="margin-top:0">Les cours automatiques passent par ton dépôt GitHub privé : un petit robot y relève chaque soir les cours de clôture. Connecte d'abord Ardoise à GitHub (menu du compte, en haut à droite).</p>`, [{ label: "OK", primary: true }]);
    return;
  }
  const c = GH.cfg(); let br = "main";
  try { const r = await GH.req("GET", `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`, null, null, c); if (r.ok) br = (await r.json()).default_branch || br; } catch {}
  const base = `https://github.com/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`, yml = robotYml();
  const A = (href, txt) => `<a href="${esc(href)}" target="_blank" rel="noopener">${txt}</a>`;
  dialog("Cours automatiques", `<p style="margin-top:0">Chaque soir de semaine vers <b>23h20</b>, après la clôture des bourses européennes et américaine, un petit robot GitHub relève chez EODHD les <b>cours de clôture</b> de tes lignes et les range dans ton dépôt privé. Ardoise les lit à l'ouverture : rien à faire, même si tu ne l'ouvres qu'une fois par semaine.</p>
    <p class="sub" style="margin:0 0 6px">À faire une seule fois, sur PC c'est plus simple :</p>
    <ol class="soft" style="margin:0 0 8px;padding-left:18px">
      <li><b>Ta clé EODHD</b> : ${A(base + "/settings/secrets/actions/new", "ouvre cette page")}, nom <code>EODHD_KEY</code>, colle ta clé, puis « Add secret ».</li>
      <li><b>Le robot</b> : <button class="linkbtn" type="button" id="mkCopy">copie le fichier</button>, puis ${A(`${base}/new/${encodeURIComponent(br)}?filename=.github/workflows/${ROBOT_FILE}`, "ouvre cette page")} : le nom du fichier est déjà rempli, colle le fichier dans la grande zone (Ctrl+V) et clique sur « Commit changes ».</li>
      <li><b>Ici</b> : coche la case ci-dessous et enregistre. Ardoise envoie au dépôt la liste des codes de cotation de tes lignes.</li>
      <li><b>Premier passage</b> : ${A(base + "/actions/workflows/" + ROBOT_FILE, "ouvre cette page")}, « Run workflow ». Une minute après, « Actualiser » dans Ardoise. Ensuite il tourne tout seul.</li>
    </ol>
    <p class="sub">Ta clé reste dans les secrets de ton dépôt : Ardoise ne la voit pas. Seuls les codes de cotation partent chez EODHD, jamais tes quantités ni tes montants. Vérifie le code de chaque ligne dans son détail.</p>
    <label class="check"><input type="checkbox" id="mkOn"${m.robot ? " checked" : ""}> <span>Le robot est installé : utiliser ses cours</span></label>`, [
    { label: "Fermer" },
    { label: "Enregistrer", primary: true, fn: () => {
      const on = $("#mkOn").checked, nm = { ...m, robot: on }; delete nm.key; if (!on) { delete nm.codesSig; delete nm.lastMsg; }
      data.settings.market = nm; after(on ? "Cours automatiques activés." : "Cours automatiques désactivés.");
      if (on) setTimeout(() => refreshMarket(false), 300);
    } },
  ]);
  const cp = $("#mkCopy");
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(yml); toast("Fichier du robot copié."); } catch { toast("Copie impossible sur cet appareil : fais-le depuis ton PC."); } };
}
const tickerOf = (isin) => ((E.portfolio(data).lines[isin] || {}).ticker || E.KNOWN_TICKERS[isin] || "").trim().toUpperCase();
// à chaque ouverture de l'appli : lit les cours relevés par le robot (une fois par session)
function autoMarket() {
  const m = data && data.settings.market;
  if (!m || !m.robot || ui.mkDone || store.mode !== "gh") return;
  ui.mkDone = true; refreshMarket(true);
}
async function refreshMarket(silent) {
  const m0 = data.settings.market || {}; if (!m0.robot || ui.mkRunning) return;
  if (store.mode !== "gh") { if (!silent) toast("Les cours automatiques demandent que tes données soient sur GitHub."); return; }
  const P = E.portfolio(data), PF = E.computePortfolio(data);
  const todo = PF.open.filter((p) => tickerOf(p.isin)), missing = PF.open.filter((p) => !tickerOf(p.isin)).map((p) => p.name);
  ui.mkRunning = true;
  const lim = new Date(Date.parse(todayISO() + "T12:00:00Z") - 365 * 864e5).toISOString().slice(0, 10);
  const msg = []; let added = 0, sig = m0.codesSig, maj = m0.maj;
  try {
    // lignes détenues d'abord, puis les sociétés surveillées, dans la limite gratuite de 19 relevés par soir
    const held = todo.map((p) => ({ code: tickerOf(p.isin), depuis: p.first && p.first > lim ? p.first : lim })).sort((a, b) => (a.code < b.code ? -1 : 1));
    const watchAll = E.watchList(data).filter((w) => w.ticker && !held.some((h) => h.code === w.ticker)).sort((a, b) => (a.ticker < b.ticker ? -1 : 1));
    const room = Math.max(0, 19 - held.length), watchIn = watchAll.slice(0, room);
    if (watchAll.length > room) msg.push(`surveillance : ${watchAll.length - room} société${watchAll.length - room > 1 ? "s" : ""} sans cours (limite gratuite de 19 relevés)`);
    const lignes = [...held, ...watchIn.map((w) => ({ code: w.ticker, depuis: lim }))];
    const s = JSON.stringify(lignes);
    if (s !== sig && lignes.length) { await ghPutJson("cours/codes.json", { info: "Liste écrite par Ardoise pour le robot des cours de bourse.", lignes }, "Ardoise : codes de cotation"); sig = s; }
    const got = await ghGetJson("cours/cours.json");
    if (!got) msg.push("le robot n'est pas encore passé");
    else {
      const j = got.json || {}, cours = j.cours || {}; maj = j.maj || maj;
      const byCode = {};
      for (const p of todo) {
        const code = tickerOf(p.isin); byCode[code] = p.name;
        const have = new Set(((P.lines[p.isin] || {}).prices || []).filter((x) => x.src === "EODHD").map((x) => x.date + "|" + x.value));
        for (const row of cours[code] || []) {
          const d = String(row[0] || ""), v = Math.round(+row[1] * 1e4) / 1e4;
          if (!(v > 0) || (p.first && d < p.first) || have.has(d + "|" + v)) continue;
          if (!E.addLinePrice(data, p.isin, d, v, "EODHD").error) added++;
        }
        if (!(cours[code] || []).length && !(j.erreurs || {})[code]) msg.push(`${p.name} : pas encore relevé`);
      }
      for (const w of watchIn) {
        byCode[w.ticker] = w.name; const have = new Set((w.prices || []).map((x) => x.date + "|" + x.value));
        for (const row of cours[w.ticker] || []) { const d = String(row[0] || ""), v = Math.round(+row[1] * 1e4) / 1e4; if (v > 0 && !have.has(d + "|" + v)) { E.addWatchPrice(w, d, v); added++; } }
      }
      for (const [k, v] of Object.entries(j.erreurs || {})) if (k === "*" || byCode[k]) msg.push(k === "*" ? "robot : " + v : `${byCode[k]} : ${v}`);
    }
  } catch (e) { msg.push(/Failed to fetch|NetworkError/.test(e.message) ? "GitHub injoignable" : e.message); }
  ui.mkRunning = false;
  if (missing.length) msg.push("sans code : " + missing.join(", "));
  const nm = { ...m0, codesSig: sig, maj, lastMsg: msg.join(" · ") }; delete nm.key;
  const changed = added || JSON.stringify(nm) !== JSON.stringify(m0);
  data.settings.market = nm;
  if (changed) { recompute(); markDirty(); }
  render();
  if (!silent) toast(added ? `${added} cours de clôture ajouté${added > 1 ? "s" : ""}.` : msg.length ? msg[0] : "Cours déjà à jour.");
}

/* ---------------------------------------------------------------- contrôles du PEA (Réglages › Contrôles) */
// un bloc repliable : une ligne par année, le détail seulement là où quelque chose cloche
function pfChecksBlock() {
  const P = E.portfolio(data), PF = E.computePortfolio(data);
  if (!PF.hasData) return "";
  const seenFix = new Set();
  for (const c of PF.checks) for (const r of c.rows) { const k = r.isin + "|" + (r.expected - r.computed); r.repeat = seenFix.has(k); seenFix.add(k); }
  const cKo = (c) => (!c.ok && c.rows.some((r) => !r.repeat)) || c.cashOk === false, sKo = (s) => !s.ok || s.hole;
  const unhandled = PF.ost.filter((o) => !o.handled);
  const nKo = PF.checks.filter(cKo).length + PF.stmChecks.filter(sKo).length + PF.orphans.length + unhandled.length;
  const titresHtml = (c) => `<div class="pfchk ${c.ok ? "ok" : "ko"}"><div class="h"><b>Relevé titres du ${esc(dFR(c.date))}</b> ${c.ok ? `<span class="st ok">✓ tout correspond</span>` : `<span class="st ko">${c.rows.length ? c.rows.length + " écart" + (c.rows.length > 1 ? "s" : "") : ""}${c.cashOk === false ? (c.rows.length ? " · " : "") + "espèces" : ""}</span>`}</div>
        ${c.rows.map((r) => `<div class="r"><span>${esc(r.name)}</span><span class="muted">relevé ${esc(qtyFR(r.expected))} · calculé ${esc(qtyFR(r.computed))}</span>${r.repeat ? `<span class="muted">même écart qu'au relevé précédent</span>` : r.fix ? `<button class="btn small" data-fix="${esc(JSON.stringify({ ...r.fix, isin: r.isin, name: r.name }))}" type="button">Corriger…</button>` : `<span class="muted">${r.computed > r.expected ? "une vente manque (avis ou relevé espèces)" : ""}</span>`}</div>`).join("")}
        ${c.cashOk === false ? `<div class="r"><span>Espèces</span><span class="muted">relevé ${esc(eur(c.cash))} · calculé ${esc(eur(c.cashComputed))}</span><span class="muted">un relevé espèces manque ?</span></div>` : ""}</div>`;
  const stmHtml = (s) => `<div class="pfchk ko"><div class="h"><b>Relevé espèces ${esc(dFR(s.from))} → ${esc(dFR(s.to))}</b> <span class="st ko">${s.hole ? "relevé manquant juste avant" : s.gap ? "solde de départ différent du relevé précédent" : "ne tombe pas juste"}</span></div></div>`;
  const Y = {};
  for (const c of PF.checks) { const y = (Y[c.date.slice(0, 4)] = Y[c.date.slice(0, 4)] || { t: 0, s: 0, ko: [] }); y.t++; if (cKo(c)) y.ko.push(titresHtml(c)); }
  for (const s of PF.stmChecks) { const k = String(s.to || s.from || "").slice(0, 4); if (!k) continue; const y = (Y[k] = Y[k] || { t: 0, s: 0, ko: [] }); y.s++; if (sKo(s)) y.ko.push(stmHtml(s)); }
  const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
  const years = Object.keys(Y).sort().reverse().map((k) => { const y = Y[k]; return `<div class="chky${y.ko.length ? " ko" : ""}"><b>${esc(k)}</b><span class="muted">${[y.t ? plural(y.t, "relevé") + " titres" : "", y.s ? plural(y.s, "relevé") + " espèces" : ""].filter(Boolean).join(" · ")}</span>${y.ko.length ? `<span class="st ko">${plural(y.ko.length, "écart")}</span>` : `<span class="st ok">✓</span>`}</div>${y.ko.join("")}`; }).join("");
  return `<details class="chkb" id="pfChecks"${nKo || ui.focusPea ? " open" : ""}><summary><span class="chkb-t"><b>PEA BoursoBank</b><span class="sub">${plural(PF.checks.length, "relevé")} titres · ${plural(PF.stmChecks.length, "relevé")} espèces</span></span>${nKo ? `<span class="st ko">${plural(nKo, "point")} à regarder</span>` : `<span class="st ok">✓ tout correspond</span>`}</summary>
    ${PF.checks.length ? years : `<p class="muted">Aucun relevé titres importé : ajoute-en au moins un pour vérifier tes quantités.</p>`}
    ${PF.orphans.length ? `<div class="pfchk ko"><div class="h"><b>Opérations du relevé espèces sans avis d'opéré</b> <span class="st ko">${PF.orphans.length}</span></div>${PF.orphans.map((r) => `<div class="r"><span>${esc(dFR(r.date))}</span><span class="muted">${r.kind === "achat" ? "achat" : "vente"} ${esc(r.name || "")} · ${esc(eur(Math.abs(r.amount)))} · quantité illisible : ajoute l'avis d'opéré de ce jour-là</span></div>`).join("")}</div>` : ""}
    ${unhandled.map((o) => `<div class="pfchk ko"><div class="h"><b>Opération sur titres du ${esc(dFR(o.date))}</b> <span class="st ko">non prise en compte</span></div><div class="r"><span>${esc(o.name || o.isin)}</span><span class="muted">${esc(o.type)} : envoie-moi ce document pour qu'Ardoise apprenne à le lire</span></div></div>`).join("")}
    ${PF.implied.length ? `<details class="pfchk"><summary><b>Titres sans document</b> <span class="muted">${PF.implied.length} · déduits des relevés titres</span></summary>${PF.implied.map((e) => `<div class="r"><span>${esc(e.name)}</span><span class="muted">${esc(qtyFR(e.qty))} titre${e.qty > 1 ? "s" : ""} · ${e.late ? `apparu${e.qty > 1 ? "s" : ""} entre le ${esc(dFR(e.between[0]))} et le ${esc(dFR(e.between[1]))}${e.type === "gratuite" ? ", compté" + (e.qty > 1 ? "s" : "") + " comme action" + (e.qty > 1 ? "s" : "") + " gratuite" + (e.qty > 1 ? "s" : "") : ` · prix de revient ${esc(eur(e.qty ? e.cost / e.qty : 0))}`}` : `détenu${e.qty > 1 ? "s" : ""} avant tes premiers documents · prix de revient ${esc(eur(e.qty ? e.cost / e.qty : 0))}`}</span></div>`).join("")}<p class="sub" style="margin:6px 0 0 12px">Un avis d'opéré ou d'opération sur titres manque probablement à ces dates : importe-le pour remplacer cette estimation.</p></details>` : ""}
    ${PF.ostLog.length ? `<details class="pfchk"><summary><b>Opérations sur titres</b> <span class="muted">${PF.ostLog.length} · ce qu'Ardoise en a fait</span></summary>${PF.ostLog.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((o) => `<div class="r"><span>${esc(dFR(o.date))}</span><span class="muted">${esc(o.type)} · ${esc(o.name || o.isin || "")}</span><span>${o.effect === "gratuite" ? `+${esc(qtyFR(o.credited))} titre${o.credited > 1 ? "s" : ""} sur « ${esc(o.lineName || "")} »` : o.effect === "ratio" ? `${o.num} pour ${o.den} sur « ${esc(o.lineName || "")} »` : o.effect === "doublon" ? "même regroupement, déjà compté" : o.effect === "info" ? "information, sans effet sur les quantités" : `<span class="neg">non prise en compte</span>`}</span></div>`).join("")}</details>` : ""}
    ${(P.adjust || []).length ? `<details class="pfchk" open><summary><b>Corrections ajoutées</b> <span class="muted">${P.adjust.length}</span></summary>${P.adjust.map((a) => `<div class="r"><span>${esc(a.name)}</span><span class="muted">${a.kind === "gratuite" ? "actions gratuites" : "position d'avant tes documents"} · ${esc(qtyFR(a.qty))} au ${esc(dFR(a.date))}${a.cost ? " · " + esc(eur(a.cost)) : ""}</span><button class="btn ghost small" data-unadj="${esc(a.id)}" type="button">Retirer</button></div>`).join("")}</details>` : ""}
  </details>`;
}
function bindPfChecks() {
  $$("[data-fix]").forEach((b) => (b.onclick = () => fixDialog(JSON.parse(b.dataset.fix))));
  $$("[data-unadj]").forEach((b) => (b.onclick = () => { E.delAdjust(data, b.dataset.unadj); after("Correction retirée."); }));
  if (ui.focusPea) { ui.focusPea = false; const el = $("#pfChecks"); if (el) setTimeout(() => { el.open = true; el.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60); }
}
