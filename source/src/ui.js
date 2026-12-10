/* ---------------------------------------------------------------- icônes */
const ICONS = {
  car: "M5 17h14M4 13l2-5.5A2 2 0 0 1 7.9 6h8.2a2 2 0 0 1 1.9 1.5L20 13v4H4zM6 17v2M18 17v2M7.5 13.5h.01M16.5 13.5h.01", bus: "M6 3h12a2 2 0 0 1 2 2v12H4V5a2 2 0 0 1 2-2zM4 10h16M7 17v3M17 17v3M7.5 13.5h.01M16.5 13.5h.01",
  bike: "M5.5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5.5 15 9 8h6l3.5 7M9 8l3 7h3M14 5h2l-1 3",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z", book: "M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3",
  paw: "M12 13c-2.8 0-5 3-5 5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2c0-2-2.2-5-5-5zM6 11a1.6 2 0 1 0 0-4 1.6 2 0 0 0 0 4zM18 11a1.6 2 0 1 0 0-4 1.6 2 0 0 0 0 4zM9.5 7a1.6 2 0 1 0 0-4 1.6 2 0 0 0 0 4zM14.5 7a1.6 2 0 1 0 0-4 1.6 2 0 0 0 0 4z",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", game: "M7 8h10a5 5 0 0 1 0 10c-1.6 0-2.6-1-3.2-2h-3.6c-.6 1-1.6 2-3.2 2a5 5 0 0 1 0-10zM8 11v3M6.5 12.5h3M15.5 12h.01M17.5 14h.01",
  coffee: "M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3", glass: "M8 3h8l-.8 7a3.2 3.2 0 0 1-6.4 0zM12 13.5V20M8.5 21h7",
  fuel: "M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3.5 2v7a1.5 1.5 0 0 0 3 0V9L18 6", school: "M2 9l10-5 10 5-10 5zM6 11v5c0 1.2 2.7 3 6 3s6-1.8 6-3v-5M22 9v5",
  leaf: "M5 19C5 10 11 4.5 20 4.5c0 9-5.5 14.5-15 14.5zM5 19l7-7", tool: "M14.5 5.5a4 4 0 0 0 4.9 4.9l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-1.9-1.9z",
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z", key: "M8.5 15.5a4 4 0 1 1 5.6-5.6 4 4 0 0 1-5.6 5.6zM14 10l7-7M18 6l2 2M16 8l2 2",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z", sofa: "M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 17v2M18 17v2",
  basket: "M3 9h18l-2 11H5zM8 9l4-6 4 6M9 13v3M15 13v3", couple: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0",
  phone: "M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2", health: "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20zM12 10v5M9.5 12.5h5",
  scissors: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 7.5L20 19M8.5 16.5L20 5", fork: "M7 2v8a2 2 0 0 0 4 0V2M9 10v12M17 2c-2.5 2-2.5 7 0 8v12",
  tray: "M3 17h18M5 17a7 7 0 0 1 14 0M12 7V5M10 5h4", ticket: "M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM10 7v10",
  train: "M7 3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM4 10h16M8 21l2-4M16 21l-2-4", plane: "M3 12l18-8-5 17-4-7z M12 14l9-10",
  play: "M7 4l12 8-12 8z", cloud: "M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.6 1.5A3.3 3.3 0 0 0 7 18z", run: "M14 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM6 21l4-7 3 2v5M10 14l1.5-6-4 1.5L6 12M11.5 8l3.5 3 3-1.5",
  shirt: "M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z", bag: "M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2", gift: "M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C10 5 6 5 6 7.5S12 9 12 9zm0 0c2-4 6-4 6-1.5S12 9 12 9z",
  doc: "M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h6", bank: "M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18", case: "M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18",
  dots: "M5 12h.01M12 12h.01M19 12h.01", question: "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 18h.01", in: "M12 3v13M6 10l6 6 6-6M4 21h16",
  tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01", piggy: "M18 10a7 6 0 1 1-13.5 2H3v-3h1.8A7 6 0 0 1 18 10zM8 17l-1 3M15 17l1 3M14 8h.01M19 9l2-1", swap: "M4 8h15l-3-3M20 16H5l3 3",
  plus: "M12 5v14M5 12h14", edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  chev: "M9 6l6 6-6 6", check: "M5 12.5l4.5 4.5L19 7", info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.6h.01",
};
const IBTN = `<button class="ibtn" type="button" data-info aria-label="Afficher l'explication" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.6h.01"/></svg></button>`;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-info]"); if (!b) return;
  let el = b.closest(".ttl"); const host = el.parentElement.classList.contains("optbar") ? el.parentElement : el;
  let t = host.nextElementSibling; while (t && !t.classList.contains("infotxt")) t = t.nextElementSibling;
  if (t) { t.hidden = !t.hidden; b.setAttribute("aria-expanded", !t.hidden); b.classList.toggle("on", !t.hidden); }
});
const ic = (k, cls) => `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k] || ICONS.dots}"/></svg>`;
const famColor = (fam) => `var(--c${E.famInfo(data, fam).slot || 0})`;
const catColor = (cat) => famColor(E.famOf(data, cat));

/* logos des marchands (option, chargés depuis internet) */
const LOGOS = [
  [/sncf/, "sncf-connect.com"], [/trainline/, "trainline.fr"], [/amazon web/, "aws.amazon.com"], [/amazon/, "amazon.fr"], [/uniqlo/, "uniqlo.com"], [/monoprix/, "monoprix.fr"], [/carrefour/, "carrefour.fr"],
  [/^claude|anthropic/, "claude.ai"], [/openai|chatgpt/, "openai.com"],
  [/sfr/, "sfr.fr"], [/paypal/, "paypal.com"], [/idfm|ile de france mobilites/, "iledefrance-mobilites.fr"], [/vinci autoroutes/, "vinci-autoroutes.com"], [/gymlib/, "gymlib.com"],
  [/picard/, "picard.fr"], [/mcdonald/, "mcdonalds.fr"], [/^paul$/, "paul.fr"], [/^pret$/, "pret.fr"], [/brioche doree/, "briochedoree.fr"], [/castorama/, "castorama.fr"], [/relay/, "relay.com"], [/groupon/, "groupon.fr"],
  [/trip com/, "trip.com"], [/edreams/, "edreams.fr"], [/airbnb/, "airbnb.fr"], [/booking/, "booking.com"], [/netflix/, "netflix.com"], [/spotify/, "spotify.com"], [/disney/, "disneylandparis.com"],
  [/pharmacie lafayette/, "pharmacielafayette.com"], [/decathlon/, "decathlon.fr"], [/fnac/, "fnac.com"], [/instant gaming/, "instant-gaming.com"], [/getaround/, "getaround.com"], [/sixt/, "sixt.fr"], [/uber/, "uber.com"],
  [/deliveroo/, "deliveroo.fr"], [/lbc|leboncoin/, "leboncoin.fr"], [/france travail/, "francetravail.fr"], [/change en|revolut/, "revolut.com"], [/zara/, "zara.com"], [/ikea/, "ikea.com"], [/basic fit/, "basic-fit.com"],
  [/compte commun/, "lydia-app.com"],
];
function logoDomain(t) {
  const k = E.util.norm(t.party || t.label).replace(/^(paiement envoye par|virement a|virement de|prelevement)\s+/, "");
  for (const [re, d] of LOGOS) if (re.test(k)) return d;
  return null;
}
function avatar(t, cat, sm) {
  const c = cat || t.cat, col = catColor(c), icon = E.catInfo(data, c).icon;
  const dom = data.settings && data.settings.logos ? logoDomain(t) : null;
  const inner = dom ? `<img src="https://icons.duckduckgo.com/ip3/${dom}.ico" alt="" loading="lazy" onerror="this.replaceWith(document.createRange().createContextualFragment(this.dataset.f))" data-f='${ic(icon).replace(/'/g, "&#39;")}'>` : ic(icon);
  return `<span class="av ${sm ? "sm" : ""}" style="--fc:${col}" title="${esc(c)}">${inner}</span>`;
}

/* ---------------------------------------------------------------- état de l'interface */
const emptyFilter = () => ({ q: "", month: "", acct: "", status: "", type: "", cat: "", fam: "", from: "", to: "", srcs: null });
ui.f = emptyFilter();
ui.synOpen = new Set(); ui.synAll = false;

const PARENT = { dash: "dash", syn: "dash", pat: "dash", ops: "ops", links: "ops", bourse: "bourse", set: "" };
function go(v, noHist) {
  if (!noHist && v !== ui.view) { try { history.pushState({ v }, ""); ui.depth = (ui.depth || 0) + 1; } catch {} }
  ui.view = v; ui.open = null; render(); window.scrollTo({ top: 0 });
}
try { history.replaceState({ v: ui.view }, ""); } catch {}
window.addEventListener("popstate", (e) => { if (!data || (typeof SEC !== "undefined" && SEC.hasPin() && !SEC.mem)) return; ui.depth = Math.max(0, (ui.depth || 0) - 1); go((e.state && e.state.v) || "dash", true); });
$("#tabs").addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (b) go(b.dataset.v); });
$("#storeChip").onclick = () => { if (data) go("set"); else render(); };
/* logo et nom : retour à l'accueil, tout en haut */
$("#brandBtn").onclick = () => { if (!data) return render(); ui.period = ui.period || "all"; if (ui.view !== "dash") go("dash"); else window.scrollTo({ top: 0, behavior: "smooth" }); };
/* en-tête des sous-pages : retour vers la page parente */
function subHead(title, sub) {
  const back = { syn: ["dash", "Vue d'ensemble"], pat: ["dash", "Vue d'ensemble"], set: ["dash", ui.depth ? "Retour" : "Vue d'ensemble"] }[ui.view];
  return `<div class="subhead">${back ? `<button class="back" type="button" data-back="${back[0]}">${ic("chev")}<span>${esc(back[1])}</span></button>` : ""}<h1>${esc(title)}</h1>${sub ? `<div class="sub">${sub}</div>` : ""}</div>`;
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-back]"); if (b) { if (ui.depth > 0) history.back(); else go(b.dataset.back); } });
/* Opérations et Frais & remboursements : deux vues d'un même onglet */
function opsTabs() {
  const n = E.suggestLinks(data).length + data.tx.filter((t) => t.type === "rembfrais" && !t.group && !t.hors).length;
  return `<div class="subtabs" role="tablist"><button type="button" data-sv="ops" class="${ui.view === "ops" ? "on" : ""}">Toutes les opérations</button><button type="button" data-sv="links" class="${ui.view === "links" ? "on" : ""}">Frais &amp; remboursements${n ? `<span class="badge">${n}</span>` : ""}</button></div>`;
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (b && b.dataset.sv !== ui.view) { try { history.replaceState({ v: b.dataset.sv }, ""); } catch {} go(b.dataset.sv, true); } });
const isToClass = (t) => t.cat === E.UNCLASSED && !(t.type === "interne" || t.type === "epargne");

/* sur téléphone, les tableaux .stack deviennent des fiches : chaque case reprend le titre de sa colonne */
function stackLabels(root) {
  for (const tb of root.querySelectorAll("table.stack")) {
    const hs = [...tb.querySelectorAll("thead th")].map((th) => th.textContent.trim());
    for (const tr of tb.querySelectorAll("tbody tr")) [...tr.children].forEach((td, i) => { if (!td.hasAttribute("data-l")) td.setAttribute("data-l", td.colSpan > 1 ? "" : hs[i] || ""); });
  }
}
let _stackObs = null;
function render() {
  if (!_stackObs && window.MutationObserver) { _stackObs = new MutationObserver(() => stackLabels($("#main"))); _stackObs.observe($("#main"), { childList: true, subtree: true }); }
  const main = $("#main");
  $("#tabs").hidden = !data;
  $("#importBtn").hidden = !data; $("#exportBtn").hidden = !data; $("#storeChip").hidden = !data; // sans données, le compte n'a rien à montrer
  if (!data) { main.innerHTML = welcomeHtml(); bindWelcome(); return; }
  $("#since").textContent = "suivi depuis le " + dFR(data.startDate);
  $$(".tab").forEach((b) => b.classList.toggle("on", b.dataset.v === PARENT[ui.view]));
  const toCheck = data.tx.filter((t) => !t.ok).length;
  $("#bToClass").hidden = !toCheck; $("#bToClass").textContent = toCheck; $("#bToClass").title = toCheck + " opérations à vérifier";
  ({ dash: renderDash, syn: renderSyn, ops: renderOps, links: renderLinks, pat: renderPat, bourse: renderBourse, set: renderSet }[ui.view] || renderDash)(main);
  // cours de bourse : mise à jour automatique une fois par jour, à la première ouverture
  // cours de bourse relevés par le robot : lus une fois par session, dès que les données sont ouvertes
  if (!ui.mkDone && !ui.mkSched && data && store.mode === "gh" && (data.settings.market || {}).robot) { ui.mkSched = true; setTimeout(() => { ui.mkSched = false; try { autoMarket(); } catch (e) {} }, 1500); }
}

