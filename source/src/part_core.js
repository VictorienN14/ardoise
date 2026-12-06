"use strict";
const E = window.ArdoiseEngine, X = window.ArdoiseXlsx;
const withStartFlag = (d) => { if (ui.startChosen) d.settings.startSet = true; return d; };
const firstOfMonth = () => new Date().toISOString().slice(0, 8) + "01";
const DATA_FILE = "ardoise-donnees.json", BACKUP_FILE = "ardoise-donnees.sauvegarde.json", XLSX_FILE = "Ardoise - synthese.xlsx";

/* ---------------------------------------------------------------- utilitaires */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtE = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const fmtE0 = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const eur = (v) => fmtE.format(v || 0), eur0 = (v) => fmtE0.format(v || 0);
const signed = (v) => (v > 0 ? "+" : "") + eur(v);
const dFR = (iso) => iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "";
const dShort = (iso) => { const d = new Date(iso + "T12:00:00"); return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
const monFR = (m) => { const d = new Date(m + "-01T12:00:00"); const s = d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }); return s[0].toUpperCase() + s.slice(1); };
const monShort = (m) => new Date(m + "-01T12:00:00").toLocaleDateString("fr-FR", { month: "short" }).replace(".", "");
const todayISO = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const NEUTRAL = new Set(["interne"]);

function toast(msg, action) {
  const el = document.createElement("div"); el.className = "toast";
  const span = document.createElement("span"); span.textContent = msg; el.appendChild(span);
  if (action) { const b = document.createElement("button"); b.type = "button"; b.textContent = action.label; b.onclick = () => { action.fn(); el.remove(); }; el.appendChild(b); }
  $("#toasts").appendChild(el); setTimeout(() => el.remove(), action ? 9000 : 5000);
}
function dialog(title, bodyHtml, buttons) {
  const d = $("#dlg"); $("#dlgT").textContent = title; $("#dlgB").innerHTML = bodyHtml;
  const f = $("#dlgF"); f.innerHTML = "";
  for (const b of buttons || [{ label: "Fermer", primary: true }]) {
    const el = document.createElement("button"); el.type = "button"; el.className = "btn" + (b.primary ? " primary" : ""); el.textContent = b.label;
    el.onclick = async () => { if (b.fn) { const keep = await b.fn(); if (keep === true) return; } d.close(); };
    f.appendChild(el);
  }
  if (!d.open) d.showModal();
}
$("#dlgX").onclick = () => $("#dlg").close();

/* ---------------------------------------------------------------- état */
let data = null, C = null;
const ui = { view: "dash", period: "all", range: "all", f: { q: "", month: "", acct: "", toClass: false, type: "", cat: "" }, open: null, limit: 250, linkSel: new Set(), assetEdit: {} };
const store = { mode: null, dir: null, lastMod: 0, dirty: false, saving: false, autoXlsx: true, timer: null, xTimer: null };

function recompute() { C = E.compute(data); }

