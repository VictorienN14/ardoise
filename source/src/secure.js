/* ---------------------------------------------------------------- sécurité : code de verrouillage et chiffrement */
// Ce qui est secret sur cet appareil (jeton GitHub, clé des données) est chiffré avec une clé tirée du code (PBKDF2 + AES-GCM).
// Sans le code, ces secrets sont illisibles, même en copiant les données du navigateur.
const SEC = {
  K: "ardoise-secure", TRIES: "ardoise-tries", MAX_TRIES: 10, IDLE_MS: 5 * 60 * 1000,
  mem: null, key: null, salt: null, last: Date.now(), hiddenAt: 0,
  hasPin() { try { return !!localStorage.getItem(SEC.K); } catch { return false; } },
  b64(buf) { const b = new Uint8Array(buf); let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); },
  unb64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; },
  async derive(pin, salt) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  },
  async seal(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj))); return { iv: SEC.b64(iv), ct: SEC.b64(ct) }; },
  async open(key, box) { const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: SEC.unb64(box.iv) }, key, SEC.unb64(box.ct)); return JSON.parse(new TextDecoder().decode(pt)); },
  async persist() { if (!SEC.key || !SEC.mem) return; const box = await SEC.seal(SEC.key, SEC.mem); localStorage.setItem(SEC.K, JSON.stringify({ v: 1, salt: SEC.b64(SEC.salt), ...box })); },
  async setPin(pin) {
    SEC.salt = crypto.getRandomValues(new Uint8Array(16)); SEC.key = await SEC.derive(pin, SEC.salt);
    if (!SEC.mem) { SEC.mem = { gh: (() => { try { return JSON.parse(localStorage.getItem("ardoise-gh") || "null"); } catch { return null; } })() || {}, dataKey: null }; }
    await SEC.persist();
    try { localStorage.removeItem("ardoise-gh"); localStorage.removeItem(SEC.TRIES); } catch {}
  },
  async unlock(pin) {
    const st = JSON.parse(localStorage.getItem(SEC.K));
    const salt = SEC.unb64(st.salt), key = await SEC.derive(pin, salt);
    try { SEC.mem = await SEC.open(key, st); } catch { return false; }
    SEC.key = key; SEC.salt = salt; SEC.last = Date.now();
    try { localStorage.removeItem(SEC.TRIES); } catch {}
    return true;
  },
  removePin() {
    // le jeton redevient lisible sur cet appareil ; la clé des données n'est jamais stockée sans code
    try { if (SEC.mem && SEC.mem.gh && SEC.mem.gh.token) localStorage.setItem("ardoise-gh", JSON.stringify(SEC.mem.gh)); localStorage.removeItem(SEC.K); } catch {}
    SEC.mem = null; SEC.key = null;
  },
  wipe() { try { localStorage.removeItem(SEC.K); localStorage.removeItem(SEC.TRIES); localStorage.removeItem("ardoise-gh"); } catch {} SEC.mem = null; SEC.key = null; },
  // ---- clé des données (chiffrement du fichier dans GitHub)
  async dataKey() { if (!SEC.mem || !SEC.mem.dataKey) return null; return crypto.subtle.importKey("raw", SEC.unb64(SEC.mem.dataKey), "AES-GCM", false, ["encrypt", "decrypt"]); },
  async encryptData(json) { const k = await SEC.dataKey(); const box = await SEC.seal(k, json); return { app: "ardoise-chiffre", v: 1, ...box }; },
  async decryptData(wrapper) { const k = await SEC.dataKey(); if (!k) { const e = new Error("NEED_KEY"); e.needKey = true; throw e; } try { return await SEC.open(k, wrapper); } catch { const e = new Error("BAD_KEY"); e.needKey = true; throw e; } },
  // clé de secours lisible : 32 octets en base 32, par groupes de 4
  ALPH: "ABCDEFGHJKMNPQRSTUVWXYZ023456789", // 32 signes, sans I, L, O ni 1 (confusions)
  toRecovery(b64) { const b = SEC.unb64(b64); let bits = "", out = ""; for (const x of b) bits += x.toString(2).padStart(8, "0"); while (bits.length % 5) bits += "0"; for (let i = 0; i < bits.length; i += 5) out += SEC.ALPH[parseInt(bits.slice(i, i + 5), 2)]; return out.match(/.{1,4}/g).join("-"); },
  fromRecovery(code) {
    const s = String(code).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0");
    let bits = ""; for (const ch of s) { const i = SEC.ALPH.indexOf(ch); if (i < 0) return null; bits += i.toString(2).padStart(5, "0"); }
    const bytes = []; for (let i = 0; i + 8 <= bits.length && bytes.length < 32; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
    return bytes.length === 32 ? SEC.b64(new Uint8Array(bytes)) : null;
  },
};

