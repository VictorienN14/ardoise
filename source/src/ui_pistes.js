/* ================================================================ Bourse › Pistes
   Claude cherche des sociétés à étudier (demande copiée, réponse collée), Ardoise les garde en surveillance avec
   leurs analyses datées, leurs objectifs de cours et leurs cours relevés par le robot. Pistes à étudier, pas des conseils. */
const PROFILES = {
  qualite: { label: "Qualité à prix réduit", txt: "entreprises rentables et solides (marge stable, dette raisonnable, cash réellement produit) dont le PER est nettement sous leur moyenne historique ou celle de leurs concurrents, pour une raison qui paraît temporaire" },
  croissance: { label: "Croissance raisonnable", txt: "entreprises dont les bénéfices progressent nettement (plus de 10 % par an) sans payer cette croissance trop cher : PEG proche de 1 ou moins, dette maîtrisée" },
  rendement: { label: "Rendement", txt: "entreprises solides qui versent un dividende régulier et couvert par le cash produit, avec une valorisation raisonnable" },
};
const LIGHT_LABEL = { valorisation: "Valorisation", qualite: "Qualité", croissance: "Croissance", solidite: "Solidité", pourquoi: "Pourquoi c'est bon marché" };
const LIGHT_SHORT = { valorisation: "Valo", qualite: "Qualité", croissance: "Croiss.", solidite: "Solidité", pourquoi: "Pourquoi" };
const WHY_KIND = { tmp: ["temporaire", "tmp"], dur: ["durable", "dur"], unk: ["à surveiller", "unk"] };
const money = (v, cur) => (v == null ? "–" : cur && cur !== "EUR" ? v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " " + (cur === "USD" ? "$" : cur) : eur(v));
const upPct = (v) => (v == null ? "" : `<b class="${v >= 0 ? "pos" : "neg"}">${v >= 0 ? "+" : "−"}${Math.abs(Math.round(v))} %</b>`);