/* ---------------------------------------------------------------- stockage : dossier OneDrive */
const idb = {
  open() { return new Promise((res, rej) => { const r = indexedDB.open("ardoise", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async get(k) { try { const db = await this.open(); return await new Promise((res) => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch { return null; } },
  async set(k, v) { try { const db = await this.open(); await new Promise((res) => { const t = db.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = res; t.onerror = res; }); } catch {} },
};
const fsSupported = typeof window.showDirectoryPicker === "function";

async function pickFolder() {
  try {
    const dir = await window.showDirectoryPicker({ id: "ardoise", mode: "readwrite" });
    store.dir = dir; store.mode = "fs"; await idb.set("dir", dir);
    await loadFromFolder(true);
  } catch (e) { if (e && e.name !== "AbortError") toast("Le dossier n'a pas pu être ouvert : " + e.message); }
}
async function regainAccess() {
  if (!store.dir) return pickFolder();
  try {
    const p = await store.dir.requestPermission({ mode: "readwrite" });
    if (p === "granted") { store.mode = "fs"; await loadFromFolder(false); } else toast("Accès au dossier refusé.");
  } catch { pickFolder(); }
}
async function readJsonFile(name) {
  try { const fh = await store.dir.getFileHandle(name); const f = await fh.getFile(); return { json: JSON.parse(await f.text()), lastMod: f.lastModified }; }
  catch (e) { if (e.name === "NotFoundError") return null; throw e; }
}
async function writeFile(name, content) {
  const fh = await store.dir.getFileHandle(name, { create: true });
  const w = await fh.createWritable(); await w.write(content); await w.close();
  return (await fh.getFile()).lastModified;
}
async function loadFromFolder(fresh) {
  setStore("busy", "Lecture du dossier…");
  try {
    const r = await readJsonFile(DATA_FILE);
    if (r && r.json && r.json.app === "ardoise") {
      const before = (r.json.version || 1) < 2 ? JSON.stringify(r.json) : null;
      data = r.json; store.lastMod = r.lastMod; store.dirty = false;
      const mg = E.migrate(data);
      recompute(); setStore("ok"); render();
      if (mg.migrated) {
        try { await writeFile("ardoise-donnees.v1.sauvegarde.json", before); } catch {}
        markDirty(); ui.view = "dash"; render();
        dialog("Bienvenue dans Ardoise 2", `<p>Tes catégories ont été réorganisées en familles (Logement, Vie courante, Repas &amp; sorties…). Les nouvelles catégories : <b>Loyer</b> et <b>Énergie &amp; assurance habitation</b>, <b>Équipement maison</b>, <b>Vêtements &amp; accessoires</b>, <b>Streaming &amp; divertissement</b>, <b>Sport</b> séparé de <b>Sorties &amp; activités</b>.</p><p>Les opérations que tu avais classées toi-même sont marquées comme vérifiées. Les autres sont « à vérifier » : passe-les en revue dans Opérations, elles ne seront plus jamais modifiées une fois vérifiées.</p><p class="muted">Une copie de ton ancien fichier est gardée dans ton dossier : ardoise-donnees.v1.sauvegarde.json.</p>`);
      } else if (fresh) toast("Données chargées depuis « " + store.dir.name + " ».");
    }
    else if (r) { setStore("warn", "Fichier illisible"); toast("« " + DATA_FILE + " » existe mais n'est pas un fichier Ardoise."); }
    else { data = withStartFlag(E.emptyData(ui.pendingStart || firstOfMonth())); recompute(); store.dirty = true; await saveNow(); render(); toast("Nouveau fichier « " + DATA_FILE + " » créé dans « " + store.dir.name + " »."); }
  } catch (e) { setStore("warn", "Accès au dossier à rétablir"); render(); }
}
function setStore(state, txt) {
  const chip = $("#storeChip"); chip.className = "acctbtn " + (state || "");
  let t = txt;
  if (!t) {
    if (store.mode === "gh") t = (store.dirty ? "Enregistrement… · " : "Synchronisé · ") + "GitHub « " + GH.cfg().repo + " »";
    else if (store.mode === "fs" && store.dir) t = (store.dirty ? "Enregistrement… · " : "Enregistré · ") + "dossier « " + store.dir.name + " »";
    else if (store.mode === "manual") t = store.dirty ? "Modifications non enregistrées" : "Fichier à jour";
    else t = "Aucun dossier";
  }
  $("#storeTxt").textContent = t; chip.title = t + " · mon compte et réglages";
}
function markDirty() {
  if (!data) return;
  store.dirty = true; data.updatedAt = new Date().toISOString();
  if (store.mode === "fs") { setStore("busy"); clearTimeout(store.timer); store.timer = setTimeout(saveNow, 700); }
  else if (store.mode === "gh") { setStore("busy"); clearTimeout(store.timer); store.timer = setTimeout(GH.save, 1500); }
  else { setStore("warn"); try { localStorage.setItem("ardoise-cache", JSON.stringify(data)); } catch {} }
}
async function saveNow() {
  if (store.mode !== "fs" || !store.dir || store.saving) return;
  store.saving = true;
  try {
    const cur = await readJsonFile(DATA_FILE).catch(() => null);
    if (cur && store.lastMod && cur.lastMod > store.lastMod + 1500 && cur.json && cur.json.updatedAt > data.updatedAt) {
      store.saving = false;
      dialog("Données modifiées ailleurs", `<p>Le fichier de ton dossier a été modifié depuis un autre appareil (${esc(new Date(cur.lastMod).toLocaleString("fr-FR"))}) pendant que tu travaillais ici.</p><p class="soft">Choisis la version à garder.</p>`, [
        { label: "Garder celle de l'autre appareil", fn: async () => { data = cur.json; E.migrate(data); store.lastMod = cur.lastMod; store.dirty = false; recompute(); render(); setStore("ok"); } },
        { label: "Garder celle-ci", primary: true, fn: async () => { store.lastMod = cur.lastMod; await saveNow(); } },
      ]);
      return;
    }
    store.lastMod = await writeFile(DATA_FILE, JSON.stringify(data, null, 1));
    store.dirty = false; setStore("ok");
    if (store.autoXlsx) { clearTimeout(store.xTimer); store.xTimer = setTimeout(() => writeXlsxToFolder(true), 2500); }
  } catch (e) { setStore("warn", "Échec de l'enregistrement"); toast("Enregistrement impossible : " + e.message); }
  store.saving = false;
}
async function checkRemote() {
  if (store.mode === "gh") return GH.check();
  if (store.mode !== "fs" || !store.dir || store.dirty || store.saving) return;
  try {
    const p = await store.dir.queryPermission({ mode: "readwrite" }); if (p !== "granted") return;
    const fh = await store.dir.getFileHandle(DATA_FILE); const f = await fh.getFile();
    if (f.lastModified > store.lastMod + 1500) {
      const j = JSON.parse(await f.text());
      if (j.app === "ardoise") { data = j; E.migrate(data); store.lastMod = f.lastModified; recompute(); render(); toast("Données mises à jour depuis ton autre appareil."); }
    }
  } catch {}
}
window.addEventListener("focus", checkRemote);
setInterval(checkRemote, 30000);
window.addEventListener("beforeunload", (e) => { if (store.dirty && (store.mode === "manual" || store.mode === "gh")) { if (store.mode === "gh") GH.save(); e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && store.mode === "gh" && store.dirty) GH.save(); if (document.visibilityState === "visible") checkRemote(); });

/* ---------------------------------------------------------------- stockage : dépôt GitHub privé (PC + téléphone) */
const GH = {
  cfg() { if (SEC.hasPin()) return (SEC.mem && SEC.mem.gh) || {}; try { return JSON.parse(localStorage.getItem("ardoise-gh") || "null") || {}; } catch { return {}; } },
  setCfg(c) {
    if (SEC.hasPin()) { if (SEC.mem) { SEC.mem.gh = c || {}; if (!c) SEC.mem.dataKey = null; SEC.persist(); } return; }
    try { if (c) localStorage.setItem("ardoise-gh", JSON.stringify(c)); else localStorage.removeItem("ardoise-gh"); } catch {}
  },
  sha: null, etag: null,
  url(c) { return `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${c.path || DATA_FILE}`; },
  async req(method, url, body, headers, c) {
    c = c || GH.cfg();
    const r = await fetch(url, { method, cache: "no-store", headers: { Authorization: "Bearer " + c.token, "X-GitHub-Api-Version": "2022-11-28", Accept: "application/vnd.github+json", ...(body ? { "Content-Type": "application/json" } : {}), ...(headers || {}) }, body: body ? JSON.stringify(body) : undefined });
    return r;
  },
  enc(str) { const b = new TextEncoder().encode(str); let bin = ""; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); },
  dec(b64) { const bin = atob(b64.replace(/\s/g, "")); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); },
  // Vérifie l'accès au dépôt ; renvoie un message d'erreur ou null
  async test(c) {
    try {
      const r = await GH.req("GET", `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`, null, null, c);
      if (r.status === 401) return "Jeton refusé : vérifie-le, ou il a peut-être expiré.";
      if (r.status === 404) return "Dépôt introuvable avec ce jeton : vérifie ton pseudo, le nom du dépôt, et que le jeton y a accès.";
      if (!r.ok) return "GitHub a répondu " + r.status + ".";
      const j = await r.json();
      if (!j.private) return "PUBLIC";
      return null;
    } catch { return "GitHub est injoignable : vérifie ta connexion internet."; }
  },
  async read(c) {
    c = c || GH.cfg();
    const r = await GH.req("GET", GH.url(c), null, null, c);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("GitHub a répondu " + r.status);
    const meta = await r.json();
    let text;
    if (meta.content && meta.encoding === "base64") text = GH.dec(meta.content);
    else { const rr = await GH.req("GET", GH.url(c), null, { Accept: "application/vnd.github.raw+json" }, c); text = await rr.text(); }
    GH.etag = r.headers.get("ETag");
    let json = JSON.parse(text);
    if (json && json.app === "ardoise-chiffre") json = await SEC.decryptData(json);
    return { json, sha: meta.sha };
  },
  async connect(c, fresh) {
    setStore("busy", "Connexion à GitHub…");
    const got = await GH.read(c);
    GH.setCfg(c); store.mode = "gh";
    if (got) {
      const before = (got.json.version || 1) < 2;
      data = got.json; GH.sha = got.sha; store.dirty = false;
      const mg = E.migrate(data); recompute(); setStore("ok"); render();
      if (mg.migrated || before) markDirty();
      if (fresh) toast("Connecté : données chargées depuis GitHub.");
      return true;
    }
    GH.sha = null; return false;
  },
  async save() {
    if (store.mode !== "gh" || store.saving || !data) return;
    store.saving = true; clearTimeout(store.timer);
    const c = GH.cfg();
    try {
      const payload = SEC.mem && SEC.mem.dataKey ? await SEC.encryptData(data) : data;
      const body = { message: "Ardoise : enregistrement du " + new Date().toLocaleString("fr-FR"), content: GH.enc(JSON.stringify(payload, null, 1)) };
      if (GH.sha) body.sha = GH.sha;
      const r = await GH.req("PUT", GH.url(c), body, null, c);
      if (r.status === 409 || r.status === 422) {
        store.saving = false;
        const cur = await GH.read(c);
        // fichier inchangé sur GitHub : simple collision avec une autre écriture du dépôt (robot des cours…), on réessaie
        if (cur && cur.sha === GH.sha && (GH.retry = (GH.retry || 0) + 1) <= 3) { setTimeout(GH.save, 1500 * GH.retry); return; }
        GH.retry = 0;
        dialog("Données modifiées sur un autre appareil", `<p>Tes données ont été enregistrées depuis un autre appareil (${esc(new Date(cur.json.updatedAt).toLocaleString("fr-FR"))}) pendant que tu travaillais ici.</p><p class="soft">Choisis la version à garder.</p>`, [
          { label: "Garder celle de l'autre appareil", fn: async () => { data = cur.json; E.migrate(data); GH.sha = cur.sha; store.dirty = false; recompute(); render(); setStore("ok"); } },
          { label: "Garder celle-ci", primary: true, fn: async () => { GH.sha = cur.sha; await GH.save(); } },
        ]);
        return;
      }
      if (r.status === 401) throw new Error("jeton refusé ou expiré (Réglages › GitHub)");
      if (!r.ok) throw new Error("GitHub a répondu " + r.status);
      const j = await r.json(); GH.sha = j.content.sha; GH.etag = null; GH.retry = 0;
      store.dirty = false; setStore("ok");
    } catch (e) { setStore("warn", "Non synchronisé"); toast("Enregistrement sur GitHub impossible : " + (e.message === "Failed to fetch" ? "pas de connexion" : e.message) + ". Nouvel essai à la prochaine modification."); }
    store.saving = false;
  },
  async check() {
    if (store.mode !== "gh" || store.dirty || store.saving) return;
    const c = GH.cfg();
    try {
      const r = await GH.req("GET", GH.url(c), null, GH.etag ? { "If-None-Match": GH.etag } : null, c);
      if (r.status === 304 || !r.ok) return;
      const meta = await r.json();
      if (meta.sha === GH.sha) { GH.etag = r.headers.get("ETag"); return; }
      const got = await GH.read(c);
      if (got && !store.dirty) { data = got.json; E.migrate(data); GH.sha = got.sha; recompute(); render(); toast("Données mises à jour depuis ton autre appareil."); }
    } catch (e) { if (e.needKey && !ui.askingKey) { ui.askingKey = true; askRecovery(async () => { ui.askingKey = false; await GH.check(); }); } }
  },
};
function ghDialog(after) {
  const c = GH.cfg();
  dialog("Connexion à GitHub", `<p class="soft">Tes données sont dans un dépôt <b>privé</b> de ton compte GitHub. Ce jeton reste sur cet appareil ; il faut le saisir une fois sur chaque appareil.</p>
    <label class="field">Ton pseudo GitHub<input class="inl" id="ghO" value="${esc(c.owner || "")}" autocomplete="username"></label>
    <label class="field">Nom du dépôt privé de données<input class="inl" id="ghR" value="${esc(c.repo || "ardoise-donnees")}"></label>
    <label class="field">Jeton d'accès (commence par github_pat_)<input class="inl" id="ghT" type="password" value="${esc(c.token || "")}" autocomplete="off"></label>
    <p class="muted" id="ghErr"></p>`, [
    { label: "Annuler" },
    { label: "Se connecter", primary: true, fn: async () => {
      const nc = { owner: $("#ghO").value.trim(), repo: $("#ghR").value.trim(), token: $("#ghT").value.trim(), path: DATA_FILE };
      if (!nc.owner || !nc.repo || !nc.token) { $("#ghErr").textContent = "Remplis les trois champs."; return true; }
      $("#ghErr").textContent = "Vérification…";
      const err = await GH.test(nc);
      if (err === "PUBLIC") { $("#ghErr").innerHTML = `<b class="neg">Ce dépôt est public : tout le monde pourrait lire tes comptes.</b> Passe-le en privé (Settings › General › Change visibility) puis réessaie.`; return true; }
      if (err) { $("#ghErr").textContent = err; return true; }
      try {
        const had = data;
        const found = await GH.connect(nc, true);
        if (!found) setTimeout(() => firstUpload(had), 50);
        if (after) after();
      } catch (e) {
        if (e.needKey) { GH.setCfg(nc); setTimeout(() => askRecovery(() => GH.connect(nc, true)), 50); return; }
        $("#ghErr").textContent = "Lecture impossible : " + e.message; return true;
      }
    } },
  ]);
}
function firstUpload(current) {
  dialog("Premier envoi vers GitHub", `<p>Le dépôt ne contient pas encore de données. Que veux-tu y mettre ?</p>`, [
    ...(current ? [{ label: "Les données ouvertes ici", primary: true, fn: async () => { data = current; store.mode = "gh"; recompute(); markDirty(); await GH.save(); render(); toast("Données envoyées sur GitHub."); } }] : []),
    { label: "Mon fichier ardoise-donnees.json", primary: !current, fn: () => { ui.uploadToGh = true; $("#dataIn").click(); } },
    { label: "Un nouveau suivi", fn: async () => { data = withStartFlag(E.emptyData(ui.pendingStart || firstOfMonth())); store.mode = "gh"; recompute(); markDirty(); await GH.save(); render(); } },
  ]);
}
function ghLogout() { GH.setCfg(null); GH.sha = null; store.mode = null; data = null; C = null; render(); toast("Déconnecté de GitHub sur cet appareil. Tes données restent dans ton dépôt."); }

// mode manuel (navigateur sans accès aux dossiers)
function openDataFile() { $("#dataIn").click(); }
$("#dataIn").onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const j = JSON.parse(await f.text()); if (j.app !== "ardoise") throw new Error("ce n'est pas un fichier Ardoise"); data = j; E.migrate(data);
    if (ui.uploadToGh) { ui.uploadToGh = false; store.mode = "gh"; recompute(); markDirty(); await GH.save(); render(); toast("Ton fichier est maintenant sur GitHub."); return; }
    store.mode = "manual"; store.dirty = false; recompute(); setStore("ok"); render(); }
  catch (err) { toast("Fichier non reconnu : " + err.message); }
};
function downloadBlob(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
function saveManual() { downloadBlob(DATA_FILE, new Blob([JSON.stringify(data, null, 1)], { type: "application/json" })); store.dirty = false; setStore("ok"); }

/* ---------------------------------------------------------------- import des relevés */
let pdfReady = null;
function initPdf() {
  if (pdfReady) return pdfReady;
  pdfReady = (async () => {
    const src = $("#pdfWorkerSrc").textContent;
    pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  })();
  return pdfReady;
}
async function pdfPages(file) {
  await initPdf();
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), disableFontFace: true }).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) { const pg = await doc.getPage(p); const tc = await pg.getTextContent(); pages.push(tc.items.map((i) => ({ str: i.str, x: i.transform[4], y: i.transform[5], w: i.width }))); }
  return pages;
}
// certaines banques exportent leurs CSV en Windows-1252 : on retombe dessus si le fichier n'est pas en UTF-8
async function csvText(f) {
  const buf = await f.arrayBuffer();
  try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { return new TextDecoder("windows-1252").decode(buf); }
}
async function importFiles(files) {
  if (!data) { toast("Choisis d'abord ton dossier de données."); return; }
  const list = [...files].filter((f) => /\.(pdf|csv)$/i.test(f.name));
  if (!list.length) { toast("Dépose des relevés PDF ou des exports CSV de ta banque."); return; }
  if (store.mode === "fs" && store.dir) { try { await writeFile(BACKUP_FILE, JSON.stringify(data)); } catch {} }
  const reports = [];
  // CSV d'abord (soldes ligne à ligne), puis PDF par ordre de date
  list.sort((a, b) => (/\.csv$/i.test(b.name) - /\.csv$/i.test(a.name)) || a.name.localeCompare(b.name));
  const parsedList = [];
  for (const f of list) {
    try {
      const parsed = /\.csv$/i.test(f.name) ? E.parseCsv(await csvText(f)) : E.parsePdfPages(await pdfPages(f));
      parsedList.push({ f, parsed });
    } catch (e) { reports.push({ file: f.name, error: "Lecture impossible (" + e.message + ")." }); }
  }
  // premier import d'un suivi tout neuf : la date de début se cale sur les relevés déposés
  // (1er jour du mois qui suit le premier relevé de chaque banque, pour que chaque compte soit couvert ; un changement d agence reste le même compte)
  let autoStart = null;
  if (!data.tx.length && !Object.keys(data.subs || {}).length && !(data.settings && data.settings.startSet)) {
    const firsts = {}, lasts = [];
    for (const { parsed } of parsedList) {
      if (!parsed.kind || parsed.kind === "bourse" || !parsed.txs || !parsed.txs.length) continue;
      const ds = parsed.txs.map((t) => t.date).sort(), from = (parsed.period && parsed.period.from) || ds[0];
      const k = parsed.asset || parsed.sub; firsts[k] = firsts[k] && firsts[k] < from ? firsts[k] : from; lasts.push(ds[ds.length - 1]);
    }
    const fs_ = Object.values(firsts);
    if (fs_.length) {
      const latestFirst = fs_.sort().pop(), lastDate = lasts.sort().pop();
      let st = latestFirst.endsWith("-01") ? latestFirst : E.util.isoAdd(latestFirst.slice(0, 8) + "28", 4).slice(0, 8) + "01";
      if (st > lastDate) st = latestFirst;
      data.startDate = st; autoStart = st;
    }
  }
  for (const { f, parsed } of parsedList) {
    try {
      if (!parsed.kind) { reports.push({ file: f.name, error: parsed.error }); continue; }
      if (parsed.kind === "bourse") { if (parsed.error) { reports.push({ file: f.name, error: parsed.error }); continue; } reports.push(E.importOrder(data, parsed, f.name)); continue; }
      if (/^pea_/.test(parsed.kind)) { if (parsed.error) { reports.push({ file: f.name, error: parsed.error }); continue; } reports.push(E.importPea(data, parsed, f.name)); continue; }
      reports.push(E.importParsed(data, parsed, f.name));
    } catch (e) { reports.push({ file: f.name, error: "Lecture impossible (" + e.message + ")." }); }
  }
  recompute(); markDirty(); render();
  const startNote = autoStart ? `<p class="soft" style="margin:0 0 8px">Début du suivi fixé au <b>${esc(dFR(autoStart))}</b> d'après tes relevés. Chaque compte importé est couvert depuis cette date ; les opérations plus anciennes sont comptées « hors suivi ».</p>` : "";
  // documents du PEA : un seul résumé, même pour des dizaines de fichiers
  const isPf = (r) => !r.error && (r.kind === "bourse" || /^pea_/.test(r.kind || ""));
  const pf = reports.filter(isPf);
  const pfHtml = (() => {
    if (!pf.length) return "";
    const n = (k) => pf.filter((r) => r.kind === k), cnt = (k) => n(k).length, nw = (k) => n(k).filter((r) => r.added).length;
    const parts = [["bourse", "avis d'opéré"], ["pea_cash", "relevés espèces"], ["pea_titres", "relevés titres"], ["pea_coupons", "relevés de coupons"], ["pea_frais", "relevés annuels de frais"], ["pea_ost", "avis d'opération sur titres"]]
      .filter(([k]) => cnt(k)).map(([k, l]) => `<li><b>${cnt(k)}</b> ${l}${nw(k) < cnt(k) ? ` <span class="muted">(${cnt(k) - nw(k)} déjà importé${cnt(k) - nw(k) > 1 ? "s" : ""}, relu${cnt(k) - nw(k) > 1 ? "s" : ""})</span>` : ""}</li>`).join("");
    const ko = n("pea_cash").filter((r) => r.check && !r.check.ok), ostKo = n("pea_ost").filter((r) => !r.handled);
    return `<div class="rep"><div class="t">PEA · ${pf.length} document${pf.length > 1 ? "s" : ""}</div><ul style="margin:4px 0;padding-left:18px">${parts}</ul>${ostKo.length ? `<div class="neg">✕ ${ostKo.length} opération${ostKo.length > 1 ? "s" : ""} sur titres non reconnue${ostKo.length > 1 ? "s" : ""} : ${ostKo.map((r) => esc(r.file)).join(", ")}</div>` : ""}${ko.length ? `<div class="neg">✕ ${ko.length} relevé${ko.length > 1 ? "s" : ""} espèces déséquilibré${ko.length > 1 ? "s" : ""} : ${ko.map((r) => esc(r.file)).join(", ")}</div>` : n("pea_cash").length ? `<span class="st ok">✓ Relevés espèces équilibrés au centime</span>` : ""}</div>`;
  })();
  const html = pfHtml + reports.filter((r) => !isPf(r)).map((r) => {
    if (r.error) return `<div class="rep"><div class="t">${esc(r.file)}</div><div class="neg">${esc(r.error)}</div></div>`;
    if (r.kind === "bourse") { const o = r.order; return `<div class="rep"><div class="t">Avis d'opéré · ${esc(o.account)} · ${o.side === "achat" ? "achat" : "vente"} de ${esc(String(o.qty).replace(".", ","))} ${esc(o.name)}</div><div>${esc(dFR(o.date))} à ${esc(eur(o.price))} · net ${esc(eur(o.net))}${o.commission || o.frais ? ` dont ${esc(eur(o.commission + o.frais))} de frais` : ""}</div><div class="${r.dup ? "muted" : "pos"}">${r.dup ? "Déjà importé (ignoré)" : "Ajouté au portefeuille"}</div></div>`; }
    const ck = r.check ? (r.check.ok ? `<span class="st ok">✓ Relevé équilibré au centime · solde ${esc(eur(r.check.printed))}</span>` : `<span class="st ko">✕ Écart : calculé ${esc(eur(r.check.computed))}, relevé ${esc(eur(r.check.printed))}</span>`) : "";
    return `<div class="rep"><div class="t">${esc(r.subLabel)} · ${r.period ? "du " + dFR(r.period.from) + " au " + dFR(r.period.to) : esc(r.file)}</div>
      <div><b>${r.added}</b> nouvelle${r.added > 1 ? "s" : ""} opération${r.added > 1 ? "s" : ""} · ${r.dup} déjà connue${r.dup > 1 ? "s" : ""} (ignorée${r.dup > 1 ? "s" : ""})${r.before ? ` · ${r.before} avant le ${dFR(data.startDate)} (hors suivi)` : ""}</div>
      ${ck}${r.warnings.map((w) => `<div class="muted">${esc(w)}</div>`).join("")}<div class="muted">${esc(r.file)}</div></div>`;
  }).join("");
  const added = reports.filter((r) => r.added).map((r) => r.id);
  const nNew = reports.filter((r) => !isPf(r)).reduce((s, r) => s + (r.added || 0), 0);
  if (!nNew && pf.length) { dialog("Import terminé", html, [{ label: "Fermer" }, { label: "Voir le portefeuille", primary: true, fn: () => go("bourse") }]); return; }
  dialog("Import terminé", startNote + html + (nNew ? `<p class="soft">${nNew} nouvelle${nNew > 1 ? "s" : ""} opération${nNew > 1 ? "s" : ""} à vérifier.</p>` : ""), nNew ? [{ label: "Fermer" }, { label: "Vérifier les nouvelles opérations", primary: true, fn: () => { ui.f = { ...emptyFilter(), srcs: added }; go("ops"); } }] : undefined);
}
/* ---------------------------------------------------------------- apparence (jour / nuit), propre à chaque appareil */
const THEME = {
  KEY: "ardoise-theme",
  LABEL: { auto: "Automatique (comme le téléphone)", light: "Jour", dark: "Nuit" },
  ICON: { auto: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18", light: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4", dark: "M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z" },
  get() { try { const v = localStorage.getItem(THEME.KEY); return v === "light" || v === "dark" ? v : "auto"; } catch { return "auto"; } },
  isDark() { const v = THEME.get(); return v === "dark" || (v === "auto" && matchMedia("(prefers-color-scheme: dark)").matches); },
  set(v) { try { v === "auto" ? localStorage.removeItem(THEME.KEY) : localStorage.setItem(THEME.KEY, v); } catch {} THEME.apply(); if (data) render(); },
  apply() {
    const v = THEME.get(), r = document.documentElement;
    if (v === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", v);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = THEME.isDark() ? "#111C52" : "#1A2A70";
    const b = $("#themeBtn"); if (b) { b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${THEME.ICON[v]}"/></svg>`; b.title = "Apparence : " + THEME.LABEL[v] + " · toucher pour changer"; b.setAttribute("aria-label", b.title); }
  },
};
THEME.apply();
if ($("#themeBtn")) $("#themeBtn").onclick = () => { const v = THEME.get(), nx = { auto: "light", light: "dark", dark: "auto" }[v]; THEME.set(nx); toast("Apparence : " + THEME.LABEL[nx]); };
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => THEME.apply()); } catch {}

