/* ---------------------------------------------------------------- démarrage */
async function boot() {
  if (SEC.hasPin() && !SEC.mem) { renderLock(); return; }
  try { store.autoXlsx = localStorage.getItem("ardoise-autox") !== "0"; } catch {}
  // application installable (PC et téléphone) quand la page est hébergée
  if (location.protocol === "https:" && !boot.done) {
    boot.done = true;
    for (const [rel, href] of [["manifest", "manifest.webmanifest"], ["apple-touch-icon", "apple-touch-icon.png"]]) { const l = document.createElement("link"); l.rel = rel; l.href = href; document.head.appendChild(l); }
    const m = document.createElement("meta"); m.name = "theme-color"; m.content = "#243447"; document.head.appendChild(m);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  const gh = GH.cfg();
  if (gh.token) {
    try { const ok = await GH.connect(gh, false); if (ok) return; } catch (e) {
      if (e.needKey) { render(); askRecovery(() => GH.connect(gh, true)); return; }
      toast("GitHub injoignable (" + e.message + "). Réessaie ou reconnecte-toi.");
    }
    render(); return;
  }
  if (fsSupported) {
    const dir = await idb.get("dir");
    if (dir) {
      store.dir = dir;
      try { if ((await dir.queryPermission({ mode: "readwrite" })) === "granted") { store.mode = "fs"; await loadFromFolder(false); return; } } catch {}
    }
  } else {
    try { const c = localStorage.getItem("ardoise-cache"); if (c) { data = JSON.parse(c); store.mode = "manual"; store.dirty = true; recompute(); setStore("warn"); } } catch {}
  }
  render();
}
boot();