const ardoiseSchema = (one) => `{"date":"AAAA-MM-JJ","compte":"PEA ou CTO","societes":[{
  "nom":"…","isin":"…","code":"MNEMO.PA","devise":"EUR","secteur":"…","cours":0.0,"date_cours":"AAAA-MM-JJ",
  "resume":"une phrase : pourquoi elle est intéressante et ce qui coince",
  "per":0.0,"per_moyen_10ans":0.0,"per_concurrents":0.0,"bpa":0.0,"bpa_prevu":0.0,
  "objectif_analystes":0.0,"nb_analystes":0,
  "feux":{"valorisation":["vert","…"],"qualite":["vert","…"],"croissance":["orange","…"],"solidite":["vert","…"],"pourquoi":["orange","…"]},
  "raisons":[{"texte":"…","nature":"temporaire, durable ou a_surveiller"}],
  "catalyseur":"…","invalidation":"…","risques":"…",
  "sources":[{"titre":"…","url":"https://…"}]
}${one ? "" : ", … (5 sociétés)"}]}`;
const promptRules = () => `Règles du bloc :
- nombres au format 12.5, sans unité ; null si tu ne trouves pas le chiffre (n'invente rien) ;
- "secteur" parmi : ${Object.keys(E.SECTORS).join(", ")} ;
- "code" = code de cotation EODHD : mnémonique + "." + place (Paris .PA, Amsterdam .AS, Francfort .XETRA, Milan .MI, Madrid .MC, Bruxelles .BR, Lisbonne .LS, États-Unis .US) ;
- "bpa" = bénéfice par action des 12 derniers mois, "bpa_prevu" = celui attendu par les analystes pour l'an prochain, dans la devise de cotation ;
- feux : "vert", "orange" ou "rouge", avec une phrase en clair (chiffres à l'appui) ;
- "pourquoi" : pourquoi le marché la paie peu, et si c'est plutôt temporaire ou durable.`;
function pistesPrompt(o) {
  const held = E.computePortfolio(data).open.map((p) => p.name), watched = E.watchList(data).map((w) => w.name);
  return `Je cherche des pistes d'actions à étudier (pas un conseil en investissement : des idées chiffrées et sourcées, que je vérifierai).

Mon profil : investisseur long terme, cœur de portefeuille en ETF. Je cherche quelques actions avec un horizon de 18 à 24 mois et un potentiel d'environ +20 %.
Compte : ${o.compte === "CTO" ? "compte-titres ordinaire, toutes bourses (Europe, États-Unis…)" : "PEA : uniquement des sociétés éligibles au PEA (siège dans l'Union européenne ou l'Espace économique européen)"}.
Ce que je cherche : ${PROFILES[o.profil].txt}.
Secteurs : ${o.secteurs.length ? o.secteurs.map((k) => E.SECTORS[k].label).join(", ") : "tous"}.
${held.length || watched.length ? `À exclure (déjà détenues ou suivies) : ${[...held, ...watched].join(", ")}.\n` : ""}
Fais une recherche web à jour : cours de clôture récent, derniers résultats publiés, consensus des analystes. Propose 5 sociétés. Pour chacune, explique en clair pourquoi elle sort du lot et ce qui coince, en langage simple (je débute). Cite tes sources.

Termine OBLIGATOIREMENT ta réponse par un bloc de code dont la première ligne est \`\`\`ardoise et qui contient ce JSON, que mon application lira :
${ardoiseSchema(false)}
${promptRules()}`;
}
function analysePrompt(w) {
  const v = E.watchView(w);
  return `Analyse en profondeur la société ${w.name}${w.isin ? ` (ISIN ${w.isin}` + (w.ticker ? `, code ${w.ticker})` : ")") : ""} pour un investisseur long terme (horizon 18 à 24 mois). Ce n'est pas un conseil que je demande, mais une analyse chiffrée et sourcée que je vérifierai.

Fais une recherche web à jour : cours de clôture récent, derniers résultats, consensus des analystes, concurrents directs.
Passe-la à la grille : valorisation (PER actuel et attendu, comparé à sa moyenne sur 10 ans et à ses concurrents ; PEG ; VE/EBITDA ; rendement du flux de trésorerie libre), qualité (marge opérationnelle et sa tendance, rentabilité des capitaux, bénéfice transformé en cash), croissance (chiffre d'affaires et BPA sur 3 à 5 ans, prévisions), solidité (dette nette / EBITDA), et surtout : pourquoi le marché la paie peu, temporaire ou durable ? Donne un catalyseur possible sur 1 à 2 ans et ce qui prouverait que la thèse est fausse.
${v.a.date ? `Ma dernière analyse date du ${dFR(v.a.date)} : dis-moi aussi ce qui a changé depuis.\n` : ""}Explique en langage simple (je débute) et cite tes sources.

Termine OBLIGATOIREMENT ta réponse par un bloc de code dont la première ligne est \`\`\`ardoise et qui contient ce JSON (une seule société), que mon application lira :
${ardoiseSchema(true)}
${promptRules()}`;
}
// copie la demande ; si le presse-papiers est refusé, elle s'affiche pour une copie à la main
async function copyPrompt(text, box) {
  try { await navigator.clipboard.writeText(text); toast("Demande copiée : colle-la dans ton chat Claude (projet PATRIMOINE)."); if (box) box.hidden = true; }
  catch { if (box) { box.hidden = false; box.querySelector("textarea").value = text; box.querySelector("textarea").select(); } toast("Copie automatique impossible : sélectionne le texte affiché et copie-le."); }
}
const lightsHtml = (g) => `<div class="wlights">${E.GRID_KEYS.map((k) => `<i><span class="dot ${(g[k] || {}).f || "n"}"></span>${LIGHT_SHORT[k]}</i>`).join("")}</div>`;
const wAvatar = (w) => { const S = E.SECTORS[w.sector] || { color: "var(--ink3)" }; return `<span class="pfav big nologo" style="--fc:${S.color}"><span class="mono">${esc(w.name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase() || "?")}</span></span>`; };

