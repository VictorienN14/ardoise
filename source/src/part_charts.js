/* ---------- graphiques SVG ---------- */
const NS = "http://www.w3.org/2000/svg";
function niceTicks(min, max, n) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => span / s <= n) || 10 * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, out = [];
  for (let v = lo; v <= hi + step / 2; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}
const kfmt = (v) => Math.abs(v) >= 1000 ? (v / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " k€" : Math.round(v) + " €";
function svgEl(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

// les graphes partent du premier jour du suivi : la veille ne sert qu'aux soldes de départ
function plotDays() { const s = data.startDate; const p = s ? C.daily.filter((x) => x.date >= s) : C.daily; return p.length > 1 ? p : C.daily; }
function drawLine() {
  const box = $("#lineChart"); if (!box) return;
  let pts = plotDays();
  if (ui.range !== "all") { const days = ui.range === "1m" ? 31 : 92; pts = pts.slice(-days - 1); }
  box.innerHTML = "";
  const W = Math.max(320, box.clientWidth || 640), H = W < 520 ? 210 : 300, L = 54, R = 12, T = 10, B = 26;
  const vals = pts.flatMap((p) => [p.treso, p.patrimoine]);
  const ticks = niceTicks(Math.min(0, ...vals), Math.max(...vals), 4);
  const y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const sx = (i) => L + (i / Math.max(1, pts.length - 1)) * (W - L - R), sy = (v) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Trésorerie et patrimoine jour par jour" }, box);
  for (const t of ticks) { svgEl("line", { x1: L, x2: W - R, y1: sy(t), y2: sy(t), stroke: "var(--grid)", "stroke-width": 1 }, svg); svgEl("text", { x: L - 8, y: sy(t) + 4, "text-anchor": "end" }, svg).textContent = kfmt(t); }
  const step = Math.max(1, Math.ceil(pts.length / (W < 520 ? 4 : 7)));
  pts.forEach((p, i) => { if (i % step === 0 || i === pts.length - 1) { if (i !== pts.length - 1 && pts.length - 1 - i < step * 0.85) return; svgEl("text", { x: sx(i), y: H - 6, "text-anchor": i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle" }, svg).textContent = dShort(p.date); } });
  const path = (k) => pts.map((p, i) => (i ? "L" : "M") + sx(i).toFixed(1) + " " + sy(p[k]).toFixed(1)).join(" ");
  const same = pts.every((p) => Math.abs(p.patrimoine - p.treso) < 0.01);
  const defs = svgEl("defs", {}, svg); const gr = svgEl("linearGradient", { id: "gPat", x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
  svgEl("stop", { offset: "0%", "stop-color": "var(--s-pat)", "stop-opacity": 0.22 }, gr); svgEl("stop", { offset: "100%", "stop-color": "var(--s-pat)", "stop-opacity": 0 }, gr);
  svgEl("path", { d: path("patrimoine") + ` L${sx(pts.length - 1)} ${sy(y0)} L${sx(0)} ${sy(y0)} Z`, fill: "url(#gPat)", stroke: "none" }, svg);
  svgEl("path", { d: path("patrimoine"), fill: "none", stroke: "var(--s-pat)", "stroke-width": 2, "stroke-linejoin": "round" }, svg);
  svgEl("path", { d: path("treso"), fill: "none", stroke: "var(--s-rev)", "stroke-width": 2, "stroke-linejoin": "round", "stroke-dasharray": same ? "5 4" : "none" }, svg);
  const last = pts.length - 1;
  svgEl("circle", { cx: sx(last), cy: sy(pts[last].patrimoine), r: 4, fill: "var(--s-pat)", stroke: "var(--panel)", "stroke-width": 2 }, svg);
  // survol
  const cross = svgEl("line", { y1: T, y2: H - B, stroke: "var(--ink3)", "stroke-width": 1, opacity: 0 }, svg);
  const d1 = svgEl("circle", { r: 4, fill: "var(--s-pat)", stroke: "var(--panel)", "stroke-width": 2, opacity: 0 }, svg);
  const d2 = svgEl("circle", { r: 4, fill: "var(--s-rev)", stroke: "var(--panel)", "stroke-width": 2, opacity: 0 }, svg);
  const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; box.appendChild(tip);
  const hit = svgEl("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent", tabindex: 0 }, svg);
  let ki = last;
  const show = (i) => {
    ki = Math.max(0, Math.min(last, i)); const p = pts[ki], x = sx(ki);
    cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.setAttribute("opacity", 1);
    d1.setAttribute("cx", x); d1.setAttribute("cy", sy(p.patrimoine)); d1.setAttribute("opacity", 1);
    d2.setAttribute("cx", x); d2.setAttribute("cy", sy(p.treso)); d2.setAttribute("opacity", 1);
    const dayTx = data.tx.filter((t) => t.date === p.date);
    tip.innerHTML = `<div class="d">${esc(new Date(p.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" }))}</div>
      <div class="l"><b>${esc(eur(p.patrimoine))}</b><span><i style="background:var(--s-pat)"></i>Patrimoine</span></div>
      <div class="l"><b>${esc(eur(p.treso))}</b><span><i style="background:var(--s-rev)"></i>Trésorerie</span></div>
      <div class="l" style="margin-top:4px"><span class="muted">${C.banks.map((b) => esc(b.short) + " " + esc(eur0(p[b.id] || 0))).join(" · ")}</span></div>
      ${dayTx.length ? `<div class="l"><span class="muted">${dayTx.length} opération${dayTx.length > 1 ? "s" : ""} ce jour</span></div>` : ""}`;
    tip.hidden = false;
    const bw = box.clientWidth, px = (x / W) * bw;
    tip.style.left = Math.min(bw - tip.offsetWidth - 4, Math.max(0, px + 12)) + "px"; tip.style.top = "6px";
  };
  hit.addEventListener("pointermove", (e) => { const r = svg.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * W; show(Math.round(((x - L) / (W - L - R)) * last)); });
  hit.addEventListener("pointerleave", () => { tip.hidden = true; [cross, d1, d2].forEach((el) => el.setAttribute("opacity", 0)); });
  hit.addEventListener("focus", () => show(ki));
  hit.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(ki - 1); if (e.key === "ArrowRight") show(ki + 1); });
}
function drawBars() {
  const box = $("#barChart"); if (!box) return; box.innerHTML = "";
  const ms = C.months;
  const W = Math.max(320, box.clientWidth || 900), H = 230, L = 54, R = 12, T = 12, B = 26;
  const vals = ms.flatMap((m) => [m.rev, m.dep, m.cumSaved, m.saved]);
  const ticks = niceTicks(Math.min(0, ...vals), Math.max(...vals), 4);
  const y0 = ticks[0], y1 = ticks[ticks.length - 1], sy = (v) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Revenus et dépenses par mois", class: "scrub" }, box);
  for (const t of ticks) { svgEl("line", { x1: L, x2: W - R, y1: sy(t), y2: sy(t), stroke: t === 0 ? "var(--ink3)" : "var(--grid)", "stroke-width": 1 }, svg); svgEl("text", { x: L - 8, y: sy(t) + 4, "text-anchor": "end" }, svg).textContent = kfmt(t); }
  const gw = (W - L - R) / ms.length, bw = Math.min(34, gw * 0.28);
  // bande du mois touché, dessinée sous les barres
  const band = svgEl("rect", { x: L, y: T, width: gw, height: H - T - B, rx: 8, fill: "var(--accent-soft)", class: "band", opacity: 0 }, svg);
  const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; box.appendChild(tip);
  const groups = ms.map(() => svgEl("g", { class: "bm" }, svg));
  const bar = (g, x, v, fill) => { const yv = sy(Math.max(v, 0)), h = Math.abs(sy(v) - sy(0)); if (h < 0.5) return; const r = Math.min(4, h); svgEl("path", { d: `M${x} ${yv + h} V${yv + r} Q${x} ${yv} ${x + r} ${yv} H${x + bw - r} Q${x + bw} ${yv} ${x + bw} ${yv + r} V${yv + h} Z`, fill }, g); };
  const cum = [];
  ms.forEach((m, i) => {
    const cx = L + gw * i + gw / 2;
    bar(groups[i], cx - bw - 1, m.rev, "var(--g-rev)"); bar(groups[i], cx + 1, m.dep, "var(--g-dep)");
    cum.push([cx, sy(m.cumSaved)]);
    svgEl("text", { x: cx, y: H - 6, "text-anchor": "middle", class: "mlbl" }, svg).textContent = monShort(m.month) + (i === 0 || m.month.endsWith("-01") ? " " + m.month.slice(2, 4) : "");
  });
  if (cum.length > 1) svgEl("path", { d: cum.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" "), fill: "none", stroke: "var(--s-sav)", "stroke-width": 2, "stroke-dasharray": "6 4", "pointer-events": "none" }, svg);
  cum.forEach(([x, y]) => svgEl("circle", { cx: x, cy: y, r: 3.5, fill: "var(--s-sav)", stroke: "var(--panel)", "stroke-width": 2, "pointer-events": "none" }, svg));
  // épargné du mois : un point vert (positif) ou rouge (négatif), avec sa valeur
  ms.forEach((m, i) => {
    const g = groups[i], cx = L + gw * i + gw / 2, y = sy(m.saved), col = m.saved >= 0 ? "var(--good)" : "var(--bad)";
    svgEl("line", { x1: cx - bw - 4, x2: cx + bw + 4, y1: y, y2: y, stroke: col, "stroke-width": 2, "pointer-events": "none" }, g);
    svgEl("circle", { cx, cy: y, r: 5, fill: col, stroke: "var(--panel)", "stroke-width": 2, "pointer-events": "none" }, g);
    const lbl = svgEl("text", { x: cx + bw + 8, y: y + 4, "text-anchor": "start", style: `font-weight:600;fill:${col}`, "pointer-events": "none" }, g);
    lbl.textContent = (m.saved >= 0 ? "+" : "−") + kfmt(Math.abs(m.saved));
  });
  // glisser le doigt (ou la souris) de mois en mois
  const hit = svgEl("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent", class: "hit" }, svg);
  let cur = -1;
  const show = (i) => {
    if (i === cur) return; cur = i;
    groups.forEach((g, k) => g.classList.toggle("dim", i >= 0 && k !== i));
    if (i < 0) { tip.hidden = true; band.setAttribute("opacity", 0); return; }
    const m = ms[i];
    band.setAttribute("x", L + gw * i); band.setAttribute("opacity", 1);
    tip.innerHTML = `<div class="d">${esc(monFR(m.month))}</div><div class="l"><b>${esc(eur(m.rev))}</b><span><i style="background:var(--g-rev)"></i>Revenus</span></div><div class="l"><b>${esc(eur(m.dep))}</b><span><i style="background:var(--g-dep)"></i>Dépenses</span></div><div class="l"><b class="${m.saved >= 0 ? "pos" : "neg"}">${esc(signed(m.saved))}</b><span>Épargné du mois</span></div><div class="l"><b>${esc(eur(m.cumSaved))}</b><span><i style="background:var(--s-sav)"></i>Cumul</span></div>`;
    tip.hidden = false; const bwid = box.clientWidth, px = ((L + gw * i + gw) / W) * bwid;
    tip.style.left = (px + tip.offsetWidth > bwid ? Math.max(0, ((L + gw * i) / W) * bwid - tip.offsetWidth) : px) + "px"; tip.style.top = "4px";
    buzz();
  };
  const idx = (e) => { const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W; return Math.max(0, Math.min(ms.length - 1, Math.floor((x - L) / gw))); };
  hit.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") hit.setPointerCapture(e.pointerId); show(idx(e)); });
  hit.addEventListener("pointermove", (e) => show(idx(e)));
  hit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") show(-1); });
  svg.setAttribute("tabindex", 0);
  svg.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); show(Math.max(0, Math.min(ms.length - 1, (cur < 0 ? ms.length - 1 : cur) + (e.key === "ArrowRight" ? 1 : -1)))); } });
  svg.addEventListener("blur", () => show(-1));
}
/* petit retour tactile quand la sélection change (Android ; l'iPhone l'ignore) */
function buzz() { try { if (navigator.vibrate && matchMedia("(pointer:coarse)").matches) navigator.vibrate(6); } catch {} }
let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (data && (ui.view === "dash" || ui.view === "pat")) render(); }, 150); });


/* téléphone : glisser horizontalement sur un graphique fait défiler la courbe, pas la page */
(function () {
  let st = null;
  document.addEventListener("touchstart", (e) => { const c = e.target.closest && e.target.closest(".chart"); st = c && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dir: null } : null; }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!st || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (!st.dir) { const dx = Math.abs(t.clientX - st.x), dy = Math.abs(t.clientY - st.y); st.dir = dx >= dy * 0.7 ? "h" : "v"; }
    if (st.dir === "h" && e.cancelable) e.preventDefault();
  }, { passive: false });
  document.addEventListener("touchend", () => { st = null; }, { passive: true });
})();