/* ---------------------------------------------------------------- vue d'ensemble */
const isMonth = (p) => /^\d{4}-\d\d$/.test(p);
function periodMonths() {
  if (isMonth(ui.period)) return C.months.filter((m) => m.month === ui.period);
  const n = /^last:(\d+)$/.exec(ui.period); return n ? C.months.slice(-+n[1]) : C.months;
}
function periodLabel(p, short) {
  if (p === "all") return short ? "Tout" : "depuis le " + dFR(data.startDate);
  if (isMonth(p)) return short ? monFR(p) : "en " + monFR(p).toLowerCase();
  const n = +p.split(":")[1], t = n % 12 === 0 ? (n === 12 ? "12 mois" : n / 12 + " ans") : n + " mois";
  return short ? t : "sur les " + (n % 12 === 0 && n > 12 ? n / 12 + " dernières années" : n + " derniers mois");
}
function periodBar() {
  const last = C.months.length ? C.months[C.months.length - 1].month : null;
  const base = ["all", last, "last:3", "last:12"].filter(Boolean);
  const keys = base.includes(ui.period) ? base : ["all", ui.period, ...base.slice(1)];
  return `<div class="pbar" role="tablist">${keys.map((k) => `<button class="chip ${ui.period === k ? "on" : ""}" data-p="${k}" type="button">${esc(periodLabel(k, true))}</button>`).join("")}<button class="chip more" id="pMore" type="button" aria-label="Choisir une autre période">${ic("dots")}</button></div>`;
}
function periodDialog() {
  const ms = C.months.slice().reverse();
  const durs = [["last:2", "2 derniers mois"], ["last:3", "3 derniers mois"], ["last:6", "6 derniers mois"], ["last:12", "12 derniers mois"], ["last:24", "2 dernières années"], ["last:60", "5 dernières années"], ["all", "Depuis le début"]];
  dialog("Choisir la période", `<div class="eyebrow">Une durée</div><div class="pgrid">${durs.map(([k, l]) => `<button class="chip ${ui.period === k ? "on" : ""}" data-pp="${k}" type="button">${l}</button>`).join("")}</div>
    <div class="eyebrow" style="margin-top:8px">Un mois</div><div class="pgrid">${ms.map((m) => `<button class="chip ${ui.period === m.month ? "on" : ""}" data-pp="${m.month}" type="button">${esc(monFR(m.month))}</button>`).join("")}</div>`, [{ label: "Fermer" }]);
  $$("[data-pp]").forEach((b) => (b.onclick = () => { ui.period = b.dataset.pp; $("#dlg").close(); render(); }));
}
function prevMonth(m) { const i = C.months.findIndex((x) => x.month === m); return i > 0 ? C.months[i - 1] : null; }
function deltaHtml(cur, prev, goodWhenDown) {
  if (prev == null || !prev) return "";
  const d = (cur - prev) / Math.abs(prev); if (!Number.isFinite(d)) return "";
  const up = d > 0, good = goodWhenDown ? !up : up;
  return `<div class="kpi-delta ${Math.abs(d) < 0.005 ? "muted" : good ? "pos" : "neg"}">${up ? "▲" : "▼"} ${Math.abs(Math.round(d * 100))} % vs ${esc(monShort(prevMonth(ui.period).month))}</div>`;
}
function sparkline(vals, w, h, color) {
  if (vals.length < 2) return "";
  const mn = Math.min(0, ...vals), mx = Math.max(...vals, 0), sx = (i) => 2 + (i / (vals.length - 1)) * (w - 4), sy = (v) => 2 + (1 - (v - mn) / ((mx - mn) || 1)) * (h - 4);
  const d = vals.map((v, i) => (i ? "L" : "M") + sx(i).toFixed(1) + " " + sy(v).toFixed(1)).join(" ");
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><line x1="2" x2="${w - 2}" y1="${sy(0)}" y2="${sy(0)}" stroke="var(--grid)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1.8"/><circle cx="${sx(vals.length - 1)}" cy="${sy(vals[vals.length - 1])}" r="2.6" fill="${color}"/></svg>`;
}

function renderDash(main) {
  if (!data.tx.length) { main.innerHTML = `<div class="panel pad empty"><p><b>Aucune opération pour l'instant.</b></p><p>Touche « Importer » en haut ou glisse tes PDF et CSV sur cette page.</p></div>`; return; }
  if (!C.months.length) ui.period = "all";
  const ms = periodMonths().length ? periodMonths() : C.months, one = isMonth(ui.period), pm = one ? prevMonth(ui.period) : null;
  const m0 = ms[0].month, m1 = ms[ms.length - 1].month, whole = ui.period === "all";
  const sum = (k) => ms.reduce((s, m) => s + m[k], 0);
  const rev = sum("rev"), dep = sum("dep"), saved = rev - dep, epa = sum("epa");
  const rate = rev > 0 ? saved / rev : null;
  const firstIdx = whole ? 0 : Math.max(0, C.daily.findIndex((d) => d.date >= m0 + "-01") - 1);
  const lastIdx = whole ? C.daily.length - 1 : (() => { let k = C.daily.length - 1; for (let i = 0; i < C.daily.length; i++) if (C.daily[i].date.slice(0, 7) <= m1) k = i; return k; })();
  const tStart = C.daily[firstIdx].treso, tEnd = C.daily[lastIdx].treso;
  const label = periodLabel(ui.period);

  const toCheck = data.tx.filter((t) => !t.ok), toClass = data.tx.filter(isToClass);
  const vu = E.verifiedUntil(data);
  const sugg = E.suggestLinks(data);
  const fraisPend = C.rows.filter((r) => r.t.type === "frais" && r.status !== "régularisé");
  const rembUnl = data.tx.filter((t) => t.type === "rembfrais" && !t.group && !t.hors);
  const ko = C.checks.filter((c) => !c.ok);
  const fraisSum = -fraisPend.reduce((s, r) => s + r.t.amount, 0), nLinks = sugg.length + rembUnl.length;
  const details = [toClass.length ? `${toClass.length} à classer` : "", nLinks ? `${nLinks} remboursement${nLinks > 1 ? "s" : ""} à rattacher` : "", fraisPend.length ? `${fraisPend.length} frais pro en attente (${eur(fraisSum)})` : ""].filter(Boolean);
  let todo = "";
  if (toCheck.length) todo = `<button class="alertline warn" type="button" data-go="check"><span class="dot warn"></span><span><b>${toCheck.length} opération${toCheck.length > 1 ? "s" : ""} à vérifier</b>${details.length ? `<span class="sub">${esc(details.join(" · "))}</span>` : ""}</span>${ic("chev")}</button>`;
  else if (nLinks || fraisPend.length) todo = `<button class="alertline warn" type="button" data-go="links"><span class="dot warn"></span><span><b>Frais et remboursements à rapprocher</b><span class="sub">${esc(details.join(" · "))}</span></span>${ic("chev")}</button>`;
  if (ko.length) { const k = ko[0], bank = E.BANK_SHORT[(data.subs[k.sub] || {}).asset] || "Compte";
    todo += `<button class="alertline bad" type="button" data-go="checks"><span class="dot bad"></span><span><b>${ko.length > 1 ? ko.length + " écarts de solde · le premier : " : "Écart de solde · "}${esc(bank)} au ${esc(dShort(k.date))}</b><span class="sub">Relevé ${esc(eur(k.solde))} · recalculé ${k.computed == null ? "—" : esc(eur(k.computed))} · écart ${k.computed == null ? "—" : esc(signed(k.computed - k.solde))}</span></span>${ic("chev")}</button>`; }
  if (!todo) todo = `<div class="alertline good"><span class="dot good"></span><span>Tout est vérifié · soldes justes au centime (${C.checks.length} relevés)</span></div>`;

  // familles et catégories de la période
  const famT = {}, catT = {};
  for (const m of ms) { for (const [k, v] of Object.entries(m.fams)) famT[k] = (famT[k] || 0) + v; for (const [k, v] of Object.entries(m.cats)) catT[k] = (catT[k] || 0) + v; }
  const famList = Object.entries(famT).filter(([, v]) => v > 0.004).sort((a, b) => b[1] - a[1]);
  const famSum = famList.reduce((s, [, v]) => s + v, 0);
  const nM = C.months.length;
  const avgCat = (c) => C.months.reduce((s, m) => s + (m.cats[c] || 0), 0) / nM;
  const catList = Object.entries(catT).filter(([, v]) => Math.abs(v) > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const cmax = Math.max(1, ...catList.map(([k, v]) => Math.max(Math.abs(v), avgCat(k))));

  main.innerHTML = `
    ${periodBar()}
    <section class="ledger" aria-label="Synthèse ${esc(label)}">
      <div><div class="k"><i style="background:var(--g-rev)"></i>Revenus réels</div><div class="v num">${esc(eur0(rev))}</div>${one ? deltaHtml(rev, pm && pm.rev, false) : `<div class="s">${esc(label)}</div>`}</div>
      <div><div class="k"><i style="background:var(--g-dep)"></i>Dépenses réelles</div><div class="v num"><span class="op">−</span>${esc(eur0(dep))}</div>${one ? deltaHtml(dep, pm && pm.dep, true) : `<div class="s">remboursements déduits</div>`}</div>
      <div><div class="k">Épargné</div><div class="v big num ${saved >= 0 ? "pos" : "neg"}">${esc((saved >= 0 ? "+" : "−") + eur0(Math.abs(saved)))}</div><div class="s">${rate == null ? "aucun revenu sur la période" : "taux d'épargne " + Math.round(rate * 100) + " %"}${epa ? " · " + esc(eur0(epa)) + " placés" : ""}</div></div>
      <div><div class="k">Trésorerie au ${esc(dShort(C.daily[lastIdx].date))}</div><div class="v num">${esc(eur0(tEnd))}</div><div class="s">${esc((tEnd - tStart >= 0 ? "+" : "−") + eur0(Math.abs(tEnd - tStart)))} sur la période</div></div>
    </section>
    <div class="todo">${todo}</div>
    ${patCard()}
    <div class="cols">
      <section class="panel pad">
        <div class="chart-head"><div><h2>Trésorerie et patrimoine</h2><div class="sub">Solde jour par jour, recalculé depuis tes opérations</div></div>
          <div class="seg" id="rangeSeg">${[["1m", "1 mois"], ["3m", "3 mois"], ["all", "Tout"]].map(([k, l]) => `<button type="button" data-r="${k}" class="${ui.range === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
        <div class="legend"><span><i style="background:var(--s-pat)"></i>Patrimoine</span><span><i style="background:var(--s-rev)"></i>Trésorerie (${esc(C.banks.map((b) => b.short).join(" + ") || "comptes courants")})</span></div>
        <div class="chart" id="lineChart"></div>
      </section>
      <section class="panel pad">
        <div class="chart-head"><div><h2>Répartition des dépenses</h2><div class="sub">Par famille, ${esc(label)}</div></div></div>
        ${famList.length ? `<div class="donut-wrap"><div class="chart" id="donut"></div><div class="famlist">${famList.map(([f, v]) => `<div class="fam-i" data-fam="${esc(f)}" role="button" tabindex="0">${`<span class="av sm" style="--fc:${famColor(f)}">${ic(E.famInfo(data, f).icon)}</span>`}<span>${esc(f)}</span><span class="v">${esc(eur0(v))}</span><span class="p">${Math.round((v / famSum) * 100)} %</span></div>`).join("")}</div></div>` : `<div class="empty">Aucune dépense.</div>`}
      </section>
    </div>
    <div class="cols2" style="margin-top:14px">
      <section class="panel pad">
        <div class="chart-head"><div><h2>Revenus, dépenses, épargne</h2><div class="sub">Par mois · virements internes, frais régularisés et remboursements neutralisés</div></div></div>
        <div class="legend"><span><i class="box" style="background:var(--g-rev)"></i>Revenus</span><span><i class="box" style="background:var(--g-dep)"></i>Dépenses</span><span><i style="background:var(--good);height:10px;width:10px;border-radius:50%"></i>Épargné du mois</span><span><i style="background:var(--s-sav)"></i>Épargne cumulée</span></div>
        <div class="chart" id="barChart"></div>
      </section>
      <section class="panel pad">
        <div class="chart-head"><div><h2>Dépenses par famille</h2><div class="sub">Mois par mois · la flèche compare au mois précédent</div></div></div>
        <div class="tablewrap">${famTable()}</div>
      </section>
    </div>
    ${monthCard()}
    <section class="panel pad" style="margin-top:14px">
      <div class="chart-head"><div><h2>Où part l'argent</h2><div class="sub">Top catégories ${esc(label)} · le trait indique ta moyenne mensuelle</div></div></div>
      <div>${catList.map(([k, v]) => { const a = avgCat(k), d = one && a ? (v - a) / a : null; return `<div class="cat2" data-cat="${esc(k)}" role="button" tabindex="0"><span class="av sm" style="--fc:${catColor(k)}">${ic(E.catInfo(data, k).icon)}</span><span class="cn">${esc(k)}</span><span class="bar"><i style="width:${Math.max(1.5, (Math.abs(v) / cmax) * 100)}%;background:${catColor(k)}"></i>${one ? `<b style="left:${(a / cmax) * 100}%"></b>` : ""}</span><span class="cv">${esc(eur0(v))}</span><span class="cd ${d == null ? "muted" : d > 0.1 ? "neg" : d < -0.1 ? "pos" : "muted"}">${d == null ? esc(eur0(v / nM)) + "/m" : (d > 0 ? "+" : "") + Math.round(d * 100) + " %"}</span></div>`; }).join("")}</div>
    </section>`;
  $$(".chip[data-p]").forEach((b) => (b.onclick = () => { ui.period = b.dataset.p; render(); }));
  $("#pMore").onclick = periodDialog;
  $$("[data-goto]").forEach((el) => { el.onclick = () => go(el.dataset.goto); el.onkeydown = (e) => { if (e.key === "Enter") el.onclick(); }; });
  $$("#rangeSeg button").forEach((b) => (b.onclick = () => { ui.range = b.dataset.r; drawLine(); $$("#rangeSeg button").forEach((x) => x.classList.toggle("on", x === b)); }));
  $$(".todo button[data-go=checks]").forEach((b) => (b.onclick = () => { ui.focusCheck = true; go("set"); }));
  $$(".todo button[data-go]:not([data-go=checks])").forEach((b) => (b.onclick = () => { const g = b.dataset.go; if (g === "toclass") { ui.f = { ...emptyFilter(), status: "toclass" }; go("ops"); } else if (g === "check") { ui.f = { ...emptyFilter(), status: "check" }; go("ops"); } else go(g); }));
  const toOps = (patch) => { ui.f = { ...emptyFilter(), month: one ? ui.period : "", ...patch }; go("ops"); };
  $$("[data-cat]").forEach((el) => { el.onclick = () => toOps({ cat: el.dataset.cat }); el.onkeydown = (e) => { if (e.key === "Enter") el.onclick(); }; });
  $$("[data-fam]").forEach((el) => { el.onclick = () => toOps({ fam: el.dataset.fam }); el.onkeydown = (e) => { if (e.key === "Enter") el.onclick(); }; });
  drawLine(); drawBars(); drawDonut(famList, famSum);
  $$("tr[data-famrow]").forEach((tr) => (tr.onclick = () => toOps({ fam: tr.dataset.famrow })));
}

function patCard() {
  const A = C.assetNow, total = A.reduce((s, a) => s + a.value, 0), fam = {};
  for (const a of A) fam[a.kind] = (fam[a.kind] || 0) + a.value;
  const first = C.daily[0], last = C.daily[C.daily.length - 1], kinds = Object.keys(E.ASSET_KIND_LABEL).filter((k) => (fam[k] || 0) > 0);
  return `<section class="panel pad entry" data-goto="pat" role="button" tabindex="0">
    <div class="entry-h"><div><div class="eyebrow">Patrimoine au ${esc(dShort(last.date))}</div><div class="entry-v num">${esc(eur0(total))}</div><div class="sub">${esc((last.patrimoine - first.patrimoine >= 0 ? "+" : "−") + eur0(Math.abs(last.patrimoine - first.patrimoine)))} depuis le ${esc(dFR(data.startDate))}</div></div><span class="go">Détail ${ic("chev")}</span></div>
    <div class="mix">${kinds.map((k) => `<i style="width:${(fam[k] / Math.max(total, 1)) * 100}%;background:var(${KIND_VAR[k]})"></i>`).join("")}</div>
    <div class="legend">${kinds.map((k) => `<span><i class="box" style="background:var(${KIND_VAR[k]})"></i>${esc(E.ASSET_KIND_LABEL[k])} <b class="num">${esc(eur0(fam[k]))}</b></span>`).join("")}</div>
  </section>`;
}
function monthCard() {
  const ms = C.months.slice(-3), old = (i) => (i < ms.length - 2 ? ` class="ph-hide"` : "");
  const sg = (v) => `<span class="${v >= 0 ? "pos" : "neg"}">${esc((v >= 0 ? "+" : "−") + eur0(Math.abs(v)))}</span>`;
  return `<section class="panel pad entry" style="margin-top:14px" data-goto="syn" role="button" tabindex="0">
    <div class="entry-h"><div><h2>Mois par mois</h2><div class="sub">Revenus, dépenses et épargne de chaque mois, détaillés par famille et catégorie</div></div><span class="go">Ouvrir ${ic("chev")}</span></div>
    <table class="ftab" style="margin-top:8px"><thead><tr><th></th>${ms.map((m, i) => `<th${old(i)}>${esc(monShort(m.month))}</th>`).join("")}</tr></thead><tbody>
      <tr><td>Revenus</td>${ms.map((m, i) => `<td${old(i)}>${esc(eur0(m.rev))}</td>`).join("")}</tr>
      <tr><td>Dépenses</td>${ms.map((m, i) => `<td${old(i)}>${esc(eur0(m.dep))}</td>`).join("")}</tr>
      <tr class="t"><td>Épargné</td>${ms.map((m, i) => `<td${old(i)}>${sg(m.saved)}</td>`).join("")}</tr></tbody></table>
  </section>`;
}
function famTable() {
  const ms = C.months.slice(-6), famsD = E.fams(data).filter((f) => f.kind === "dep" && C.months.some((m) => Math.abs(m.fams[f.name] || 0) > 0.004));
  const cell = (v, prev, cls) => {
    let arrow = "";
    if (prev != null && Math.abs(prev) > 1 && Math.abs(v - prev) / Math.abs(prev) >= 0.1) arrow = v > prev ? `<span class="dl neg">▲</span>` : `<span class="dl pos">▼</span>`;
    return `<td${cls || ""}>${Math.abs(v) < 0.5 ? `<span class="muted">–</span>` : esc(eur0(v)) + arrow}</td>`;
  };
  const avg = (f) => C.months.reduce((s, m) => s + (m.fams[f] || 0), 0) / C.months.length;
  const old = (i) => (i < ms.length - 2 ? ` class="ph-hide"` : "");
  return `<table class="ftab"><thead><tr><th>Famille</th>${ms.map((m, i) => `<th${old(i)}>${esc(monShort(m.month))}</th>`).join("")}<th>Moy.</th></tr></thead><tbody>
    ${famsD.map((f) => `<tr data-famrow="${esc(f.name)}" style="cursor:pointer"><td><span class="opcell"><span class="famdot" style="background:var(--c${f.slot})"></span>${esc(f.name)}</span></td>${ms.map((m, i) => { const all = C.months.indexOf(m); return cell(m.fams[f.name] || 0, all > 0 ? C.months[all - 1].fams[f.name] || 0 : null, old(i)); }).join("")}<td class="muted">${esc(eur0(avg(f.name)))}</td></tr>`).join("")}
    <tr class="t"><td>Total</td>${ms.map((m, i) => `<td${old(i)}>${esc(eur0(m.dep))}</td>`).join("")}<td>${esc(eur0(C.months.reduce((s, m) => s + m.dep, 0) / C.months.length))}</td></tr></tbody></table>`;
}
function drawDonut(list, total, o) {
  // o : anneau réutilisable (dépenses par famille par défaut, secteurs en Bourse)
  o = { box: "#donut", list: ".famlist", color: famColor, word: "dépensés", aria: "Répartition des dépenses par famille", pick: (f) => toOps({ fam: f }), seen: "donutSeen", ...(o || {}) };
  const box = $(o.box); if (!box) return;
  const S = 170, R = 78, r = 52, cx = S / 2, cy = S / 2;
  const svg = svgEl("svg", { viewBox: `0 0 ${S} ${S}`, role: "img", "aria-label": o.aria, class: "donut" + (ui[o.seen] ? "" : " intro"), tabindex: 0 }, box);
  if (!ui[o.seen]) setTimeout(() => svg.classList.remove("intro"), 1000);
  ui[o.seen] = true;
  const p = (rad, ang) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
  const segs = []; let a0 = -Math.PI / 2;
  for (const [f, v] of list) {
    const a1 = a0 + (v / total) * Math.PI * 2, large = a1 - a0 > Math.PI ? 1 : 0, mid = (a0 + a1) / 2;
    const [x0, y0] = p(R, a0), [x1, y1] = p(R, a1), [x2, y2] = p(r, a1), [x3, y3] = p(r, a0);
    const g = svgEl("g", { class: "dseg" }, svg);
    svgEl("path", { d: list.length === 1 ? `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0zM${cx - r} ${cy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z` : `M${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${large} 0 ${x3} ${y3}Z`, style: `fill:${o.color(f)}`, stroke: "var(--panel)", "stroke-width": 2, "fill-rule": "evenodd" }, g);
    segs.push({ f, v, a0, a1, mid, g });
    a0 = a1;
  }
  // centre : le total, ou la famille sous le doigt
  const t0 = svgEl("text", { x: cx, y: cy - 20, "text-anchor": "middle", class: "dc-n" }, svg);
  const t1 = svgEl("text", { x: cx, y: cy + 2, "text-anchor": "middle", class: "dc-v" }, svg);
  const t2 = svgEl("text", { x: cx, y: cy + 19, "text-anchor": "middle", class: "dc-s" }, svg);
  const rows = $$(o.list + " .fam-i");
  let cur = -1, anim = 0;
  const count = (to) => { cancelAnimationFrame(anim); const from = parseFloat(t1.dataset.v || to) || 0, t0s = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0s) / 220), e = 1 - Math.pow(1 - k, 3); t1.textContent = eur0(from + (to - from) * e); if (k < 1) anim = requestAnimationFrame(step); else t1.dataset.v = to; }; anim = requestAnimationFrame(step); };
  const show = (i) => {
    if (i === cur) return; cur = i;
    segs.forEach((s, k) => { const on = k === i, d = on ? 7 : 0; s.g.style.transform = `translate(${Math.cos(s.mid) * d}px, ${Math.sin(s.mid) * d}px)`; s.g.classList.toggle("dim", i >= 0 && !on); });
    rows.forEach((row, k) => row.classList.toggle("on", k === i));
    if (i < 0) { t0.textContent = ""; count(total); t2.textContent = o.word; return; }
    const s = segs[i]; t0.textContent = s.f.length > 18 ? s.f.slice(0, 17) + "…" : s.f; count(s.v); t2.textContent = Math.round((s.v / total) * 100) + " % · voir ›";
    buzz();
  };
  t1.textContent = eur0(total); t1.dataset.v = total; t2.textContent = o.word;
  // l'angle du doigt autour du centre désigne la famille : on peut tourner autour du cercle
  const at = (e) => {
    const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * S - cx, y = ((e.clientY - b.top) / b.height) * S - cy;
    if (Math.hypot(x, y) < r * 0.55) return "center";
    let a = Math.atan2(y, x); if (a < -Math.PI / 2) a += Math.PI * 2;
    return segs.findIndex((s) => a >= s.a0 && a < s.a1);
  };
  let down = null;
  svg.addEventListener("pointerdown", (e) => { const k = at(e); down = { k, x: e.clientX, y: e.clientY, moved: false }; if (e.pointerType !== "mouse") svg.setPointerCapture(e.pointerId); if (k !== "center") show(k); });
  svg.addEventListener("pointermove", (e) => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true;
    if (e.pointerType === "mouse" || down) { const k = at(e); if (k !== "center") show(k); }
  });
  svg.addEventListener("pointerup", (e) => {
    const k = at(e);
    if (down && !down.moved && k === "center" && cur >= 0) o.pick(segs[cur].f);
    else if (down && !down.moved && e.pointerType === "mouse" && k !== "center" && k === cur) o.pick(segs[cur].f);
    down = null;
  });
  svg.addEventListener("pointercancel", () => (down = null));
  svg.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(-1); });
  svg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); show((cur + 1) % segs.length); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); show((cur - 1 + segs.length) % segs.length); }
    else if (e.key === "Enter" && cur >= 0) o.pick(segs[cur].f);
    else if (e.key === "Escape") show(-1);
  });
  rows.forEach((row, k) => row.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(k); }));
  const fl = $(o.list); if (fl) fl.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(-1); });
}
function drawFamBars() {
  const box = $("#famBars"); if (!box) return; box.innerHTML = "";
  const famsD = E.fams(data).filter((f) => f.kind === "dep" && C.months.some((m) => (m.fams[f.name] || 0) > 0.004));
  const ms = C.months, W = Math.max(300, box.clientWidth || 520), H = 230, L = 50, R = 8, T = 10, B = 26;
  const tot = ms.map((m) => famsD.reduce((s, f) => s + Math.max(0, m.fams[f.name] || 0), 0));
  const ticks = niceTicks(0, Math.max(1, ...tot), 4), y1 = ticks[ticks.length - 1], sy = (v) => T + (1 - v / y1) * (H - T - B);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Dépenses par famille et par mois" }, box);
  for (const t of ticks) { svgEl("line", { x1: L, x2: W - R, y1: sy(t), y2: sy(t), stroke: t === 0 ? "var(--ink3)" : "var(--grid)" }, svg); svgEl("text", { x: L - 8, y: sy(t) + 4, "text-anchor": "end" }, svg).textContent = kfmt(t); }
  const gw = (W - L - R) / ms.length, bw = Math.min(46, gw * 0.55);
  const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; box.appendChild(tip);
  ms.forEach((m, i) => {
    const x = L + gw * i + (gw - bw) / 2; let acc = 0;
    const segs = famsD.map((f) => [f, Math.max(0, m.fams[f.name] || 0)]).filter(([, v]) => v > 0);
    segs.forEach(([f, v], k) => {
      const yTop = sy(acc + v), h = sy(acc) - yTop; acc += v;
      if (h < 0.5) return;
      const last = k === segs.length - 1, rr = last ? Math.min(4, h) : 0;
      svgEl("path", { d: `M${x} ${yTop + h} V${yTop + rr} ${rr ? `Q${x} ${yTop} ${x + rr} ${yTop}` : ""} H${x + bw - rr} ${rr ? `Q${x + bw} ${yTop} ${x + bw} ${yTop + rr}` : ""} V${yTop + h} Z`, fill: `var(--c${f.slot})`, stroke: "var(--panel)", "stroke-width": 1.5 }, svg);
    });
    svgEl("text", { x: x + bw / 2, y: H - 6, "text-anchor": "middle" }, svg).textContent = monShort(m.month);
    const hit = svgEl("rect", { x: L + gw * i, y: T, width: gw, height: H - T - B, fill: "transparent", tabindex: 0 }, svg);
    const show = () => {
      tip.innerHTML = `<div class="d">${esc(monFR(m.month))} · ${esc(eur0(tot[i]))}</div>` + segs.slice().reverse().map(([f, v]) => `<div class="l"><b>${esc(eur0(v))}</b><span><i style="background:var(--c${f.slot})"></i>${esc(f.name)}</span></div>`).join("");
      tip.hidden = false; const bwid = box.clientWidth, px = ((L + gw * i + gw) / W) * bwid;
      tip.style.left = (px + tip.offsetWidth > bwid ? Math.max(0, ((L + gw * i) / W) * bwid - tip.offsetWidth) : px) + "px"; tip.style.top = "4px";
    };
    hit.addEventListener("pointerenter", show); hit.addEventListener("focus", show);
    hit.addEventListener("pointerleave", () => (tip.hidden = true)); hit.addEventListener("blur", () => (tip.hidden = true));
  });
}

/* ---------------------------------------------------------------- synthèse (tableau dépliable) */
function renderSyn(main) {
  const ms = C.months, nM = ms.length;
  const eom = (m) => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10); };
  const dayVal = (iso, k) => { let v = null; for (const d of C.daily) { if (d.date <= iso) v = d[k]; else break; } return v || 0; };
  const byCat = {}, byCatRev = {};
  for (const r of C.rows) {
    if (r.dep) { (byCat[r.cat] = byCat[r.cat] || []).push(r); }
    if (r.rev) { (byCatRev[r.cat] = byCatRev[r.cat] || []).push(r); }
  }
  const curM = todayISO().slice(0, 7);
  if (!ms.some((m) => m.month === ui.synM)) ui.synM = (ms.find((m) => m.month === curM) || ms[nM - 1] || {}).month;
  const sel = ms.findIndex((m) => m.month === ui.synM), hid = (i) => (i === sel ? "" : " ph-hide");
  const cells = (vals, cls) => vals.map((v, i) => `<td class="${Math.abs(v) < 0.005 ? "z" : ""} ${ms[i] && ms[i].month === curM ? "cur" : ""} ${cls || ""}${hid(i)}">${Math.abs(v) < 0.005 ? "–" : esc(eur0(v))}</td>`).join("");
  const tot = (vals) => vals.reduce((s, v) => s + v, 0);
  const rowVals = (vals, extra) => cells(vals) + `<td class="ph-hide"><b>${esc(eur0(tot(vals)))}</b></td><td>${esc(eur0(tot(vals) / nM))}</td>` + (extra || "");
  const open = (k) => ui.synAll || ui.synOpen.has(k);
  const opRows = (list, key, isRev) => !open(key) ? "" : list.slice().sort((a, b) => (a.t.date < b.t.date ? -1 : 1)).map((r) => `<tr class="op${r.month === ui.synM ? "" : " ph-hide"}" data-op="${r.t.id}"><td><span class="lab">${esc(dShort(r.t.date))} · ${esc(r.t.label)}${r.t.group ? ` <span class="tag link">lié</span>` : ""}</span></td>${ms.map((m, i) => `<td class="${hid(i)}">${m.month === r.month ? esc(eur(isRev ? r.rev : r.dep)) : ""}</td>`).join("")}<td class="ph-hide"></td><td></td></tr>`).join("");
  let html = "";
  // revenus
  const revCats = [...new Set(ms.flatMap((m) => Object.keys(m.revCats)))].sort((a, b) => a.localeCompare(b, "fr"));
  html += `<tr class="sec"><td>Revenus</td>${ms.map((m, i) => `<td class="${hid(i)}"></td>`).join("")}<td class="ph-hide"></td><td></td></tr>`;
  for (const c of revCats) { const k = "r:" + c; html += `<tr class="scat ${open(k) ? "open" : ""}" data-k="${esc(k)}"><td><span class="lab"><span class="chev">${ic("chev")}</span>${esc(c)}</span></td>${rowVals(ms.map((m) => m.revCats[c] || 0))}</tr>` + opRows(byCatRev[c] || [], k, true); }
  html += `<tr class="tot"><td>Total revenus</td>${rowVals(ms.map((m) => m.rev))}</tr>`;
  // dépenses
  html += `<tr class="sec"><td>Dépenses réelles</td>${ms.map((m, i) => `<td class="${hid(i)}"></td>`).join("")}<td class="ph-hide"></td><td></td></tr>`;
  for (const f of E.fams(data).filter((x) => x.kind === "dep")) {
    const catsF = E.cats(data).filter((c) => c.family === f.name).map((c) => c.name).filter((c) => ms.some((m) => Math.abs(m.cats[c] || 0) > 0.004)).sort((a, b) => a.localeCompare(b, "fr"));
    if (!catsF.length) continue;
    const kf = "f:" + f.name;
    html += `<tr class="fam ${open(kf) ? "open" : ""}" data-k="${esc(kf)}"><td><span class="lab"><span class="chev">${ic("chev")}</span><span class="av sm" style="--fc:var(--c${f.slot})">${ic(f.icon)}</span>${esc(f.name)}</span></td>${rowVals(ms.map((m) => m.fams[f.name] || 0))}</tr>`;
    if (open(kf)) for (const c of catsF) { const k = "c:" + c; html += `<tr class="scat ${open(k) ? "open" : ""}" data-k="${esc(k)}"><td><span class="lab"><span class="chev">${ic("chev")}</span>${esc(c)}</span></td>${rowVals(ms.map((m) => m.cats[c] || 0))}</tr>` + opRows(byCat[c] || [], k, false); }
  }
  html += `<tr class="tot"><td>Total dépenses</td>${rowVals(ms.map((m) => m.dep))}</tr>`;
  html += `<tr class="res"><td>Épargné (revenus − dépenses)</td>${rowVals(ms.map((m) => m.saved))}</tr>`;

  const totRev = tot(ms.map((m) => m.rev)), totSav = tot(ms.map((m) => m.saved));
  const sumRow = (label, vals, fmt, cls) => `<tr class="${cls || ""}"><td>${label}</td>${vals.map((v, i) => `<td class="${ms[i] && ms[i].month === curM ? "cur" : ""}${i < nM ? hid(i) : i === nM ? " ph-hide" : ""}">${fmt(v)}</td>`).join("")}</tr>`;
  const money = (v) => (v == null ? "–" : esc(eur0(v)));
  const pct = (v) => (v == null ? "–" : Math.round(v * 100) + " %");
  const sgn = (v) => `<span class="${v >= 0 ? "pos" : "neg"}">${esc((v >= 0 ? "+" : "−") + eur0(Math.abs(v)))}</span>`;
  const summary = `<table class="sumgrid"><thead><tr><th></th>${ms.map((m, i) => `<th class="${hid(i)}">${esc(monShort(m.month))} ${m.month.slice(2, 4)}</th>`).join("")}<th class="ph-hide">Total</th><th>Moy. / mois</th></tr></thead><tbody>
    ${sumRow("Revenus réels", [...ms.map((m) => m.rev), totRev, totRev / nM], money)}
    ${sumRow("Dépenses réelles", [...ms.map((m) => m.dep), tot(ms.map((m) => m.dep)), tot(ms.map((m) => m.dep)) / nM], money)}
    ${sumRow("Épargné", [...ms.map((m) => m.saved), totSav, totSav / nM], sgn, "big")}
    ${sumRow("Taux d'épargne", [...ms.map((m) => m.rate), totRev > 0 ? totSav / totRev : null, null], pct)}
    ${sumRow("Mis de côté (livrets, PEA…)", [...ms.map((m) => m.epa), tot(ms.map((m) => m.epa)), tot(ms.map((m) => m.epa)) / nM], money)}
    ${sumRow("Trésorerie fin de mois", [...ms.map((m) => dayVal(eom(m.month), "treso")), null, null], money)}
    ${sumRow("Patrimoine fin de mois", [...ms.map((m) => dayVal(eom(m.month), "patrimoine")), null, null], money)}
  </tbody></table>`;
  main.innerHTML = `
    ${subHead("Mois par mois", "Revenus, dépenses et épargne de chaque mois · depuis le " + esc(dFR(data.startDate)))}
    <div class="pbar phone-only" id="synMonths">${ms.slice().reverse().map((m) => `<button class="chip ${m.month === ui.synM ? "on" : ""}" data-sm="${m.month}" type="button">${esc(monFR(m.month))}</button>`).join("")}</div>
    <div class="panel tablewrap" style="margin-bottom:22px">${summary}</div>
    <div class="optbar"><div class="ttl" style="margin-right:auto"><h2>Le détail</h2>${IBTN}</div>
      <button class="btn small" id="synAll" type="button">${ui.synAll ? "Tout replier" : "Tout déplier"}</button></div>
    <p class="sub infotxt" hidden style="margin:-4px 0 12px">Clique sur une famille pour voir ses catégories, puis sur une catégorie pour voir ses opérations. Une opération ouvre son détail.</p>
    <div class="panel tablewrap">
      <table class="syn"><thead><tr><th>Intitulés</th>${ms.map((m, i) => `<th class="${hid(i)}">${esc(monShort(m.month))} ${m.month.slice(2, 4)}</th>`).join("")}<th class="ph-hide">Total</th><th>Moy. / mois</th></tr></thead><tbody>${html}</tbody></table>
    </div>`;
  $$("#synMonths .chip").forEach((b) => (b.onclick = () => { ui.synM = b.dataset.sm; const y = window.scrollY; renderSyn(main); window.scrollTo({ top: y }); }));
  $("#synAll").onclick = () => { ui.synAll = !ui.synAll; if (!ui.synAll) ui.synOpen = new Set(); renderSyn(main); };
  main.querySelector("table.syn tbody").addEventListener("click", (e) => {
    const op = e.target.closest("tr.op");
    if (op) { const t = data.tx.find((x) => x.id === op.dataset.op); ui.f = { ...emptyFilter(), q: t.label }; ui.open = t.id; ui.view = "ops"; render(); return; }
    const tr = e.target.closest("tr[data-k]"); if (!tr) return;
    const k = tr.dataset.k;
    if (ui.synAll) { ui.synAll = false; ui.synOpen = new Set(E.fams(data).map((f) => "f:" + f.name)); }
    ui.synOpen.has(k) ? ui.synOpen.delete(k) : ui.synOpen.add(k);
    const y = window.scrollY; renderSyn(main); window.scrollTo({ top: y });
  });
}

/* ---------------------------------------------------------------- logos des banques */
// logo pris sur le site de la banque ; à défaut, ses initiales sur sa couleur
function bankAv(name, size) {
  const b = E.bankInfo(name); if (!b) return "";
  const mono = `<span class="mono">${esc(b.mono)}</span>`;
  // logo en 64 px ; une icône trop petite (ou l'icône par défaut du service) cède la place aux initiales
  const inner = b.domain ? `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(b.domain)}&sz=64" alt="" loading="lazy" onload="if(this.naturalWidth<24)this.onerror()" onerror="this.onerror=null;this.replaceWith(document.createRange().createContextualFragment(this.dataset.f))" data-f='${mono.replace(/'/g, "&#39;")}'>` : mono;
  return `<span class="bkav${size ? " " + size : ""}" style="--fc:${b.color || "var(--ink3)"}" title="${esc(b.name)}" role="img" aria-label="${esc(b.name)}">${inner}</span>`;
}
const bankOfAsset = (id) => ((data.assets.find((a) => a.id === id) || {}).bank) || E.BANKS[id] || "";
const bankCell = (bank) => (bank ? `<span class="bkcell">${bankAv(bank)}<span>${esc((E.bankInfo(bank) || {}).known ? E.bankInfo(bank).name : bank)}</span></span>` : `<span class="muted">–</span>`);

/* ---------------------------------------------------------------- opérations */
const accShort = (t) => E.BANK_SHORT[t.asset] || t.asset;
const accChip = (t) => (E.bankInfo(bankOfAsset(t.asset)) ? bankAv(bankOfAsset(t.asset), "xs") : `<span class="acct">${esc(accShort(t))}</span>`);
function rowStatus(r) {
  const t = r.t;
  if (t.type === "interne") return `<span class="tag link">entre mes comptes</span>`;
  if (t.type === "epargne") return `<span class="tag link">mis de côté${t.cp ? " · " + esc((data.assets.find((a) => a.id === t.cp) || {}).name || "") : ""}</span>`;
  if (t.hors) return `<span class="tag good">frais d'avant le suivi</span>`;
  if (r.status === "régularisé") return `<span class="tag good">✓ régularisé</span>`;
  if (t.type === "frais") return `<span class="tag warn">${esc(r.status)}</span>`;
  if (t.type === "rembfrais" && !t.group) return `<span class="tag warn">à rapprocher</span>`;
  if (t.group) { const g = C.groups[t.group]; return `<span class="tag link">lié · ${t.amount < 0 ? "reste " + esc(eur(g.net)) : "déduit de " + esc(monShort(g.month))}</span>`; }
  if (t.how === "à demander") return `<span class="tag warn">toujours demander</span>`;
  if (t.how === "appris" && !t.ok) return `<span class="tag learn">appris</span>`;
  return "";
}
function filteredRows() {
  const f = ui.f, q = f.q.trim().toLowerCase();
  const srcs = f.srcs ? new Set(f.srcs) : null;
  return C.rows.filter((r) => {
    const t = r.t;
    if (srcs && !srcs.has(t.src)) return false;
    if (f.month && r.month !== f.month && t.date.slice(0, 7) !== f.month) return false;
    if (f.acct && t.asset !== f.acct) return false;
    if (f.status === "check" && t.ok) return false;
    if (f.status === "ok" && !t.ok) return false;
    if (f.status === "toclass" && !isToClass(t)) return false;
    if (f.type && t.type !== f.type) return false;
    if (f.cat && r.cat !== f.cat) return false;
    if (f.fam && r.fam !== f.fam) return false;
    if (f.from && t.date <= f.from) return false;
    if (f.to && t.date > f.to) return false;
    if (q && !(t.label + " " + t.raw + " " + t.note + " " + Math.abs(t.amount).toFixed(2).replace(".", ",")).toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => (a.t.date < b.t.date ? 1 : a.t.date > b.t.date ? -1 : 0));
}
function optList(list, sel) { return list.map((o) => `<option value="${esc(o.v)}"${o.v === sel ? " selected" : ""}>${esc(o.l)}</option>`).join(""); }
const typeOpts = E.TYPES.map((t) => ({ v: t.id, l: t.label }));
function catOpts(sel, withEmpty) {
  const fr = (a, b) => a.localeCompare(b, "fr");
  const families = E.fams(data).slice().sort((a, b) => fr(a.name, b.name));
  let h = withEmpty ? `<option value="">${esc(withEmpty)}</option>` : "";
  h += `<option value="${esc(E.UNCLASSED)}"${sel === E.UNCLASSED ? " selected" : ""}>${esc(E.UNCLASSED)}</option>`;
  for (const f of families) {
    const cs = E.cats(data).filter((c) => c.family === f.name && c.name !== E.UNCLASSED).map((c) => c.name).sort(fr);
    if (!cs.length) continue;
    h += `<optgroup label="${esc(f.name)}">` + cs.map((c) => `<option value="${esc(c)}"${c === sel ? " selected" : ""}>${esc(c)}</option>`).join("") + `</optgroup>`;
  }
  if (sel && !E.knownCat(data, sel)) h += `<option selected>${esc(sel)}</option>`;
  return h;
}

function renderOps(main) {
  const rows = filteredRows();
  const f = ui.f;
  const total = rows.reduce((s, r) => s + r.dep, 0);
  const nAll = data.tx.length, nOk = data.tx.filter((t) => t.ok).length, vu = E.verifiedUntil(data);
  const shownUnchecked = rows.filter((r) => !r.t.ok).length;
  const nF = ["status", "month", "acct", "type", "cat"].filter((k) => f[k]).length;
  const srcLabel = f.srcs ? (() => { const imps = data.imports.filter((i) => f.srcs.includes(i.id)); return imps.length === 1 ? `import « ${imps[0].file} »` : `${imps.length} imports`; })() : "";
  main.innerHTML = `
    ${opsTabs()}
    <div class="vstrip"><span>${nOk === nAll ? `<span class="st ok">${ic("check")} Tout est vérifié</span>` : `<b>${nAll - nOk}</b> opération${nAll - nOk > 1 ? "s" : ""} à vérifier${vu ? ` · tout est vérifié jusqu'au <b>${esc(dFR(vu))}</b>` : ""}`}</span>
      <span class="prog" aria-hidden="true"><i style="width:${nAll ? (nOk / nAll) * 100 : 0}%"></i></span><span class="muted num">${nOk}/${nAll}</span>
      ${shownUnchecked ? `<button class="btn small" id="valShown" type="button">${ic("check")} Valider les ${shownUnchecked} affichées</button>` : ""}</div>
    ${f.srcs ? `<div class="vstrip" style="background:var(--accent-soft);border-color:transparent"><span>Opérations ajoutées par ${esc(srcLabel)}</span><button class="btn small" id="clrSrc" type="button">Voir toutes les opérations</button></div>` : ""}
    <div class="filters">
      <input type="search" id="fq" placeholder="Rechercher un libellé, un montant…" value="${esc(f.q)}" aria-label="Rechercher">
      <button class="btn small ftoggle${nF ? " on" : ""}" id="fToggle" type="button" aria-expanded="${!!ui.fOpen}">Filtres${nF ? " · " + nF : ""}</button>
      <div class="fsel${ui.fOpen ? " open" : ""}" id="fsel"><select id="fs" aria-label="Statut">${optList([{ v: "", l: "Toutes" }, { v: "check", l: "À vérifier" }, { v: "ok", l: "Vérifiées" }, { v: "toclass", l: "À classer" }], f.status)}</select>
      <select id="fm" aria-label="Mois"><option value="">Tous les mois</option>${C.months.map((m) => `<option value="${m.month}"${f.month === m.month ? " selected" : ""}>${esc(monFR(m.month))}</option>`).join("")}</select>
      <select id="fa" aria-label="Compte"><option value="">Tous les comptes</option>${C.banks.map((b) => `<option value="${esc(b.id)}"${f.acct === b.id ? " selected" : ""}>${esc(b.name)}</option>`).join("")}</select>
      <select id="ft" aria-label="Type"><option value="">Tous les types</option>${optList(typeOpts, f.type)}</select>
      <select id="fc" aria-label="Catégorie">${catOpts(f.cat, "Toutes les catégories")}</select></div>
      ${f.fam ? `<button class="chip on" id="clrFam" type="button">${esc(f.fam)} ✕</button>` : ""}
      ${f.from || f.to ? `<button class="chip on" id="clrRange" type="button">${f.from ? "après le " + esc(dShort(f.from)) : ""}${f.from && f.to ? " · " : ""}${f.to ? "jusqu'au " + esc(dShort(f.to)) : ""} ✕</button>` : ""}
      <span class="sp"></span><span class="muted num">${rows.length} opération${rows.length > 1 ? "s" : ""}${total ? " · dépenses réelles " + esc(eur(total)) : ""}</span>
    </div>
    <div class="panel tablewrap">
      <table class="ops"><thead><tr><th style="width:38px" title="Vérifiée">✓</th><th>Date</th><th>Libellé</th><th style="text-align:right">Montant</th><th>Catégorie</th><th>Type</th></tr></thead>
      <tbody id="opsBody">${opRowsHtml(rows.slice(0, ui.limit), vu)}</tbody></table>
      ${rows.length ? "" : `<div class="empty">Aucune opération avec ces filtres.</div>`}
      ${rows.length > ui.limit ? `<div class="more"><button class="btn" id="moreBtn" type="button">Afficher ${Math.min(250, rows.length - ui.limit)} de plus</button></div>` : ""}
    </div>`;
  const upd = () => { ui.f = { ...ui.f, q: $("#fq").value, status: $("#fs").value, month: $("#fm").value, acct: $("#fa").value, type: $("#ft").value, cat: $("#fc").value }; ui.limit = 250; ui.open = null; const pos = $("#fq").selectionStart; renderOps(main); if (ui._typing) { $("#fq").focus(); $("#fq").setSelectionRange(pos, pos); } };
  $("#fq").oninput = () => { ui._typing = true; clearTimeout(ui._qt); ui._qt = setTimeout(upd, 180); };
  ["#fs", "#fm", "#fa", "#ft", "#fc"].forEach((s) => ($(s).onchange = () => { ui._typing = false; upd(); }));
  const cf = $("#clrFam"); if (cf) cf.onclick = () => { ui.f.fam = ""; renderOps(main); };
  const cr = $("#clrRange"); if (cr) cr.onclick = () => { ui.f.from = ""; ui.f.to = ""; renderOps(main); };
  const cs = $("#clrSrc"); if (cs) cs.onclick = () => { ui.f.srcs = null; renderOps(main); };
  const vs = $("#valShown"); if (vs) vs.onclick = () => {
    const ids = rows.filter((r) => !r.t.ok).map((r) => r.t.id);
    dialog("Valider " + ids.length + " opérations ?", `<p>Elles seront marquées comme vérifiées. Leur catégorie ne changera plus quand tu classeras des opérations semblables plus tard.</p>`, [{ label: "Annuler" }, { label: "Valider", primary: true, fn: () => { E.validate(data, ids, true); after(ids.length + " opérations vérifiées."); } }]);
  };
  $("#fToggle").onclick = () => { ui.fOpen = !ui.fOpen; $("#fsel").classList.toggle("open", ui.fOpen); $("#fToggle").setAttribute("aria-expanded", ui.fOpen); };
  const mb = $("#moreBtn"); if (mb) mb.onclick = () => { ui.limit += 250; renderOps(main); };
  bindOpRows($("#opsBody"));
  if (ui.open) { const el = $(`tr[data-id="${ui.open}"]`); if (el && ui._scrollTo) { el.scrollIntoView({ block: "center" }); ui._scrollTo = false; } }
}
function opRowsHtml(rows, vu) {
  let h = "", marked = false;
  for (const r of rows) {
    if (vu && !marked && r.t.date <= vu) { h += `<tr class="mark"><td colspan="6">${ic("check")} Tout est vérifié à partir d'ici (jusqu'au ${esc(dFR(vu))})</td></tr>`; marked = true; }
    h += opRow(r);
  }
  return h;
}
function opRow(r) {
  const t = r.t, neutral = t.type === "interne" || r.status === "régularisé" || t.hors;
  const toClass = isToClass(t);
  return `<tr class="main${neutral ? " neutral" : ""}${toClass ? " toclass" : ""}${t.ok ? "" : " unverified"}" data-id="${t.id}">
    <td><button class="vbtn ${t.ok ? "on" : ""}" data-val="${t.id}" type="button" title="${t.ok ? "Vérifiée · cliquer pour remettre à vérifier" : "Marquer comme vérifiée"}" aria-pressed="${t.ok}">${ic("check")}</button></td>
    <td class="date num">${esc(dShort(t.date))}</td>
    <td style="min-width:0"><div class="opcell">${avatar(t, r.cat)}<div class="tx">${accChip(t)} <span class="lbl">${esc(t.label)}</span><span class="dsk">${rowStatus(r)}${t.note ? `<div class="sub">${esc(t.note)}</div>` : ""}</span><div class="phsub">${esc(dShort(t.date))} · ${accChip(t)} · <span class="${toClass ? "flagtxt" : ""}">${esc(toClass ? "À classer" : r.cat || t.cat || "")}</span>${rowStatus(r)}</div></div></div></td>
    <td class="amt ${t.amount > 0 ? "in" : ""}">${esc(signed(t.amount))}</td>
    <td><select class="csel${toClass ? " flag" : ""}" aria-label="Catégorie">${catOpts(t.cat)}</select></td>
    <td><select class="tsel" aria-label="Type">${optList(typeOpts, t.type)}</select></td>
  </tr>${ui.open === t.id ? detailRow(r) : ""}`;
}
function detailRow(r) {
  const t = r.t;
  const g = t.group ? C.groups[t.group] : null;
  const rule = data.rules[t.key] || {};
  // un compte clôturé ne se propose plus, sauf pour les opérations d'avant sa clôture
  const assetsOpts = data.assets.filter((a) => !a.fromStatements && (!a.closed || t.date <= a.closed || a.id === t.cp)).map((a) => ({ v: a.id, l: a.name + (a.bank && !a.name.includes(a.bank) ? " · " + a.bank : "") }));
  const cands = g ? [] : E.linkCandidates(data, t).slice(0, 25);
  const linkBlock = g ? `<div class="field"><span>Rapprochement</span>
      <div class="raw" style="font-family:var(--font)">${g.members.map((m) => `${esc(dFR(m.date))} · ${esc(m.label)} · <b class="num">${esc(signed(m.amount))}</b>`).join("<br>")}<br><b>${g.frais ? (g.settled ? "Régularisé : neutre dans tes comptes" : "Reste à rembourser " + esc(eur(g.net))) : "Reste à ta charge " + esc(eur(g.net)) + " (" + esc(g.cat) + ", " + esc(monFR(g.month).toLowerCase()) + ")"}</b></div>
      <div class="row"><button class="btn small" data-act="unlink" type="button">Retirer du rapprochement</button></div></div>`
    : (t.type === "revenu" || t.type === "interne" || t.type === "epargne") ? `<div class="field"><span>Rapprochement</span><div class="muted">Les revenus, virements entre tes comptes et placements ne se rapprochent pas.</div></div>`
    : `<div class="field"><span>${t.amount > 0 ? "Ce remboursement correspond à…" : "Remboursé (en partie) par…"}</span>
      <div class="cands" id="cands">${cands.map((c) => `<label class="cand"><input type="checkbox" value="${c.t.id}"${ui.linkSel.has(c.t.id) ? " checked" : ""}><span class="muted num">${esc(dShort(c.t.date))}</span><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.t.label)}${c.hint ? ` <span class="tag learn">${esc(c.hint)}</span>` : ""}</span><span class="amt ${c.t.amount > 0 ? "pos" : ""}">${esc(signed(c.t.amount))}</span></label>`).join("") || `<div class="muted" style="padding:6px">Rien à rattacher dans les 60 jours : seuls les ${t.amount > 0 ? "dépenses et frais" : "remboursements reçus"} pas encore rapprochés sont proposés.</div>`}</div>
      ${cands.length ? `<div class="row"><button class="btn small primary" data-act="link" type="button">Lier la sélection</button><span class="muted" id="linkSum"></span></div>` : ""}</div>`;
  return `<tr class="detail" data-for="${t.id}"><td colspan="6"><div class="phcat"><label class="field">Catégorie<select data-k="cat">${catOpts(t.cat)}</select></label><label class="field">Type<select data-k="type">${optList(typeOpts, t.type)}</select></label></div><div class="detail-grid">
    <div class="field"><label class="field">Libellé affiché<input data-k="label" value="${esc(t.label)}"></label>
      <label class="field">Note<input data-k="note" value="${esc(t.note || "")}" placeholder="Ex. place de match remboursée par un ami"></label>
      ${t.type === "epargne" ? `<label class="field">Vers quel placement ?<select data-k="cp"><option value="">— choisir —</option>${optList(assetsOpts, t.cp || "")}<option value="__new">+ Nouveau compte…</option></select></label>` : ""}
      <label class="check" title="Les prochaines opérations de ce marchand arriveront « À classer », sans proposition automatique."><input type="checkbox" id="askRule"${rule.ask ? " checked" : ""}> Toujours me demander pour « ${esc(t.label.slice(0, 28))} »</label>
      ${t.type === "rembfrais" && !t.group ? `<label class="check"><input type="checkbox" id="horsChk"${t.hors ? " checked" : ""}> Frais d'avant le début du suivi (ne pas rapprocher)</label>` : ""}</div>
    <div class="field"><span>Texte de la banque · ${esc((data.subs[t.sub] || {}).label || "")}</span><div class="raw">${esc(t.raw)}</div>
      <span class="muted">Opération du ${esc(dFR(t.date))}${t.vdate && t.vdate !== t.date ? ", valeur " + esc(dFR(t.vdate)) : ""} · comptée en ${esc(monFR(r.month).toLowerCase())} · ${t.ok ? "vérifiée" : "à vérifier"}${t.how === "appris" ? " · classée d'après tes choix précédents" : t.how === "règle" ? " · classée automatiquement" : ""}</span></div>
    ${linkBlock}
  </div></td></tr>`;
}
function bindOpRows(body) {
  body.addEventListener("click", (e) => {
    const vb = e.target.closest("button[data-val]");
    if (vb) { const t = data.tx.find((x) => x.id === vb.dataset.val); E.validate(data, [t.id], !t.ok); if (t.ok && ui.open === t.id) ui.open = null; recompute(); markDirty(); refreshOps(); return; }
    const b = e.target.closest("button[data-act]");
    if (b) {
      const id = b.closest("tr.detail").dataset.for;
      if (b.dataset.act === "unlink") { E.unlink(data, id); after("Rapprochement retiré."); }
      if (b.dataset.act === "link") {
        if (!ui.linkSel.size) return toast("Coche au moins une opération.");
        E.link(data, [id, ...ui.linkSel]); ui.linkSel = new Set(); ui.open = null;
        const t = data.tx.find((x) => x.id === id); E.validate(data, data.tx.filter((x) => x.group === t.group).map((x) => x.id), true);
        recompute(); const g = C.groups[t.group];
        after(g.frais ? (g.settled ? "Frais régularisés : ils sortent de tes dépenses." : "Lié. Reste " + eur(g.net) + " à te faire rembourser.") : "Lié. Dépense nette : " + eur(g.net) + " en " + g.cat + ".");
      }
      return;
    }
    if (e.target.closest("select,input,button,label,a")) return;
    const tr = e.target.closest("tr.main"); if (!tr) return;
    ui.open = ui.open === tr.dataset.id ? null : tr.dataset.id; ui.linkSel = new Set();
    refreshOps();
  });
  body.addEventListener("change", (e) => {
    const tr = e.target.closest("tr.main");
    if (tr && e.target.classList.contains("csel")) return applyEdit(tr.dataset.id, { cat: e.target.value });
    if (tr && e.target.classList.contains("tsel")) return applyEdit(tr.dataset.id, { type: e.target.value });
    const dt = e.target.closest("tr.detail"); if (!dt) return;
    const id = dt.dataset.for, t = data.tx.find((x) => x.id === id);
    if (e.target.id === "askRule") { E.setAsk(data, t.key, e.target.checked, t.label); recompute(); markDirty(); toast(e.target.checked ? `Les prochaines opérations « ${t.label} » arriveront à classer, sans proposition.` : `Ardoise reprendra tes choix pour « ${t.label} ».`); refreshOps(); return; }
    if (e.target.id === "horsChk") { E.setTx(data, id, { hors: e.target.checked }, { learn: false }); after(e.target.checked ? "Noté : remboursement de frais antérieurs au suivi, neutre." : "Remis à rapprocher."); return; }
    if (e.target.dataset.k === "cp" && e.target.value === "__new") { e.target.value = t0cp(id); return assetDialog(null, (aid) => applyEdit(id, { cp: aid })); }
    if (e.target.dataset.k) { const k = e.target.dataset.k; return applyEdit(id, { [k]: e.target.value || (k === "cp" ? null : "") }, k === "note"); }
    if (e.target.closest("#cands")) { ui.linkSel = new Set($$("#cands input:checked").map((i) => i.value)); updLinkSum(id); }
  });
}
function updLinkSum(id) {
  const t = data.tx.find((x) => x.id === id); const el = $("#linkSum"); if (!el) return;
  const sel = [...ui.linkSel].map((i) => data.tx.find((x) => x.id === i)).filter(Boolean);
  if (!sel.length) { el.textContent = ""; return; }
  const all = [t, ...sel]; const out = -all.filter((x) => x.amount < 0).reduce((s, x) => s + x.amount, 0), back = all.filter((x) => x.amount > 0).reduce((s, x) => s + x.amount, 0);
  el.textContent = `Dépensé ${eur(out)} · remboursé ${eur(back)} · reste ${eur(out - back)}`;
}
function refreshOps() { if (ui.view === "ops") { const y = window.scrollY; renderOps($("#main")); window.scrollTo({ top: y }); } else render(); }
function applyEdit(id, patch, quiet) {
  const t = data.tx.find((x) => x.id === id);
  // classer une opération la valide : son détail se referme (sauf placement à préciser). Libellé et note : il reste ouvert.
  if (("cat" in patch || "type" in patch) && ui.open === id) ui.open = null;
  if (patch.type === "epargne" && !t.cp) ui.open = id;
  const res = E.setTx(data, id, patch);
  recompute(); markDirty();
  if (!quiet) {
    const what = patch.cat ? "« " + patch.cat + " »" : patch.type ? "« " + E.TYPE_LABEL[patch.type] + " »" : patch.label ? "le libellé" : patch.cp ? "le placement" : "";
    if (!res.learned) toast(`Classée. « ${t.label} » est en « toujours demander » : rien d'autre ne change.`);
    else if (res.applied) toast(`Retenu : ${t.label} → ${what}. Appliqué aussi à ${res.applied} opération${res.applied > 1 ? "s" : ""} pas encore vérifiée${res.applied > 1 ? "s" : ""}. L'historique vérifié ne bouge pas.`);
    else if (what) toast(`Retenu pour les prochaines opérations « ${t.label} ».`);
  }
  refreshOps();
}
function monthEndBefore(iso) { const [y, m] = iso.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1, 0)); return d.toISOString().slice(0, 10); }
function t0cp(id) { return (data.tx.find((x) => x.id === id) || {}).cp || ""; }
function after(msg) { recompute(); markDirty(); if (msg) toast(msg); render(); }