function renderPistes(main) {
  if (ui.wOpen && E.watchList(data).some((w) => w.id === ui.wOpen)) return renderWatchFiche(main, E.watchList(data).find((w) => w.id === ui.wOpen));
  const o = (ui.pistesOpts = ui.pistesOpts || { compte: "PEA", profil: "qualite", secteurs: [] });
  const W = E.watchList(data), prop = ui.pistesProp;
  const chip = (attr, val, on, label) => `<button type="button" class="chipb${on ? " on" : ""}" ${attr}="${esc(val)}" aria-pressed="${on}">${esc(label)}</button>`;
  main.innerHTML = `
  <section class="panel pad">
    <div class="ttl"><h2>Chercher des pistes</h2>${IBTN}</div>
    <div class="sub">Claude cherche des sociétés qui correspondent, avec leurs chiffres et leurs sources.</div>
    <div class="sub infotxt" hidden>Ardoise prépare une demande précise ; tu la colles dans ton chat Claude (projet PATRIMOINE), qui cherche sur le web et termine sa réponse par un bloc de données. Tu colles toute sa réponse ici : les sociétés arrivent avec leur fiche. Ce sont des pistes à étudier, pas des conseils : Claude et les analystes peuvent se tromper.</div>
    <div class="plab">Compte</div><div class="chipsb">${chip("data-pc", "PEA", o.compte === "PEA", "PEA · Europe")}${chip("data-pc", "CTO", o.compte === "CTO", "Compte-titres · monde")}</div>
    <div class="plab">Profil</div><div class="chipsb">${Object.entries(PROFILES).map(([k, p]) => chip("data-pp", k, o.profil === k, p.label)).join("")}</div>
    <div class="plab">Secteurs <span class="muted">(aucun = tous)</span></div><div class="chipsb">${Object.entries(E.SECTORS).filter(([k]) => k !== "etf").map(([k, S]) => chip("data-ps", k, o.secteurs.includes(k), S.label)).join("")}</div>
    <div class="pact"><button class="btn primary" id="pCopy" type="button">Préparer la demande pour Claude</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Ouvrir Claude</a></div>
    <div class="pcopybox" id="pCopyBox" hidden><textarea readonly rows="6"></textarea></div>
    <label class="plab" for="pPaste">Réponse de Claude</label>
    <textarea id="pPaste" class="ppaste" rows="3" placeholder="Colle ici toute la réponse de Claude, jusqu'au bloc « ardoise »"></textarea>
    <div class="pact"><button class="btn" id="pRead" type="button">Lire la réponse</button></div>
  </section>
  ${prop ? `<section class="panel pad" style="margin-top:14px" id="pProp"><h2>Claude propose ${prop.items.length} société${prop.items.length > 1 ? "s" : ""}</h2><div class="sub">${prop.date ? "Recherche du " + esc(dFR(prop.date)) : ""}</div>
    ${prop.items.map((x, i) => `<label class="prop"><input type="checkbox" data-pi="${i}" ${W.some((w) => (w.isin && w.isin === x.isin) || w.name === x.name) ? "" : "checked"}><span><b>${esc(x.name)}${x.price != null ? " · " + esc(money(x.price, x.currency)) : ""}</b>${W.some((w) => (w.isin && w.isin === x.isin) || w.name === x.name) ? ` <span class="muted">déjà suivie : son analyse sera mise à jour</span>` : ""}<span class="pw">${esc(x.resume || "")}</span></span></label>`).join("")}
    <div class="pact"><button class="btn primary" id="pAdd" type="button">Ajouter à ma surveillance</button><button class="btn ghost" id="pDrop" type="button">Ignorer</button></div></section>` : ""}
  <section class="panel pad" style="margin-top:14px">
    <div class="ttl"><h2>Liste de surveillance</h2>${IBTN}</div>
    <div class="sub">${W.length ? `${W.length} société${W.length > 1 ? "s" : ""}` : "Aucune société pour l'instant"}${(data.settings.market || {}).robot ? " · cours relevés par le robot" : ""}</div>
    <div class="sub infotxt" hidden>Objectif « analystes » : la moyenne des objectifs publiés par les analystes. Objectif « PER moyen » : le cours si le PER revenait à sa moyenne sur 10 ans, avec le bénéfice par action attendu. Ce sont des repères, pas des prévisions. Les cours sont relevés par le robot, dans la limite gratuite de 19 relevés par soir (tes lignes d'abord).</div>
    <div class="wcards">${W.map((w) => watchCard(w)).join("") || `<p class="muted" style="margin:10px 0 0">Lance une recherche ci-dessus, puis ajoute les sociétés qui t'intéressent.</p>`}</div>
  </section>
  <p class="pfoot">Pistes à étudier, pas des conseils : Claude et les analystes peuvent se tromper. Vérifie les chiffres et décide toi-même.</p>`;
  const set = (k, v) => { o[k] = v; renderPistes(main); main.insertAdjacentHTML("afterbegin", bourseSwitch()); bindBourseSwitch(); };
  $$("[data-pc]").forEach((b) => (b.onclick = () => set("compte", b.dataset.pc)));
  $$("[data-pp]").forEach((b) => (b.onclick = () => set("profil", b.dataset.pp)));
  $$("[data-ps]").forEach((b) => (b.onclick = () => { const k = b.dataset.ps; set("secteurs", o.secteurs.includes(k) ? o.secteurs.filter((x) => x !== k) : [...o.secteurs, k]); }));
  $("#pCopy").onclick = () => copyPrompt(pistesPrompt(o), $("#pCopyBox"));
  $("#pRead").onclick = () => { const r = E.parsePistes($("#pPaste").value); if (r.error) return toast(r.error); ui.pistesProp = r; render(); setTimeout(() => { const el = $("#pProp"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); };
  const pa = $("#pAdd"); if (pa) pa.onclick = () => { const sel = $$("[data-pi]").filter((c) => c.checked).map((c) => prop.items[+c.dataset.pi]); if (!sel.length) return toast("Coche au moins une société."); sel.forEach((x) => E.upsertWatch(data, x, prop.date)); ui.pistesProp = null; after(`${sel.length} société${sel.length > 1 ? "s" : ""} ajoutée${sel.length > 1 ? "s" : ""} à ta surveillance.`); };
  const pd = $("#pDrop"); if (pd) pd.onclick = () => { ui.pistesProp = null; render(); };
  $$("[data-w]").forEach((c) => { c.onclick = () => { ui.wOpen = c.dataset.w; render(); window.scrollTo(0, 0); }; c.onkeydown = (e) => { if (e.key === "Enter") c.onclick(); }; });

}
function watchCard(w) {
  const v = E.watchView(w), S = E.SECTORS[w.sector];
  return `<div class="wcard${v.near ? " near" : ""}" data-w="${esc(w.id)}" tabindex="0" role="button" aria-label="Fiche de ${esc(w.name)}">
    ${v.near ? `<div class="wflag">● Proche de ton prix d'entrée (${esc(money(w.entry, w.currency))})</div>` : ""}
    <div class="wrow">${wAvatar(w)}<div class="wmid"><div class="wn">${esc(w.name)}</div><div class="ws">${w.compte === "CTO" ? "Compte-titres" : "PEA"}${S ? " · " + esc(S.label) : ""}</div></div>
    <div class="wr"><div class="wp">${esc(money(v.price, w.currency))}</div><div class="ws">${v.priceDate ? esc(dFR(v.priceDate).slice(0, 5)) : ""}</div></div></div>
    <div class="wtg">${v.analysts ? `<span>Analystes ${esc(money(v.analysts.v, w.currency).replace(/,00/, ""))} ${upPct(v.analysts.up)}</span>` : ""}${v.perTarget ? `<span>PER moyen ${esc(money(v.perTarget.v, w.currency).replace(/,\d\d/, ""))} ${upPct(v.perTarget.up)}</span>` : ""}</div>
    ${lightsHtml(v.a.grid || {})}
    <div class="ws" style="margin-top:6px">Analyse du ${esc(dFR(v.a.date || w.added))}${w.ticker ? "" : " · sans code de cotation : pas de cours automatique"}</div></div>`;
}
function renderWatchFiche(main, w) {
  const v = E.watchView(w), a = v.a, S = E.SECTORS[w.sector], cur = w.currency;
  const bar = (label, t) => { if (!t) return ""; const lo = Math.min(v.price || t.v, t.v) * 0.9, hi = Math.max(v.price || t.v, t.v) * 1.05, X = (x) => Math.max(0, Math.min(100, ((x - lo) / (hi - lo)) * 100));
    return `<div class="tbar"><div class="l"><span>${label}</span><b>${esc(money(t.v, cur))} · ${upPct(t.up)}</b></div><div class="track"><div class="fill ${t.up < 0 ? "down" : ""}" style="width:${X(t.v).toFixed(1)}%"></div>${v.price ? `<div class="now" style="left:${X(v.price).toFixed(1)}%" title="Cours du jour"></div>` : ""}</div></div>`; };
  const P = (w.prices || []).slice(-260);
  const spark = P.length > 2 ? (() => { const mn = Math.min(...P.map((x) => x.value)), mx = Math.max(...P.map((x) => x.value)) || 1, X = (i) => (i / (P.length - 1)) * 330 + 5, Y = (x) => 62 - ((x - mn) / (mx - mn || 1)) * 52;
    return `<svg viewBox="0 0 340 70" width="100%" height="70" role="img" aria-label="Cours sur ${P.length} séances"><polyline fill="none" stroke="var(--c1)" stroke-width="2" points="${P.map((x, i) => X(i).toFixed(1) + "," + Y(x.value).toFixed(1)).join(" ")}"/>${w.entry && w.entry > mn && w.entry < mx ? `<line x1="5" x2="335" y1="${Y(w.entry).toFixed(1)}" y2="${Y(w.entry).toFixed(1)}" stroke="var(--ink3)" stroke-dasharray="4 4"/><text x="335" y="${(Y(w.entry) - 4).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--ink3)">ton prix d'entrée</text>` : ""}</svg><div class="ws">${esc(dFR(P[0].date))} → ${esc(dFR(P[P.length - 1].date))} · plus bas ${esc(money(mn, cur))} · plus haut ${esc(money(mx, cur))}</div>`; })() : "";
  main.innerHTML = `
  <button class="linkbtn wback" id="wBack" type="button">‹ Pistes</button>
  <section class="panel pad">
    <div class="wrow">${wAvatar(w)}<div class="wmid"><div class="wn" style="font-size:16px">${esc(w.name)}</div><div class="ws">${w.compte === "CTO" ? "Compte-titres" : "PEA"}${S ? " · " + esc(S.label) : ""} · analyse du ${esc(dFR(a.date || w.added))}</div></div>
    <div class="wr"><div class="wp" style="font-size:20px">${esc(money(v.price, cur))}</div><div class="ws">${v.priceDate ? "clôture " + esc(dFR(v.priceDate)) : ""}</div></div></div>
    ${a.resume ? `<p class="wres">${esc(a.resume)}</p>` : ""}
    <div class="tbar"><div class="l"><label for="wEntry">Ton prix d'entrée visé</label><span><input id="wEntry" type="number" step="0.01" inputmode="decimal" value="${w.entry != null ? w.entry : ""}" placeholder="à fixer"> ${cur === "EUR" ? "€" : esc(cur)}</span></div></div>
    ${bar(`Objectif moyen des analystes${v.analysts && v.analysts.n ? ` (${v.analysts.n})` : ""}`, v.analysts)}
    ${bar(`Si le PER revient à sa moyenne (${v.perTarget ? String(v.perTarget.per).replace(".", ",") : ""})`, v.perTarget)}
    ${!v.analysts && !v.perTarget ? `<p class="muted">Pas d'objectif de cours dans cette analyse.</p>` : ""}
    <div class="wkf">${[["PER aujourd'hui", v.perNow], ["PER moyen 10 ans", a.perAvg], ["PER concurrents", a.perPeers], ["BPA attendu", a.epsNext]].filter(([, x]) => x != null).map(([l, x]) => `<div><span>${l}</span><b>${String(x).replace(".", ",")}</b></div>`).join("")}</div>
  </section>
  <section class="panel pad grid5" style="margin-top:14px">
    ${E.GRID_KEYS.map((k) => { const g = (a.grid || {})[k] || {}; return `<div class="gr"><span class="dot ${g.f || "n"}"></span><div class="gt">${LIGHT_LABEL[k]}</div><div class="gx">${k === "pourquoi" && (a.why || []).length ? `${g.t ? esc(g.t) : ""}<div class="why">${a.why.map((r) => `<div>${esc(r.t)}<em class="${WHY_KIND[r.k][1]}">${WHY_KIND[r.k][0]}</em></div>`).join("")}</div>` : esc(g.t || "–")}</div></div>`; }).join("")}
    ${a.catalyst ? `<div class="gr"><span class="dot b"></span><div class="gt">Catalyseur</div><div class="gx">${esc(a.catalyst)}</div></div>` : ""}
    ${a.invalid ? `<div class="gr"><span class="dot r"></span><div class="gt">Thèse fausse si…</div><div class="gx">${esc(a.invalid)}</div></div>` : ""}
    ${a.risks ? `<div class="gr"><span class="dot o"></span><div class="gt">Risques</div><div class="gx">${esc(a.risks)}</div></div>` : ""}
  </section>
  ${spark ? `<section class="panel pad" style="margin-top:14px"><h2>Cours</h2>${spark}</section>` : ""}
  ${(a.sources || []).length ? `<section class="panel pad" style="margin-top:14px"><h2>Sources citées par Claude</h2><ul class="wsrc">${a.sources.map((u) => `<li>${u.u ? `<a href="${esc(u.u)}" target="_blank" rel="noopener">${esc(u.t)}</a>` : esc(u.t)}</li>`).join("")}</ul></section>` : ""}
  <section class="panel pad" style="margin-top:14px">
    <h2>Mettre à jour l'analyse</h2><div class="sub">${(w.analyses || []).length > 1 ? `${w.analyses.length} analyses : ${w.analyses.map((x) => esc(dFR(x.date))).join(", ")}` : "Une analyse"} · à refaire après chaque publication de résultats</div>
    <div class="pact"><button class="btn primary" id="wCopy" type="button">Préparer l'analyse pour Claude</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Ouvrir Claude</a></div>
    <div class="pcopybox" id="wCopyBox" hidden><textarea readonly rows="6"></textarea></div>
    <textarea id="wPaste" class="ppaste" rows="3" placeholder="Colle ici toute la réponse de Claude"></textarea>
    <div class="pact"><button class="btn" id="wRead" type="button">Enregistrer cette analyse</button></div>
    <div class="plab">Code de cotation <span class="muted">(pour le cours automatique)</span></div>
    <div class="pact" style="margin-top:0"><input id="wTick" value="${esc(w.ticker || "")}" placeholder="Ex. MC.PA" maxlength="24" style="max-width:150px"><button class="btn ghost" id="wTickS" type="button">Enregistrer</button></div>
  </section>
  <div class="pact" style="margin:14px 0 4px"><button class="btn ghost danger" id="wDel" type="button">Retirer de la surveillance</button></div>
  <p class="pfoot">Pistes à étudier, pas des conseils : Claude et les analystes peuvent se tromper. Vérifie les chiffres et décide toi-même.</p>`;
  $("#wBack").onclick = () => { ui.wOpen = null; render(); window.scrollTo(0, 0); };
  $("#wEntry").onchange = (e) => { const x = parseFloat(String(e.target.value).replace(",", ".")); E.setWatch(data, w.id, { entry: Number.isFinite(x) && x > 0 ? x : null }); after("Prix d'entrée enregistré."); };
  $("#wCopy").onclick = () => copyPrompt(analysePrompt(w), $("#wCopyBox"));
  $("#wRead").onclick = () => { const r = E.parsePistes($("#wPaste").value); if (r.error) return toast(r.error); const x = r.items.find((i) => (w.isin && i.isin === w.isin) || i.name.toLowerCase() === w.name.toLowerCase()) || r.items[0]; E.upsertWatch(data, { ...x, name: w.name, isin: x.isin || w.isin }, r.date); after("Analyse enregistrée."); };
  $("#wTickS").onclick = () => { const t = $("#wTick").value.trim().toUpperCase(); if (t && !/^[A-Z0-9][A-Z0-9.\-]{0,15}\.[A-Z]{1,5}$/.test(t)) return toast("Code attendu comme MC.PA ou NVDA.US."); E.setWatch(data, w.id, { ticker: t }); after(t ? "Code enregistré : le robot relèvera son cours." : "Code retiré."); };
  $("#wDel").onclick = () => { E.delWatch(data, w.id); ui.wOpen = null; after(`${w.name} retirée de ta surveillance.`); };
}