/* écran de verrouillage */
function renderLock(msg) {
  $("#tabs").hidden = true; $("#importBtn").hidden = true; $("#exportBtn").hidden = true; $("#storeChip").hidden = true; $("#since").textContent = "";
  setStore("", "Verrouillé");
  const tries = +(localStorage.getItem(SEC.TRIES) || 0);
  $("#main").innerHTML = `<section class="welcome" style="max-width:380px;text-align:center">
    <div style="display:grid;place-items:center;margin-bottom:14px"><span class="av" style="--fc:var(--c1);width:56px;height:56px;border-radius:16px">${ic("key").replace("class=\"ic ", "style=\"width:28px;height:28px\" class=\"ic ")}</span></div>
    <h1 style="font-size:24px">Ardoise est verrouillée</h1>
    <p>Saisis ton code à 6 chiffres.</p>
    <form id="lockF" style="display:flex;flex-direction:column;gap:10px;align-items:center">
      <input id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" class="inl" style="font-size:24px;letter-spacing:.5em;text-align:center;width:220px;padding:10px" aria-label="Code à 6 chiffres">
      <button class="btn primary" type="submit" style="width:220px;justify-content:center">Déverrouiller</button>
      <p class="neg" id="lockErr" style="min-height:1.4em;margin:0">${esc(msg || (tries ? `Code incorrect. ${SEC.MAX_TRIES - tries} essai${SEC.MAX_TRIES - tries > 1 ? "s" : ""} restant${SEC.MAX_TRIES - tries > 1 ? "s" : ""}.` : ""))}</p>
    </form>
    <button class="btn ghost small" id="forgot" type="button">Code oublié ?</button>
  </section>`;
  const pin = $("#pin"); setTimeout(() => pin.focus(), 30);
  pin.oninput = () => { pin.value = pin.value.replace(/\D/g, "").slice(0, 6); if (pin.value.length === 6) $("#lockF").requestSubmit(); };
  $("#lockF").onsubmit = async (e) => {
    e.preventDefault(); if (pin.value.length !== 6) return;
    $("#lockErr").textContent = "Vérification…";
    if (await SEC.unlock(pin.value)) { boot(); return; }
    const n = +(localStorage.getItem(SEC.TRIES) || 0) + 1;
    if (n >= SEC.MAX_TRIES) { SEC.wipe(); renderLock(); toast("10 codes faux : le jeton GitHub a été effacé de cet appareil. Tes données restent sur GitHub."); boot(); return; }
    localStorage.setItem(SEC.TRIES, n); renderLock();
  };
  $("#forgot").onclick = () => dialog("Code oublié", `<p>Le code n'existe que sur cet appareil. Pour repartir, Ardoise efface le jeton GitHub enregistré ici : tu te reconnectes ensuite avec ton jeton (ou un nouveau, créé sur GitHub) et tu choisis un nouveau code.</p><p class="soft">Tes données sur GitHub ne sont pas touchées.${""} Si tu as activé le chiffrement des données, il te faudra ta clé de secours.</p>`, [{ label: "Annuler" }, { label: "Effacer et me reconnecter", primary: true, fn: () => { SEC.wipe(); boot(); } }]);
}
async function lockNow() {
  if (!SEC.hasPin() || !SEC.mem) return;
  if (store.mode === "gh" && store.dirty) { try { await GH.save(); } catch {} }
  SEC.mem = null; SEC.key = null; data = null; C = null; store.mode = null; GH.sha = null;
  $("#dlg").open && $("#dlg").close();
  renderLock();
}
["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) => document.addEventListener(ev, () => (SEC.last = Date.now()), { passive: true }));
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") SEC.hiddenAt = Date.now();
  else if (SEC.hasPin() && SEC.mem && SEC.hiddenAt && Date.now() - SEC.hiddenAt > SEC.IDLE_MS) lockNow();
});
setInterval(() => { if (SEC.hasPin() && SEC.mem && Date.now() - SEC.last > SEC.IDLE_MS) lockNow(); }, 20000);

