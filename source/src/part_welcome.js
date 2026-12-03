/* ---------------------------------------------------------------- accueil */
function welcomeHtml() {
  const remembered = !!store.dir, hosted = /^https?:/.test(location.protocol), gh = GH.cfg();
  const ghCard = `<div class="step"><span class="n">${ic("cloud")}</span><div><b>${gh.token ? "Reconnecte-toi à GitHub" : "Synchroniser avec GitHub"}</b> <span class="tag good">PC et téléphone</span>
      <div class="soft" style="margin:4px 0 10px">Tes données dans un dépôt privé de ton compte GitHub : les mêmes chiffres sur ton PC et ton téléphone, même PC éteint. Chaque enregistrement est gardé en historique.</div>
      <div class="row"><button class="btn primary" id="wGh" type="button">${gh.token ? "Se reconnecter" : "Se connecter à GitHub"}</button><label class="check">Début du suivi <input type="date" id="wStart" value="${firstOfMonth()}" style="border:1px solid var(--line);border-radius:7px;padding:4px 6px;background:var(--panel)"></label></div></div></div>`;
  const folderCard = fsSupported ? `<div class="step"><span class="n">${ic("home")}</span><div><b>${remembered ? "Rétablis l'accès à ton dossier" : "Un dossier sur cet ordinateur"}</b>
      <div class="soft" style="margin:4px 0 10px">${remembered ? `Dossier « ${esc(store.dir.name)} ». Ton navigateur redemande l'autorisation à chaque nouvelle session.` : `Par exemple <span class="num">OneDrive › Ardoise</span>. Pratique sur PC, mais pas accessible depuis ton téléphone.`}</div>
      <div class="row"><button class="btn ${hosted ? "" : "primary"}" id="wPick" type="button">${remembered ? "Rétablir l'accès" : "Choisir le dossier"}</button>${remembered ? `<button class="btn ghost" id="wPick2" type="button">Choisir un autre dossier</button>` : ""}</div></div></div>` : "";
  const fileCard = `<div class="step"><span class="n">${ic("doc")}</span><div><b>Ouvrir un fichier</b><div class="soft" style="margin:4px 0 10px">Ouvre ${DATA_FILE} pour le consulter, ou commence un nouveau suivi. Enregistrement à la main.</div>
      <div class="row"><button class="btn" id="wOpen" type="button">Ouvrir ${DATA_FILE}</button><button class="btn ghost" id="wNew" type="button">Nouveau suivi</button></div></div></div>`;
  return `<section class="welcome">
    <div class="eyebrow">Ardoise</div>
    <h1>Tes comptes, tes vraies dépenses, ton patrimoine.</h1>
    <p>Choisis où vivent tes données. Cette page les lit et les écrit directement : elles ne passent par aucun autre serveur.</p>
    <div class="steps">${hosted ? ghCard + folderCard : folderCard + ghCard}${fileCard}</div>
  </section>`;
}
function bindWelcome() {
  const st = () => { const s = $("#wStart"); if (s && s.value) ui.pendingStart = s.value; };
  const ws = $("#wStart"); if (ws) ws.onchange = () => { ui.startChosen = true; ui.pendingStart = ws.value; };
  const g = $("#wGh"); if (g) g.onclick = () => { st(); ghDialog(); };
  const p = $("#wPick"); if (p) p.onclick = () => { st(); store.dir ? regainAccess() : pickFolder(); };
  const p2 = $("#wPick2"); if (p2) p2.onclick = pickFolder;
  const o = $("#wOpen"); if (o) o.onclick = openDataFile;
  const n = $("#wNew"); if (n) n.onclick = () => { data = withStartFlag(E.emptyData(ui.pendingStart || firstOfMonth())); store.mode = "manual"; recompute(); markDirty(); render(); };
}