/* ---------------------------------------------------------------- frais & remboursements */
function renderLinks(main) {
  const sugg = E.suggestLinks(data);
  const byId = (id) => data.tx.find((t) => t.id === id);
  const fraisPend = C.rows.filter((r) => r.t.type === "frais" && !r.t.group);
  const rembUnl = data.tx.filter((t) => t.type === "rembfrais" && !t.group && !t.hors);
  const hors = data.tx.filter((t) => t.hors);
  const groups = Object.values(C.groups).sort((a, b) => (a.month < b.month ? 1 : -1));
  const gHtml = (g) => `<div class="grp ${g.frais && g.settled ? "settled" : ""}"><div class="grp-h"><div class="opcell">${avatar(g.members.find((m) => m.amount < 0) || g.members[0], g.cat, true)}<div><b>${g.frais ? "Frais pro" : "Dépense partagée"}</b> <span class="muted">· ${esc(g.cat)} · ${esc(monFR(g.month))}</span></div></div>
      <div class="sum3"><span>Dépensé <b>${esc(eur(g.spent))}</b></span><span>Remboursé <b>${esc(eur(g.back))}</b></span><span>${g.frais ? (g.settled ? `<span class="st ok">✓ Régularisé</span>` : `Reste dû <b>${esc(eur(g.net))}</b>`) : `À ta charge <b>${esc(eur(g.net))}</b>`}</span></div></div>
      <ul>${g.members.map((m) => `<li><button class="gm" type="button" data-openop="${m.id}" title="${esc(m.label)} · voir le détail"><span class="d num">${esc(dShort(m.date))}</span><span class="l">${esc(m.label)}</span><span class="a num ${m.amount > 0 ? "pos" : ""}">${esc(signed(m.amount))}</span></button><button class="unl" data-un="${m.id}" type="button" aria-label="Détacher ${esc(m.label)} du rapprochement" title="Détacher du rapprochement"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17H7A5 5 0 0 1 7 7h1M15 7h2a5 5 0 0 1 3.9 8.1M8 12h3M3 3l18 18"/></svg></button></li>`).join("")}</ul></div>`;
  main.innerHTML = `
    ${opsTabs()}
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))">
      <section class="panel pad"><div class="ttl"><h2>Remboursements à rattacher</h2>${IBTN}</div><p class="sub infotxt" hidden>Un proche te rembourse une partie d'une dépense : rattache-les. La dépense compte pour sa part nette, dans sa catégorie, et le remboursement n'apparaît pas comme un revenu. Ta trésorerie, elle, reste exacte.</p>
        <div class="card-list">${sugg.length ? sugg.map((s) => { const i = byId(s.inId), o = byId(s.outId); return `<div class="sug"><div class="what"><b class="pos num">${esc(signed(i.amount))}</b> ${esc(i.label)} <span class="muted">(${esc(dShort(i.date))})</span><br>semble être ${esc(s.ratio)} de <b class="num">${esc(eur(-o.amount))}</b> ${esc(o.label)} <span class="muted">(${esc(dShort(o.date))})</span></div>
          <div class="row"><button class="btn small" data-dis="${i.id}" type="button">Ignorer</button><button class="btn small primary" data-ok="${i.id}|${o.id}" type="button">Rattacher</button></div></div>`; }).join("") : `<div class="sub">Aucune suggestion. Tu peux rattacher à la main depuis Opérations : ouvre l'opération et coche la dépense correspondante.</div>`}</div>
      </section>
      <section class="panel pad"><div class="ttl"><h2>Frais pro</h2>${IBTN}</div><p class="sub infotxt" hidden>Un frais avancé compte comme une dépense tant qu'il n'est pas remboursé. Rapproché de son remboursement, il sort de tes revenus et de tes dépenses.</p>
        ${rembUnl.length ? `<div class="eyebrow" style="margin:6px 0">Remboursements reçus à rapprocher</div><div class="card-list">${rembUnl.map((t) => `<div class="sug"><div class="what"><b class="pos num">${esc(signed(t.amount))}</b> ${esc(t.label)} <span class="muted">(${esc(dShort(t.date))})</span><br><span class="muted">Neutre tant qu'il n'est pas rapproché : ni revenu, ni dépense.</span></div><div class="row"><button class="btn small" data-hors="${t.id}" type="button" title="Les frais remboursés datent d'avant le ${esc(dFR(data.startDate))}">Frais d'avant le suivi</button><button class="btn small primary" data-pick="${t.id}" type="button">Choisir les frais</button></div></div>`).join("")}</div>` : ""}
        <div class="eyebrow" style="margin:12px 0 6px">Frais en attente de remboursement</div>
        ${fraisPend.length ? `<div class="card-list">${fraisPend.map((r) => `<div class="sug"><div class="what">${esc(r.t.label)} <span class="muted">(${esc(dShort(r.t.date))})</span></div><b class="num">${esc(eur(-r.t.amount))}</b></div>`).join("")}</div>` : `<div class="sub">Aucun. Pour déclarer un frais pro, mets son type sur « Frais pro (avancé) » dans Opérations.</div>`}
        ${hors.length ? `<div class="eyebrow" style="margin:12px 0 6px">Remboursements de frais d'avant le suivi</div>${hors.map((t) => `<div class="sug"><div class="what">${esc(t.label)} <span class="muted">(${esc(dShort(t.date))})</span> · <b class="num">${esc(eur(t.amount))}</b></div><button class="btn small ghost" data-unhors="${t.id}" type="button">Annuler</button></div>`).join("")}` : ""}
      </section>
    </div>
    <section style="margin-top:14px"><h2 style="margin-bottom:10px">Rapprochements faits <span class="muted" style="font-weight:400">· ${groups.length}</span></h2>
      <div class="card-list">${groups.length ? groups.map(gHtml).join("") : `<div class="panel pad muted">Aucun rapprochement pour l'instant.</div>`}</div></section>`;
  $$("[data-ok]").forEach((b) => (b.onclick = () => { const [i, o] = b.dataset.ok.split("|"); E.link(data, [o, i]); E.validate(data, [i, o], true); after("Rattaché."); }));
  $$("[data-dis]").forEach((b) => (b.onclick = () => { data.dismissed[b.dataset.dis] = true; after(); }));
  $$("[data-un]").forEach((b) => (b.onclick = () => { E.unlink(data, b.dataset.un); after("Retiré du rapprochement."); }));
  $$("[data-openop]").forEach((b) => (b.onclick = () => { const t = data.tx.find((x) => x.id === b.dataset.openop); if (!t) return; ui.f = { ...emptyFilter(), q: t.label }; go("ops"); ui.open = t.id; ui._scrollTo = true; renderOps($("#main")); }));
  $$("[data-pick]").forEach((b) => (b.onclick = () => pickFrais(b.dataset.pick)));
  $$("[data-hors]").forEach((b) => (b.onclick = () => { E.setTx(data, b.dataset.hors, { hors: true }, { learn: false }); after("Noté : remboursement de frais antérieurs au suivi. Il reste neutre."); }));
  $$("[data-unhors]").forEach((b) => (b.onclick = () => { E.setTx(data, b.dataset.unhors, { hors: false }, { learn: false }); after("Remis à rapprocher."); }));
}
function pickFrais(id) {
  const r = data.tx.find((t) => t.id === id);
  const cands = data.tx.filter((t) => t.amount < 0 && !t.group && (t.type === "depense" || t.type === "frais") && E.util.daysBetween(t.date, r.date) >= -5 && E.util.daysBetween(t.date, r.date) <= 120)
    .sort((a, b) => (b.type === "frais") - (a.type === "frais") || (a.date < b.date ? 1 : -1)).slice(0, 80);
  dialog("Quels frais rembourse « " + r.label + " » ?", `<p class="soft">${esc(eur(r.amount))} reçus le ${esc(dFR(r.date))}. Coche les dépenses concernées.</p>
    <div class="cands" id="pf">${cands.map((t) => `<label class="cand"><input type="checkbox" value="${t.id}"${t.type === "frais" ? " checked" : ""}><span class="muted num">${esc(dShort(t.date))}</span><span>${esc(t.label)}${t.type === "frais" ? ' <span class="tag warn">frais pro</span>' : ""}</span><span class="amt">${esc(eur(-t.amount))}</span></label>`).join("") || `<div class="muted" style="padding:6px">Aucune dépense dans les 4 mois précédents. Si ces frais datent d'avant le ${esc(dFR(data.startDate))}, utilise « Frais d'avant le suivi ».</div>`}</div>
    <div class="muted num" id="pfSum"></div>`, [
    { label: "Annuler" },
    { label: "Rapprocher", primary: true, fn: () => { const ids = $$("#pf input:checked").map((i) => i.value); if (!ids.length) { toast("Coche au moins un frais."); return true; } for (const i of ids) { const t = data.tx.find((x) => x.id === i); t.type = "frais"; t.byUser = true; t.ok = true; } E.link(data, [id, ...ids]); E.validate(data, [id], true); recompute(); const g = C.groups[r.group]; after(g.settled ? "Régularisé : ces frais sortent de tes dépenses." : "Rapproché. Reste " + eur(g.net) + " non remboursé."); } },
  ]);
  const upd = () => { const s = $$("#pf input:checked").reduce((a, i) => a - data.tx.find((x) => x.id === i.value).amount, 0); $("#pfSum").textContent = `Sélection : ${eur(s)} / ${eur(r.amount)} reçus` + (Math.abs(s - r.amount) < 0.01 ? " ✓" : ""); };
  $("#pf").addEventListener("change", upd); upd();
}

/* ---------------------------------------------------------------- patrimoine */
const KIND_VAR = { courant: "--c1", epargne: "--c3", bourse: "--c7", crypto: "--c4", av: "--c5", immo: "--c2", autre: "--c0" };
const KIND_ICON = { courant: "bank", epargne: "piggy", bourse: "tag", crypto: "bolt", av: "doc", immo: "home", autre: "dots" };
const KIND_LONG = { epargne: "Livret / épargne", bourse: "Bourse (PEA, compte-titres)", crypto: "Crypto", av: "Assurance vie", immo: "Immobilier (SCI, apports)", autre: "Autre" };
// apports d'un compte immobilier : ceux saisis (d'avant tes relevés) et les virements rattachés
function apportsZone(a) {
  const ap = E.apportsOf(data, a);
  return `<div class="acc-zone"><div class="eyebrow">Apports · ${esc(eur(ap.total))}</div>
    <p class="sub">La valeur de ce compte est le cumul de tes apports. Les virements de tes relevés classés vers ce compte s'ajoutent tout seuls ; ici, ajoute ceux d'avant tes relevés.</p>
    <div class="aplist">${[...(a.apports || []).map((x) => ({ ...x, saisi: true })), ...ap.suivis.map((t) => ({ date: t.date, amount: -t.amount, label: t.label }))].sort((x, y) => (x.date < y.date ? 1 : -1)).map((x) => `<div class="apr"><span>${esc(dFR(x.date))}</span><b class="num">${esc(eur(x.amount))}</b>${x.saisi ? (ap.saisis.some((y) => y.id === x.id) ? `<button class="btn ghost small" type="button" data-apdel="${esc(x.id)}">Retirer</button>` : `<span class="muted">déjà dans tes relevés · <button class="linkbtn" type="button" data-apdel="${esc(x.id)}">retirer</button></span>`) : `<span class="muted">virement suivi</span>`}</div>`).join("") || `<p class="muted" style="margin:4px 0">Aucun apport pour l'instant.</p>`}</div>
    <div class="acc-2" style="margin-top:8px"><label class="field">Date<input id="apD" type="date" min="2000-01-01" max="2099-12-31" value="${todayISO()}"></label><label class="field">Montant<input id="apV" type="number" step="0.01" inputmode="decimal" placeholder="0,00"></label></div>
    <button class="btn small" id="apAdd" type="button">${ic("plus")} Ajouter l'apport</button></div>`;
}
/* ajouter ou modifier un compte du patrimoine ; clôture et suppression depuis la même fenêtre */
function assetDialog(id, onCreated) {
  const a = id ? data.assets.find((x) => x.id === id) : null, an = id ? C.assetNow.find((x) => x.id === id) || {} : {};
  // suppression : sans historique, directe ; avec valeurs saisies ou virements, en effaçant l'historique (doublon, compte créé par erreur)
  const delZone = () => {
    const u = E.assetUsage(data, id);
    if (u.subs) return `<p class="sub">Impossible : ce compte est suivi par tes relevés importés.</p>`;
    if (an.pfAuto) return `<p class="sub">Ce compte est calculé depuis tes documents PEA (page Bourse).</p><button class="btn small danger" id="aDel" type="button">Supprimer ce compte</button>`;
    if (!u.vals && !u.tx) return `<p class="sub">Ce compte n'a jamais servi : il peut disparaître sans rien changer à tes chiffres.</p><button class="btn small danger" id="aDel" type="button">Supprimer ce compte</button>`;
    const others = C.assetNow.filter((x) => x.id !== id && !x.closed && !x.fromStatements && (!x.hidden || x.pfAuto));
    const pf = others.find((x) => x.pfAuto), def = (a.kind === "bourse" && pf) || others.find((x) => x.kind === a.kind) || others[0];
    const what = [u.vals ? `${u.vals} valeur${u.vals > 1 ? "s" : ""} saisie${u.vals > 1 ? "s" : ""}` : "", u.tx ? `${u.tx} virement${u.tx > 1 ? "s" : ""} rattaché${u.tx > 1 ? "s" : ""}` : ""].filter(Boolean).join(" et ");
    return `<p class="sub">Ce compte a ${what}. Pour un doublon ou un compte créé par erreur, tu peux le supprimer avec son historique : il disparaît aussi de ton patrimoine passé. Pour un compte que tu as vraiment fermé, clôture-le plutôt.</p>
      ${u.tx ? (others.length ? `<label class="field">Rattacher ses virements à<select id="aMove">${others.map((x) => `<option value="${esc(x.id)}"${def && x.id === def.id ? " selected" : ""}>${esc(x.name)}${x.pfAuto ? " (calculé depuis tes documents)" : ""}</option>`).join("")}</select></label>` : `<p class="sub">Crée d'abord le compte où rattacher ses virements.</p>`) : ""}
      ${!u.tx || others.length ? `<button class="btn small danger" id="aDel" type="button" style="margin-top:8px">Supprimer avec son historique</button>` : ""}`;
  };
  const banks = [...new Set([...E.BANK_LIST.map((b) => b.name), ...data.assets.map((x) => x.bank)].filter(Boolean))];
  const today = todayISO();
  const body = `<div class="acc-form">
    <label class="field">Nom du compte<input id="aName" maxlength="60" value="${esc(a ? a.name : "")}" placeholder="Ex. Livret A Banque Populaire" autocomplete="off"></label>
    <div class="field"><label for="aBank">Banque</label><div class="bkin"><span id="aBankAv">${bankAv(a ? a.bank : "")}</span><input id="aBank" maxlength="40" value="${esc(a ? a.bank : "")}" placeholder="Tape les premières lettres" autocomplete="off"></div><div class="bkpick" id="aBankPick"></div></div>
    ${a && a.fromStatements ? `<div class="field"><span>Type</span><div class="muted">Compte courant · suivi par tes relevés</div></div>`
      : `<label class="field">Type<select id="aKind">${E.ASSET_KINDS_USER.map((k) => `<option value="${k}"${(a ? a.kind : "epargne") === k ? " selected" : ""}>${esc(KIND_LONG[k])}</option>`).join("")}</select></label>`}
    ${!a ? `<p class="sub" id="aImmoNote" style="margin:0" hidden>Sa valeur sera le cumul de tes apports : tu les ajoutes juste après, avec leur date. Les virements de tes relevés vers ce compte s'y ajouteront tout seuls.</p><div id="aValBox"><div class="acc-2"><label class="field">Valeur<input id="aVal" type="number" step="0.01" inputmode="decimal" placeholder="0,00"></label><label class="field">au<input id="aDate" type="date" min="2000-01-01" max="2099-12-31" value="${monthEndBefore(today)}"></label></div>
      <p class="sub" style="margin:0">Facultatif. Mets le solde d'un relevé que tu as sous la main, par exemple en fin de mois : Ardoise reconstitue les mois d'avant à partir de tes virements. Un livret tout neuf : laisse vide.</p></div>` : ""}
    ${a && a.kind === "immo" ? apportsZone(a) : ""}
    ${a ? (a.closed ? `<div class="acc-zone"><div class="eyebrow">Clôturé le ${esc(dFR(a.closed))}</div><p class="sub">Sa valeur est à 0 depuis cette date ; son historique reste dans la courbe.</p><button class="btn small" id="aReopen" type="button">Rouvrir le compte</button></div>`
      : `<div class="acc-zone"><div class="eyebrow">Clôturer</div><p class="sub">Le compte passe à 0 à cette date et rejoint « Comptes clôturés ». Son historique est gardé.</p><div class="row"><input id="aClose" type="date" min="2000-01-01" max="2099-12-31" value="${today}" aria-label="Date de clôture"><button class="btn small" id="aCloseBtn" type="button">Clôturer</button></div>${a.fromStatements ? "" : `<p class="sub" style="margin-top:6px">Pense à classer le virement de fermeture « Épargne / placement » vers ce compte : les intérêts versés ce jour-là y compris, il ne restera rien.</p>`}</div>`) : ""}
    ${a ? `<div class="acc-zone"><div class="eyebrow">Supprimer</div>${delZone()}</div>` : ""}
  </div>`;
  const form = () => ({ name: $("#aName").value, bank: $("#aBank").value, kind: $("#aKind") ? $("#aKind").value : a && a.kind });
  const done = (msg) => { $("#dlg").close(); after(msg); };
  dialog(a ? `Compte « ${a.name} »` : "Ajouter un compte", body, [{ label: "Annuler" }, { label: a ? "Enregistrer" : "Ajouter", primary: true, fn: () => {
    if (a) { const r = E.editAsset(data, id, form()); if (r.error) { toast(r.error); return true; } after("Compte modifié."); return; }
    const vs = $("#aVal").value.trim(), v = vs === "" ? null : parseFloat(vs.replace(",", "."));
    if (vs !== "" && !Number.isFinite(v)) { toast("Valeur incorrecte."); return true; }
    const r = E.addAsset(data, { ...form(), value: v, date: $("#aDate").value }); if (r.error) { toast(r.error); return true; }
    after("Compte ajouté."); if (onCreated) onCreated(r.id);
    if (form().kind === "immo") setTimeout(() => assetDialog(r.id), 60);
  } }]);
  // banque : suggestions avec logos pendant la frappe
  const bIn = $("#aBank"), bPick = $("#aBankPick"), bAv = $("#aBankAv");
  const showBanks = () => {
    const q = E.util.norm(bIn.value || ""), list = banks.filter((b) => !q || E.util.norm(b).includes(q) || (E.bankInfo(b) && E.util.norm(E.bankInfo(b).name).includes(q)));
    bPick.innerHTML = document.activeElement === bIn ? list.map((b) => `<button type="button" class="bkopt" data-bk="${esc(b)}">${bankAv(b)}<span>${esc(b)}</span></button>`).join("") : "";
    bAv.innerHTML = bankAv(bIn.value);
  };
  bIn.oninput = showBanks; bIn.onfocus = showBanks; bIn.onblur = () => setTimeout(showBanks, 180);
  bPick.onmousedown = (e) => e.preventDefault();
  bPick.onclick = (e) => { const b = e.target.closest("[data-bk]"); if (!b) return; bIn.value = b.dataset.bk; bIn.blur(); showBanks(); };
  const kSel = $("#aKind"); if (kSel && !a) kSel.onchange = () => { const im = kSel.value === "immo"; $("#aValBox").hidden = im; $("#aImmoNote").hidden = !im; };
  $$("[data-apdel]").forEach((b) => (b.onclick = () => { E.delApport(data, id, b.dataset.apdel); after("Apport retiré."); assetDialog(id); }));
  const apA = $("#apAdd"); if (apA) apA.onclick = () => { const v = parseFloat(String($("#apV").value).replace(/\s/g, "").replace(",", ".")); const r = E.addApport(data, id, $("#apD").value, v); if (r.error) return toast(r.error); after("Apport ajouté."); assetDialog(id); };
  if (!a) setTimeout(() => $("#aName").focus(), 30);
  const cb = $("#aCloseBtn"); if (cb) cb.onclick = () => { const r = E.closeAsset(data, id, $("#aClose").value); if (r.error) return toast(r.error); done("Compte clôturé au " + dFR($("#aClose").value) + "."); };
  const ro = $("#aReopen"); if (ro) ro.onclick = () => { E.reopenAsset(data, id); done("Compte rouvert."); };
  const del = $("#aDel"); if (del) del.onclick = () => {
    if (del.dataset.sure !== "1") { del.dataset.sure = "1"; del.textContent = "Confirmer la suppression"; return; }
    const mv = $("#aMove"), r = E.deleteAsset(data, id, { force: true, moveTo: mv ? mv.value : null }); if (r.error) return toast(r.error);
    done(mv ? "Compte supprimé, ses virements sont rattachés à « " + (mv.options[mv.selectedIndex] || {}).text + " »." : "Compte supprimé.");
  };
}
const immoSub = (a) => { const x = data.assets.find((y) => y.id === a.id) || a, ap = E.apportsOf(data, x), n = ap.saisis.length + ap.suivis.length; return n ? `Cumul de tes apports · ${n} apport${n > 1 ? "s" : ""}${ap.suivis.length ? `, dont ${ap.suivis.length} virement${ap.suivis.length > 1 ? "s" : ""} suivi${ap.suivis.length > 1 ? "s" : ""}` : ""}` : "Ajoute tes apports pour lui donner sa valeur"; };
function renderPat(main) {
  const A = C.assetNow, total = A.reduce((s, a) => s + a.value, 0);
  const fam = {}; for (const a of A) fam[a.kind] = (fam[a.kind] || 0) + a.value;
  const first = C.daily[0], last = C.daily[C.daily.length - 1];
  const kinds = Object.keys(E.ASSET_KIND_LABEL).filter((k) => (fam[k] || 0) > 0.004 || ["courant", "epargne", "bourse"].includes(k));
  const live = A.filter((a) => !a.hidden && !a.closed), shut = A.filter((a) => a.closed);
  main.innerHTML = `
    ${subHead("Patrimoine")}
    <section class="panel pad">
      <div class="eyebrow">Patrimoine au ${esc(dFR(last.date))}</div>
      <div style="font:600 32px/1.2 var(--font-d);margin-top:4px">${esc(eur(total))}</div>
      <div class="sub">${esc(signed(last.patrimoine - first.patrimoine))} depuis le ${esc(dFR(data.startDate))}</div>
      <div class="mix">${kinds.filter((k) => (fam[k] || 0) > 0).map((k) => `<i style="width:${(fam[k] / Math.max(total, 1)) * 100}%;background:var(${KIND_VAR[k]})" title="${esc(E.ASSET_KIND_LABEL[k])}"></i>`).join("")}</div>
      <div class="legend">${kinds.map((k) => `<span><i class="box" style="background:var(${KIND_VAR[k]})"></i>${esc(E.ASSET_KIND_LABEL[k])} · <b class="num">${esc(eur0(fam[k] || 0))}</b></span>`).join("")}</div>
    </section>
    <section class="panel pad" style="margin-top:14px">
      <div class="chart-head"><div><h2>Évolution du patrimoine</h2><div class="sub">Jour par jour, empilé par famille d'actifs</div></div></div>
      <div class="chart" id="patArea"></div>
    </section>
    <section class="panel pad" style="margin-top:14px">
      <div class="chart-head"><div><div class="ttl"><h2>Mes comptes</h2>${IBTN}</div><div class="sub infotxt" hidden>Comment ça marche : les comptes courants suivent tes relevés. Pour un livret, saisis une valeur de départ (idéalement au ${esc(dFR(E.util.isoAdd(data.startDate, -1)))}) : chaque virement vers ou depuis ce livret s'y ajoute tout seul ; il suffit d'ajouter une valeur une fois par an, après le versement des intérêts. Pour le PEA, le compte-titres, l'assurance vie et la crypto, la valeur bouge avec les marchés : saisis la valeur affichée dans l'appli une fois par mois. Touche un compte pour le renommer, changer son type, le clôturer ou le supprimer.</div></div><button class="btn small primary" id="addAcc" type="button">${ic("plus")} Ajouter un compte</button></div>
      <div class="tablewrap"><table class="assets stack"><thead><tr><th>Actif</th><th>Établissement</th><th style="text-align:right">Valeur</th><th>Mettre à jour</th></tr></thead><tbody>
      ${live.map((a) => `<tr><td><div class="opcell"><span class="av sm" style="--fc:var(${KIND_VAR[a.kind]})">${ic(KIND_ICON[a.kind] || "dots")}</span><div><button class="accname" data-aedit="${a.id}" type="button" title="Modifier, clôturer ou supprimer">${esc(a.name)} ${ic("edit")}</button><div class="sub">${a.fromStatements ? "Solde recalculé depuis tes relevés" : a.kind === "immo" && !a.lastVal ? immoSub(a) : a.pfAuto ? "Calculé depuis tes documents PEA (positions au dernier cours connu + espèces)" : a.lastVal ? `Valeur saisie au ${esc(dFR(a.lastVal.date))} : ${esc(eur(a.lastVal.value))}${a.flowsSince ? ` · versements depuis ${esc(signed(a.flowsSince))}` : ""}${a.backFrom ? (a.kind === "epargne" ? ` · mois d'avant reconstitués` : ` · avant le ${esc(dFR(a.backFrom))}, estimé à cours stables`) : ""}` : a.flowsSince ? `Versements suivis ${esc(signed(a.flowsSince))} · valeur à saisir` : "Valeur à saisir"}</div></div></div></td>
        <td class="soft">${bankCell(a.bank)}</td><td class="v">${esc(eur(a.value))}</td>
        <td>${a.fromStatements ? `<span class="muted">automatique</span>` : a.kind === "immo" && !a.lastVal ? `<button class="btn small" data-aedit="${a.id}" type="button">${ic("plus")} Ajouter un apport</button>` : a.pfAuto ? `<button class="btn small" data-go="bourse" type="button">Voir la page Bourse</button>` : `<div class="row"><input type="number" step="0.01" inputmode="decimal" placeholder="Valeur" data-av="${a.id}" aria-label="Valeur de ${esc(a.name)}"><input type="date" min="2000-01-01" max="2099-12-31" value="${todayISO()}" data-ad="${a.id}" aria-label="Date"><button class="btn small" data-as="${a.id}" type="button">Enregistrer</button></div>`}</td></tr>`).join("")}
      </tbody></table></div>
      ${live.length ? "" : `<p class="muted" style="margin:10px 0 0">Aucun compte pour l'instant : importe un relevé ou ajoute un compte.</p>`}
    </section>
    ${shut.length ? `<section class="panel pad" style="margin-top:14px"><h2>Comptes clôturés</h2><div class="tablewrap"><table class="assets stack"><tbody>${shut.map((a) => `<tr><td><div class="opcell"><span class="av sm" style="--fc:var(--ink3)">${ic(KIND_ICON[a.kind] || "dots")}</span><div><button class="accname" data-aedit="${a.id}" type="button">${esc(a.name)} ${ic("edit")}</button><div class="sub">Clôturé le ${esc(dFR(a.closed))}</div></div></div></td><td class="soft">${bankCell(a.bank)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
    ${data.valuations.length ? `<section class="panel pad" style="margin-top:14px"><h2>Historique des valorisations</h2><div class="tablewrap"><table class="assets stack"><tbody>${data.valuations.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((v) => `<tr><td>${esc(dFR(v.date))}</td><td>${esc((data.assets.find((a) => a.id === v.asset) || {}).name || v.asset)}</td><td class="v">${esc(eur(v.value))}</td><td><button class="btn ghost small" data-vdel="${esc(v.asset + "|" + v.date)}" type="button">Supprimer</button></td></tr>`).join("")}</tbody></table></div></section>` : ""}`;
  $$("[data-as]").forEach((b) => (b.onclick = () => {
    const id = b.dataset.as, v = parseFloat(String($(`[data-av="${id}"]`).value).replace(",", ".")), d = $(`[data-ad="${id}"]`).value;
    if (!Number.isFinite(v) || !d) return toast("Saisis une valeur et une date.");
    if (d < E.util.isoAdd(data.startDate, -1)) return toast("Choisis une date à partir du " + dFR(E.util.isoAdd(data.startDate, -1)) + " (veille du début du suivi).");
    data.valuations = data.valuations.filter((x) => !(x.asset === id && x.date === d)); data.valuations.push({ asset: id, date: d, value: Math.round(v * 100) / 100 });
    after("Valeur enregistrée.");
  }));
  $$("[data-vdel]").forEach((b) => (b.onclick = () => { const [a, d] = b.dataset.vdel.split("|"); data.valuations = data.valuations.filter((x) => !(x.asset === a && x.date === d)); after("Valorisation supprimée."); }));
  $$("[data-aedit]").forEach((b) => (b.onclick = () => assetDialog(b.dataset.aedit)));
  $("#addAcc").onclick = () => assetDialog(null);
  $$('#main [data-go="bourse"]').forEach((b) => (b.onclick = () => go("bourse")));
  drawPatArea();
}
function drawPatArea() {
  const box = $("#patArea"); if (!box) return; box.innerHTML = "";
  const pts = plotDays(), kinds = ["courant", "epargne", "av", "bourse", "crypto", "immo", "autre"];
  const val = (p, k) => (k === "courant" ? p.treso : Math.max(0, p[k] || 0));
  const W = Math.max(320, box.clientWidth || 900), H = 240, L = 54, R = 12, T = 10, B = 26;
  const ticks = niceTicks(0, Math.max(1, ...pts.map((p) => kinds.reduce((s, k) => s + Math.max(0, val(p, k)), 0))), 4);
  const y1 = ticks[ticks.length - 1], sx = (i) => L + (i / Math.max(1, pts.length - 1)) * (W - L - R), sy = (v) => T + (1 - v / y1) * (H - T - B);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Évolution du patrimoine par famille" }, box);
  for (const t of ticks) { svgEl("line", { x1: L, x2: W - R, y1: sy(t), y2: sy(t), stroke: "var(--grid)" }, svg); svgEl("text", { x: L - 8, y: sy(t) + 4, "text-anchor": "end" }, svg).textContent = kfmt(t); }
  const base = pts.map(() => 0);
  for (const k of kinds) {
    if (!pts.some((p) => val(p, k) > 0.004)) continue;
    const top = pts.map((p, i) => base[i] + Math.max(0, val(p, k)));
    const d = top.map((v, i) => (i ? "L" : "M") + sx(i).toFixed(1) + " " + sy(v).toFixed(1)).join(" ") + " " + base.map((v, i) => [i, v]).reverse().map(([i, v]) => "L" + sx(i).toFixed(1) + " " + sy(v).toFixed(1)).join(" ") + "Z";
    svgEl("path", { d, fill: `var(${KIND_VAR[k]})`, "fill-opacity": 0.8, stroke: "var(--panel)", "stroke-width": 1 }, svg);
    top.forEach((v, i) => (base[i] = v));
  }
  const step = Math.max(1, Math.ceil(pts.length / (W < 520 ? 4 : 7)));
  pts.forEach((p, i) => { if (i % step === 0 && pts.length - 1 - i > step * 0.85) svgEl("text", { x: sx(i), y: H - 6, "text-anchor": i === 0 ? "start" : "middle" }, svg).textContent = dShort(p.date); });
  svgEl("text", { x: sx(pts.length - 1), y: H - 6, "text-anchor": "end" }, svg).textContent = dShort(pts[pts.length - 1].date);
  const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; box.appendChild(tip);
  const cross = svgEl("line", { y1: T, y2: H - B, stroke: "var(--ink3)", opacity: 0 }, svg);
  const hit = svgEl("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent" }, svg);
  hit.addEventListener("pointermove", (e) => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, i = Math.max(0, Math.min(pts.length - 1, Math.round(((x - L) / (W - L - R)) * (pts.length - 1)))), p = pts[i];
    cross.setAttribute("x1", sx(i)); cross.setAttribute("x2", sx(i)); cross.setAttribute("opacity", 1);
    tip.innerHTML = `<div class="d">${esc(dFR(p.date))}</div><div class="l"><b>${esc(eur0(p.patrimoine))}</b><span>Patrimoine</span></div>` + kinds.filter((k) => val(p, k) > 0.004).map((k) => `<div class="l"><b>${esc(eur0(val(p, k)))}</b><span><i style="background:var(${KIND_VAR[k]})"></i>${esc(E.ASSET_KIND_LABEL[k])}</span></div>`).join("");
    tip.hidden = false; const bw = box.clientWidth, px = (sx(i) / W) * bw; tip.style.left = Math.min(bw - tip.offsetWidth - 4, Math.max(0, px + 12)) + "px"; tip.style.top = "6px";
  });
  hit.addEventListener("pointerleave", () => { tip.hidden = true; cross.setAttribute("opacity", 0); });
}

/* ---------------------------------------------------------------- réglages */
/* apparence d'une famille (couleur + logo) ou d'une catégorie (logo) */
const PICK_ICONS = ["home", "key", "bolt", "sofa", "basket", "couple", "phone", "health", "scissors", "fork", "tray", "coffee", "glass", "ticket", "music", "game", "train", "bus", "car", "bike", "fuel", "plane", "play", "cloud", "run", "shirt", "bag", "gift", "heart", "paw", "book", "school", "leaf", "tool", "doc", "bank", "case", "piggy", "tag", "in", "swap", "dots"];
function styleDialog(kind, name, isNew) {
  const f = kind === "fam" ? E.famInfo(data, name) : E.famInfo(data, E.famOf(data, name));
  const c = kind === "cat" ? (E.cats(data).find((x) => x.name === name) || {}) : null;
  let slot = f.slot || 0, icon = kind === "fam" ? f.icon || "dots" : (c.icon || "");
  const prev = () => { const p = $("#stPrev"); if (p) { p.style.setProperty("--fc", `var(--c${slot})`); p.innerHTML = ic(icon || f.icon) + `<b>${esc(name)}</b>`; } };
  const body = `<div class="st-prev" id="stPrev"></div>
    ${kind === "fam" ? `<div class="eyebrow">Couleur</div><div class="swatches">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((k) => `<button type="button" class="sw${k === slot ? " on" : ""}" data-sw="${k}" style="--fc:var(--c${k})" aria-label="Couleur ${k}"></button>`).join("")}</div>` : `<p class="sub" style="margin:0 0 6px">La couleur est celle de sa famille, « ${esc(f.name)} ».</p>`}
    <div class="eyebrow" style="margin-top:12px">Logo</div>
    <div class="icgrid">${kind === "cat" ? `<button type="button" class="icb${!icon ? " on" : ""}" data-icb="" title="Celui de la famille" style="--fc:var(--c${slot})">${ic(f.icon)}<i>famille</i></button>` : ""}${PICK_ICONS.map((k) => `<button type="button" class="icb${k === icon ? " on" : ""}" data-icb="${k}" style="--fc:var(--c${slot})" aria-label="${k}">${ic(k)}</button>`).join("")}</div>`;
  dialog(isNew ? `« ${name} » : couleur et logo` : `Apparence de « ${name} »`, body, [{ label: isNew ? "Plus tard" : "Annuler" }, { label: "Enregistrer", primary: true, fn: () => { const r = kind === "fam" ? E.setFamilyStyle(data, name, { slot, icon }) : E.setCategoryIcon(data, name, icon); if (r) toast(r); else { recompute(); markDirty(); render(); } } }]);
  prev();
  $$("#dlg [data-sw]").forEach((b) => (b.onclick = () => { slot = +b.dataset.sw; $$("#dlg [data-sw]").forEach((x) => x.classList.toggle("on", x === b)); $$("#dlg .icb").forEach((x) => x.style.setProperty("--fc", `var(--c${slot})`)); prev(); }));
  $$("#dlg [data-icb]").forEach((b) => (b.onclick = () => { icon = b.dataset.icb; $$("#dlg [data-icb]").forEach((x) => x.classList.toggle("on", x === b)); prev(); }));
}
/* changer la date de début du suivi */
function startDateDialog() {
  const cur = data.startDate;
  dialog("Début du suivi", `<label class="field">Nouvelle date de début<input id="nsDate" type="date" min="2000-01-01" max="${todayISO()}" value="${cur}"></label>
    <p class="sub" style="margin:8px 0 0"><b>Plus tôt :</b> importe ensuite les relevés de la période ajoutée ; les opérations déjà connues ne sont pas reprises en double.</p>
    <p class="sub" style="margin:6px 0 0"><b>Plus tard :</b> rien n'est effacé. Les opérations d'avant sont mises de côté et le solde de départ est recalculé ; reviens à une date plus ancienne pour les retrouver.</p>`,
  [{ label: "Annuler" }, { label: "Changer", primary: true, fn: () => {
    const r = E.changeStart(data, $("#nsDate").value);
    if (r.error) { toast(r.error); return true; }
    if (r.same) return;
    ui.period = "all";
    after(r.to < r.from
      ? (r.missing.length ? `Suivi depuis le ${dFR(r.to)}. Importe maintenant tes relevés à partir de cette date (${r.missing.join(", ")}).` : `Suivi depuis le ${dFR(r.to)}.`)
      : `Suivi depuis le ${dFR(r.to)} : ${r.archived} opération${r.archived > 1 ? "s" : ""} mise${r.archived > 1 ? "s" : ""} de côté.`);
  } }]);
}
function renderSet(main) {
  const subs = Object.entries(data.subs);
  const rules = Object.entries(data.rules).sort((a, b) => (a[1].example || "").localeCompare(b[1].example || "", "fr"));
  const fr = (a, b) => a.localeCompare(b, "fr");
  const used = {}; for (const t of data.tx) used[t.cat] = (used[t.cat] || 0) + 1;
  const famSel = (sel) => E.fams(data).map((f) => `<option${f.name === sel ? " selected" : ""}>${esc(f.name)}</option>`).join("");
  // contrôle des soldes : un bloc repliable par compte, une ligne par année, le détail des années avec un écart
  const chkRow = (c, i) => {
        const st = c.raccord ? `<span class="st ok" title="Solde retrouvé après « ${esc(c.raccord.after)} » ; les écritures suivantes mènent au solde du relevé suivant.">✓ ${c.raccord.to ? "raccordé au relevé du " + esc(dFR(c.raccord.to)) : "solde retrouvé en cours de journée"}</span>`
          : c.ok ? `<span class="st ok">✓ au centime</span>` : `<span class="st ko">✕ écart ${c.computed == null ? "" : esc(signed(c.computed - c.solde))}</span>`;
        const row = `<tr class="${c.ok ? "" : "ko-row"}" id="chk-${i}"><td class="num">${esc(dFR(c.date))}</td><td>${esc((data.subs[c.sub] || {}).label || c.sub)}</td><td class="r">${esc(eur(c.solde))}</td><td class="r">${c.raccord ? esc(eur(c.solde)) : c.computed == null ? "—" : esc(eur(c.computed))}</td><td>${st}</td></tr>`;
        if (c.ok) return row;
        const d = c.computed == null ? null : Math.abs(c.computed - c.solde);
        return row + `<tr class="ko-help"><td colspan="5"><div class="sub" style="margin-bottom:6px">${c.computed == null ? "Aucune opération de ce compte à cette date : un relevé manque peut-être avant celui-ci." : `Il manque une écriture, ou une écriture est en double. Souvent, une opération du montant de l'écart.`}</div>
          <div class="row"><button class="btn small" type="button" data-chkops="${i}">Voir les opérations de la période</button>${d ? `<button class="btn small" type="button" data-chkamt="${i}">Chercher ${esc(eur(d))}</button>` : ""}</div></td></tr>`;
  };
  const chkBlocks = () => {
    const by = {};
    C.checks.forEach((c, i) => (by[c.sub] = by[c.sub] || []).push([c, i]));
    const subsK = Object.keys(by);
    if (!subsK.length) return `<p class="muted">Aucun relevé importé.</p>`;
    return subsK.map((sub) => {
      const list = by[sub], nKo = list.filter(([c]) => !c.ok).length, Y = {};
      for (const it of list) (Y[it[0].date.slice(0, 4)] = Y[it[0].date.slice(0, 4)] || []).push(it);
      const years = Object.keys(Y).sort().reverse().map((y) => { const its = Y[y], k = its.filter(([c]) => !c.ok).length;
        return `<div class="chky${k ? " ko" : ""}"><b>${esc(y)}</b><span class="muted">${its.length} relevé${its.length > 1 ? "s" : ""}</span>${k ? `<span class="st ko">${k} écart${k > 1 ? "s" : ""}</span>` : `<span class="st ok">✓ au centime</span>`}</div>${k ? `<div class="tablewrap"><table class="checks stack"><thead><tr><th>Date</th><th>Compte</th><th class="r">Relevé</th><th class="r">Recalculé</th><th></th></tr></thead><tbody>${its.map(([c, i]) => chkRow(c, i)).join("")}</tbody></table></div>` : ""}`; }).join("");
      return `<details class="chkb"${nKo ? " open" : ""}><summary><span class="chkb-t"><b>${esc((data.subs[sub] || {}).label || sub)}</b><span class="sub">${list.length} relevé${list.length > 1 ? "s" : ""}</span></span>${nKo ? `<span class="st ko">${nKo} écart${nKo > 1 ? "s" : ""}</span>` : `<span class="st ok">✓ tout correspond</span>`}</summary>${years}</details>`;
    }).join("");
  };
  main.innerHTML = `
    ${subHead("Mon compte et réglages", `<span class="acct-st ${esc($("#storeChip").className.replace("acctbtn", "").trim())}"><i></i>${esc($("#storeTxt").textContent)}</span> · suivi depuis le ${esc(dFR(data.startDate))}`)}
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))">
      <section class="panel pad"><h2>Où sont tes données</h2>
        <dl class="kv" style="margin-top:12px">
          <dt>Emplacement</dt><dd>${store.mode === "gh" ? `Dépôt privé GitHub « ${esc(GH.cfg().owner)}/${esc(GH.cfg().repo)} »` : store.mode === "fs" && store.dir ? `Dossier « ${esc(store.dir.name)} »` : store.mode === "manual" ? "Fichier ouvert à la main" : "—"}</dd>
          <dt>Fichier de données</dt><dd>${DATA_FILE}</dd>
          ${store.mode === "gh" ? `<dt>Sur ce téléphone ou ce PC</dt><dd>Jeton GitHub enregistré sur cet appareil uniquement</dd>` : `<dt>Excel</dt><dd>${XLSX_FILE} <span class="muted">· régénéré à chaque enregistrement</span></dd>`}
          <dt>Dernière modification</dt><dd>${esc(new Date(data.updatedAt).toLocaleString("fr-FR"))}</dd>
          <dt>Début du suivi</dt><dd>${esc(dFR(data.startDate))} <button class="btn ghost small" id="startChg" type="button">Modifier</button></dd>
        </dl>
        <div class="row" style="margin-top:14px">
          ${store.mode === "gh" ? `<button class="btn small" id="ghRe" type="button">Changer de jeton</button><button class="btn small" id="ghOut" type="button">Se déconnecter sur cet appareil</button>` : `<button class="btn small primary" id="ghTo" type="button">Synchroniser avec GitHub (PC + téléphone)</button>`}
          ${store.mode === "gh" ? "" : store.mode === "fs" ? `<label class="check"><input type="checkbox" id="autoX"${store.autoXlsx ? " checked" : ""}> Mettre à jour l'Excel automatiquement</label><button class="btn small" id="xNow" type="button">Mettre à jour l'Excel maintenant</button><button class="btn small" id="chg" type="button">Changer de dossier</button>` : `<button class="btn small primary" id="svM" type="button">Enregistrer ${DATA_FILE}</button><button class="btn small" id="opM" type="button">Ouvrir un autre fichier</button>${fsSupported ? `<button class="btn small" id="chg" type="button">Utiliser un dossier OneDrive</button>` : ""}`}
        </div>
      </section>
      <section class="panel pad"><h2>Affichage</h2>
        <div class="row" style="margin-top:12px"><span class="soft">Apparence sur cet appareil</span><div class="seg" id="themeSeg">${[["auto", "Auto"], ["light", "Jour"], ["dark", "Nuit"]].map(([k, l]) => `<button type="button" data-th="${k}" class="${THEME.get() === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
        <p class="sub" style="margin:6px 0 0">Auto suit le réglage jour / nuit de ton téléphone ou de ton PC.</p>
        <label class="switch" style="margin-top:14px"><input type="checkbox" id="logos"${data.settings.logos ? " checked" : ""}> Afficher les logos des marchands</label>
        <p class="sub" style="margin:6px 0 0">Les logos sont téléchargés depuis internet (service d'icônes de DuckDuckGo) : seul le nom de domaine du marchand est envoyé, jamais tes montants ni tes opérations. Sans cette option, chaque opération montre l'icône de sa catégorie.</p>
        <h2 style="margin-top:18px">Comptes suivis</h2>
        <table class="checks" style="margin-top:8px"><tbody>${subs.map(([id, s]) => `<tr><td>${esc(s.label)}</td><td class="muted">${s.anchor ? `solde de départ ${esc(eur(s.anchor.solde))} au ${esc(dFR(s.anchor.date))}` : "solde de départ inconnu"}</td></tr>`).join("") || `<tr><td class="muted">Aucun relevé importé.</td></tr>`}</tbody></table>
      </section>
    </div>
    ${securityPanelHtml()}
    <section class="panel pad" style="margin-top:14px" id="checksSec"><div class="ttl"><h2>Contrôles</h2>${IBTN}</div><p class="sub infotxt" hidden>Pour chaque compte, le solde recalculé à partir de tes opérations est comparé au solde imprimé sur chaque relevé. Pour le PEA, les quantités reconstituées à partir de tes ordres sont comparées à chaque relevé titres, et le solde espèces calculé à celui imprimé : un écart signale un document manquant, des actions gratuites ou des titres détenus avant tes premiers documents. Une ligne par année ; le détail ne s'ouvre que là où quelque chose ne tombe pas juste.</p>
      ${chkBlocks()}
      ${typeof pfChecksBlock === "function" ? pfChecksBlock() : ""}
    </section>
    <section class="panel pad" style="margin-top:14px"><div class="cm-h"><h2>Catégories</h2>
      <div class="row"><input class="inl" id="newFam" placeholder="Nouvelle famille"><button class="btn small" id="addFam" type="button">Ajouter la famille</button></div></div>
      <p class="sub" style="margin:4px 0 12px">Touche un logo pour changer sa couleur ou son dessin. Renomme, déplace, fusionne ou supprime. Supprimer une catégorie demande où déplacer ses opérations (c'est une fusion). Les listes de choix sont triées par ordre alphabétique.</p>
      ${E.fams(data).map((f) => { const cs = E.cats(data).filter((c) => c.family === f.name).sort((a, b) => fr(a.name, b.name)); return `<div class="cm-fam" data-fam="${esc(f.name)}"><div class="cm-h"><div class="opcell"><button type="button" class="av sm avbtn" data-fstyle="${esc(f.name)}" title="Changer la couleur et le logo" style="--fc:var(--c${f.slot})">${ic(f.icon)}</button><b>${esc(f.name)}</b><span class="muted">${f.kind === "rev" ? "revenus" : f.kind === "neutre" ? "neutre" : ""}</span></div>
        <div class="row"><button class="btn ghost small" data-fren="${esc(f.name)}" type="button">Renommer</button>${f.kind === "dep" ? `<button class="btn ghost small" data-fdel="${esc(f.name)}" type="button">Supprimer</button>` : ""}<input class="inl" placeholder="Nouvelle catégorie" data-newcat="${esc(f.name)}" style="width:170px"><button class="btn small" data-addcat="${esc(f.name)}" type="button">Ajouter</button></div></div>
        <div class="cm-list">${cs.map((c) => `<div class="cm-row"><button type="button" class="av sm avbtn" data-cicon="${esc(c.name)}" title="Changer le logo" style="--fc:var(--c${f.slot})">${ic(c.icon || f.icon)}</button><span>${esc(c.name)}<span class="n">${used[c.name] || 0} op.</span></span>${c.name === E.UNCLASSED || f.kind === "neutre" ? `<span></span>` : `<div class="row"><button class="btn ghost small" data-cren="${esc(c.name)}" type="button">Renommer</button><select class="inl" data-cmove="${esc(c.name)}" aria-label="Famille de ${esc(c.name)}">${famSel(f.name)}</select><button class="btn ghost small" data-cdel="${esc(c.name)}" type="button">Supprimer…</button></div>`}</div>`).join("")}</div></div>`; }).join("")}
    </section>
    <section class="panel pad" style="margin-top:14px"><div class="ttl"><h2>Ce qu'Ardoise a appris <span class="muted" style="font-weight:400">· ${rules.length}</span></h2>${IBTN}</div><p class="sub infotxt" hidden>Un choix s'applique aux prochaines opérations du même marchand et aux opérations pas encore vérifiées. Les opérations vérifiées ne changent jamais. Pour PayPal et les intermédiaires, la règle tient aussi compte du montant.</p>
      <div class="tablewrap"><table class="checks rules"><tbody>${rules.map(([k, r]) => `<tr><td>${esc(r.example || k)}</td><td>${r.ask ? `<span class="tag warn">toujours demander</span>` : esc(r.cat || "")}</td><td class="muted">${r.ask ? "" : esc(E.TYPE_LABEL[r.type] || "")}</td><td class="r"><button class="btn ghost small" data-forget="${esc(k)}" type="button">Oublier</button></td></tr>`).join("") || `<tr><td class="muted">Rien pour l'instant.</td></tr>`}</tbody></table></div></section>
    <section class="panel pad" style="margin-top:14px"><div class="ttl"><h2>Imports</h2>${IBTN}</div><p class="sub infotxt" hidden>Chaque relevé déposé, et les opérations qu'il a ajoutées.</p>
      <div class="tablewrap"><table class="checks imps"><tbody>${data.imports.slice().reverse().map((i) => { const n = data.tx.filter((t) => t.src === i.id), nc = n.filter((t) => !t.ok).length; return `<tr><td class="num">${esc(new Date(i.at).toLocaleDateString("fr-FR"))}</td><td>${esc(i.file)}<div class="sub">${esc(i.subLabel || (data.subs[i.sub] || {}).label || "")}${i.period ? " · " + esc(dFR(i.period.from) + " → " + dFR(i.period.to)) : ""}</div></td><td class="r">${i.added} nouvelle${i.added > 1 ? "s" : ""} · ${i.dup} doublon${i.dup > 1 ? "s" : ""}${nc ? ` · <span class="neg">${nc} à vérifier</span>` : n.length ? ` · <span class="pos">vérifiées</span>` : ""}</td><td class="r">${n.length ? `<button class="btn ghost small" data-src="${i.id}" type="button">Voir</button>` : ""}</td></tr>`; }).join("") || `<tr><td class="muted">Aucun.</td></tr>`}</tbody></table></div></section>`;
  bindSecurityPanel();
  const gr = $("#ghRe"); if (gr) gr.onclick = () => ghDialog();
  const sc = $("#startChg"); if (sc) sc.onclick = startDateDialog;
  const go_ = $("#ghOut"); if (go_) go_.onclick = ghLogout;
  const gt = $("#ghTo"); if (gt) gt.onclick = () => ghDialog();
  const ax = $("#autoX"); if (ax) ax.onchange = () => { store.autoXlsx = ax.checked; try { localStorage.setItem("ardoise-autox", ax.checked ? "1" : "0"); } catch {} };
  const xn = $("#xNow"); if (xn) xn.onclick = () => writeXlsxToFolder(false);
  const ch = $("#chg"); if (ch) ch.onclick = pickFolder;
  const sv = $("#svM"); if (sv) sv.onclick = saveManual;
  const op = $("#opM"); if (op) op.onclick = openDataFile;
  $$("#themeSeg button").forEach((b) => (b.onclick = () => THEME.set(b.dataset.th)));
  // contrôle des soldes : aller voir les opérations en cause
  const chkAsset = (c) => (data.subs[c.sub] || {}).asset || "";
  const chkFrom = (c) => { const prev = C.checks.filter((x) => x.sub === c.sub && x.date < c.date && x.ok).pop(); return !prev ? "" : prev.raccord ? E.util.isoAdd(prev.date, -1) : prev.date; }; // relevé pris en cours de journée : on reprend toute sa journée
  $$("[data-chkops]").forEach((b) => (b.onclick = () => { const c = C.checks[+b.dataset.chkops]; ui.f = { ...emptyFilter(), acct: chkAsset(c), from: chkFrom(c), to: c.date }; go("ops"); }));
  $$("[data-chkamt]").forEach((b) => (b.onclick = () => { const c = C.checks[+b.dataset.chkamt]; ui.f = { ...emptyFilter(), acct: chkAsset(c), q: Math.abs(c.computed - c.solde).toFixed(2).replace(".", ",") }; go("ops"); }));
  if (typeof bindPfChecks === "function") bindPfChecks();
  if (ui.focusCheck) { ui.focusCheck = false; const r = $(".ko-row"); if (r) setTimeout(() => { r.scrollIntoView({ block: "center", behavior: "smooth" }); r.classList.add("flash"); }, 60); }
  $("#logos").onchange = (e) => { data.settings.logos = e.target.checked; after(e.target.checked ? "Logos activés." : "Logos désactivés."); };
  const err = (m) => { if (m) toast(m); else after(); };
  $("#addFam").onclick = () => { const n = $("#newFam").value.trim(); const r = E.addFamily(data, n); err(r); if (!r && n) styleDialog("fam", n, true); };
  $$("[data-addcat]").forEach((b) => (b.onclick = () => { const n = $(`[data-newcat="${CSS.escape(b.dataset.addcat)}"]`).value.trim(); const r = E.addCategory(data, n, b.dataset.addcat); err(r); if (!r && n) styleDialog("cat", n, true); }));
  $$("[data-fstyle]").forEach((b) => (b.onclick = () => styleDialog("fam", b.dataset.fstyle)));
  $$("[data-cicon]").forEach((b) => (b.onclick = () => styleDialog("cat", b.dataset.cicon)));
  $$("[data-cmove]").forEach((s) => (s.onchange = () => { E.moveCategory(data, s.dataset.cmove, s.value); after("Catégorie déplacée dans « " + s.value + " »."); }));
  $$("[data-cren]").forEach((b) => (b.onclick = () => askText("Renommer « " + b.dataset.cren + " »", b.dataset.cren, (v) => err(E.renameCategory(data, b.dataset.cren, v)), "Si ce nom existe déjà, les deux catégories sont fusionnées.")));
  $$("[data-fren]").forEach((b) => (b.onclick = () => askText("Renommer la famille « " + b.dataset.fren + " »", b.dataset.fren, (v) => err(E.renameFamily(data, b.dataset.fren, v)))));
  $$("[data-cdel]").forEach((b) => (b.onclick = () => {
    const from = b.dataset.cdel, n = used[from] || 0;
    dialog("Supprimer « " + from + " »", `<p>${n ? `${n} opération${n > 1 ? "s sont classées" : " est classée"} dans cette catégorie. Où ${n > 1 ? "les" : "la"} déplacer ?` : "Aucune opération dans cette catégorie."}</p><select class="inl" id="mergeTo">${catOpts(E.UNCLASSED)}</select>`, [{ label: "Annuler" }, { label: n ? "Fusionner et supprimer" : "Supprimer", primary: true, fn: () => { const to = $("#mergeTo").value; if (to === from) { toast("Choisis une autre catégorie."); return true; } err(E.mergeCategory(data, from, to)); } }]);
  }));
  $$("[data-fdel]").forEach((b) => (b.onclick = () => {
    const name = b.dataset.fdel, has = E.cats(data).some((c) => c.family === name);
    dialog("Supprimer la famille « " + name + " »", has ? `<p>Ses catégories seront déplacées dans :</p><select class="inl" id="famTo">${E.fams(data).filter((f) => f.name !== name && f.kind === "dep").map((f) => `<option>${esc(f.name)}</option>`).join("")}</select>` : "<p>Elle ne contient aucune catégorie.</p>", [{ label: "Annuler" }, { label: "Supprimer", primary: true, fn: () => err(E.deleteFamily(data, name, has ? $("#famTo").value : null)) }]);
  }));
  $$("[data-forget]").forEach((b) => (b.onclick = () => { E.forgetRule(data, b.dataset.forget); after("Règle oubliée."); }));
  $$("[data-src]").forEach((b) => (b.onclick = () => { ui.f = { ...emptyFilter(), srcs: [b.dataset.src] }; go("ops"); }));
}
function askText(title, value, fn, hint) {
  dialog(title, `<input class="inl" id="askIn" value="${esc(value)}" style="width:100%">${hint ? `<p class="muted">${esc(hint)}</p>` : ""}`, [{ label: "Annuler" }, { label: "Enregistrer", primary: true, fn: () => fn($("#askIn").value) }]);
  setTimeout(() => { const i = $("#askIn"); if (i) { i.focus(); i.select(); } }, 30);
}