$("#importBtn").onclick = () => { if (!data) return toast("Choisis d'abord ton dossier de données."); $("#fileIn").click(); };
$("#fileIn").onchange = (e) => { const fs = [...e.target.files]; e.target.value = ""; importFiles(fs); };
let dragN = 0;
document.addEventListener("dragenter", (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) { dragN++; $("#dropOverlay").hidden = false; } });
document.addEventListener("dragleave", () => { dragN = Math.max(0, dragN - 1); if (!dragN) $("#dropOverlay").hidden = true; });
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => { e.preventDefault(); dragN = 0; $("#dropOverlay").hidden = true; if (e.dataTransfer.files.length) importFiles(e.dataTransfer.files); });

/* ---------------------------------------------------------------- export Excel */
function templateBytes() { const b = atob(TEMPLATE_B64); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
async function buildXlsx() { return X.build(JSZip, templateBytes(), E, data, C); }
async function writeXlsxToFolder(silent) {
  if (store.mode !== "fs" || !store.dir || !data) return;
  try { await writeFile(XLSX_FILE, await buildXlsx()); if (!silent) toast("« " + XLSX_FILE + " » mis à jour dans ton dossier."); }
  catch (e) { if (!silent) toast("Excel non écrit : " + e.message + (/(lock|busy|in use)/i.test(e.message) ? " (fichier ouvert dans Excel ?)" : "")); }
}
$("#exportBtn").onclick = async () => {
  if (!data) return;
  const bytes = await buildXlsx();
  if (store.mode === "fs") { await writeXlsxToFolder(false); }
  downloadBlob("Ardoise - " + todayISO() + ".xlsx", new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
};

