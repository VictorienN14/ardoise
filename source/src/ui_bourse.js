/* ---------------------------------------------------------------- bourse */
const ACC_ASSET = { PEA: "pea", "PEA-PME": "pea", CTO: "revolut-titres" };
function lineLinks(p) {
  const nm = encodeURIComponent(p.line.name || p.name);
  const fiche = p.line.kind === "ETF" ? `https://www.justetf.com/fr/etf-profile.html?isin=${p.isin}` : `https://www.google.com/finance/quote/${(p.line.ticker || "").replace(/\.PA$/, "")}:EPA`;
  return `<span class="links"><a href="${fiche}" target="_blank" rel="noopener">Fiche</a><a href="https://news.google.com/search?q=${nm}&hl=fr&gl=FR&ceid=FR:fr" target="_blank" rel="noopener">Actualités</a></span>`;
}
function divInfo(p) {
  if (p.line.kind === "ETF" && p.line.acc !== false) return `<span class="muted">capitalisant</span>`;
  const d = p.line.divs;
  if (!d || !d.length) return `<span class="muted">—</span>`;
  const last = d[d.length - 1];
  const next = E.util.isoAdd(last.date, 365);
  return `${esc(eur(last.value))} <span class="muted">ex ${esc(dFR(last.date))}</span><div class="sub">prochain vers ${esc(new Date(next + "T12:00:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" }))}</div>`;
}
function renderBourse(main) {
  const P = E.portfolio(data), PF = E.computePortfolio(data), T = PF.totals;
  const key = (data.settings.market || {}).key || "";
  const accounts = [...new Set([...PF.list.map((p) => p.account)])];
  const cash = P.cash || {};
  const weights = PF.open.filter((p) => p.value != null);
  if (!P.orders.length && !P.start.length) {
    main.innerHTML = `<section class="panel pad empty"><h2>Ton portefeuille</h2><p>Dépose tes avis d'opéré BoursoBank (PDF) avec « Importer des relevés » ou par glisser-déposer : Ardoise en déduit tes positions, ton prix de revient et tes plus-values.</p></section>`;
    return;
  }
  main.innerHTML = `
    ${T.missing.length ? `<div class="alert"><span>⚠</span><div><b>Positions de départ manquantes.</b> Tu as vendu ${T.missing.map((p) => `${esc(String(p.missing))} ${esc(p.name)}`).join(" et ")} sans qu'Ardoise connaisse leur achat (antérieur au suivi). Indique ce que tu détenais au ${esc(dFR(E.util.isoAdd(data.startDate, -1)))} pour calculer tes plus-values.
      <div class="row" style="margin-top:8px">${T.missing.map((p) => `<button class="btn small" data-start="${esc(p.account + "|" + p.isin)}" type="button">Renseigner ${esc(p.name)}</button>`).join("")}</div></div></div>` : ""}
    <section class="ledger">
      <div><div class="k">Valeur des positions</div><div class="v num">${esc(eur0(T.value))}</div><div class="s">${T.unpriced ? `${T.unpriced} ligne${T.unpriced > 1 ? "s" : ""} sans cours` : "toutes les lignes ont un cours"}</div></div>
      <div><div class="k">Investi (prix de revient)</div><div class="v num">${esc(eur0(T.cost))}</div><div class="s">frais d'achat inclus</div></div>
      <div><div class="k">Plus-value latente</div><div class="v num ${T.latent >= 0 ? "pos" : "neg"}">${esc(signed(T.latent).replace(/,\d\d/, ""))}</div><div class="s">${T.cost ? (T.latent >= 0 ? "+" : "") + ((T.latent / Math.max(1, T.cost - (PF.open.filter((p) => p.value == null).reduce((s, p) => s + p.cost, 0)))) * 100).toFixed(1).replace(".", ",") + " % sur les lignes cotées" : ""}</div></div>
      <div><div class="k">Plus-values réalisées</div><div class="v num ${T.realized >= 0 ? "pos" : "neg"}">${esc(signed(T.realized).replace(/,\d\d/, ""))}</div><div class="s">ventes depuis le ${esc(dFR(data.startDate))}</div></div>
    </section>
    <section class="panel pad" style="margin-top:14px">
      <div class="chart-head"><div><div class="ttl"><h2>Mes positions</h2>${IBTN}</div><div class="sub">${(() => { const d = PF.open.map((p) => p.priceDate).filter(Boolean).sort().pop(); return d ? "Cours du " + esc(dFR(d.slice(0, 10))) : "Aucun cours pour l'instant"; })()} </div><div class="sub infotxt" hidden>Cours modifiable à la main dans le tableau, ou mis à jour automatiquement avec une clé gratuite.</div></div>
        <div class="row"><button class="btn small" id="mkSet" type="button">${key ? "Clé de cours : configurée" : "Configurer les cours automatiques"}</button>${key ? `<button class="btn small primary" id="mkRefresh" type="button">Actualiser les cours</button>` : ""}</div></div>
      <div class="tablewrap"><table class="pf stack"><thead><tr><th>Valeur</th><th>Compte</th><th>Quantité</th><th>Prix de revient</th><th>Cours</th><th>Valeur</th><th>+/- value</th><th>Poids</th><th>Dividende</th><th>Code</th></tr></thead><tbody>
      ${PF.list.filter((p) => p.qty > 1e-9).map((p) => `<tr>
        <td><div class="opcell"><span class="av sm" style="--fc:var(${p.line.kind === "ETF" ? "--c7" : "--c1"})">${ic(p.line.kind === "ETF" ? "piggy" : "tag")}</span><div><span class="nm">${esc(p.name)}</span><div class="sub">${esc(p.line.kind || "")} · ${esc(p.isin)}${lineLinks(p)}</div></div></div></td>
        <td>${esc(p.account)}</td><td>${esc(String(p.qty).replace(".", ","))}</td><td>${p.pru != null ? esc(eur(p.pru)) : "–"}</td>
        <td><input type="number" step="0.001" inputmode="decimal" data-price="${esc(p.isin)}" value="${p.price != null ? p.price : ""}" placeholder="cours" aria-label="Cours de ${esc(p.name)}"></td>
        <td><b>${p.value != null ? esc(eur(p.value)) : "–"}</b></td>
        <td class="${p.latent == null ? "" : p.latent >= 0 ? "pos" : "neg"}">${p.latent != null ? esc(signed(p.latent)) + `<div class="sub">${(p.latent >= 0 ? "+" : "") + ((p.latent / p.cost) * 100).toFixed(1).replace(".", ",")} %</div>` : "–"}</td>
        <td>${p.value != null && T.value ? Math.round((p.value / T.value) * 100) + " %" : "–"}</td>
        <td>${divInfo(p)}</td>
        <td><input class="tk" data-ticker="${esc(p.isin)}" value="${esc(p.line.ticker || "")}" placeholder="ex. SAN.PA" aria-label="Code de cotation"></td></tr>`).join("") || `<tr><td colspan="10" class="muted">Aucune position ouverte.</td></tr>`}
      </tbody></table></div>
    </section>
    <div class="grid" style="margin-top:14px">
      <section class="panel pad"><h2>Historique des ordres</h2><div class="tablewrap" style="margin-top:8px"><table class="pf stack" style="min-width:640px"><thead><tr><th>Valeur</th><th>Date</th><th>Sens</th><th>Quantité</th><th>Cours</th><th>Frais</th><th>Net</th><th>Plus-value</th></tr></thead><tbody>
        ${P.orders.slice().reverse().map((o) => `<tr><td>${esc(o.name)}<div class="sub">${esc(o.account)} · ${esc(o.broker || "")}</div></td><td>${esc(dFR(o.date))}</td><td><span class="side ${o.side === "achat" ? "a" : "v"}">${o.side}</span></td><td>${esc(String(o.qty).replace(".", ","))}</td><td>${esc(eur(o.price))}</td><td>${esc(eur(o.commission + o.frais))}</td><td>${esc(eur(o.net))}</td><td class="${o.realized == null ? "muted" : o.realized >= 0 ? "pos" : "neg"}">${o.side === "vente" ? (o.realized == null ? "achat inconnu" : esc(signed(o.realized))) : ""}</td></tr>`).join("")}
        ${P.start.map((s) => `<tr><td>${esc(s.name)}<div class="sub">${esc(s.account)} · position de départ</div></td><td>${esc(dFR(s.date))}</td><td><span class="side a">départ</span></td><td>${esc(String(s.qty).replace(".", ","))}</td><td>${esc(eur(s.pru))}</td><td></td><td>${esc(eur(s.qty * s.pru))}</td><td><button class="btn ghost small" data-start="${esc(s.account + "|" + s.isin)}" type="button">Modifier</button></td></tr>`).join("")}
      </tbody></table></div></section>
      <section class="panel pad"><h2>Répartition</h2><div class="sub">Par ligne, sur la valeur cotée</div>
        ${weights.length ? `<div class="mix" style="height:14px">${weights.map((p, i) => `<i style="width:${(p.value / T.value) * 100}%;background:var(--c${[1, 7, 3, 2, 4, 5, 6][i % 7]})" title="${esc(p.name)}"></i>`).join("")}</div><div class="famlist">${weights.map((p, i) => `<div class="fam-i"><span class="famdot" style="background:var(--c${[1, 7, 3, 2, 4, 5, 6][i % 7]})"></span><span>${esc(p.name)}</span><span class="v">${esc(eur0(p.value))}</span><span class="p">${Math.round((p.value / T.value) * 100)} %</span></div>`).join("")}</div>` : `<p class="muted" style="margin-top:10px">Saisis un cours pour chaque ligne pour voir la répartition.</p>`}
        <h2 style="margin-top:18px">Reporter dans le patrimoine</h2>
        <p class="sub" style="margin:4px 0 8px">Valeur des positions + espèces non investies, enregistrée comme valorisation du jour.</p>
        ${accounts.map((a) => { const v = PF.open.filter((p) => p.account === a && p.value != null).reduce((s, p) => s + p.value, 0); return `<div class="row" style="margin-bottom:6px"><b style="min-width:42px">${esc(a)}</b><span class="num">${esc(eur(v))}</span><span class="muted">+ espèces</span><input class="inl" type="number" step="0.01" data-cash="${esc(a)}" value="${cash[a] != null ? cash[a] : ""}" placeholder="0" style="width:100px"><button class="btn small" data-report="${esc(a)}" type="button">Reporter</button></div>`; }).join("")}
        <label class="check" style="margin-top:6px"><input type="checkbox" id="autoRep"${P.autoReport ? " checked" : ""}> Reporter automatiquement après chaque actualisation des cours</label>
      </section>
    </div>`;
  $$("[data-price]").forEach((i) => (i.onchange = () => { const v = parseFloat(String(i.value).replace(",", ".")); P.lines[i.dataset.price].price = Number.isFinite(v) ? { value: v, date: todayISO(), source: "manuel" } : null; after(); }));
  $$("[data-ticker]").forEach((i) => (i.onchange = () => { P.lines[i.dataset.ticker].ticker = i.value.trim().toUpperCase(); after("Code de cotation enregistré."); }));
  $$("[data-cash]").forEach((i) => (i.onchange = () => { P.cash = P.cash || {}; const v = parseFloat(String(i.value).replace(",", ".")); P.cash[i.dataset.cash] = Number.isFinite(v) ? v : 0; markDirty(); }));
  $$("[data-report]").forEach((b) => (b.onclick = () => reportToPatrimoine(b.dataset.report, true)));
  $("#autoRep").onchange = (e) => { P.autoReport = e.target.checked; markDirty(); };
  $$("[data-start]").forEach((b) => (b.onclick = () => startDialog(...b.dataset.start.split("|"))));
  $("#mkSet").onclick = marketDialog;
  const mr = $("#mkRefresh"); if (mr) mr.onclick = () => refreshMarket(false);
}
function reportToPatrimoine(acc, loud) {
  const PF = E.computePortfolio(data), P = E.portfolio(data);
  const asset = ACC_ASSET[acc] || "pea";
  const lines = PF.open.filter((p) => p.account === acc);
  if (lines.some((p) => p.value == null)) { if (loud) toast("Il manque le cours d'au moins une ligne du " + acc + "."); return false; }
  const v = Math.round((lines.reduce((s, p) => s + p.value, 0) + ((P.cash || {})[acc] || 0)) * 100) / 100;
  const d = todayISO() < data.startDate ? data.startDate : todayISO();
  data.valuations = data.valuations.filter((x) => !(x.asset === asset && x.date === d));
  data.valuations.push({ asset, date: d, value: v, source: "portefeuille" });
  recompute(); markDirty(); if (loud) { toast(`${acc} : ${eur(v)} reportés dans le patrimoine au ${dFR(d)}.`); render(); }
  return true;
}
function startDialog(acc, isin) {
  const P = E.portfolio(data), s = P.start.find((x) => x.isin === isin && x.account === acc), name = (P.lines[isin] || {}).name || isin;
  dialog("Position de départ · " + name, `<p class="soft">Ce que tu détenais sur ton ${esc(acc)} au ${esc(dFR(E.util.isoAdd(data.startDate, -1)))}, avant tes avis d'opéré. Le prix de revient unitaire (PRU) est affiché par BoursoBank dans ton portefeuille.</p>
    <div class="row"><label class="field">Quantité<input class="inl" id="stQ" type="number" step="0.0001" value="${s ? s.qty : ""}"></label><label class="field">PRU (€)<input class="inl" id="stP" type="number" step="0.001" value="${s ? s.pru : ""}"></label></div>`, [
    { label: "Annuler" },
    { label: "Enregistrer", primary: true, fn: () => { const q = parseFloat(String($("#stQ").value).replace(",", ".")), pr = parseFloat(String($("#stP").value).replace(",", ".")); if (!(q >= 0) || !(pr >= 0)) { toast("Saisis une quantité et un PRU."); return true; } E.setStartPosition(data, isin, acc, name, q, pr); after("Position de départ enregistrée."); } },
  ]);
}
function marketDialog() {
  const m = data.settings.market || {};
  dialog("Cours automatiques", `<p>Ardoise peut récupérer les cours (différés de 15 minutes) et les dividendes chez <b>EODHD</b>, avec une clé gratuite : 20 requêtes par jour, une par ligne à chaque actualisation. Ardoise appelle EODHD directement depuis ton appareil, avec les seuls codes de cotation (jamais tes quantités ni tes montants).</p>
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
  if (!todo.length) { if (!silent) toast("Renseigne d'abord le code de cotation de tes lignes (ex. SAN.PA)."); return; }
  let ok = 0, fail = [];
  for (const p of todo) {
    try {
      const r = await fetch(`https://eodhd.com/api/real-time/${encodeURIComponent(p.line.ticker)}?api_token=${encodeURIComponent(key)}&fmt=json`);
      if (!r.ok) throw new Error(r.status === 402 || r.status === 429 ? "quota du jour atteint" : "erreur " + r.status);
      const j = await r.json(); const v = parseFloat(j.close);
      if (!Number.isFinite(v) || v <= 0) throw new Error("cours introuvable");
      P.lines[p.isin].price = { value: v, date: j.timestamp ? new Date(j.timestamp * 1000).toISOString() : todayISO(), source: "EODHD" };
      ok++;
      // dividendes des actions : au plus une fois par mois
      const L = P.lines[p.isin];
      if (L.kind !== "ETF" && (!L.divsAt || E.util.daysBetween(L.divsAt, todayISO()) > 30)) {
        const rd = await fetch(`https://eodhd.com/api/div/${encodeURIComponent(p.line.ticker)}?api_token=${encodeURIComponent(key)}&fmt=json&from=${E.util.isoAdd(todayISO(), -400)}`);
        if (rd.ok) { const dj = await rd.json(); if (Array.isArray(dj)) { L.divs = dj.map((x) => ({ date: x.date, value: parseFloat(x.value), pay: x.paymentDate })).filter((x) => x.value > 0); L.divsAt = todayISO(); } }
      }
    } catch (e) { fail.push(p.name + " (" + (e.message === "Failed to fetch" ? "service injoignable" : e.message) + ")"); }
  }
  if (ok && P.autoReport) for (const a of new Set(PF.open.map((p) => p.account))) reportToPatrimoine(a, false);
  recompute(); markDirty();
  if (!silent || fail.length) toast(ok ? `${ok} cours mis à jour${fail.length ? " · échec : " + fail.join(", ") : "."}` : "Aucun cours récupéré : " + fail.join(", "));
  render();
}