/* réglages de sécurité */
function securityPanelHtml() {
  const pin = SEC.hasPin(), enc = !!(SEC.mem && SEC.mem.dataKey);
  return `<section class="panel pad" style="margin-top:14px"><h2>Sécurité</h2>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));margin-top:10px">
      <div><h3 style="margin:0 0 4px;font-size:14px">Code de verrouillage ${pin ? `<span class="tag good">activé</span>` : `<span class="tag warn">désactivé</span>`}</h3>
        <p class="sub" style="margin:0 0 10px">Un code à 6 chiffres demandé à l'ouverture et après 5 minutes d'inactivité. Il chiffre le jeton GitHub enregistré sur cet appareil : sans le code, il est inutilisable. À activer sur chaque appareil.</p>
        <div class="row">${pin ? `<button class="btn small" id="pinChg" type="button">Changer le code</button><button class="btn small" id="pinLock" type="button">Verrouiller maintenant</button><button class="btn ghost small" id="pinDel" type="button">Supprimer le code</button>` : `<button class="btn small primary" id="pinNew" type="button">Créer un code</button>`}</div></div>
      <div><h3 style="margin:0 0 4px;font-size:14px">Chiffrement des données dans GitHub ${enc ? `<span class="tag good">activé</span>` : `<span class="tag link">désactivé</span>`}</h3>
        <p class="sub" style="margin:0 0 10px">Ton fichier est chiffré avant d'être envoyé : sur GitHub, il est illisible, même pour GitHub ou quelqu'un qui aurait ton jeton. Chaque nouvel appareil demande une clé de secours. Si tu perds tous tes appareils et cette clé, tes données sont perdues.</p>
        <div class="row">${store.mode !== "gh" ? `<span class="sub">Disponible quand tes données sont sur GitHub.</span>` : !pin ? `<span class="sub">Crée d'abord un code de verrouillage.</span>` : enc ? `<button class="btn small" id="encShow" type="button">Afficher la clé de secours</button><button class="btn ghost small" id="encOff" type="button">Désactiver</button>` : `<button class="btn small primary" id="encOn" type="button">Activer le chiffrement</button>`}</div></div>
    </div></section>`;
}
function bindSecurityPanel() {
  const ask = (title, body, fn) => dialog(title, body, [{ label: "Annuler" }, { label: "Valider", primary: true, fn }]);
  const pinInputs = (ids) => ids.map(([id, l]) => `<label class="field">${l}<input class="inl" id="${id}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="new-password" style="letter-spacing:.3em"></label>`).join("");
  const read = (id) => ($("#" + id).value || "").replace(/\D/g, "");
  const n = $("#pinNew"); if (n) n.onclick = () => ask("Créer un code", `<p class="soft">6 chiffres. Évite ta date de naissance ou 123456.</p>${pinInputs([["p1", "Code"], ["p2", "Confirmer le code"]])}<p class="neg" id="pErr"></p>`, async () => {
    const a = read("p1"), b = read("p2");
    if (a.length !== 6) { $("#pErr").textContent = "Le code doit faire 6 chiffres."; return true; }
    if (a !== b) { $("#pErr").textContent = "Les deux codes ne correspondent pas."; return true; }
    if (/^(\d)\1{5}$|^123456$|^654321$/.test(a)) { $("#pErr").textContent = "Code trop facile, choisis-en un autre."; return true; }
    await SEC.setPin(a); toast("Code créé. Le jeton GitHub est maintenant chiffré sur cet appareil."); render();
  });
  const c = $("#pinChg"); if (c) c.onclick = () => ask("Changer le code", pinInputs([["p0", "Code actuel"], ["p1", "Nouveau code"], ["p2", "Confirmer"]]) + `<p class="neg" id="pErr"></p>`, async () => {
    const st = JSON.parse(localStorage.getItem(SEC.K)); try { await SEC.open(await SEC.derive(read("p0"), SEC.unb64(st.salt)), st); } catch { $("#pErr").textContent = "Code actuel incorrect."; return true; }
    const a = read("p1"); if (a.length !== 6 || a !== read("p2")) { $("#pErr").textContent = "Nouveau code invalide ou non confirmé."; return true; }
    await SEC.setPin(a); toast("Code changé.");
  });
  const l = $("#pinLock"); if (l) l.onclick = lockNow;
  const d = $("#pinDel"); if (d) d.onclick = () => {
    if (SEC.mem && SEC.mem.dataKey) return toast("Désactive d'abord le chiffrement des données.");
    ask("Supprimer le code", `<p>Ardoise s'ouvrira sans code sur cet appareil, et le jeton GitHub y sera enregistré en clair.</p>${pinInputs([["p0", "Code actuel"]])}<p class="neg" id="pErr"></p>`, async () => {
      const st = JSON.parse(localStorage.getItem(SEC.K)); try { await SEC.open(await SEC.derive(read("p0"), SEC.unb64(st.salt)), st); } catch { $("#pErr").textContent = "Code incorrect."; return true; }
      SEC.removePin(); toast("Code supprimé."); render();
    });
  };
  const on = $("#encOn"); if (on) on.onclick = () => {
    const raw = SEC.b64(crypto.getRandomValues(new Uint8Array(32))), rec = SEC.toRecovery(raw);
    dialog("Ta clé de secours", `<p>Note cette clé dans un endroit sûr (gestionnaire de mots de passe, papier rangé). Elle sera demandée sur chaque nouvel appareil, et c'est le seul moyen de relire tes données si tu perds tes appareils.</p>
      <div class="raw" style="font-size:15px;text-align:center;letter-spacing:.06em" id="recCode">${esc(rec)}</div>
      <div class="row"><button class="btn small" id="recCopy" type="button">Copier</button></div>
      <label class="check"><input type="checkbox" id="recOk"> J'ai noté ma clé de secours</label>`, [{ label: "Annuler" }, { label: "Activer le chiffrement", primary: true, fn: async () => {
        if (!$("#recOk").checked) { toast("Coche « J'ai noté ma clé de secours »."); return true; }
        SEC.mem.dataKey = raw; await SEC.persist(); markDirty(); await GH.save(); render(); toast("Chiffrement activé : ton fichier sur GitHub est maintenant illisible sans ta clé.");
      } }]);
    $("#recCopy").onclick = () => navigator.clipboard.writeText(rec).then(() => toast("Clé copiée."), () => toast("Copie impossible : sélectionne la clé à la main."));
  };
  const sh = $("#encShow"); if (sh) sh.onclick = () => dialog("Ta clé de secours", `<div class="raw" style="font-size:15px;text-align:center;letter-spacing:.06em">${esc(SEC.toRecovery(SEC.mem.dataKey))}</div><p class="muted">À saisir sur chaque nouvel appareil, après le jeton GitHub.</p>`);
  const off = $("#encOff"); if (off) off.onclick = () => ask("Désactiver le chiffrement", `<p>Ton fichier sera renvoyé en clair dans ton dépôt privé. Fais-le aussi sur tes autres appareils (ils ne pourront plus lire l'ancien format chiffré, ce n'est pas grave : ils reliront le fichier en clair).</p>`, async () => {
    SEC.mem.dataKey = null; await SEC.persist(); markDirty(); await GH.save(); render(); toast("Chiffrement désactivé.");
  });
}
function askRecovery(then) {
  dialog("Données chiffrées", `<p>Tes données sur GitHub sont chiffrées. Saisis ta clé de secours pour les lire sur cet appareil. Il te faut aussi un code de verrouillage ici pour la conserver.</p>
    <input class="inl" id="recIn" placeholder="XXXX-XXXX-…" style="width:100%;letter-spacing:.06em">
    ${SEC.hasPin() ? "" : `<label class="field">Choisis un code à 6 chiffres pour cet appareil<input class="inl" id="recPin" type="password" inputmode="numeric" maxlength="6" style="letter-spacing:.3em"></label>`}
    <p class="neg" id="recErr"></p>`, [{ label: "Annuler" }, { label: "Déchiffrer", primary: true, fn: async () => {
      const raw = SEC.fromRecovery($("#recIn").value); if (!raw) { $("#recErr").textContent = "Clé incomplète ou mal recopiée."; return true; }
      if (!SEC.hasPin()) { const p = ($("#recPin").value || "").replace(/\D/g, ""); if (p.length !== 6) { $("#recErr").textContent = "Choisis un code à 6 chiffres."; return true; } await SEC.setPin(p); }
      const prev = SEC.mem.dataKey; SEC.mem.dataKey = raw;
      try { await then(); await SEC.persist(); } catch (e) { SEC.mem.dataKey = prev; $("#recErr").textContent = e.needKey ? "Cette clé ne déchiffre pas tes données." : "Erreur : " + e.message; return true; }
    } }]);
}
