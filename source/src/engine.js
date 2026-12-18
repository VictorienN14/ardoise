/* Ardoise — moteur (lecture des relevés, classement, calculs).
   Fonctionne dans le navigateur (window.ArdoiseEngine) et dans Node (module.exports). */
(function (root) {
  "use strict";

  /* ------------------------------------------------------------------ *
   *  Référentiels
   * ------------------------------------------------------------------ */
  const TYPES = [
    { id: "revenu", label: "Revenu" },
    { id: "depense", label: "Dépense" },
    { id: "rembourse", label: "Remboursement reçu" },
    { id: "frais", label: "Frais pro (avancé)" },
    { id: "rembfrais", label: "Remboursement de frais pro" },
    { id: "epargne", label: "Épargne / placement" },
    { id: "interne", label: "Virement entre mes comptes" },
  ];
  const TYPE_LABEL = Object.fromEntries(TYPES.map((t) => [t.id, t.label]));

  // Familles (slot = couleur de la palette, 0 = gris) et catégories par défaut.
  // L'utilisateur peut ensuite ajouter, renommer, fusionner ou supprimer (data.families / data.categories).
  const UNCLASSED = "À classer";
  const DEFAULT_FAMILIES = [
    { name: "Logement", kind: "dep", slot: 1, icon: "home" },
    { name: "Vie courante", kind: "dep", slot: 3, icon: "basket" },
    { name: "Repas & sorties", kind: "dep", slot: 2, icon: "fork" },
    { name: "Transports & voyages", kind: "dep", slot: 7, icon: "train" },
    { name: "Abonnements", kind: "dep", slot: 5, icon: "play" },
    { name: "Sport", kind: "dep", slot: 6, icon: "run" },
    { name: "Shopping", kind: "dep", slot: 4, icon: "bag" },
    { name: "Impôts & taxes", kind: "dep", slot: 8, icon: "doc" },
    { name: "Autres dépenses", kind: "dep", slot: 0, icon: "dots" },
    { name: "Revenus", kind: "rev", slot: 6, icon: "in" },
    { name: "Mouvements", kind: "neutre", slot: 0, icon: "swap" },
  ];
  const DEFAULT_CATEGORIES = [
    ["Loyer", "Logement", "key"], ["Énergie & assurance habitation", "Logement", "bolt"], ["Équipement maison", "Logement", "sofa"],
    ["Courses", "Vie courante", "basket"], ["Compte commun", "Vie courante", "couple"], ["Téléphone & internet", "Vie courante", "phone"],
    ["Santé", "Vie courante", "health"], ["Soins & services", "Vie courante", "scissors"],
    ["Restaurants & bars", "Repas & sorties", "fork"], ["Repas au travail", "Repas & sorties", "tray"], ["Sorties & activités", "Repas & sorties", "ticket"],
    ["Transports", "Transports & voyages", "train"], ["Voyages", "Transports & voyages", "plane"],
    ["Streaming & divertissement", "Abonnements", "play"], ["Logiciels & services en ligne", "Abonnements", "cloud"],
    ["Sport", "Sport", "run"],
    ["Vêtements & accessoires", "Shopping", "shirt"], ["Shopping divers", "Shopping", "bag"],
    ["Cadeaux & dons", "Autres dépenses", "gift"], ["Impôts & taxes", "Impôts & taxes", "doc"], ["Frais bancaires", "Autres dépenses", "bank"], ["Crédits & emprunts", "Autres dépenses", "bank"],
    ["Frais pro", "Autres dépenses", "case"], ["Divers", "Autres dépenses", "dots"], [UNCLASSED, "Autres dépenses", "question"],
    ["Salaire", "Revenus", "in"], ["Allocations", "Revenus", "in"], ["Ventes", "Revenus", "tag"], ["Revenus divers", "Revenus", "in"],
    ["Épargne & placements", "Mouvements", "piggy"], ["Virement interne", "Mouvements", "swap"],
  ].map(([name, family, icon]) => ({ name, family, icon }));
  // compatibilité : listes à plat (catégories par défaut)
  const CATEGORIES = DEFAULT_CATEGORIES.map((c) => c.name);
  const CATS_DEP = DEFAULT_CATEGORIES.filter((c) => DEFAULT_FAMILIES.find((f) => f.name === c.family).kind === "dep").map((c) => c.name);
  const CATS_REV = DEFAULT_CATEGORIES.filter((c) => c.family === "Revenus").map((c) => c.name);
  const CATS_OTHER = DEFAULT_CATEGORIES.filter((c) => c.family === "Mouvements").map((c) => c.name);

  const DEFAULT_ASSETS = [
    { id: "sg", name: "Société Générale — compte courant", kind: "courant", bank: "Société Générale", fromStatements: true },
    { id: "revolut", name: "Revolut — compte courant", kind: "courant", bank: "Revolut", fromStatements: true },
    { id: "livret-a", name: "Livret A", kind: "epargne", bank: "Société Générale" },
    { id: "ldd", name: "LDD", kind: "epargne", bank: "Société Générale" },
    { id: "pel", name: "PEL", kind: "epargne", bank: "Société Générale" },
    { id: "revolut-pocket", name: "Revolut — Pocket épargne", kind: "epargne", bank: "Revolut" },
    { id: "pea", name: "PEA", kind: "bourse", bank: "BoursoBank" },
    { id: "revolut-titres", name: "Revolut — compte-titres", kind: "bourse", bank: "Revolut" },
    { id: "crypto", name: "Revolut — crypto", kind: "crypto", bank: "Revolut" },
    { id: "assurance-vie", name: "Assurance vie", kind: "av", bank: "" },
  ];
  // banques dont Ardoise lit les relevés : nom complet et nom court
  const BANKS = { sg: "Société Générale", revolut: "Revolut", boursobank: "BoursoBank", ca: "Crédit Agricole", bpce: "Banque Populaire" };
  const BANK_SHORT = { sg: "SG", revolut: "Revolut", boursobank: "Bourso", ca: "CA", bpce: "BP" };
  const ASSET_KIND_LABEL = { courant: "Trésorerie", epargne: "Livrets", bourse: "Bourse", crypto: "Crypto", av: "Assurance vie", immo: "Immobilier", autre: "Autres" };
  const ASSET_KINDS_USER = ["epargne", "bourse", "crypto", "av", "immo", "autre"];
  // banques, banques en ligne, néobanques, courtiers et assureurs courants en France : logo (site) et couleur de marque
  const BANK_LIST = [
    // réseaux (les plus précis d'abord : Crédit Mutuel de Bretagne avant Crédit Mutuel…)
    ["Société Générale", "particuliers.sg.fr", "#e60028", "SG", /soci[eé]t[eé] g[eé]n[eé]rale|^sg$|cr[eé]dit du nord/],
    ["BNP Paribas", "mabanque.bnpparibas", "#00915a", "BNP", /bnp/],
    ["Crédit Agricole", "credit-agricole.fr", "#009597", "CA", /cr[eé]dit agricole|^ca$/],
    ["LCL", "lcl.fr", "#1b3c8a", "LCL", /^lcl|cr[eé]dit lyonnais/],
    ["Banque Populaire", "banquepopulaire.fr", "#0060a9", "BP", /banque populaire|^bp$/],
    ["Caisse d'Épargne", "caisse-epargne.fr", "#d6001c", "CE", /caisse d.[eé]pargne/],
    ["Crédit Mutuel de Bretagne", "cmb.fr", "#d71920", "CMB", /cr[eé]dit mutuel de bretagne|^cmb$|ark[eé]a/],
    ["Crédit Mutuel Sud-Ouest", "cmso.com", "#e3001b", "CMSO", /cr[eé]dit mutuel du sud|cmso/],
    ["Crédit Mutuel", "creditmutuel.fr", "#0067ad", "CM", /cr[eé]dit mutuel|^cm$/],
    ["CIC", "cic.fr", "#2d3f8f", "CIC", /^cic/],
    ["La Banque Postale", "labanquepostale.fr", "#11397a", "LBP", /banque postale|^lbp$/],
    ["BRED", "bred.fr", "#00387b", "BRED", /^bred/],
    ["Crédit Coopératif", "credit-cooperatif.coop", "#c8102e", "CC", /cr[eé]dit coop[eé]ratif/],
    ["CCF", "ccf.fr", "#0b2d4f", "CCF", /^ccf/],
    ["HSBC", "hsbc.fr", "#db0011", "HSBC", /hsbc/],
    ["Banque Palatine", "palatine.fr", "#002f6c", "P", /palatine/],
    ["Société Marseillaise de Crédit", "smc.fr", "#00498f", "SMC", /marseillaise|^smc$/],
    ["Milleis", "milleis.fr", "#1e2a4a", "M", /milleis/],
    ["Banque Transatlantique", "banquetransatlantique.com", "#0a2240", "BT", /transatlantique/],
    // banques en ligne et néobanques
    ["BoursoBank", "boursobank.com", "#d10a6b", "B", /bourso/],
    ["Fortuneo", "fortuneo.fr", "#3bb08f", "F", /fortuneo/],
    ["Hello bank!", "hellobank.fr", "#00a6d6", "H", /hello ?bank/],
    ["Monabanq", "monabanq.com", "#6a1b9a", "M", /monabanq/],
    ["BforBank", "bforbank.com", "#1c1c3c", "B4B", /bforbank/],
    ["Revolut", "revolut.com", "#191c1f", "R", /revolut/],
    ["N26", "n26.com", "#36a18b", "N26", /^n26/],
    ["Wise", "wise.com", "#163300", "W", /^wise|transferwise/],
    ["bunq", "bunq.com", "#3394d7", "b", /^bunq/],
    ["Vivid", "vivid.money", "#111111", "V", /^vivid/],
    ["Green-Got", "green-got.com", "#1d4d3a", "GG", /green.?got/],
    ["Nickel", "nickel.eu", "#ff5a00", "N", /^nickel/],
    ["Sumeria (Lydia)", "sumeria.eu", "#00a5e0", "S", /sumeria|lydia/],
    ["Qonto", "qonto.com", "#1d1d1b", "Q", /qonto/],
    ["Shine", "shine.fr", "#5e4fe0", "S", /^shine/],
    // courtiers
    ["Trade Republic", "traderepublic.com", "#111111", "TR", /trade ?republic/],
    ["Degiro", "degiro.fr", "#00a1de", "D", /degiro/],
    ["Saxo", "saxo.com", "#003469", "S", /saxo/],
    ["Interactive Brokers", "interactivebrokers.com", "#d81222", "IB", /interactive brokers|^ibkr/],
    ["Bourse Direct", "boursedirect.fr", "#003c71", "BD", /bourse direct/],
    ["eToro", "etoro.com", "#13c636", "e", /etoro/],
    ["XTB", "xtb.com", "#e21f26", "XTB", /^xtb/],
    ["Scalable Capital", "scalable.capital", "#1d1d1b", "SC", /scalable/],
    // assurance vie, gestion pilotée, épargne salariale
    ["Linxea", "linxea.com", "#e8562a", "L", /linxea/],
    ["Placement-direct", "placement-direct.fr", "#003a70", "PD", /placement.?direct/],
    ["Yomoni", "yomoni.fr", "#f29100", "Y", /yomoni/],
    ["Nalo", "nalo.fr", "#2a2f4f", "N", /^nalo/],
    ["Ramify", "ramify.fr", "#0f172a", "R", /ramify/],
    ["Goodvest", "goodvest.fr", "#0c4b33", "G", /goodvest/],
    ["Spirica", "spirica.fr", "#b5121b", "S", /spirica/],
    ["Suravenir", "suravenir.fr", "#00205b", "S", /suravenir/],
    ["Generali", "generali.fr", "#c21b17", "G", /generali/],
    ["AXA", "axa.fr", "#00008f", "AXA", /^axa/],
    ["Allianz", "allianz.fr", "#003781", "A", /allianz/],
    ["Swiss Life", "swisslife.fr", "#d82034", "SL", /swiss ?life/],
    ["BNP Paribas Cardif", "cardif.fr", "#00915a", "C", /cardif/],
    ["MAIF", "maif.fr", "#d6001c", "MAIF", /^maif/],
    ["Macif", "macif.fr", "#0050a0", "M", /^macif/],
    ["Groupama", "groupama.fr", "#007a48", "G", /groupama/],
    ["MMA", "mma.fr", "#e30613", "MMA", /^mma/],
    ["Amundi", "amundi-ee.com", "#002f5f", "A", /amundi/],
    ["Natixis Interépargne", "interepargne.natixis.com", "#5c2d91", "N", /natixis|inter[eé]pargne/],
    ["Esalia", "esalia.com", "#e60028", "E", /esalia/],
    ["Eres", "eres-group.com", "#00a19a", "E", /^eres/],
    ["Epsens", "epsens.com", "#e4003a", "E", /epsens/],
    // crypto
    ["Binance", "binance.com", "#f0b90b", "B", /binance/],
    ["Coinbase", "coinbase.com", "#0052ff", "C", /coinbase/],
    ["Kraken", "kraken.com", "#5741d9", "K", /kraken/],
    ["Bitpanda", "bitpanda.com", "#0e1a2b", "B", /bitpanda/],
    ["Crypto.com", "crypto.com", "#002d74", "C", /crypto\.com/],
  ].map(([name, domain, color, mono, re]) => ({ name, domain, color, mono, re }));
  function bankInfo(name) {
    const n = String(name || "").trim(); if (!n) return null;
    const k = BANK_LIST.find((b) => b.re.test(n.toLowerCase()));
    if (k) return { name: k.name, domain: k.domain, color: k.color, mono: k.mono, known: true };
    const w = n.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter((x) => x.length > 1 || /\d/.test(x));
    return { name: n, domain: null, color: null, mono: (w.length > 1 ? w.slice(0, 2).map((x) => x[0]) : [n.slice(0, 2)]).join("").toUpperCase(), known: false };
  }

  function emptyData(startDate) {
    return {
      app: "ardoise", version: 4,
      families: DEFAULT_FAMILIES.map((f) => ({ ...f })),
      categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
      settings: { logos: false },
      startDate: startDate || new Date().toISOString().slice(0, 8) + "01",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      assets: DEFAULT_ASSETS.map((a) => ({ ...a })),
      subs: {},          // sous-comptes bancaires : { id: {asset, label, anchor:{date,solde}} }
      tx: [],
      groups: {},        // { gid: {note} }
      rules: {},         // règles apprises : { key: {cat,type,cp,label} }
      valuations: [],    // [{asset,date,value}]
      checkpoints: [],   // soldes imprimés sur les relevés
      imports: [],
      dismissed: {},     // suggestions de rapprochement écartées
    };
  }

  /* ------------------------------------------------------------------ *
   *  Catégories modifiables
   * ------------------------------------------------------------------ */
  function cats(data) { return (data && data.categories) || DEFAULT_CATEGORIES; }
  function fams(data) { return (data && data.families) || DEFAULT_FAMILIES; }
  function knownCat(data, name) { return cats(data).some((c) => c.name === name); }
  function famOf(data, cat) { const c = cats(data).find((x) => x.name === cat); return c ? c.family : "Autres dépenses"; }
  function famInfo(data, fam) { return fams(data).find((f) => f.name === fam) || { name: fam, kind: "dep", slot: 0, icon: "dots" }; }
  function catInfo(data, cat) { const c = cats(data).find((x) => x.name === cat) || { name: cat, family: "Autres dépenses", icon: "" }; const f = famInfo(data, c.family); return { ...c, icon: c.icon || f.icon, slot: f.slot, kind: f.kind }; }

  function addCategory(data, name, family) {
    name = String(name || "").trim(); if (!name) return "Donne un nom à la catégorie.";
    if (knownCat(data, name)) return "Cette catégorie existe déjà.";
    data.categories.push({ name, family, icon: "" }); touch(data); return null;
  }
  function renameCategory(data, from, to) {
    to = String(to || "").trim(); if (!to || from === to) return null;
    if (from === UNCLASSED) return "« À classer » ne peut pas être renommée.";
    if (knownCat(data, to)) return mergeCategory(data, from, to);
    const c = data.categories.find((x) => x.name === from); if (!c) return null;
    c.name = to;
    for (const t of data.tx) if (t.cat === from) t.cat = to;
    for (const r of Object.values(data.rules)) if (r.cat === from) r.cat = to;
    touch(data); return null;
  }
  // Fusionne « from » dans « into » (ou la supprime en déplaçant ses opérations)
  function mergeCategory(data, from, into) {
    if (from === UNCLASSED) return "« À classer » ne peut pas être supprimée.";
    if (!knownCat(data, into)) return "Catégorie de destination inconnue.";
    for (const t of data.tx) if (t.cat === from) t.cat = into;
    for (const r of Object.values(data.rules)) if (r.cat === from) r.cat = into;
    data.categories = data.categories.filter((x) => x.name !== from);
    touch(data); return null;
  }
  // apparence : couleur et logo d'une famille, logo d'une catégorie ("" = celui de sa famille)
  function setFamilyStyle(data, name, style) {
    const f = data.families.find((x) => x.name === name); if (!f) return "Famille inconnue.";
    if (style.slot != null) f.slot = Math.max(0, Math.min(9, +style.slot || 0));
    if (style.icon) f.icon = String(style.icon);
    touch(data); return null;
  }
  function setCategoryIcon(data, name, icon) {
    const c = data.categories.find((x) => x.name === name); if (!c) return "Catégorie inconnue.";
    c.icon = String(icon || ""); touch(data); return null;
  }
  function moveCategory(data, name, family) { const c = data.categories.find((x) => x.name === name); if (c) { c.family = family; touch(data); } }
  function addFamily(data, name) {
    name = String(name || "").trim(); if (!name) return "Donne un nom à la famille.";
    if (data.families.some((f) => f.name === name)) return "Cette famille existe déjà.";
    const used = new Set(data.families.filter((f) => f.kind === "dep").map((f) => f.slot));
    const slot = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => !used.has(k)) || 0;
    data.families.splice(data.families.findIndex((f) => f.kind !== "dep"), 0, { name, kind: "dep", slot, icon: "dots" });
    touch(data); return null;
  }
  function renameFamily(data, from, to) {
    to = String(to || "").trim(); if (!to || from === to) return null;
    if (data.families.some((f) => f.name === to)) return "Cette famille existe déjà.";
    const f = data.families.find((x) => x.name === from); if (!f) return null;
    f.name = to; for (const c of data.categories) if (c.family === from) c.family = to;
    touch(data); return null;
  }
  function deleteFamily(data, name, into) {
    if (data.categories.some((c) => c.family === name) && !into) return "Choisis où déplacer ses catégories.";
    for (const c of data.categories) if (c.family === name) c.family = into;
    data.families = data.families.filter((f) => f.name !== name); touch(data); return null;
  }

  // Passage des données de la version 1 (catégories à plat) à la version 2
  function migrateCatV1(cat, text) {
    const h = squash(text);
    switch (cat) {
      case "Logement": return /loyer/.test(h) ? "Loyer" : "Énergie & assurance habitation";
      case "Abonnements & logiciels": return /netflix|spotify|disney|prime|deezer|canal|youtube|applemusic|crunchyroll|paramount/.test(h) ? "Streaming & divertissement" : "Logiciels & services en ligne";
      case "Shopping": return /uniqlo|zara|asos|mango|pullandbear|celio|kiabi|nike|adidas|zalando|bershka/.test(h) ? "Vêtements & accessoires" : /castorama|leroy|ikea|conforama|maisonsdumonde|darty|boulanger/.test(h) ? "Équipement maison" : "Shopping divers";
      case "Sport & loisirs": return /gymlib|basicfit|fitness|athletisme|lefive|decathlon|anybuddy|wellpass|sport/.test(h) ? "Sport" : "Sorties & activités";
      default: return cat;
    }
  }
  function migrate(data) {
    if (!data || data.app !== "ardoise") return { migrated: false };
    let migrated = false;
    if (!data.version || data.version < 2) {
      migrated = true;
      for (const t of data.tx) { t.cat = migrateCatV1(t.cat, t.label + " " + t.raw + " " + (t.key || "")); t.ok = !!t.byUser; }
      for (const [k, r] of Object.entries(data.rules)) if (r.cat) r.cat = migrateCatV1(r.cat, (r.example || "") + " " + k);
      data.families = DEFAULT_FAMILIES.map((f) => ({ ...f }));
      data.categories = DEFAULT_CATEGORIES.map((c) => ({ ...c }));
      data.settings = data.settings || { logos: false };
      // un remboursement rattaché prend la catégorie de sa dépense
      const firstOut = {};
      for (const t of data.tx) if (t.group && t.amount < 0 && !firstOut[t.group]) firstOut[t.group] = t.cat;
      for (const t of data.tx) if (t.group && t.amount > 0 && t.type === "rembourse" && firstOut[t.group]) t.cat = firstOut[t.group];
      data.version = 2; migrated = true;
    }
    data.settings = data.settings || { logos: false };
    if (data.version < 3) {
      if (!holderTokens(data).length) inferHolder(data);
      // ce que l'ancien code savait sur tes interlocuteurs (propriétaire, employeur…) devient une règle privée, stockée dans tes données
      for (const t of data.tx) {
        if (!t.key || data.rules[t.key] || t.cat === UNCLASSED || t.type === "interne") continue;
        data.rules[t.key] = { cat: t.cat, type: t.type, cp: t.cp || undefined, label: t.label, example: t.label, at: new Date().toISOString() };
      }
      data.version = 3; migrated = true;
    }
    if (data.version < 4) {
      // les impôts ont leur propre famille, pour ne plus gonfler « Autres dépenses »
      if (!data.families.some((f) => f.name === "Impôts & taxes")) {
        const used = new Set(data.families.filter((f) => f.kind === "dep").map((f) => f.slot));
        const slot = used.has(8) ? [9, 1, 2, 3, 4, 5, 6, 7].find((k) => !used.has(k)) || 8 : 8;
        const at = data.families.findIndex((f) => f.name === "Autres dépenses");
        data.families.splice(at >= 0 ? at : data.families.findIndex((f) => f.kind !== "dep"), 0, { name: "Impôts & taxes", kind: "dep", slot, icon: "doc" });
      }
      const c = data.categories.find((x) => x.name === "Impôts & taxes");
      if (c && c.family === "Autres dépenses") c.family = "Impôts & taxes";
      data.version = 4; migrated = true;
    }
    for (const a of DEFAULT_ASSETS) if (!data.assets.some((x) => x.id === a.id) && !(data.removedAssets || []).includes(a.id)) data.assets.push({ ...a });
    // toute catégorie utilisée mais inconnue rejoint « Autres dépenses »
    for (const t of data.tx) if (t.cat && !knownCat(data, t.cat)) data.categories.push({ name: t.cat, family: "Autres dépenses", icon: "" });
    for (const t of data.tx) if (t.ok == null) t.ok = !!t.byUser;
    // migration de compte Revolut déjà importée : neutre si tu ne l'as pas encore vérifiée
    for (const t of data.tx) if (!t.ok && !t.byUser && t.type !== "interne" && /balance migration/i.test(t.raw || t.party || "")) { t.type = "interne"; t.cat = "Virement interne"; t.label = "Migration du compte Revolut"; migrated = true; }
    return { migrated };
  }

  /* ------------------------------------------------------------------ *
   *  Utilitaires
   * ------------------------------------------------------------------ */
  const r2 = (n) => Math.round(n * 100) / 100;
  const pad = (n) => String(n).padStart(2, "0");
  function isoAdd(iso, days) {
    const d = new Date(iso + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function daysBetween(a, b) {
    return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
  }
  function stripAccents(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function norm(s) {
    return stripAccents(String(s || "").toLowerCase())
      .replace(/[^a-z0-9]+/g, " ").replace(/\b\d+\b/g, " ").replace(/\s+/g, " ").trim();
  }
  function squash(s) { return norm(s).replace(/ /g, ""); }
  function titleCase(s) {
    return String(s || "").toLowerCase().replace(/(^|[\s\-'(])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
  }
  function frNum(s) {
    // "2.364,67" | "5 629,45€" | "-12,00"
    const t = String(s).replace(/[€\s  ]/g, "").replace(/\./g, "").replace(",", ".");
    return parseFloat(t);
  }
  function enNum(s) { return parseFloat(String(s).replace(/[€,\s]/g, "")); }
  function uid(prefix) { return (prefix || "") + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }

  const FR_MONTHS = { janv: 1, janvier: 1, fevr: 2, fevrier: 2, mars: 3, avr: 4, avril: 4, mai: 5, juin: 6, juil: 7, juillet: 7, aout: 8, sept: 9, septembre: 9, oct: 10, octobre: 10, nov: 11, novembre: 11, dec: 12, decembre: 12 };
  const EN_MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function parseFrDate(s) { // "1 nov. 2026" | "25 novembre 2026"
    const m = stripAccents(String(s).toLowerCase()).match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})$/);
    if (!m || !FR_MONTHS[m[2]]) return null;
    return `${m[3]}-${pad(FR_MONTHS[m[2]])}-${pad(+m[1])}`;
  }
  function parseEnDate(s) { // "Jun 2, 2026" | "June 2, 2026"
    const m = String(s).match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4})$/);
    if (!m) return null;
    const mo = EN_MONTHS[m[1].toLowerCase()];
    return mo ? `${m[3]}-${pad(mo)}-${pad(+m[2])}` : null;
  }
  const dmy = (s) => { const [d, m, y] = s.split("/"); return `${y}-${m}-${d}`; };

  /* ------------------------------------------------------------------ *
   *  Lecture PDF (items pdf.js : {str,x,y,w} par page)
   * ------------------------------------------------------------------ */
  function groupLines(items) {
    const rows = [];
    const sorted = items.filter((i) => i.str && i.str.trim() !== "").slice().sort((a, b) => b.y - a.y || a.x - b.x);
    for (const it of sorted) {
      const last = rows[rows.length - 1];
      if (last && Math.abs(last.y - it.y) <= 2.2) last.items.push(it);
      else rows.push({ y: it.y, items: [it] });
    }
    return rows.map((r) => r.items.sort((a, b) => a.x - b.x));
  }
  const lineText = (ln) => ln.map((w) => w.str.trim()).join(" ").replace(/\s+/g, " ").trim();

  function detectPdfKind(fullText) {
    const t = fullText.replace(/\s+/g, " ");
    // les documents d'avant 2023 ne portent pas le nom de la banque, seulement son code (40618) dans les références du compte
    const bourso = /(boursobank|boursorama)/i.test(t) || /R[ée]f[ée]rences de votre compte titres\s*40618\b/i.test(t) || /\b40618\s+80290\b/.test(t);
    if (/OPERATION DE BOURSE/i.test(t) && bourso) return "bourse";
    if (bourso) {
      if (/RELEVE COMPTE TITRES/i.test(t)) return "pea_titres";
      if (/AVIS D.OPERATION SUR TITRES/i.test(t)) return "pea_ost";
      if (/COUPONS REMBOURSEMENTS/i.test(t)) return "pea_coupons";
      if (/RELEV[ÉE] ANNUEL DE FRAIS/i.test(t)) return "pea_frais";
      if (/RELEVE COMPTE ESPECES/i.test(t)) return "pea_cash";
      if (/Compte [àa] vue P\.?\s?E\.?\s?A/i.test(t)) return "pea_cash2";
    }
    if (/(BOURSORAMA BANQUE|BoursoBank)/i.test(t) && /(Extrait de votre compte|MOUVEMENTS EN EUR)/i.test(t)) return "boursobank";
    if (/CR[ÉE]DIT AGRICOLE/i.test(t) && /RELEV[ÉE] DE COMPTES/i.test(t)) return "ca";
    if (/Liste des op[ée]rations du compte entre le/i.test(t)) return "bpce";
    if (/Revolut/i.test(t) && /(Relev[ée] EUR|EUR Statement|Transactions du compte|Account transactions)/i.test(t)) return "revolut";
    if (/Soci[ée]t[ée] ?G[ée]n[ée]rale/i.test(t) && /RELEV/i.test(t)) return "sg";
    return null;
  }

  // ---------- Société Générale ----------
  const SG_NUM = /^\d{1,3}(\.\d{3})*,\d{2}$/;
  const SG_DATE = /^\d{2}\/\d{2}\/\d{4}$/;
  function parseSG(pages) {
    const out = { kind: "sg", txs: [], markers: [], opening: null, closing: null, period: null, agency: null, account: null, warnings: [] };
    let cur = null, stop = false;
    let colDeb = 455, colCre = 535;
    const push = () => { if (cur) { out.txs.push(cur); cur = null; } };
    for (const pg of pages) {
      const lines = groupLines(pg);
      for (const ln of lines) {
        const txt = lineText(ln);
        const sq = txt.replace(/\s/g, "");
        // en-tête des colonnes
        const deb = ln.find((w) => /^D[ée]bit$/.test(w.str.trim()));
        const cre = ln.find((w) => /^Cr[ée]dit$/.test(w.str.trim()));
        if (deb && cre) { colDeb = deb.x + deb.w / 2; colCre = cre.x + cre.w / 2; push(); stop = false; continue; }
        if (!out.agency) { const m = txt.match(/Votre ?agence\s*([A-ZÉÈÀÇ' \-]+?)\s*$/); if (m && m[1].trim().length > 2) out.agency = m[1].trim(); }
        if (!out.account) { const m = sq.match(/n°(\d{11,})/); if (m) out.account = m[1]; }
        if (!out.holder) { const m = txt.match(/\b(?:M|MR|MME|MLLE)\.?\s+([A-ZÀ-Ü][A-ZÀ-Ü'\-]+(?:\s+[A-ZÀ-Ü][A-ZÀ-Ü'\-]+)+)\s*$/); if (m) out.holder = m[1]; }
        if (!out.period) { const m = sq.match(/du(\d{2}\/\d{2}\/\d{4})au(\d{2}\/\d{2}\/\d{4})/); if (m) out.period = { from: dmy(m[1]), to: dmy(m[2]) }; }
        // montants de la ligne
        let amt = null, side = null;
        for (const w of ln) {
          const t = w.str.trim();
          if (SG_NUM.test(t)) {
            const c = w.x + w.w / 2;
            amt = frNum(t);
            side = Math.abs(c - colDeb) < Math.abs(c - colCre) ? "D" : "C";
          }
        }
        let m;
        if ((m = sq.match(/SOLDEPR[ÉE]C[ÉE]DENTAU(\d{2}\/\d{2}\/\d{4})/i))) {
          push(); stop = true;
          if (amt != null) out.opening = { date: dmy(m[1]), solde: side === "D" ? -amt : amt };
          continue;
        }
        if ((m = sq.match(/NOUVEAUSOLDEAU(\d{2}\/\d{2}\/\d{4})([+\-])?([\d.]+,\d{2})/i))) {
          push(); stop = true;
          out.closing = { date: dmy(m[1]), solde: (m[2] === "-" ? -1 : 1) * frNum(m[3]) };
          continue;
        }
        if ((m = sq.match(/SOLDEAU(\d{2}\/\d{2}\/\d{4})([+\-])?([\d.]+,\d{2})/i))) {
          push(); stop = true;
          out.markers.push({ date: dmy(m[1]), solde: (m[2] === "-" ? -1 : 1) * frNum(m[3]) });
          continue;
        }
        if (/TOTAUXDESMOUVEMENTS/i.test(sq)) { push(); stop = true; continue; }
        const d0 = ln[0] && SG_DATE.test(ln[0].str.trim());
        const d1 = ln[1] && SG_DATE.test(ln[1].str.trim());
        if (d0 && d1 && amt != null) {
          push(); stop = false;
          const nature = ln.slice(2).filter((w) => !SG_NUM.test(w.str.trim())).map((w) => w.str.trim()).join(" ");
          cur = { date: dmy(ln[0].str.trim()), vdate: dmy(ln[1].str.trim()), amount: side === "D" ? -amt : amt, lines: [nature] };
          continue;
        }
        if (/suite\s*>>>|Depuis ?l|r[ée]clamation|^Date Valeur|RELEV[ÉE]/i.test(txt)) { push(); stop = true; continue; }
        if (cur && !stop) {
          if (/^(BGSY|:|°N|EMEDA|N°\s?ADEME)/.test(txt) || txt.length < 2) continue;
          if (cur.lines.length < 12) cur.lines.push(txt);
        }
      }
    }
    push();
    // champs structurés
    for (const t of out.txs) {
      const joined = t.lines.join("\n");
      const get = (k) => { const re = new RegExp("(?:^|\\n|\\s)" + k + "\\s?:\\s?([^\\n]+)", "i"); const mm = joined.match(re); return mm ? mm[1].trim() : ""; };
      t.party = (get("DE") || get("POUR")).replace(/\s+\d{4}\s?[A-Z]{2}.*$/, "").replace(/\s*IBAN.*$/i, "").trim();
      t.motif = get("MOTIF");
      t.ref = (joined.match(/REF\s?:\s?([A-Za-z0-9]{6,})/i) || [])[1] || "";
      t.raw = t.lines.join(" · ");
      t.dir = t.amount < 0 ? "out" : "in";
      delete t.lines;
    }
    // contrôle : solde précédent + mouvements = nouveau solde
    if (out.opening && out.closing) {
      const sum = out.txs.reduce((a, t) => a + t.amount, 0);
      out.check = { ok: Math.abs(r2(out.opening.solde + sum) - out.closing.solde) < 0.005, computed: r2(out.opening.solde + sum), printed: out.closing.solde };
    }
    out.sub = "sg:" + (out.agency ? squash(out.agency) : "principal");
    out.subLabel = "SG" + (out.agency ? " · agence " + titleCase(out.agency) : "");
    out.asset = "sg";
    return out;
  }

  // ---------- Revolut (PDF anglais ou français) ----------
  const RV_EUR_EN = /^-?€[\d,]+\.\d{2}$/;
  const RV_EUR_FR = /^-?[\d\s  .]*\d,\d{2}\s?€$/;
  function rvAmount(s) {
    const t = s.trim();
    if (RV_EUR_EN.test(t)) return enNum(t);
    if (RV_EUR_FR.test(t)) return frNum(t);
    return null;
  }
  function parseRevolut(pages) {
    const out = { kind: "revolut", txs: [], markers: [], opening: null, closing: null, period: null, warnings: [] };
    let inTx = false, cur = null;
    let cOut = 350, cIn = 430, cBal = 530;
    const push = () => { if (cur) { out.txs.push(cur); cur = null; } };
    for (const pg of pages) {
      for (const ln of groupLines(pg)) {
        const txt = lineText(ln);
        if (!out.holder && !inTx && /^[A-ZÀ-Ü]{2,}(\s[A-ZÀ-Ü]{2,}){1,4}$/.test(txt) && !/REVOLUT|EUR|IBAN|BIC/.test(txt)) out.holder = txt;
        const hOut = ln.find((w) => /^(Money out|Argent sortant)$/i.test(w.str.trim()));
        const hIn = ln.find((w) => /^(Money in|Argent entrant)$/i.test(w.str.trim()));
        const hBal = ln.find((w) => /^(Balance|Solde)$/i.test(w.str.trim()));
        if (hOut && hIn) { cOut = hOut.x; cIn = hIn.x; if (hBal) cBal = hBal.x; push(); continue; }
        // résumé : ouverture / clôture
        if (/^(Compte \(Compte courant\)|Account \(Current Account\))/i.test(txt) && !out.opening) {
          const nums = ln.map((w) => rvAmount(w.str)).filter((v) => v != null);
          if (nums.length >= 4) { out.summary = { opening: nums[0], out: nums[1], in: nums[2], closing: nums[3] }; }
          continue;
        }
        let m;
        if ((m = txt.match(/^(?:Transactions du compte|Account transactions)\s*:?\s*(?:du|from)\s+(.+?)\s+(?:au|to)\s+(.+)$/i))) {
          push(); inTx = true;
          const f = parseFrDate(m[1]) || parseEnDate(m[1]), t = parseFrDate(m[2]) || parseEnDate(m[2]);
          if (f && t) out.period = { from: f, to: t };
          continue;
        }
        if (/^(En attente|Pending|Annul|Reverted|Rembours[ée]es?\s+du|Transactions (?!du compte)|Pocket)/i.test(txt) && !/^(Transactions du compte|Account transactions)/i.test(txt)) {
          push(); inTx = false; continue;
        }
        if (!inTx) continue;
        const first = ln[0] ? ln[0].str.trim() : "";
        let date = parseFrDate(first) || parseEnDate(first);
        let skip = 1;
        if (!date && ln.length >= 3) { const c3 = ln.slice(0, 3).map((w) => w.str.trim()).join(" "); date = parseFrDate(c3) || parseEnDate(c3); if (date) skip = 3; }
        let mOut = null, mIn = null, bal = null;
        const amtItems = [];
        for (const w of ln) {
          const v = rvAmount(w.str);
          if (v == null) continue;
          amtItems.push(w);
          const dO = Math.abs(w.x - cOut), dI = Math.abs(w.x - cIn), dB = Math.abs(w.x - cBal);
          if (dB <= dO && dB <= dI) bal = v; else if (dO <= dI) mOut = v; else mIn = v;
        }
        if (date && bal != null && (mOut != null || mIn != null)) {
          push();
          const desc = ln.slice(skip).filter((w) => !amtItems.includes(w)).map((w) => w.str.trim()).join(" ").trim();
          cur = { date, vdate: date, amount: mIn != null ? mIn : -mOut, balance: bal, party: desc, motif: "", lines: [desc] };
          continue;
        }
        if (/^(Signaler|Report lost|©|Revolut Bank|Relev[ée] EUR|EUR Statement|G[ée]n[ée]r[ée] le|Generated on)/i.test(txt)) { push(); continue; }
        if (cur && /^(À|A|To|De|From|Référence|Reference|Carte|Card|Taux|Revolut rate)\s?:|^\d[\d\s.,]* [A-Z]{3}$/.test(txt)) cur.lines.push(txt);
      }
    }
    push();
    for (const t of out.txs) {
      t.raw = t.lines.join(" · ");
      const ref = t.raw.match(/(?:Référence|Reference)\s?:\s?([^·]+)/i);
      t.ref = ref ? ref[1].trim() : "";
      t.dir = t.amount < 0 ? "out" : "in";
      delete t.lines;
    }
    if (out.txs.length) {
      const f = out.txs[0];
      out.opening = { date: isoAdd(f.date, -1), solde: r2(f.balance - f.amount) };
      if (out.summary) out.opening.solde = out.summary.opening;
      if (out.period) out.opening.date = isoAdd(out.period.from, -1);
      const last = out.txs[out.txs.length - 1];
      out.closing = { date: (out.period && out.period.to) || last.date, solde: out.summary ? out.summary.closing : last.balance };
      // contrôles : chaîne des soldes ligne à ligne + résumé
      let bad = 0, run = out.opening.solde;
      for (const t of out.txs) { run = r2(run + t.amount); if (Math.abs(run - t.balance) > 0.005) { bad++; run = t.balance; } }
      const sum = out.txs.reduce((a, t) => a + t.amount, 0);
      out.check = { ok: bad === 0 && Math.abs(r2(out.opening.solde + sum) - out.closing.solde) < 0.005, computed: r2(out.opening.solde + sum), printed: out.closing.solde, badRows: bad };
    }
    out.sub = "revolut:courant"; out.subLabel = "Revolut · compte courant"; out.asset = "revolut";
    return out;
  }

  // ---------- Avis d'opéré BoursoBank ----------
  function parseBourso(pages) {
    const items = pages[0].filter((i) => i.str.trim() && !/[\u0000-\u0008\u000e-\u001f]/.test(i.str));
    const lines = groupLines(items).map((ln) => ({ ln, txt: lineText(ln) }));
    const all = lines.map((l) => l.txt).join("\n");
    const find = (re) => { const m = all.match(re); return m ? m[1].trim() : ""; };
    const out = { kind: "bourse", broker: "BoursoBank", warnings: [] };
    out.account = /Compte PEA/i.test(all) ? "PEA" : /PEA-PME/i.test(all) ? "PEA-PME" : "CTO";
    out.side = /VENTE/i.test(find(/((?:ACHAT|VENTE)[^\n]*)/i)) ? "vente" : "achat";
    out.isin = find(/Code ISIN\s*:\s*([A-Z]{2}[A-Z0-9]{10})/);
    out.ref = find(/R[ée]f[ée]rence\s*:\s*(\d{6,})/);
    out.price = frNum(find(/Cours ex[ée]cut[ée]\s*:\s*([\d\s.,]+)\s*EUR/));
    out.place = find(/Lieu d'ex[ée]cution\s*:\s*([^\n]+)/);
    // ligne d'exécution : date, quantité, libellé de la valeur
    const exec = lines.find((l) => /^\d{2}\/\d{2}\/\d{4}\s+[\d\s.,]+\s+\S/.test(l.txt) && /R[ée]f[ée]rence/.test(l.txt));
    if (exec) {
      const m = exec.txt.match(/^(\d{2}\/\d{2}\/\d{4})\s+([\d\s.,]+?)\s+(.+?)\s+R[ée]f[ée]rence/);
      if (m) { out.date = dmy(m[1]); out.qty = frNum(m[2]); out.name = m[3].trim(); }
    }
    out.time = find(/(\d{2}:\d{2}:\d{2})/);
    // montants : brut, commission, frais (TTF), net — rangés par colonne
    const hdr = lines.find((l) => /Montant brut/.test(l.txt));
    if (hdr) {
      const cols = {};
      for (const w of hdr.ln) { const t = w.str.trim(); const c = w.x + w.w / 2; if (/^Montant brut/.test(t)) cols.brut = c; else if (/^Commission/.test(t)) cols.commission = c; else if (/^Frais/.test(t)) cols.frais = c; else if (/^Montant net/.test(t)) cols.net = w.x + w.w * 0.6; }
      const idx = lines.indexOf(hdr);
      const vals = lines[idx + 1] ? lines[idx + 1].ln.filter((w) => /EUR/.test(w.str)) : [];
      for (const w of vals) {
        const c = w.x + w.w / 2; let best = null, d = 1e9;
        for (const [k, x] of Object.entries(cols)) if (Math.abs(x - c) < d) { d = Math.abs(x - c); best = k; }
        if (best) out[best] = frNum(w.str.replace("EUR", ""));
      }
    }
    out.brut = out.brut || r2((out.qty || 0) * (out.price || 0));
    out.commission = out.commission || 0; out.frais = out.frais || 0;
    out.net = out.net || (out.side === "achat" ? r2(out.brut + out.commission + out.frais) : r2(out.brut - out.commission - out.frais));
    if (!out.isin || !out.qty || !out.date) out.error = "Avis d'opéré illisible (ISIN, quantité ou date introuvable).";
    return out;
  }

  // ---------- Portefeuille ----------
  const KNOWN_TICKERS = {
    // principales actions françaises
    FR0000120073: "AI.PA", NL0000235190: "AIR.PA", FR0000120628: "CS.PA", FR0000131104: "BNP.PA", FR0000120644: "BN.PA", FR0000052292: "RMS.PA",
    FR0000121485: "KER.PA", FR0000120321: "OR.PA", FR0000121014: "MC.PA", FR0000120578: "SAN.PA", FR0000121972: "SU.PA", FR0000120271: "TTE.PA",
    FR0000125486: "DG.PA", FR0000073272: "SAF.PA", FR0000121667: "EL.PA", FR0000133308: "ORA.PA", FR0000130809: "GLE.PA", FR0000045072: "ACA.PA",
    FR0000125338: "CAP.PA", FR0010208488: "ENGI.PA", FR0000120693: "RI.PA", FR0000125007: "SGO.PA", FR0000121329: "HO.PA", FR0000124141: "VIE.PA",
    FR0010307819: "LR.PA", FR0000130577: "PUB.PA", FR0000131906: "RNO.PA", FR0000120172: "CA.PA", FR0000120503: "EN.PA",
    // ETF éligibles PEA et ETF monde courants
    FR0011871128: "PSP5.PA", FR0011550193: "ETZ.PA", FR0011869353: "PE500.PA", LU1681043599: "CW8.PA", IE00B4L5Y983: "IWDA.AS", FR0013412020: "PAEEM.PA",
  };
  // secteurs (couleur, icône) et site des principales sociétés cotées à Paris, pour la couleur et le logo d'une ligne
  // secteurs regroupés en familles : les secteurs d'une même famille partagent une couleur, en nuances
  const shade = (c, k) => (k === 0 ? `var(${c})` : k === 1 ? `color-mix(in oklab, var(${c}) 72%, #000)` : k === 2 ? `color-mix(in oklab, var(${c}) 62%, #fff)` : `color-mix(in oklab, var(${c}) 52%, #000)`);
  const SECTORS = {
    industrie: { label: "Industrie & équipements", fam: "Industrie", color: shade("--c0", 0), icon: "tool" },
    aero: { label: "Aéronautique & défense", fam: "Industrie", color: shade("--c0", 1), icon: "plane" },
    transport: { label: "Transport & logistique", fam: "Industrie", color: shade("--c0", 2), icon: "train" },
    luxe: { label: "Luxe & mode", fam: "Consommation", color: shade("--c5", 0), icon: "shirt" },
    conso: { label: "Consommation courante", fam: "Consommation", color: shade("--c5", 1), icon: "basket" },
    auto: { label: "Automobile", fam: "Consommation", color: shade("--c5", 2), icon: "car" },
    loisirs: { label: "Loisirs & jeux", fam: "Consommation", color: shade("--c5", 3), icon: "game" },
    energie: { label: "Énergie", fam: "Énergie", color: shade("--c2", 0), icon: "fuel" },
    materiaux: { label: "Matériaux & chimie", fam: "Matériaux", color: shade("--c8", 0), icon: "leaf" },
    sante: { label: "Santé", fam: "Santé", color: shade("--c3", 0), icon: "heart" },
    finance: { label: "Banques & assurances", fam: "Finance", color: shade("--c1", 0), icon: "bank" },
    tech: { label: "Technologie", fam: "Technologie", color: shade("--c7", 0), icon: "phone" },
    telecom: { label: "Télécoms & médias", fam: "Technologie", color: shade("--c7", 1), icon: "play" },
    immo: { label: "Construction & immobilier", fam: "Immobilier", color: shade("--c4", 0), icon: "home" },
    utilities: { label: "Services aux collectivités", fam: "Services", color: shade("--c6", 0), icon: "bolt" },
    etf: { label: "ETF / diversifié", fam: "ETF", color: shade("--c9", 0), icon: "piggy" },
  };
  // secteurs scindés : un secteur enregistré avec l'ancien découpage suit le nouveau pour les valeurs connues
  const SECTOR_OLD = { aero: ["industrie"], transport: ["industrie"], luxe: ["conso"], auto: ["conso", "industrie"], loisirs: ["conso", "tech"], telecom: ["tech"] };
  const KNOWN_COMPANIES = {
    FR0000120073: ["materiaux", "airliquide.com"], NL0000235190: ["aero", "airbus.com"], FR0010220475: ["industrie", "alstom.com"], LU1598757687: ["materiaux", "arcelormittal.com"],
    FR0000120628: ["finance", "axa.com"], FR0000131104: ["finance", "bnpparibas.com"], FR0000120503: ["immo", "bouygues.com"], FR0006174348: ["industrie", "bureauveritas.com"],
    FR0000125338: ["tech", "capgemini.com"], FR0000120172: ["conso", "carrefour.com"], FR0000045072: ["finance", "credit-agricole.com"], FR0000120644: ["conso", "danone.com"],
    FR0014003TT8: ["tech", "3ds.com"], FR0010908533: ["finance", "edenred.com"], FR0010208488: ["utilities", "engie.com"], FR0000121667: ["sante", "essilorluxottica.com"],
    NL0006294274: ["finance", "euronext.com"], FR0000052292: ["luxe", "hermes.com"], FR0000121485: ["luxe", "kering.com"], FR0010307819: ["industrie", "legrand.com"],
    FR0000120321: ["conso", "loreal.com"], FR0000121014: ["luxe", "lvmh.com"], FR0000121261: ["auto", "michelin.com"], FR0000133308: ["telecom", "orange.com"],
    FR0000120693: ["conso", "pernod-ricard.com"], FR0000130577: ["telecom", "publicisgroupe.com"], FR0000131906: ["auto", "renaultgroup.com"], FR0000073272: ["aero", "safran-group.com"],
    FR0000125007: ["immo", "saint-gobain.com"], FR0000120578: ["sante", "sanofi.com"], FR0000121972: ["industrie", "se.com"], FR0000130809: ["finance", "societegenerale.com"],
    NL00150001Q9: ["auto", "stellantis.com"], NL0000226223: ["tech", "st.com"], FR0000051807: ["tech", "teleperformance.com"], FR0000121329: ["aero", "thalesgroup.com"],
    FR0000120271: ["energie", "totalenergies.com"], FR0013326246: ["immo", "urw.com"], FR0000124141: ["utilities", "veolia.com"], FR0000125486: ["immo", "vinci.com"],
    FR0000031122: ["transport", "airfranceklm.com"], FR001400J770: ["transport", "airfranceklm.com"], FR0013269123: ["energie", "rubis.fr"], FR0000127771: ["telecom", "vivendi.com"],
    FR0013280286: ["sante", "biomerieux.com"], FR0000121220: ["conso", "sodexo.com"], FR0010040865: ["immo", "gecina.fr"], FR0000054470: ["loisirs", "ubisoft.com"],
    FR0011981968: ["tech", "worldline.com"], FR0013451333: ["loisirs", "groupefdj.com"], FR0000130452: ["immo", "eiffage.com"], FR0000039299: ["industrie", "bollore.com"],
    FR0000073298: ["telecom", "ipsos.com"], FR0010411983: ["finance", "scor.com"], FR0000051732: ["tech", "atos.net"], FR0010451203: ["industrie", "rexel.com"],
    FR0013154002: ["sante", "sartorius.com"], FR0000120404: ["loisirs", "group.accor.com"], FR0012435121: ["industrie", "elis.com"], FR0000064578: ["immo", "covivio.eu"],
    FR0004125920: ["finance", "amundi.com"], FR0000130650: ["aero", "dassault-aviation.com"], FR0000121147: ["auto", "forvia.com"], NL0014559478: ["energie", "technipenergies.com"],
  };
  const ETF_ISSUERS = [[/AMUNDI|\bAM\.|LYXOR/i, "amundi.com"], [/ISHARES|\bISHS?\b/i, "ishares.com"], [/BNP ?PARIBAS EASY|BNPETF|BNPP/i, "bnpparibas-am.com"], [/XTRACKERS/i, "dws.com"], [/SPDR/i, "ssga.com"], [/VANGUARD/i, "vanguard.com"], [/HSBC/i, "hsbc.com"]];
  function monoOf(nm, etf) {
    const n = String(nm || "").toUpperCase();
    if (etf) {
      for (const [re, m] of [[/S\s?&\s?P|SP ?500|S\.P\.?500/, "S&P"], [/NASDAQ|NDX/, "NDQ"], [/600/, "600"], [/ST(OXX)?\.?\s?50\b|EURO ?STOXX/, "SX5"], [/CAC/, "CAC"], [/EMERG|\bEM\b/, "EM"], [/WORLD|MONDE|MSCI ?W|ACWI|ISMW/, "MONDE"], [/JAPAN|JAPON|TOPIX/, "JPN"], [/EUROPE|EUR\b/, "EU"]]) if (re.test(n)) return m;
      return "ETF";
    }
    const w = n.replace(/[^A-Z0-9 ]/g, " ").split(/\s+/).filter((x) => x && !/^(SA|SE|THE|DE|LA|LE|LES|GROUP|GROUPE|PROM|PF\d+)$/.test(x));
    return w.length > 1 ? w[0][0] + w[1][0] : (w[0] || "?").slice(0, 2);
  }
  // cours datés saisis ou récupérés automatiquement : { date, value, src }
  function addLinePrice(data, isin, date, value, src) {
    const P = portfolio(data), L = (P.lines[isin] = P.lines[isin] || { name: isin, ticker: "", kind: "Action" });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !(value > 0)) return { error: "Date ou cours incorrect." };
    L.prices = (L.prices || []).filter((x) => !(x.date === date && (x.src === src || src === "saisi")));
    L.prices.push({ date, value: Math.round(value * 10000) / 10000, src: src || "saisi" });
    L.prices.sort((a, b) => (a.date < b.date ? -1 : 1));
    if (L.prices.length > 6000) L.prices = L.prices.slice(-6000);
    touch(data); return {};
  }
  function delLinePrice(data, isin, date, src) {
    const L = portfolio(data).lines[isin]; if (!L) return;
    L.prices = (L.prices || []).filter((x) => !(x.date === date && x.src === src));
    if (L.price && L.price.date === date && (L.price.source || "saisi") === src) L.price = null;
    touch(data);
  }
  function lineLook(isin, line, name) {
    const k = KNOWN_COMPANIES[isin] || [], nm = (line && line.name) || name || "";
    const etf = (line && line.kind === "ETF") || /ETF|UCITS|TRACKER/i.test(nm);
    let sector = (line && line.sector) || k[0] || (etf ? "etf" : null);
    if (line && line.sector && k[0] && (SECTOR_OLD[k[0]] || []).includes(line.sector)) sector = k[0];
    if (sector && !SECTORS[sector]) sector = k[0] || (etf ? "etf" : null);
    // pas de logo d'émetteur pour un ETF (on ne détient pas la banque) : un monogramme de l'indice suivi
    const domain = line && line.noLogo ? null : (line && line.domain) || k[1] || null;
    return { sector, domain, mono: monoOf(nm, etf) };
  }
  /* ---------------------------------------------------------------- pistes : sociétés surveillées, analyses de Claude */
  const LIGHTS = { vert: "g", orange: "o", rouge: "r", green: "g", red: "r" };
  const GRID_KEYS = ["valorisation", "qualite", "croissance", "solidite", "pourquoi"];
  const num = (v) => { if (v == null || v === "") return null; const n = typeof v === "number" ? v : parseFloat(String(v).replace(/\s/g, "").replace(",", ".")); return Number.isFinite(n) ? n : null; };
  const txt = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 400);
  // lit la réponse de Claude : le bloc ```ardoise … ``` (ou le premier objet JSON) ; tout est vérifié et borné
  function parsePistes(text) {
    const s = String(text || "");
    const m = s.match(/```\s*ardoise\s*\n([\s\S]*?)```/i) || s.match(/```(?:json)?\s*\n(\{[\s\S]*?\})\s*```/i);
    let raw = m ? m[1] : null;
    if (!raw) { const a = s.indexOf("{"), b = s.lastIndexOf("}"); if (a >= 0 && b > a) raw = s.slice(a, b + 1); }
    if (!raw) return { error: "Je ne trouve pas le bloc « ardoise » dans la réponse : colle toute la réponse de Claude, jusqu'au bout." };
    let j; try { j = JSON.parse(raw); } catch (e) { return { error: "Le bloc de Claude est incomplet ou mal formé : demande-lui de le redonner en entier." }; }
    const list = Array.isArray(j.societes) ? j.societes : j.societe ? [j.societe] : Array.isArray(j) ? j : [];
    const items = list.map((x) => {
      const feux = {}; for (const k of GRID_KEYS) { const f = (x.feux || {})[k]; const c = Array.isArray(f) ? f : f && typeof f === "object" ? [f.feu || f.couleur, f.texte] : [f, ""]; feux[k] = { f: LIGHTS[String(c[0] || "").toLowerCase()] || null, t: txt(c[1], 300) }; }
      const code = txt(x.code, 24).toUpperCase(), isin = txt(x.isin, 12).toUpperCase();
      return {
        name: txt(x.nom || x.name, 80), isin: /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(isin) ? isin : "", ticker: /^[A-Z0-9][A-Z0-9.\-]{0,15}\.[A-Z]{1,5}$/.test(code) ? code : "",
        compte: /cto/i.test(x.compte || j.compte || "") ? "CTO" : "PEA", sector: SECTORS[x.secteur] ? x.secteur : null, currency: txt(x.devise || "EUR", 3).toUpperCase(),
        price: num(x.cours), priceDate: /^\d{4}-\d{2}-\d{2}$/.test(x.date_cours || "") ? x.date_cours : null,
        resume: txt(x.resume, 300), per: num(x.per), perAvg: num(x.per_moyen_10ans), perPeers: num(x.per_concurrents), eps: num(x.bpa), epsNext: num(x.bpa_prevu),
        analysts: num(x.objectif_analystes), analystsN: num(x.nb_analystes), grid: feux,
        why: (Array.isArray(x.raisons) ? x.raisons : []).slice(0, 6).map((r) => ({ t: txt(r.texte || r, 200), k: /tempor/i.test(r.nature) ? "tmp" : /durable/i.test(r.nature) ? "dur" : "unk" })).filter((r) => r.t),
        catalyst: txt(x.catalyseur, 300), invalid: txt(x.invalidation, 300), risks: txt(x.risques, 300),
        sources: (Array.isArray(x.sources) ? x.sources : []).slice(0, 8).map((u) => ({ t: txt(u.titre || u.url, 120), u: /^https:\/\//.test(u.url || "") ? String(u.url).slice(0, 400) : "" })).filter((u) => u.t),
      };
    }).filter((x) => x.name);
    if (!items.length) return { error: "La réponse ne contient aucune société lisible." };
    return { date: /^\d{4}-\d{2}-\d{2}$/.test(j.date || "") ? j.date : null, items };
  }
  const watchList = (data) => { const P = portfolio(data); P.watch = P.watch || []; return P.watch; };
  // ajoute (ou met à jour, même ISIN ou même nom) une société surveillée avec son analyse datée
  function upsertWatch(data, item, date) {
    const W = watchList(data), key = (x) => x.isin || x.name.toLowerCase();
    let w = W.find((x) => key(x) === key(item));
    const analysis = { ...item, date: date || new Date().toISOString().slice(0, 10) };
    if (!w) { w = { id: uid("w_"), name: item.name, isin: item.isin, ticker: item.ticker, compte: item.compte, sector: item.sector, currency: item.currency, entry: null, added: analysis.date, analyses: [], prices: [] }; W.push(w); }
    else { if (item.ticker) w.ticker = item.ticker; if (item.isin) w.isin = item.isin; if (item.sector) w.sector = item.sector; w.currency = item.currency || w.currency; }
    w.analyses = (w.analyses || []).filter((a) => a.date !== analysis.date).concat([analysis]).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-12);
    touch(data); return w;
  }
  function delWatch(data, id) { const P = portfolio(data); P.watch = (P.watch || []).filter((x) => x.id !== id); touch(data); }
  function setWatch(data, id, patch) { const w = watchList(data).find((x) => x.id === id); if (!w) return; Object.assign(w, patch); touch(data); }
  function addWatchPrice(w, date, value) {
    w.prices = (w.prices || []).filter((x) => x.date !== date); w.prices.push({ date, value }); w.prices.sort((a, b) => (a.date < b.date ? -1 : 1));
    if (w.prices.length > 3000) w.prices = w.prices.slice(-3000);
  }
  // objectifs de cours : moyenne des analystes, et cours si le PER revient à sa moyenne historique (BPA attendu, sinon actuel)
  function watchView(w) {
    const a = (w.analyses || [])[w.analyses.length - 1] || {};
    const lp = (w.prices || [])[w.prices.length - 1];
    const price = lp && (!a.priceDate || lp.date >= a.priceDate) ? lp.value : a.price, priceDate = lp && (!a.priceDate || lp.date >= a.priceDate) ? lp.date : a.priceDate;
    const up = (t) => (t && price ? r2((t / price - 1) * 100) : null);
    const eps = a.epsNext || a.eps, perTarget = eps && a.perAvg ? r2(eps * a.perAvg) : null;
    const perNow = price && a.eps ? Math.round((price / a.eps) * 10) / 10 : a.per;
    return { a, price, priceDate, perNow, analysts: a.analysts ? { v: a.analysts, up: up(a.analysts), n: a.analystsN } : null, perTarget: perTarget ? { v: perTarget, up: up(perTarget), per: a.perAvg, eps } : null, near: !!(w.entry && price && price <= w.entry * 1.05) };
  }
  function portfolio(data) {
    if (!data.portfolio) data.portfolio = { orders: [], start: [], lines: {} };
    return data.portfolio;
  }
  function importOrder(data, p, fileName) {
    const P = portfolio(data);
    const old = P.orders.find((o) => o.ref && o.ref === p.ref);
    if (old) { Object.assign(old, { date: p.date, time: p.time, account: p.account, side: p.side, isin: p.isin, name: p.name, qty: p.qty, price: p.price, brut: p.brut, commission: p.commission, frais: p.frais, net: p.net }); return { file: fileName, kind: "bourse", dup: 1, added: 0, order: old }; }
    const o = { id: uid("o_"), ref: p.ref, date: p.date, time: p.time, account: p.account, broker: p.broker, side: p.side, isin: p.isin, name: p.name, qty: p.qty, price: p.price, brut: p.brut, commission: p.commission, frais: p.frais, net: p.net, file: fileName };
    P.orders.push(o);
    P.orders.sort((a, b) => ((a.date + (a.time || "")) < (b.date + (b.time || "")) ? -1 : 1));
    if (!P.lines[p.isin]) P.lines[p.isin] = { name: p.name, ticker: KNOWN_TICKERS[p.isin] || "", kind: /ETF|UCITS|TRACKER/i.test(p.name) ? "ETF" : "Action", acc: !/DIST|\bDIS\b/i.test(p.name), price: null };
    touch(data);
    return { file: fileName, kind: "bourse", dup: 0, added: 1, order: o };
  }
  // ---------- Portefeuille : import des documents PEA ----------
  function importPea(data, p, fileName) {
    const P = portfolio(data);
    P.cashStm = P.cashStm || []; P.cashRows = P.cashRows || []; P.snaps = P.snaps || []; P.coupons = P.coupons || []; P.feesYear = P.feesYear || {};
    const rep = { file: fileName, kind: p.kind, added: 0, dup: 0 };
    if (p.kind === "pea_cash") {
      const per = p.period || {};
      // déjà importé : on relit quand même (un lecteur amélioré corrige ainsi les anciens imports)
      const same = P.cashStm.find((s) => s.from === per.from && s.to === per.to);
      // un relevé remplace les lignes déjà connues sur sa période (réimport, chevauchement)
      P.cashRows = P.cashRows.filter((r) => !(r.date >= per.from && r.date <= per.to));
      P.cashStm = P.cashStm.filter((s) => !(s.from >= per.from && s.to <= per.to));
      const id = uid("pc_");
      P.cashStm.push({ id, from: per.from, to: per.to, opening: p.opening, closing: p.closing, check: p.check || null, file: fileName });
      for (const r of p.rows) P.cashRows.push({ ...r, stm: id });
      P.cashRows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      P.cashStm.sort((a, b) => (a.from < b.from ? -1 : 1));
      if (same) rep.dup = p.rows.length; else rep.added = p.rows.length;
      rep.period = per; rep.check = p.check || null;
    } else if (p.kind === "pea_titres") {
      const had = P.snaps.some((s) => s.date === p.date);
      P.snaps = P.snaps.filter((s) => s.date !== p.date);
      P.snaps.push({ date: p.date, lines: p.lines, cash: p.cash, total: p.total, file: fileName });
      P.snaps.sort((a, b) => (a.date < b.date ? -1 : 1));
      for (const l of p.lines) if (!P.lines[l.isin]) P.lines[l.isin] = { name: l.name, ticker: KNOWN_TICKERS[l.isin] || "", kind: /ETF|UCITS|TRACKER/i.test(l.name) ? "ETF" : "Action", price: null };
      rep.date = p.date; rep.lines = p.lines.length; if (had) rep.dup = 1; else rep.added = 1;
    } else if (p.kind === "pea_coupons") {
      for (const r of p.rows) {
        const oc = P.coupons.find((c) => c.date === r.date && c.isin === r.isin && Math.abs(c.net - r.net) < 0.005);
        if (oc) { Object.assign(oc, r); rep.dup++; continue; }
        P.coupons.push({ ...r, file: fileName }); rep.added++;
      }
      P.coupons.sort((a, b) => (a.date < b.date ? -1 : 1));
      rep.total = r2(p.rows.reduce((s, r) => s + r.net, 0));
    } else if (p.kind === "pea_ost") {
      P.ost = P.ost || [];
      const old = P.ost.find((o) => o.date === p.date && o.isin === p.isin);
      if (old) { Object.assign(old, { name: p.name, type: p.type, credited: p.credited, held: p.held, handled: p.handled, effect: p.effect, num: p.num, den: p.den, newIsin: p.newIsin }); rep.dup = 1; }
      else { P.ost.push({ date: p.date, isin: p.isin, name: p.name, type: p.type, credited: p.credited, held: p.held, handled: p.handled, effect: p.effect, num: p.num, den: p.den, newIsin: p.newIsin, file: fileName }); rep.added = 1; }
      rep.type = p.type; rep.handled = p.handled;
    } else if (p.kind === "pea_frais") {
      if (P.feesYear[p.year]) rep.dup = 1; else rep.added = 1;
      P.feesYear[p.year] = { negociation: p.negociation, taxes: p.taxes, produits: p.produits, total: p.total, courtageActions: p.courtageActions, courtageETF: p.courtageETF, file: fileName };
      rep.year = p.year; rep.totalFees = p.total;
    }
    touch(data);
    return rep;
  }
  function addAdjust(data, a) {
    const P = portfolio(data); P.adjust = P.adjust || [];
    P.adjust.push({ id: uid("aj_"), date: a.date, isin: a.isin, name: a.name || a.isin, qty: +a.qty, cost: r2(+a.cost || 0), kind: a.kind || "autre" });
    if (!P.lines[a.isin]) P.lines[a.isin] = { name: a.name || a.isin, ticker: KNOWN_TICKERS[a.isin] || "", kind: /ETF|UCITS/i.test(a.name || "") ? "ETF" : "Action", price: null };
    touch(data);
  }
  function delAdjust(data, id) { const P = portfolio(data); P.adjust = (P.adjust || []).filter((a) => a.id !== id); touch(data); }

  // TRI (taux de rendement interne annualisé) d'une série de flux datés ; null si non calculable
  function xirr(flows) {
    const f = flows.filter((x) => Math.abs(x.amount) > 0.004).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (f.length < 2 || !f.some((x) => x.amount < 0) || !f.some((x) => x.amount > 0)) return null;
    const t0 = f[0].date, yr = f.map((x) => daysBetween(t0, x.date) / 365);
    if (yr[yr.length - 1] < 1 / 365) return null;
    const npv = (r) => f.reduce((s, x, i) => s + x.amount / Math.pow(1 + r, yr[i]), 0);
    let lo = -0.9999, hi = 1, vlo = npv(lo), vhi = npv(hi), k = 0;
    while (vlo * vhi > 0 && k++ < 40) { hi *= 2; vhi = npv(hi); if (hi > 1e6) return null; }
    if (vlo * vhi > 0) return null;
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2, v = npv(mid); if (Math.abs(v) < 1e-7) return mid; if (v * vlo > 0) { lo = mid; vlo = v; } else hi = mid; }
    return (lo + hi) / 2;
  }
  const nameKey = (s) => norm(String(s || "")).toUpperCase().replace(/[^A-Z0-9]+/g, " ").replace(/\b(PF\d+|PROM|NOM|NOMINATIF|ACT|ACTION|SA|SE|PRIME|PRIMES|FIDEL|FIDELITE|\d{4})\b/g, " ").replace(/\s+/g, " ").trim();
  const nameKey2 = (s) => nameKey(s).split(" ").slice(0, 2).join(" ");

  // Positions, prix de revient (frais inclus), plus-values, dividendes, frais, rendement, multiple et TRI
  function computePortfolio(data, opts) {
    const P = portfolio(data), today = (opts && opts.today) || new Date().toISOString().slice(0, 10);
    const cashRows = P.cashRows || [], snaps = P.snaps || [], coupons = P.coupons || [], adjust = P.adjust || [];
    // 1. noms -> ISIN, à partir des relevés titres, coupons, avis d'opéré et ajustements
    const byName = {}, byName2 = {};
    const learn = (name, isin) => { if (!name || !isin || /^NOM:/.test(isin)) return; const k = nameKey(name), k2 = nameKey2(name); if (k && !byName[k]) byName[k] = isin; if (k2 && !byName2[k2]) byName2[k2] = isin; };
    for (const s of snaps) for (const l of s.lines) learn(l.name, l.isin);
    for (const c of coupons) learn(c.name, c.isin);
    for (const o of P.orders) learn(o.name, o.isin);
    for (const a of adjust) learn(a.name, a.isin);
    const ost = P.ost || [];
    for (const s of P.start || []) learn(s.name, s.isin);
    const isinOf = (name) => byName[nameKey(name)] || byName2[nameKey2(name)] || null;
    // 2. ordres : avis d'opéré, complétés par les achats/ventes du relevé espèces sans avis
    const trades = P.orders.map((o) => ({ ...o, src: "avis", fees: r2((o.commission || 0) + (o.frais || 0)) }));
    const used = new Set(), cashEff = new Map(); // ligne d'espèces → date de l'ordre (le règlement arrive 1 à 3 jours après)
    // rapprochement relevé espèces / avis d'opéré : d'abord au centime, puis avec un petit écart de montant
    const cashTrades = cashRows.filter((x) => x.kind === "achat" || x.kind === "vente"), left = [], orphans = [];
    const near = (t, r) => !used.has(t) && t.side === r.kind && (!r.qty || Math.abs(t.qty - r.qty) < 1e-6) && daysBetween(t.date, r.date) >= -1 && daysBetween(t.date, r.date) <= 8;
    for (const r of cashTrades) {
      const amt = Math.abs(r.amount), m = trades.find((t) => near(t, r) && Math.abs(t.net - amt) < 0.05);
      if (m) { used.add(m); cashEff.set(r, m.date); m.cashName = r.name; learn(r.name, m.isin); } else left.push(r);
    }
    for (const r of left) {
      const amt = Math.abs(r.amount);
      const m = trades.filter((t) => near(t, r) && Math.abs(t.net - amt) <= Math.max(1, amt * 0.03)).sort((a, b) => Math.abs(a.net - amt) - Math.abs(b.net - amt))[0];
      if (m) {
        // l'argent réellement passé sur le compte fait foi ; l'écart avec l'avis est compté en frais
        used.add(m); cashEff.set(r, m.date); m.cashName = r.name; learn(r.name, m.isin);
        const diff = m.side === "vente" ? r2(m.net - amt) : r2(amt - m.net);
        m.net = amt; m.fees = r2((m.fees || 0) + diff); m.frais = r2((m.frais || 0) + diff); m.adjusted = diff;
        continue;
      }
      if (!r.qty) { orphans.push(r); continue; } // ni quantité ni avis : on ne fabrique pas d'ordre, le contrôle le signale
      const side = r.kind, isin = isinOf(r.name) || "NOM:" + nameKey(r.name);
      trades.push({ id: "c_" + r.date + "_" + trades.length, src: "espèces", date: r.date, side, isin, name: r.name, qty: r.qty, price: r2(amt / r.qty), net: amt, brut: null, commission: null, frais: null, fees: null });
    }
    // régularisation de courtage (« REGUL COURTAGES ») : la banque annule le débit d'un ordre et le refait au bon montant
    // quelques jours plus tard ; le prix de revient suit le montant corrigé, comme chez la banque
    const reguls = cashRows.filter((r) => /REGUL/i.test(r.label || "") && r.name && r.amount), doneR = new Set();
    for (const a of reguls) for (const b of reguls) {
      if (a === b || doneR.has(a) || doneR.has(b) || a.date !== b.date || nameKey(a.name) !== nameKey(b.name) || !(a.amount * b.amount < 0)) continue;
      const deb = a.amount < 0 ? a : b, cre = a.amount < 0 ? b : a, q = Math.abs(deb.qty || cre.qty || 0), isin = isinOf(a.name);
      const m = trades.find((t) => t.reguled == null && (!q || Math.abs(t.qty - q) < 1e-6) && daysBetween(t.date, a.date) >= 0 && daysBetween(t.date, a.date) <= 45 && (isin ? t.isin === isin : nameKey(t.name) === nameKey(a.name)) && Math.abs(t.net - (t.side === "achat" ? cre.amount : -deb.amount)) < 0.05);
      if (!m) continue;
      const nw = m.side === "achat" ? -deb.amount : cre.amount, dFees = m.side === "achat" ? r2(nw - m.net) : r2(m.net - nw);
      m.net = r2(nw); m.fees = r2((m.fees || 0) + dFees); m.commission = r2((m.commission || 0) + dFees); m.reguled = dFees;
      doneR.add(a); doneR.add(b);
    }
    // regroupe les ISIN d'une même valeur (ex. passage au nominatif avec prime de fidélité)
    const alias = { ...(P.alias || {}) };
    for (const o of ost) if (o.newIsin && o.isin && o.newIsin !== o.isin) alias[o.newIsin] = o.isin; // le nouvel ISIN d'un regroupement reste la même ligne
    const canon = (isin) => { let k = isin; for (let i = 0; i < 6 && alias[k]; i++) k = alias[k]; return k; };
    const link = (from, to) => { if (from && to && from !== to && !alias[from] && canon(to) !== from) alias[from] = to; };
    // ISIN « prime de fidélité » (PF28…) ou provisoire (PROM) : même ligne que la valeur de base, même si des ordres les utilisent
    const namesOf = {};
    const nm = (isin, n) => { if (isin && n) (namesOf[isin] = namesOf[isin] || new Set()).add(String(n)); };
    for (const s of snaps) for (const l of s.lines) nm(l.isin, l.name);
    for (const c of coupons) nm(c.isin, c.name); for (const o of ost) nm(o.isin, o.name); for (const t of trades) { nm(t.isin, t.name); nm(t.isin, t.cashName); }
    const LOY = /PRIME FIDEL|\bPF\d{2}\b|\bPROM\b/i, isLoy = (i) => [...(namesOf[i] || [])].some((n) => LOY.test(n));
    for (const L of Object.keys(namesOf).filter(isLoy)) {
      const keys = new Set([...namesOf[L]].map(nameKey2));
      // la ligne de base est celle qui a le plus d'ordres (même si un de ses relevés porte aussi un nom « fidélité »)
      const nT = (i) => trades.filter((t) => t.isin === i && t.side === "achat").length; // la base est la ligne qui porte les achats
      const base = Object.keys(namesOf).filter((i) => i !== L && nT(i) >= nT(L) && [...namesOf[i]].some((n) => keys.has(nameKey2(n)))).sort((a, b) => nT(b) - nT(a) || isLoy(a) - isLoy(b))[0];
      if (base && nT(base) > 0) link(L, base);
    }
    const traded = new Set(trades.map((t) => t.isin));
    const k2isin = {}; for (const t of trades) { const k = nameKey2(t.cashName || t.name); if (k && !k2isin[k]) k2isin[k] = t.isin; }
    for (const s of snaps) for (const l of s.lines) if (!traded.has(l.isin) && !alias[l.isin]) { const k = nameKey2(l.name); if (k2isin[k]) link(l.isin, k2isin[k]); }
    for (const o of ost) if (o.isin && !traded.has(o.isin) && !alias[o.isin]) { const k = nameKey2(o.name); if (k2isin[k]) link(o.isin, k2isin[k]); }
    for (const c of coupons) if (!traded.has(c.isin) && !alias[c.isin]) { const k = nameKey2(c.name); if (k2isin[k]) link(c.isin, k2isin[k]); }

    for (const t of trades) t.isin = canon(t.isin);
    // droits de souscription (DS, DPS) : rattachés à la ligne de leur action, sans changer le nombre d'actions
    const RIGHTS_RE = /\bDS\s?\d{0,4}\b|\bDPS\b|\bDROITS?\b/i;
    for (const t of trades) if (RIGHTS_RE.test(t.name || "")) {
      const k = nameKey2(String(t.name).replace(RIGHTS_RE, " ")), parent = trades.find((x) => x !== t && !RIGHTS_RE.test(x.name || "") && (nameKey2(x.name) === k || nameKey2(x.cashName || "") === k));
      if (parent) { t.rightsOf = t.isin; t.isin = parent.isin; t.rights = true; }
    }
    // 3. dividendes : relevés de coupons, complétés par les coupons du relevé espèces
    const divs = coupons.map((c) => ({ date: c.date, isin: canon(c.isin), name: c.name, qty: c.qty, gross: c.gross, net: c.net, tax: c.tax, src: "coupons" }));
    const usedD = new Set();
    for (const r of cashRows.filter((x) => x.kind === "coupon")) {
      const isin = canon(isinOf(r.name) || "NOM:" + nameKey(r.name));
      const m = divs.find((d) => !usedD.has(d) && d.src === "coupons" && d.isin === isin && Math.abs(d.net - r.amount) < 0.02 && Math.abs(daysBetween(d.date, r.date)) <= 25);
      if (m) { usedD.add(m); continue; }
      divs.push({ date: r.date, isin, name: r.name, qty: r.qty, gross: null, net: r.amount, tax: null, src: "espèces" });
    }
    // 4. cours connus : avis, relevés titres, saisie manuelle ou cours automatiques
    const prices = {};
    const addPrice = (isin, date, value, src) => { if (!(value > 0) || !date) return; (prices[isin] = prices[isin] || []).push({ date: String(date).slice(0, 10), value, src }); };
    for (const t of trades) if (t.price) addPrice(t.isin, t.date, t.price, "ordre");
    for (const s of snaps) for (const l of s.lines) addPrice(canon(l.isin), s.date, l.price, "relevé titres");
    for (const [isin, L] of Object.entries(P.lines)) {
      if (L.price && L.price.value) addPrice(canon(isin), L.price.date, L.price.value, L.price.source || "saisi");
      for (const x of L.prices || []) addPrice(canon(isin), x.date, x.value, x.src || "saisi");
    }
    for (const k in prices) prices[k].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.src === "ordre") - (b.src === "ordre")));
    // cours de clôture aberrant (erreur ponctuelle du fournisseur) : un point qui s'écarte de plus de 15 % de ses deux voisins
    // alors que ceux-ci se suivent à 5 % près est ignoré, sinon il dessine un pic d'un jour dans la courbe
    const glitches = [];
    for (const k in prices) {
      const a = prices[k];
      prices[k] = a.filter((x, i) => {
        if (x.src !== "EODHD" || i === 0 || i === a.length - 1) return true;
        const p0 = a[i - 1].value, p1 = a[i + 1].value, g = (u, v) => Math.abs(u / v - 1);
        const bad = g(x.value, p0) > 0.15 && g(x.value, p1) > 0.15 && g(p1, p0) < 0.05;
        if (bad) glitches.push({ isin: k, date: x.date, value: x.value });
        return !bad;
      });
    }
    const priceAt = (isin, date) => { const p = prices[isin]; if (!p) return null; let v = null; for (const x of p) { if (x.date <= date) v = x; else break; } return v; };
    // 5. événements par ligne, dans l'ordre chronologique
    const ev = [];
    for (const s of P.start || []) ev.push({ date: s.date, type: "depart", isin: canon(s.isin), name: s.name, qty: s.qty, cost: r2(s.qty * s.pru) });
    for (const a of adjust) ev.push({ date: a.date, type: a.kind === "gratuite" ? "gratuite" : "depart", isin: canon(a.isin), name: a.name, qty: a.qty, cost: a.cost, adj: a.id });
    for (const t of trades) ev.push({ date: t.date, type: t.rights ? "droits" : t.side, side: t.side, isin: t.isin, name: t.name, qty: t.qty, net: t.net, fees: t.fees, t });
    for (const d of divs) ev.push({ date: d.date, type: "div", isin: d.isin, name: d.name, net: d.net, d });
    // plusieurs avis pour un même regroupement (annonce puis exécution) : seule la date du dernier compte
    const ratios = [], dupR = new Set();
    for (const o of ost.filter((x) => x.effect === "ratio").sort((a, b) => (a.date > b.date ? -1 : 1))) {
      const isin = canon(o.isin);
      if (ratios.some((r) => r.isin === isin && r.num === o.num && r.den === o.den && Math.abs(daysBetween(r.date, o.date)) <= 180)) { dupR.add(o); continue; }
      ratios.push({ date: o.date, type: "ratio", isin, name: o.name, num: o.num, den: o.den, ost: true, label: o.type });
    }
    ev.push(...ratios);
    // actions gratuites : sur la ligne de l'ISIN ; si cet ISIN n'a aucun achat, sur la ligne de la même société qui en a
    const buysOf = (i) => trades.some((t) => t.isin === i && t.side === "achat");
    const ostLog = [];
    for (const o of ost) {
      const eff = o.effect || (o.handled ? "gratuite" : "inconnu");
      let target = o.isin ? canon(o.isin) : null;
      if (eff === "gratuite" && o.credited > 0) {
        if (!buysOf(target)) { const k = nameKey2(o.name); const alt = [...new Set(trades.filter((t) => t.side === "achat" && [t.name, t.cashName].some((n) => n && nameKey2(n) === k)).map((t) => t.isin))][0]; if (alt) target = alt; }
        ev.push({ date: o.date, type: "gratuite", isin: target, name: o.name, qty: o.credited, cost: 0, ost: true });
      }
      ostLog.push({ date: o.date, type: o.type, name: o.name, isin: o.isin, effect: eff === "ratio" && dupR.has(o) ? "doublon" : eff, credited: o.credited, num: o.num, den: o.den, line: target, file: o.file });
    }
    // une même parité n'est appliquée qu'une fois (plusieurs avis peuvent concerner le même regroupement : rompus, rappel…)

    const applyQ = (q, e) => (e.type === "ratio" ? Math.floor((q * e.num) / e.den + 1e-9) : e.type === "vente" ? q - e.qty : e.type === "div" || e.type === "droits" ? q : q + e.qty);
    const ord = { ratio: -1, depart: 0, gratuite: 1, achat: 2, vente: 3, droits: 3.5, div: 4 };
    const sortEv = () => ev.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : ord[a.type] - ord[b.type]));
    sortEv();
    // 5b. le dernier relevé titres fait foi : les titres qu'aucun document n'explique étaient détenus avant le premier document.
    // Leur coût est choisi pour retrouver exactement le prix de revient imprimé sur ce relevé.
    const lastSnap = snaps.length ? snaps[snaps.length - 1] : null, implied = [];
    const RIGHTS = /\bDS\s?\d{0,4}\b|\bDPS\b|\bDROITS?\b/i; // droits de souscription : reçus puis vendus ou périmés en quelques semaines
    if (lastSnap) {
      const d0 = [...ev.map((e) => e.date), ...(P.cashStm || []).map((x) => x.from)].filter(Boolean).sort()[0] || lastSnap.date;
      const t0 = isoAdd(d0 < lastSnap.date ? d0 : lastSnap.date, -1);
      const sim = (isin, C0, Q0) => {
        let q = Q0, c = C0;
        for (const e of ev) {
          if (e.date > lastSnap.date) break; if (e.isin !== isin) continue;
          if (e.type === "achat") { q += e.qty; c += e.net; } else if (e.type === "depart") { q += e.qty; c += e.cost; } else if (e.type === "gratuite") q += e.qty; else if (e.type === "ratio") q = applyQ(q, e);
          else if (e.type === "vente") { if (q > 1e-9) c -= (c / q) * Math.min(e.qty, q); q -= e.qty; }
        }
        return { q, c };
      };
      const snapQ = {};
      for (const l of lastSnap.lines) { const k = canon(l.isin); snapQ[k] = snapQ[k] || { qty: 0, pru: l.pru || l.price, name: l.name }; snapQ[k].qty += l.qty; }
      const keys = new Set([...Object.keys(snapQ), ...ev.filter((e) => e.date <= lastSnap.date && e.type !== "div").map((e) => e.isin)]);
      for (const isin of keys) {
        const target = snapQ[isin] ? snapQ[isin].qty : 0;
        let q0 = Math.round((target - sim(isin, 0, 0).q) * 1e6) / 1e6;
        // avec un regroupement ou une division, la quantité d'origine se retrouve par essais autour de l'estimation
        const R = ev.filter((e) => e.isin === isin && e.type === "ratio" && e.date <= lastSnap.date).reduce((r, e) => (r * e.num) / e.den, 1);
        if (R !== 1) { const est = q0 / R, span = Math.ceil(1 / Math.min(R, 1)) + 2; let best = null; for (let k = Math.max(0, Math.floor(est) - span); k <= Math.ceil(est) + span; k++) if (Math.abs(sim(isin, 0, k).q - target) < 1e-6) { best = k; break; } q0 = best != null ? best : Math.round(est); }
        if (q0 <= 1e-6) continue; // en trop : une vente manque, le contrôle le signale
        let c0 = null;
        if (target > 0 && snapQ[isin].pru) { const b = sim(isin, 0, q0).c, a = sim(isin, 1, q0).c - b; if (a > 1e-9) c0 = (snapQ[isin].pru * target - b) / a; }
        if (c0 != null && c0 < 0 && c0 > -0.01 * target * snapQ[isin].pru) c0 = 0; // arrondi du prix de revient imprimé
        const nmI = (snapQ[isin] || {}).name || (ev.find((e) => e.isin === isin) || {}).name || "";
        if (RIGHTS.test(nmI)) c0 = 0; // droits de souscription : reçus gratuitement
        if (c0 == null || c0 < 0) {
          const s0 = snaps.find((x) => x.lines.some((l) => canon(l.isin) === isin)), l0 = s0 && s0.lines.find((l) => canon(l.isin) === isin), sell = ev.find((e) => e.isin === isin && e.type === "vente");
          c0 = q0 * ((l0 && (l0.pru || l0.price)) || (sell && sell.t && sell.t.price) || 0);
        }
        const firstEv = ev.find((e) => e.isin === isin), firstSnap = snaps.find((x) => x.lines.some((l) => canon(l.isin) === isin));
        const dLine = [firstEv && firstEv.date, firstSnap && firstSnap.date].filter(Boolean).sort()[0];
        // les relevés intermédiaires disent quand ces titres sont apparus : juste après le dernier relevé qui colle sans eux
        const snapQty = (x) => x.lines.filter((l) => canon(l.isin) === isin).reduce((a, l) => a + l.qty, 0);
        const qNo = (date) => { let q = 0; for (const e of ev) { if (e.date > date) break; if (e.isin === isin) q = applyQ(q, e); } return Math.round(q * 1e6) / 1e6; };
        const okSnaps = snaps.filter((x) => x.date < lastSnap.date && Math.abs(qNo(x.date) - snapQty(x)) < 1e-6 && (snapQty(x) > 0 || ev.some((e) => e.isin === isin && e.date <= x.date)));
        const after = okSnaps.length ? okSnaps[okSnaps.length - 1] : null;
        const ratioAfter = after && ev.some((e) => e.isin === isin && e.type === "ratio" && e.date > after.date);
        if (after && !ratioAfter) {
          const bought = ev.some((e) => e.isin === isin && e.type === "achat" && e.date <= after.date);
          const small = bought && q0 <= Math.max(1, target * 0.1);
          const nextSnap = snaps.find((x) => x.date > after.date);
          implied.push({ date: isoAdd(after.date, 1), type: small ? "gratuite" : "depart", isin, name: nmI || isin, qty: q0, cost: small ? 0 : r2(c0), implied: true, late: true, between: [after.date, nextSnap ? nextSnap.date : lastSnap.date], from: lastSnap.date, rights: RIGHTS.test(nmI) });
          continue;
        }
        implied.push({ date: dLine ? isoAdd(dLine, -1) : t0, type: "depart", isin, name: nmI || isin, qty: q0, cost: r2(c0), implied: true, from: lastSnap.date, rights: RIGHTS.test(nmI) });
      }
      if (implied.length) { ev.push(...implied); sortEv(); }
    }
    const L = {};
    const lineOf = (isin, name) => (L[isin] = L[isin] || { isin, name: (P.lines[isin] || {}).name || name || isin, qty: 0, cost: 0, realized: 0, invested: 0, proceeds: 0, dividends: 0, fees: 0, feesUnknown: 0, buys: 0, sells: 0, qtyBought: 0, qtySold: 0, first: null, last: null, flows: [], events: [], missing: 0 });
    for (const e of ev) {
      const l = lineOf(e.isin, e.name); l.events.push(e);
      if (!l.first && e.type !== "div") l.first = e.date; l.last = e.date;
      if (e.type === "ratio") { l.qty = applyQ(l.qty, e); }
      else if (e.type === "depart" || e.type === "gratuite") { l.qty += e.qty; l.cost += e.cost; if (e.type === "depart") { l.invested += e.cost; l.flows.push({ date: e.date, amount: -e.cost }); } }
      else if (e.type === "achat") { l.qty += e.qty; l.cost += e.net; l.invested += e.net; l.buys++; l.qtyBought += e.qty; if (e.fees == null) l.feesUnknown++; else l.fees += e.fees; l.flows.push({ date: e.date, amount: -e.net }); }
      else if (e.type === "vente") {
        const held = l.qty; if (held + 1e-9 < e.qty) l.missing = Math.max(l.missing, r2(e.qty - held));
        const pru = held > 0 ? l.cost / held : 0, sold = Math.min(e.qty, Math.max(held, 0));
        e.realized = held > 0 ? r2(e.net - pru * e.qty) : null; if (e.t) e.t.realized = e.realized;
        if (e.realized != null) l.realized += e.realized;
        l.cost -= pru * sold; l.qty -= e.qty; l.proceeds += e.net; l.sells++; l.qtySold += e.qty;
        if (e.fees == null) l.feesUnknown++; else l.fees += e.fees; l.flows.push({ date: e.date, amount: e.net });
      } else if (e.type === "div") { l.dividends += e.net; l.flows.push({ date: e.date, amount: e.net }); }
      else if (e.type === "droits") {
        // droits reçus gratuitement : leur vente est un gain de la ligne ; un achat de droits, un investissement
        if (e.side === "vente") { l.proceeds += e.net; l.realized += e.net; l.flows.push({ date: e.date, amount: e.net }); e.realized = e.net; }
        else { l.invested += e.net; l.realized -= e.net; l.flows.push({ date: e.date, amount: -e.net }); }
        if (e.fees != null) l.fees += e.fees;
      }
      if (Math.abs(l.qty) < 1e-9) { l.qty = 0; l.cost = 0; }
    }
    const list = Object.values(L).map((l) => {
      const line = P.lines[l.isin] || { name: l.name, ticker: "", kind: /ETF|UCITS/i.test(l.name) ? "ETF" : "Action" };
      const px = priceAt(l.isin, "9999-12-31");
      const qty = Math.round(l.qty * 1e6) / 1e6, open = qty > 1e-9;
      const value = open && px ? r2(qty * px.value) : open ? null : 0;
      const latent = open && value != null ? r2(value - l.cost) : open ? null : 0;
      const gain = latent == null ? null : r2(l.realized + latent + l.dividends);
      const flows = l.flows.slice(); if (open && value != null) flows.push({ date: px.date > today ? px.date : today, amount: value });
      return {
        ...l, line, account: "PEA", qty, open, ...lineLook(l.isin, P.lines[l.isin] || line, l.name), prices: (prices[l.isin] || []).slice().reverse(), cost: r2(open ? l.cost : 0), pru: open ? l.cost / qty : null, realized: r2(l.realized), dividends: r2(l.dividends), fees: r2(l.fees), invested: r2(l.invested), proceeds: r2(l.proceeds),
        price: px ? px.value : null, priceDate: px ? px.date : null, priceSrc: px ? px.src : null, value, latent, gain,
        ret: gain != null && l.invested > 0 ? gain / l.invested : null, multiple: l.invested > 0 && value != null ? (l.proceeds + l.dividends + (value || 0)) / l.invested : null,
        tri: value == null ? null : xirr(flows),
      };
    }).sort((a, b) => (b.value || 0) - (a.value || 0) || (a.name < b.name ? -1 : 1));
    // 6. espèces du PEA : solde, versements, frais du compte
    const stm = P.cashStm || [];
    const cashAt = (date) => {
      let base = null;
      for (const s of stm) if (s.opening && s.opening.date <= date) base = s;
      if (!base) return null;
      let v = base.opening.solde; for (const r of cashRows) if (r.date > base.opening.date && r.date <= date) v += r.amount;
      return r2(v);
    };
    // espèces pour la valeur jour par jour : l'argent d'un ordre compte dès le jour de l'ordre, pas au règlement,
    // sinon une vente fait un trou de quelques jours dans la courbe (et un achat une bosse)
    const cashAtVal = (date) => {
      let base = null;
      for (const s of stm) if (s.opening && s.opening.date <= date) base = s;
      if (!base) return null;
      let v = base.opening.solde;
      for (const r of cashRows) { const e = cashEff.get(r) || r.date; if (r.date > base.opening.date && e <= date) v += r.amount; else if (r.date <= base.opening.date && e > date) v -= r.amount; }
      return r2(v);
    };
    const cashCovered = (date) => stm.some((s) => s.opening && s.closing && s.opening.date <= date && s.closing.date >= date);
    const lastStm = stm.length ? stm[stm.length - 1] : null;
    const cashNow = lastStm && lastStm.closing ? lastStm.closing.solde : null, cashDate = lastStm && lastStm.closing ? lastStm.closing.date : null;
    const deposits = cashRows.filter((r) => r.kind === "depot" || r.kind === "retrait");
    const accountFees = cashRows.filter((r) => r.kind === "frais");
    const open = list.filter((p) => p.open), valued = open.filter((p) => p.value != null);
    const posValue = r2(valued.reduce((s, p) => s + p.value, 0));
    const value = r2(posValue + (cashNow || 0));
    // ce qui était déjà là au début de l'historique compte comme investi : espèces du premier relevé et positions de départ
    const initCash = stm.length && stm[0].opening ? stm[0].opening.solde : 0, initCashDate = stm.length && stm[0].opening ? stm[0].opening.date : null;
    const departs = ev.filter((e) => e.type === "depart");
    const netDeposits = r2(deposits.reduce((s, r) => s + r.amount, 0) + initCash + departs.reduce((s, e) => s + e.cost, 0));
    const T = {
      value, posValue, cash: cashNow, cashDate, netDeposits, deposits: r2(deposits.filter((r) => r.amount > 0).reduce((s, r) => s + r.amount, 0)), withdrawals: r2(-deposits.filter((r) => r.amount < 0).reduce((s, r) => s + r.amount, 0)),
      cost: r2(open.reduce((s, p) => s + p.cost, 0)), latent: r2(valued.reduce((s, p) => s + p.latent, 0)), realized: r2(list.reduce((s, p) => s + p.realized, 0)),
      dividends: r2(list.reduce((s, p) => s + p.dividends, 0)), tradeFees: r2(list.reduce((s, p) => s + p.fees, 0)), accountFees: r2(-accountFees.reduce((s, r) => s + r.amount, 0)),
      productFees: r2(Object.values(P.feesYear || {}).reduce((s, y) => s + (y.produits || 0), 0)), unpriced: open.length - valued.length, missing: list.filter((p) => p.missing > 1e-9 || p.qty < -1e-9),
      hasCash: !!stm.length,
    };
    T.gain = T.hasCash ? r2(value - netDeposits) : r2(T.realized + T.latent + T.dividends);
    T.gainPct = T.hasCash && netDeposits > 0 ? T.gain / netDeposits : null;
    // TRI global : sur les versements réels si les relevés espèces sont là, sinon sur les ordres
    const gflows = T.hasCash ? [...deposits.map((r) => ({ date: r.date, amount: -r.amount })), ...departs.map((e) => ({ date: e.date, amount: -e.cost }))] : list.flatMap((p) => p.flows);
    if (T.hasCash && initCashDate && Math.abs(initCash) > 0.004) gflows.push({ date: initCashDate, amount: -initCash });
    T.initCash = initCash; T.departCost = r2(departs.reduce((s, e) => s + e.cost, 0));
    T.tri = T.unpriced ? null : xirr([...gflows, { date: (cashDate && cashDate > today ? cashDate : today), amount: value }]);
    T.fees = r2(T.tradeFees + T.accountFees);
    // 7. frais et dividendes par année
    const years = {};
    const Y = (y) => (years[y] = years[y] || { year: y, courtage: 0, ttf: 0, compte: 0, produits: 0, dividends: 0, invested: 0, stmt: null });
    for (const t of trades) if (t.fees != null) { const y = Y(t.date.slice(0, 4)); y.courtage += t.commission || 0; y.ttf += t.frais || 0; }
    for (const r of accountFees) Y(r.date.slice(0, 4)).compte -= r.amount;
    for (const d of divs) Y(d.date.slice(0, 4)).dividends += d.net;
    for (const r of deposits) Y(r.date.slice(0, 4)).invested += r.amount;
    for (const [y, f] of Object.entries(P.feesYear || {})) { const o = Y(String(y)); o.produits = f.produits || 0; o.stmt = f; }
    const byYear = Object.values(years).map((o) => ({ ...o, courtage: r2(o.courtage), ttf: r2(o.ttf), compte: r2(o.compte), produits: r2(o.produits), dividends: r2(o.dividends), invested: r2(o.invested) })).sort((a, b) => (a.year < b.year ? -1 : 1));
    // 8. contrôles : quantités reconstituées vs relevés titres, espèces vs relevés
    const qtyAt = (isin, date) => { let q = 0; for (const e of ev) { if (e.date > date) break; if (e.isin !== isin) continue; q = applyQ(q, e); } return Math.round(q * 1e6) / 1e6; };
    const checks = snaps.map((s, si) => {
      const rows = [], seen = new Set();
      for (const l of s.lines) {
        const isin = canon(l.isin); seen.add(isin);
        if (RIGHTS.test(l.name)) continue;
        const q = qtyAt(isin, s.date);
        if (Math.abs(q - l.qty) > 1e-6) {
          const tradedBefore = ev.some((e) => e.isin === isin && e.date <= s.date && (e.type === "achat" || e.type === "vente"));
          // petit écart sur une ligne déjà achetée : actions gratuites probables ; sinon, position d'avant les documents
          const diff = r2(l.qty - q), small = tradedBefore && diff <= Math.max(1, l.qty * 0.1);
          const fix = diff > 0 ? { kind: small ? "gratuite" : "depart", qty: diff, pru: l.pru || l.price, cost: small ? 0 : r2(diff * (l.pru || l.price)), date: small ? s.date : isoAdd(firstDate() || s.date, -1), snapDate: s.date } : null;
          rows.push({ isin, name: l.name, expected: l.qty, computed: q, fix });
        }
      }
      for (const isin of new Set(ev.filter((e) => e.date <= s.date && e.type !== "div").map((e) => e.isin))) {
        if (seen.has(isin) || RIGHTS.test((L[isin] || {}).name || "")) continue; const q = qtyAt(isin, s.date);
        if (Math.abs(q) > 1e-6) rows.push({ isin, name: (L[isin] || {}).name || isin, expected: 0, computed: q, fix: null });
      }
      const c = cashCovered(s.date) ? cashAt(s.date) : null;
      const cashOk = c == null || s.cash == null ? null : Math.abs(c - s.cash) < 0.005;
      return { date: s.date, ok: !rows.length && cashOk !== false, rows, cash: s.cash, cashComputed: c, cashOk };
    });
    function firstDate() { const d = [...ev.map((e) => e.date), ...stm.map((s) => s.from)].filter(Boolean).sort(); return d[0] || null; }
    const stmChecks = stm.map((s, i) => {
      const prev = stm[i - 1];
      const gap = prev && prev.closing && s.opening ? Math.abs(prev.closing.solde - s.opening.solde) > 0.005 && !cashRows.some((r) => r.stm === s.id && r.kind === "reprise") : false;
      // pas de relevé les mois sans mouvement : un trou n'est suspect que si les soldes ne s'enchaînent pas
      const hole = false;
      return { from: s.from, to: s.to, file: s.file, ok: (!s.check || s.check.ok) && !gap, check: s.check, gap, hole };
    });
    // 9. valeur du PEA jour par jour (positions au dernier cours connu + espèces)
    const evDates = ev.map((e) => e.date);
    const first = firstDate();
    const valueOn = (days) => {
      const out = []; const q = {}; let i = 0; const evs = ev.filter((e) => e.type !== "div");
      for (const d of days) {
        while (i < evs.length && evs[i].date <= d) { const e = evs[i++]; q[e.isin] = applyQ(q[e.isin] || 0, e); }
        let v = 0, ok = true;
        for (const [isin, n] of Object.entries(q)) { if (Math.abs(n) < 1e-9) continue; const px = priceAt(isin, d); if (!px) { ok = false; continue; } v += n * px.value; }
        const c = cashAtVal(d);
        out.push(first && d >= first ? r2(v + (c || 0)) : 0);
      }
      return out;
    };
    const months = [];
    if (first) { let m = first.slice(0, 7); const end = today.slice(0, 7); while (m <= end) { months.push(m); const [y, mo] = m.split("-").map(Number); m = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`; } }
    const mEnds = months.map((m) => { const [y, mo] = m.split("-").map(Number); const e = new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10); return e > today ? today : e; });
    const mVals = valueOn(mEnds);
    const depCum = mEnds.map((d) => r2(T.hasCash ? deposits.filter((r) => r.date <= d).reduce((s, r) => s + r.amount, 0) + (initCashDate && initCashDate <= d ? initCash : 0) + departs.filter((e) => e.date <= d).reduce((s, e) => s + e.cost, 0) : list.reduce((s, p) => s + p.flows.filter((f) => f.date <= d && f.amount < 0).reduce((a, f) => a - f.amount, 0), 0)));
    const series = mEnds.map((d, i) => ({ date: d, value: mVals[i], invested: depCum[i] }));
    // série fine : fin de chaque mois, puis chaque jour de bourse sur la dernière année (les cours de clôture relevés
    // chaque soir sont gardés : l'historique s'allonge de lui-même). Recalculée à chaque fois : un avis importé en retard
    // corrige aussi les jours passés.
    const invAt = (d) => r2(T.hasCash ? deposits.filter((r) => r.date <= d).reduce((s, r) => s + r.amount, 0) + (initCashDate && initCashDate <= d ? initCash : 0) + departs.filter((e) => e.date <= d).reduce((s, e) => s + e.cost, 0) : list.reduce((s, p) => s + p.flows.filter((f) => f.date <= d && f.amount < 0).reduce((a, f) => a - f.amount, 0), 0));
    const dailyFrom = Object.values(prices).flat().filter((x) => x.src === "EODHD").map((x) => x.date).sort()[0];
    const seriesFine = (() => {
      if (!first) return [];
      const from = dailyFrom && dailyFrom > first ? dailyFrom : null, ds = mEnds.filter((d) => !from || d < from);
      if (from) for (let d = from; d <= today; d = isoAdd(d, 1)) { const wd = new Date(d + "T12:00:00Z").getUTCDay(); if ((wd > 0 && wd < 6) || d === today) ds.push(d); }
      const vs = valueOn(ds);
      return ds.map((d, i) => ({ date: d, value: vs[i], invested: invAt(d), daily: !!from && d >= from }));
    })();
    // détail de la valeur un jour donné (lignes et espèces), et sauts inexpliqués de la courbe jour par jour :
    // une variation de plus de 4 % (hors versements) est détaillée ligne par ligne, pour en trouver la cause
    const nameOf = (isin) => ((list.find((p) => p.isin === isin) || {}).name) || isin;
    const breakdown = (d) => {
      const q = {}; for (const e of ev) if (e.type !== "div" && e.date <= d) q[e.isin] = applyQ(q[e.isin] || 0, e);
      const lines = {}; for (const [isin, n] of Object.entries(q)) { if (Math.abs(n) < 1e-9) continue; const px = priceAt(isin, d); lines[isin] = { qty: n, price: px ? px.value : null, priceDate: px ? px.date : null, src: px ? px.src : null, value: px ? r2(n * px.value) : 0 }; }
      return { cash: cashAtVal(d), lines };
    };
    const jumps = [];
    for (let i = 1; i < seriesFine.length; i++) {
      const a = seriesFine[i - 1], b = seriesFine[i]; if (!a.daily || !b.daily) continue;
      const move = r2(b.value - a.value - (b.invested - a.invested));
      if (Math.abs(move) < Math.max(300, a.value * 0.04)) continue;
      const A = breakdown(a.date), B = breakdown(b.date), parts = [];
      for (const isin of new Set([...Object.keys(A.lines), ...Object.keys(B.lines)])) {
        const x = A.lines[isin] || { qty: 0, value: 0, price: null }, y = B.lines[isin] || { qty: 0, value: 0, price: null }, dv = r2(y.value - x.value);
        if (Math.abs(dv) >= 50) parts.push({ name: nameOf(isin), isin, delta: dv, qty: [x.qty, y.qty], price: [x.price, y.price], priceDate: [x.priceDate, y.priceDate], src: [x.src, y.src] });
      }
      const dc = r2((B.cash || 0) - (A.cash || 0) - (b.invested - a.invested));
      if (Math.abs(dc) >= 50) parts.push({ name: "Espèces", delta: dc, cash: [A.cash, B.cash] });
      parts.sort((u, v) => Math.abs(v.delta) - Math.abs(u.delta));
      jumps.push({ from: a.date, to: b.date, move, parts: parts.slice(0, 4) });
    }
    for (const x of ostLog) x.lineName = x.line ? ((L[x.line] || {}).name || (P.lines[x.line] || {}).name || x.line) : null;
    return { ostLog, orphans, implied, ost, glitches, list, open, closed: list.filter((p) => !p.open), totals: T, byYear, checks, stmChecks, trades, divs, series, seriesFine, jumps, breakdown, valueOn, first, alias, hasData: ev.length > 0 || stm.length > 0 };
  }
  function setStartPosition(data, isin, account, name, qty, pru) {
    const P = portfolio(data);
    P.start = P.start.filter((s) => !(s.isin === isin && s.account === account));
    if (qty > 0) P.start.push({ isin, account, name, qty, pru, date: isoAdd(data.startDate, -1) });
    if (!P.lines[isin]) P.lines[isin] = { name, ticker: KNOWN_TICKERS[isin] || "", kind: /ETF|UCITS/i.test(name) ? "ETF" : "Action", acc: false, price: null };
    touch(data);
  }


  // ---------- outils communs aux relevés en colonnes (Débit / Crédit) ----------
  const COL_NUM = /^-?\d{1,3}(?:[ .  ]\d{3})*,\d{2}(?:\s?(?:EUR|€|¤))?$/;
  const isNum = (s) => COL_NUM.test(String(s).trim());
  const numOf = (s) => frNum(String(s).replace(/EUR|€|¤/g, ""));
  const GLYPH = /^[¨þýÿ□■✓✔]$/;
  // montant de la ligne et son côté, d'après la colonne la plus proche
  function amountOn(ln, colDeb, colCre) {
    let amt = null, side = null;
    for (const w of ln) {
      const t = w.str.trim();
      if (!isNum(t)) continue;
      const c = w.x + (w.w || 0) / 2;
      amt = Math.abs(numOf(t));
      side = Math.abs(c - colDeb) < Math.abs(c - colCre) ? "D" : "C";
      if (/^-/.test(t)) side = "D";
    }
    return amt == null ? null : { amt, side, signed: side === "D" ? -amt : amt };
  }
  function headerCols(ln) {
    const deb = ln.find((w) => /^D[ée]bit$/i.test(w.str.trim()));
    const cre = ln.find((w) => /^Cr[ée]dit$/i.test(w.str.trim()));
    return deb && cre ? { deb: deb.x + (deb.w || 0) / 2, cre: cre.x + (cre.w || 0) / 2 } : null;
  }
  function finishCols(out) {
    for (const t of out.txs) {
      t.raw = t.lines.filter(Boolean).join(" · ");
      t.dir = t.amount < 0 ? "out" : "in";
      delete t.lines;
    }
    if (out.opening && out.closing) {
      const sum = out.txs.reduce((a, t) => a + t.amount, 0);
      out.check = { ok: Math.abs(r2(out.opening.solde + sum) - out.closing.solde) < 0.005, computed: r2(out.opening.solde + sum), printed: out.closing.solde };
    }
    if (!out.period && out.txs.length) { const ds = out.txs.map((t) => t.date).sort(); out.period = { from: ds[0], to: ds[ds.length - 1] }; }
    return out;
  }
  // type d'opération et contrepartie à partir d'un libellé bancaire français
  function splitLabel(label) {
    let s = label.replace(/\s+/g, " ").trim(), op = "";
    if (/^(CARTE|CB|PAIEMENT (PAR )?CARTE|ACHAT CB)\b/i.test(s)) { op = "carte"; s = s.replace(/^(CARTE|CB|PAIEMENT (PAR )?CARTE|ACHAT CB)\s*(X?\d{4}\s+)?(\d{2}\/\d{2}(\/\d{2,4})?\s+)?/i, ""); s = s.replace(/\s*CB\*\d+.*$/i, "").replace(/^\d{2}\s+(?=[A-Z])/, ""); }
    else if (/^(VIR|VIREMENT)\b/i.test(s)) { op = "vir"; s = s.replace(/^(VIR(EMENT)?)(\s+(SEPA|INST(ANTANE)?|PERMANENT|RECU|EMIS))*\s*(DE|VERS|A|À|POUR)?\s+/i, "").replace(/^(M|MME|MLLE|MR)\.?\s+/i, ""); }
    else if (/^(PRLV|PRELEVEMENT|PRÉLÈVEMENT)\b/i.test(s)) { op = "prlv"; s = s.replace(/^(PRLV|PR[ÉE]L[ÈE]VEMENT)(\s+SEPA)?\s+/i, ""); }
    else if (/^(ECH(EANCE)?\.?\s+PR[ÊE]T|REMBOURSEMENT PR[ÊE]T)/i.test(s)) op = "pret";
    else if (/^(RETRAIT|DAB)\b/i.test(s)) op = "retrait";
    return { op, party: s.replace(/\s+-\s+.*$/, "").trim() };
  }

  // ---------- PEA BoursoBank : relevés espèces, titres, coupons, frais annuels ----------
  const ISIN_RE = /\(([A-Z]{2}[A-Z0-9]{9}[0-9])\)/;
  const isAmt = (s) => /^-?\d{1,3}(?:[ .  ]\d{3})*,\d{2,4}$/.test(String(s).trim());
  function peaCashKind(label, amount) {
    const l = String(label || "").toUpperCase();
    if (/REPRISE SOLDE/.test(l)) return "reprise";
    if (/^ACHAT/.test(l)) return "achat";
    if (/^VENTE/.test(l)) return "vente";
    if (/COUPON|DIVIDENDE|ACOMPTE|REMBOURSEMENT/.test(l)) return "coupon";
    if (/^(VIR|VIREMENT|VRT)/.test(l)) return amount >= 0 ? "depot" : "retrait";
    if (/FRAIS|COTISATION|COMMISSION|DROITS? DE GARDE|TAXE|TTF|INTERETS? DEBITEURS/.test(l)) return "frais";
    return "autre";
  }
  // ancien format (jusqu'à janvier 2026) : « RELEVE COMPTE ESPECES : JUILLET 2025 »
  function parsePeaCash(pages) {
    const out = { kind: "pea_cash", account: "PEA", rows: [], opening: null, closing: null, period: null, warnings: [] };
    let cols = null, cur = null, stop = false;
    for (const pg of pages) {
      if (stop) break;
      for (const ln of groupLines(pg)) {
        const txt = lineText(ln);
        if (!cols) {
          const d = ln.find((w) => /^D[ée]bit/i.test(w.str.trim())), c = ln.find((w) => /^Cr[ée]dit/i.test(w.str.trim()));
          if (d && c) { const q = ln.find((w) => /^Quantit/i.test(w.str.trim())), n = ln.find((w) => /^Nom de la valeur/i.test(w.str.trim())); cols = { deb: d.x + (d.w || 0) / 2, cre: c.x + (c.w || 0) / 2, qty: q ? q.x : 300, name: n ? n.x : 360 }; }
          continue;
        }
        if (/^(Cumul des coupons|Service Client|Boursorama|Adresse du m)/i.test(txt)) { stop = true; break; }
        const w0 = ln[0] && ln[0].str.trim();
        if (!(w0 && SG_DATE.test(w0) && ln[0].x < 60)) { if (cur && !/^(P\d+|F\d|AA\d|\d{6})/.test(txt)) cur.detail = (cur.detail ? cur.detail + " " : "") + txt; continue; }
        const date = dmy(w0), a = amountOn(ln.filter((w) => w.x > cols.name + 60), cols.deb, cols.cre);
        if (/ANCIEN SOLDE/i.test(txt)) { if (a) out.opening = { date, solde: a.signed }; continue; }
        if (/NOUVEAU SOLDE/i.test(txt)) { if (a) out.closing = { date, solde: a.signed }; continue; }
        if (!a) continue;
        const label = ln.filter((w) => w !== ln[0] && w.x < cols.qty - 15).map((w) => w.str.trim()).join(" ").trim();
        const qw = ln.find((w) => w.x >= cols.qty - 25 && w.x < cols.name - 4 && /^\d+(,\d+)?$/.test(w.str.trim()));
        const name = ln.filter((w) => w.x >= cols.name - 25 && w !== qw && !isAmt(w.str) && w.x < cols.deb - 40).map((w) => w.str.trim()).join(" ").trim();
        cur = { date, label, qty: qw ? frNum(qw.str) : null, name, amount: a.signed, kind: peaCashKind(label, a.signed) };
        out.rows.push(cur);
      }
    }
    return peaCashFinish(out);
  }
  // nouveau format (depuis février 2026) : « Extrait de votre compte » du compte à vue P.E.A.
  function parsePeaCash2(pages) {
    const cc = parseBoursoCC(pages);
    const out = { kind: "pea_cash", account: "PEA", rows: [], opening: cc.opening, closing: cc.closing, period: cc.period, warnings: cc.warnings || [] };
    const full = pages.map((pg) => groupLines(pg).map(lineText).join("\n")).join("\n"), pm = full.match(/Du (\d{2}\/\d{2}\/\d{4}) au (\d{2}\/\d{2}\/\d{4})/i);
    if (pm) { out.period = { from: dmy(pm[1]), to: dmy(pm[2]) }; if (out.closing) out.closing = { ...out.closing, date: out.period.to }; }
    for (const t of cc.txs) {
      const label = String(t.raw || t.party || "").split(" · ")[0].trim();
      const m = label.match(/^(?:ACHAT|VENTE)\S*(?:\s+COMPTANT)?\s+(\d+(?:,\d+)?)\s+(.+?)(?:\s+\d{2}\/\d{2}\/\d{4})?$/i);
      const det = String(t.raw || ""), nm = det.match(/Nom de la valeur\s*:\s*([^·]+)/i), qm = det.match(/Quantit[ée]\s*:\s*([\d\s.,]+)/i);
      const kind = peaCashKind(label, t.amount);
      // le sens se déduit de l'opération (les colonnes Débit / Crédit de ce relevé sont mal alignées)
      const amt = kind === "achat" || kind === "frais" ? -Math.abs(t.amount) : kind === "vente" || kind === "coupon" || kind === "reprise" ? Math.abs(t.amount) : t.amount;
      out.rows.push({ date: t.date, label, qty: qm ? frNum(qm[1]) : m ? frNum(m[1]) : null, name: nm ? nm[1].trim() : m ? m[2].trim() : "", amount: amt, kind: peaCashKind(label, amt), detail: t.raw });
    }
    return peaCashFinish(out);
  }
  function peaCashFinish(out) {
    if (!out.period) {
      const ds = out.rows.map((r) => r.date).sort();
      const from = out.opening ? isoAdd(out.opening.date, 1) : ds[0], to = out.closing ? out.closing.date : ds[ds.length - 1];
      if (from && to) out.period = { from, to };
    }
    if (out.opening && out.closing) {
      const s = out.rows.reduce((a, r) => a + r.amount, 0);
      out.check = { ok: Math.abs(r2(out.opening.solde + s) - out.closing.solde) < 0.005, computed: r2(out.opening.solde + s), printed: out.closing.solde };
    }
    if (!out.rows.length && !out.closing) out.error = "Relevé espèces PEA illisible.";
    return out;
  }
  // relevé titres : quantités, cours, valorisation et prix de revient de chaque ligne
  function parsePeaTitres(pages) {
    const out = { kind: "pea_titres", account: "PEA", date: null, lines: [], cash: null, total: null, warnings: [] };
    for (const pg of pages) for (const ln of groupLines(pg)) {
      const txt = lineText(ln); let m;
      if (!out.date && (m = txt.match(/Valoris[ée] au (\d{2}\/\d{2}\/\d{4})/i))) out.date = dmy(m[1]);
      if ((m = txt.match(/SOLDE ESPECES[^\d-]*(-?[\d\s.,]+?)\s*EUR/i))) out.cash = frNum(m[1]);
      if ((m = txt.match(/TOTAL DU PORTEFEUILLE\s+(-?[\d\s.,]+?)\s*EUR/i))) out.total = frNum(m[1]);
      const iw = ln.findIndex((w) => ISIN_RE.test(w.str));
      if (iw < 0) continue;
      const nw = ln[iw], isin = nw.str.match(ISIN_RE)[1], name = nw.str.replace(ISIN_RE, "").trim();
      const qw = ln.slice(0, iw).reverse().find((w) => /^\d+(,\d+)?$/.test(w.str.trim().replace(/\s/g, "")));
      const nums = ln.slice(iw + 1).filter((w) => /^-?[\d\s. ]*\d,\d+$/.test(w.str.trim())).map((w) => frNum(w.str));
      if (!qw || nums.length < 2) continue;
      out.lines.push({ isin, name, qty: frNum(qw.str.replace(/\s/g, "")), price: nums[0], value: nums[1], pru: nums.length >= 4 ? nums[3] : null });
    }
    if (!out.date || !out.lines.length && out.total == null) out.error = "Relevé titres PEA illisible.";
    return out;
  }
  // relevé des coupons et dividendes
  function parsePeaCoupons(pages) {
    const out = { kind: "pea_coupons", account: "PEA", rows: [], warnings: [] };
    for (const pg of pages) for (const ln of groupLines(pg)) {
      const w0 = ln[0] && ln[0].str.trim();
      if (!(w0 && SG_DATE.test(w0) && ln[0].x < 60)) continue;
      const iw = ln.findIndex((w) => ISIN_RE.test(w.str)); if (iw < 0) continue;
      const nw = ln[iw], qw = ln.slice(1, iw).find((w) => /^\d+(,\d+)?$/.test(w.str.trim()));
      const nums = ln.slice(iw + 1).filter((w) => isAmt(w.str)).map((w) => frNum(w.str));
      if (!nums.length) continue;
      const gross = nums[0], net = nums[nums.length - 1];
      out.rows.push({ date: dmy(w0), isin: nw.str.match(ISIN_RE)[1], name: nw.str.replace(ISIN_RE, "").trim(), qty: qw ? frNum(qw.str) : null, gross, net, tax: r2(Math.max(0, gross - net)) });
    }
    if (!out.rows.length) out.error = "Aucun coupon lisible dans ce relevé.";
    return out;
  }
  // avis d'opération sur titres (attribution gratuite, division…)
  function parsePeaOst(pages) {
    const all = pages.map((pg) => groupLines(pg).map(lineText).join("\n")).join("\n");
    const out = { kind: "pea_ost", account: "PEA", warnings: [] };
    // l'intitulé de l'opération et le nom de la valeur sont les deux lignes au-dessus du code valeur
    const tn = all.match(/\n([^\n]+)\n([^\n]+)\n[^\n]*Code Valeur/);
    const t = tn ? [null, tn[1].replace(/\s+\d+\/\d+$/, "").trim()] : null;
    const i = all.match(/Code Valeur\s*:\s*([A-Z]{2}[A-Z0-9]{9}[0-9])/), n = tn ? [null, tn[2]] : null;
    const d = all.match(/\bLe (\d{2}\/\d{2}\/\d{4})/), c = all.match(/comptabilis[ée]e? [àa] votre compte (\d+(?:,\d+)?) titres?/i), h = all.match(/Nombre de titres\s*:\s*(\d+(?:,\d+)?)/i);
    out.type = t ? t[1] : "OPÉRATION SUR TITRES"; out.isin = i ? i[1] : null; out.name = n ? n[1].trim() : ""; out.date = d ? dmy(d[1]) : null;
    out.credited = c ? frNum(c[1]) : null; out.held = h ? frNum(h[1]) : null;
    // parité : « 1 action X (NOUVEL ISIN) pour 10 actions X »
    const rt = all.match(/(\d+)\s+actions?\s+(?:nouvelles?\s+)?[^\n]*?(?:\(([A-Z]{2}[A-Z0-9]{9}[0-9])\))?\s*\n?\s*pour\s*\n?\s*(\d+)\s+actions?/i);
    if (rt) { out.num = +rt[1]; out.den = +rt[3]; out.newIsin = rt[2] && rt[2] !== out.isin ? rt[2] : null; }
    // effet sur les quantités : actions gratuites comptées ; opérations qui changent le nombre de titres à signaler ; le reste est une simple information
    const tooFew = /inf[ée]rieure? [àa] \d+|indemnis[ée] en esp[èe]ces au plus tard/i.test(all) && !out.credited;
    if (/ATTRIBUTION GRATUITE/i.test(out.type) && !out.credited && !tooFew && out.held && out.num && out.den) out.credited = Math.floor((out.held * out.num) / out.den + 1e-9);
    out.effect = /ATTRIBUTION GRATUITE/i.test(out.type) ? (out.credited > 0 ? "gratuite" : tooFew ? "info" : "inconnu")
      : /REGROUPEMENT|DIVISION/i.test(out.type) && out.num && out.den ? "ratio"
      : /REGROUPEMENT|DIVISION|ECHANGE|[ÉE]CHANGE|FUSION|CONVERSION|OFFRE PUBLIQUE|ATTRIBUTION/i.test(out.type) ? "inconnu" : "info";
    out.handled = out.effect !== "inconnu";
    if (!out.isin || !out.date) out.error = "Avis d'opération sur titres illisible.";
    return out;
  }
  // relevé annuel de frais (MiFID II)
  function parsePeaFrais(pages) {
    const all = pages.map((pg) => groupLines(pg).map(lineText).join("\n")).join("\n");
    const amt = (re) => { const m = all.match(re); if (!m) return 0; return /^-$/.test(m[1].trim()) ? 0 : frNum(m[1]); };
    const y = all.match(/RELEV[ÉE] ANNUEL DE FRAIS\s*:\s*(\d{4})/i);
    const out = { kind: "pea_frais", account: "PEA", year: y ? +y[1] : null, warnings: [] };
    out.negociation = amt(/Frais de n[ée]gociation (?:BoursoBank|Boursorama Banque)\s+([\d\s.,]+|-)/i);
    out.taxes = amt(/Montant total des taxes li[ée]es aux\s+([\d\s.,]+|-)/i);
    out.produits = amt(/FRAIS LI[ÉE]S AUX PRODUITS[^\n]*\n[^\n]*MONTANT EN EUROS[^\n]*\n\s*([\d\s.,]+|-)/i);
    out.total = amt(/\nTOTAL\s+([\d\s.,]+)/);
    out.courtageActions = amt(/ACTIONS \(France[^\n]*\n(?:[^\n]*\n){0,3}?\s*Courtage\s+([\d\s.,]+|-)/i);
    out.courtageETF = amt(/\nETFS?\n(?:[^\n]*\n){0,3}?\s*Courtage\s+([\d\s.,]+|-)/i);
    if (!out.year) out.error = "Relevé annuel de frais illisible.";
    return out;
  }

  // ---------- BoursoBank : relevé de compte courant ----------
  function parseBoursoCC(pages) {
    const out = { kind: "boursobank", txs: [], markers: [], opening: null, closing: null, period: null, account: null, warnings: [] };
    let cols = { deb: 460, cre: 525 }, inTable = false, cur = null;
    const push = () => { if (cur) { out.txs.push(cur); cur = null; } };
    for (const pg of pages) {
      for (const ln of groupLines(pg)) {
        const txt = lineText(ln), sq = txt.replace(/\s/g, "");
        const hc = headerCols(ln); if (hc) { cols = hc; inTable = true; push(); continue; }
        let m;
        if (!out.period && (m = sq.match(/du(\d{2}\/\d{2}\/\d{4})au(\d{2}\/\d{2}\/\d{4})/))) out.period = { from: dmy(m[1]), to: dmy(m[2]) };
        if (!out.holder && (m = txt.match(/^(?:M|MR|MME|MLLE)\.?\s+([A-ZÀ-Ü][A-ZÀ-Ü'\-]+(?:\s+[A-ZÀ-Ü][A-ZÀ-Ü'\-]+)+)$/))) out.holder = m[1];
        if ((m = sq.match(/SOLDEAU:?(\d{2}\/\d{2}\/\d{4})/i))) { const a = amountOn(ln, cols.deb, cols.cre); if (a && !out.opening) out.opening = { date: dmy(m[1]), solde: a.signed }; push(); continue; }
        if (/Nouveausolde/i.test(sq)) { const a = amountOn(ln, cols.deb, cols.cre); push(); if (a) out.closing = { date: out.period ? out.period.to : null, solde: a.signed }; inTable = false; continue; }
        if (/^(A r[ée]ception|A d[ée]faut|\*|Boursorama|Service Client|Adresse du m|Mod\.|Montant frais)/i.test(txt)) { push(); inTable = false; continue; }
        if (!inTable) continue;
        const d0 = ln[0] && SG_DATE.test(ln[0].str.trim()) && ln[0].x < 90;
        const a = amountOn(ln, cols.deb, cols.cre);
        if (d0 && a) {
          push();
          const vd = ln.slice(1).find((w) => SG_DATE.test(w.str.trim()));
          const label = ln.slice(1).filter((w) => w !== vd && !isNum(w.str)).map((w) => w.str.trim()).join(" ");
          cur = { date: dmy(ln[0].str.trim()), vdate: vd ? dmy(vd.str.trim()) : dmy(ln[0].str.trim()), amount: a.signed, lines: [label], label };
          continue;
        }
        if (cur && txt.length > 1 && cur.lines.length < 6) cur.lines.push(txt);
      }
    }
    push();
    for (const t of out.txs) { const sp = splitLabel(t.label); t.op = sp.op; t.party = titleCase(sp.party); t.ref = ((t.lines.join(" ").match(/R[ée]f\s?:\s?([A-Za-z0-9]{8,})/) || [])[1]) || ""; delete t.label; }
    if (out.closing && !out.closing.date && out.txs.length) out.closing.date = out.txs[out.txs.length - 1].date;
    out.sub = "boursobank:courant"; out.subLabel = "BoursoBank · compte courant"; out.asset = "boursobank"; out.bank = "BoursoBank";
    return finishCols(out);
  }

  // ---------- Crédit Agricole : relevé de comptes mensuel ----------
  const MOIS_FR = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
  function parseCA(pages) {
    const out = { kind: "ca", txs: [], markers: [], opening: null, closing: null, period: null, account: null, warnings: [] };
    let cols = { deb: 445, cre: 525 }, inTable = false, cur = null, done = false, endY = null, endM = null;
    const push = () => { if (cur) { out.txs.push(cur); cur = null; } };
    const toIso = (dm) => { const [d, m] = dm.split(".").map(Number); const y = endM && m > endM ? endY - 1 : endY; return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; };
    for (const pg of pages) {
      for (const ln0 of groupLines(pg)) {
        const ln = ln0.filter((w) => !GLYPH.test(w.str.trim()));
        if (!ln.length) continue;
        const txt = lineText(ln), sq = txt.replace(/\s/g, "");
        let m;
        if (!endY && (m = norm(txt).match(/date d arrete\s*:?\s*(\d{1,2}) ([a-z]+) (\d{4})/))) { endY = +m[3]; endM = MOIS_FR[m[2]] || null; }
        if (!out.account && (m = txt.match(/Compte Courant n°\s*(\d{6,})/i))) out.account = m[1];
        if (done) continue;
        const hc = headerCols(ln); if (hc) { cols = hc; inTable = true; push(); continue; }
        if ((m = sq.match(/Anciensolde(cr[ée]diteur|d[ée]biteur)au(\d{2})\.(\d{2})\.(\d{4})/i))) {
          const a = amountOn(ln, cols.deb, cols.cre); push();
          if (a) out.opening = { date: `${m[4]}-${m[3]}-${m[2]}`, solde: /d[ée]biteur/i.test(m[1]) ? -a.amt : a.amt };
          if (!endY) { endY = +m[4]; endM = (+m[3] % 12) + 1; if (endM === 1) endY++; }
          continue;
        }
        if ((m = sq.match(/Nouveausolde(cr[ée]diteur|d[ée]biteur)au(\d{2})\.(\d{2})\.(\d{4})/i))) {
          const a = amountOn(ln, cols.deb, cols.cre); push();
          if (a) out.closing = { date: `${m[4]}-${m[3]}-${m[2]}`, solde: /d[ée]biteur/i.test(m[1]) ? -a.amt : a.amt };
          inTable = false; done = true; continue;
        }
        if (/^Total des op[ée]rations/i.test(txt)) { push(); inTable = false; continue; }
        if (!inTable) continue;
        const dd = /^\d{2}\.\d{2}$/;
        const d0 = ln[0] && dd.test(ln[0].str.trim()), d1 = ln[1] && dd.test(ln[1].str.trim());
        const a = amountOn(ln, cols.deb, cols.cre);
        if (d0 && d1 && a) {
          push();
          const label = ln.slice(2).filter((w) => !isNum(w.str)).map((w) => w.str.trim()).join(" ");
          cur = { date: toIso(ln[0].str.trim()), vdate: toIso(ln[1].str.trim()), amount: a.signed, lines: [label], label };
          continue;
        }
        if (cur && txt.length > 1 && cur.lines.length < 6) cur.lines.push(txt);
      }
    }
    push();
    if (out.opening && out.closing) out.period = { from: isoAdd(out.opening.date, 1), to: out.closing.date };
    for (const t of out.txs) {
      let s = t.label.replace(/^(Virement|Prlv|Pr[ée]l[èe]vement|Ech Pr[êe]t|Carte|Paiement par carte|Retrait)\s+/i, (k) => { t.op = /^vir/i.test(k) ? "vir" : /^pr/i.test(k) ? "prlv" : /^ech/i.test(k) ? "pret" : /^ret/i.test(k) ? "retrait" : "carte"; return ""; });
      if (t.op === "vir") s = s.replace(/^Vir(ement)?(\s+Inst(antan[ée])?)?(\s+(de|vers|à|a))?\s+/i, "").replace(/^(M|MME|MLLE|MR)\.?\s+/i, "");
      t.party = t.op === "pret" ? "Échéance de prêt" : s.trim(); t.op = t.op || ""; delete t.label;
    }
    const acc = out.account ? out.account.slice(-4) : "courant";
    out.sub = "ca:" + acc; out.subLabel = "Crédit Agricole · compte courant" + (out.account ? " …" + acc : ""); out.asset = "ca"; out.bank = "Crédit Agricole";
    return finishCols(out);
  }

  // ---------- Banque Populaire / Caisse d'Épargne : export « liste des opérations » (PDF) ----------
  function parseBpcePdf(pages) {
    const out = { kind: "bpce", txs: [], markers: [], opening: null, closing: null, period: null, account: null, warnings: [] };
    let cols = { deb: 460, cre: 540 }, inTable = false, cur = null;
    const push = () => { if (cur) { out.txs.push(cur); cur = null; } };
    const full = pages.map((p) => p.map((i) => i.str).join(" ")).join(" ");
    for (const pg of pages) {
      for (const ln of groupLines(pg)) {
        const txt = lineText(ln), sq = txt.replace(/\s/g, "");
        let m;
        if (!out.account && (m = txt.match(/N°\s*(\d{8,})/))) out.account = m[1];
        if (!out.period && (m = sq.match(/entrele(\d{2}\/\d{2}\/\d{4})etle(\d{2}\/\d{2}\/\d{4})/i))) out.period = { from: dmy(m[1]), to: dmy(m[2]) };
        const hc = headerCols(ln); if (hc) { cols = hc; inTable = true; push(); continue; }
        if ((m = sq.match(/Soldeenfindep[ée]riode(\d{2}\/\d{2}\/\d{4})/i))) { const n = ln.find((w) => isNum(w.str)); if (n) out.closing = { date: dmy(m[1]), solde: numOf(n.str) }; push(); continue; }
        if ((m = sq.match(/Soldeend[ée]butdep[ée]riode(\d{2}\/\d{2}\/\d{4})/i))) { const n = ln.find((w) => isNum(w.str)); if (n) out.opening = { date: isoAdd(dmy(m[1]), -1), solde: numOf(n.str) }; push(); inTable = false; continue; }
        if (/^(Sauf erreur|En cas de contestation|Page \d)/i.test(txt)) { push(); inTable = false; continue; }
        if (!inTable) continue;
        const d0 = ln[0] && SG_DATE.test(ln[0].str.trim()) && ln[0].x < 60;
        const a = amountOn(ln, cols.deb, cols.cre);
        if (d0 && a) {
          push();
          const label = ln.slice(1).filter((w) => !isNum(w.str)).map((w) => w.str.trim()).join(" ");
          cur = { date: dmy(ln[0].str.trim()), vdate: dmy(ln[0].str.trim()), amount: a.signed, lines: [label], label };
          continue;
        }
        if (cur && txt.length > 1 && !/^comptable$/i.test(txt) && cur.lines.length < 6) cur.lines.push(txt);
      }
    }
    push();
    out.txs.reverse(); // l'export liste les opérations les plus récentes d'abord
    out.txs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    for (const t of out.txs) { const sp = splitLabel(t.lines.join(" ")); t.op = sp.op; t.party = titleCase(sp.party); delete t.label; }
    const bank = /populaire/i.test(full) ? "Banque Populaire" : /caisse d.?[ée]pargne/i.test(full) ? "Caisse d'Épargne" : "Banque Populaire";
    const acc = out.account ? out.account.slice(-4) : "courant";
    out.sub = "bpce:" + acc; out.subLabel = bank + " · compte courant" + (out.account ? " …" + acc : ""); out.asset = "bpce"; out.bank = bank;
    return finishCols(out);
  }

  // ---------- Banque Populaire / Caisse d'Épargne : export CSV ----------
  function parseBpceCsv(text) {
    const lines = text.replace(/^﻿/, "").split(/\r?\n/);
    const out = { kind: "bpce", csv: true, txs: [], markers: [], opening: null, closing: null, period: null, account: null, warnings: [] };
    let m; const head = lines.slice(0, 6).join(";");
    const code = (head.match(/Code de la banque\s*:\s*(\d{5})/i) || [])[1] || "";
    if ((m = head.match(/Num[ée]ro de compte\s*:\s*(\d{6,})/i))) out.account = m[1];
    if ((m = head.match(/d[ée]but de t[ée]l[ée]chargement\s*:\s*(\d{2}\/\d{2}\/\d{4}).*?fin de t[ée]l[ée]chargement\s*:\s*(\d{2}\/\d{2}\/\d{4})/i))) out.period = { from: dmy(m[1]), to: dmy(m[2]) };
    const hi = lines.findIndex((l) => /^Date comptable;/i.test(l));
    if (hi < 0) return { kind: null, error: "Ce CSV n'a pas les colonnes d'un export Banque Populaire ou Caisse d'Épargne." };
    const h = lines[hi].split(";").map((x) => norm(x));
    const ix = (n) => h.indexOf(n);
    const iD = ix("date comptable"), iL = ix("libelle simplifie"), iR = ix("reference"), iI = ix("informations complementaires"), iT = ix("type operation"), iDe = ix("debit"), iCr = ix("credit"), iO = ix("date operation"), iV = ix("date de valeur");
    for (const l of lines) {
      if ((m = l.match(/^Solde en fin de p[ée]riode;+([-+]?[\d\s.]+,\d{2})/i))) out.closing = { date: out.period ? out.period.to : null, solde: frNum(m[1]) };
      if ((m = l.match(/^Solde en d[ée]but de p[ée]riode;+([-+]?[\d\s.]+,\d{2})/i))) out.opening = { date: out.period ? isoAdd(out.period.from, -1) : null, solde: frNum(m[1]) };
    }
    for (const l of lines.slice(hi + 1)) {
      const r = l.split(";");
      if (!r[iD] || !SG_DATE.test(r[iD].trim())) continue;
      const deb = (r[iDe] || "").trim(), cre = (r[iCr] || "").trim();
      const amount = r2(deb ? -Math.abs(frNum(deb)) : Math.abs(frNum(cre)));
      if (!isFinite(amount)) continue;
      const label = (r[iL] || "").trim(), info = (r[iI] || "").trim();
      const sp = splitLabel(label);
      out.txs.push({ date: dmy(r[iD].trim()), vdate: r[iV] && SG_DATE.test(r[iV].trim()) ? dmy(r[iV].trim()) : dmy(r[iD].trim()), amount, party: titleCase(sp.party), op: sp.op || (/virement/i.test(r[iT] || "") ? "vir" : /pr[ée]l[èe]vement/i.test(r[iT] || "") ? "prlv" : /carte/i.test(r[iT] || "") ? "carte" : ""), ref: (r[iR] || "").trim(), raw: [label, info, (r[iT] || "").trim()].filter(Boolean).join(" · "), dir: amount < 0 ? "out" : "in" });
    }
    out.txs.reverse();
    out.txs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    if (out.closing && !out.closing.date && out.txs.length) out.closing.date = out.txs[out.txs.length - 1].date;
    if (out.opening && out.closing) {
      const sum = out.txs.reduce((a, t) => a + t.amount, 0);
      out.check = { ok: Math.abs(r2(out.opening.solde + sum) - out.closing.solde) < 0.005, computed: r2(out.opening.solde + sum), printed: out.closing.solde };
    }
    const bank = /07$/.test(code) ? "Banque Populaire" : /5$/.test(code) ? "Caisse d'Épargne" : "Banque Populaire";
    const acc = out.account ? out.account.slice(-4) : "courant";
    out.sub = "bpce:" + acc; out.subLabel = bank + " · compte courant" + (out.account ? " …" + acc : ""); out.asset = "bpce"; out.bank = bank;
    return out;
  }
  // un CSV déposé : export Banque Populaire / Caisse d'Épargne ou export Revolut
  function parseCsv(text) {
    if (/Code de la banque|^Date comptable;Libelle simplifie/im.test(text)) return parseBpceCsv(text);
    return parseRevolutCsv(text);
  }

  function parsePdfPages(pages) {
    const full = pages.map((p) => p.map((i) => i.str).join(" ")).join(" ");
    const kind = detectPdfKind(full);
    if (kind === "sg") return parseSG(pages);
    if (kind === "revolut") return parseRevolut(pages);
    if (kind === "bourse") return parseBourso(pages);
    if (kind === "pea_titres") return parsePeaTitres(pages);
    if (kind === "pea_coupons") return parsePeaCoupons(pages);
    if (kind === "pea_frais") return parsePeaFrais(pages);
    if (kind === "pea_ost") return parsePeaOst(pages);
    if (kind === "pea_cash") return parsePeaCash(pages);
    if (kind === "pea_cash2") return parsePeaCash2(pages);
    if (kind === "boursobank") return parseBoursoCC(pages);
    if (kind === "ca") return parseCA(pages);
    if (kind === "bpce") return parseBpcePdf(pages);
    return { kind: null, error: "Ce PDF n'est pas un relevé reconnu (Société Générale, Revolut, BoursoBank, Crédit Agricole, Banque Populaire ou Caisse d'Épargne)." };
  }

  // ---------- Revolut CSV ----------
  function parseCsvText(text) {
    const rows = []; let row = [], f = "", q = false;
    text = text.replace(/^﻿/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === "," || c === ";") { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else if (c !== "\r") f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows.filter((r) => r.length > 1);
  }
  function parseRevolutCsv(text) {
    const rows = parseCsvText(text);
    if (!rows.length) return { kind: null, error: "Fichier CSV vide." };
    const h = rows[0].map((x) => norm(x));
    const col = (...names) => h.findIndex((x) => names.includes(x));
    const iType = col("type"), iProd = col("produit", "product"), iStart = col("date de debut", "started date"),
      iEnd = col("date de fin", "completed date"), iDesc = col("description"), iAmt = col("montant", "amount"),
      iFee = col("frais", "fee"), iCur = col("devise", "currency"), iState = col("etat", "state"), iBal = col("solde", "balance");
    if (iDesc < 0 || iAmt < 0 || iEnd < 0) return { kind: null, error: "Ce CSV n'a pas les colonnes d'un export Revolut (Description, Montant, Date de fin…)." };
    const out = { kind: "revolut", csv: true, txs: [], markers: [], warnings: [], sub: "revolut:courant", subLabel: "Revolut · compte courant", asset: "revolut" };
    const list = [];
    let skippedPocket = 0, skippedState = 0, skippedCur = 0;
    for (const r of rows.slice(1)) {
      const state = norm(r[iState] || "");
      if (state && !/termine|completed/.test(state)) { skippedState++; continue; }
      const prod = norm(r[iProd] || "");
      if (prod && !/valeur actuelle|current/.test(prod)) { skippedPocket++; continue; }
      if (iCur >= 0 && r[iCur] && r[iCur].trim() !== "EUR") { skippedCur++; continue; }
      const end = (r[iEnd] || r[iStart] || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}/.test(end)) continue;
      const amount = r2(parseFloat(r[iAmt]) - (iFee >= 0 ? parseFloat(r[iFee] || "0") : 0));
      const bal = iBal >= 0 && r[iBal] !== "" ? parseFloat(r[iBal]) : null;
      list.push({ ts: end, date: end.slice(0, 10), vdate: (r[iStart] || end).slice(0, 10), amount, balance: bal, party: (r[iDesc] || "").trim(), motif: "", ref: "", raw: `${r[iType] || ""} · ${(r[iDesc] || "").trim()}`, rtype: r[iType] || "", dir: amount < 0 ? "out" : "in" });
    }
    list.sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));
    out.txs = list;
    if (list.length) {
      out.period = { from: list[0].date, to: list[list.length - 1].date };
      const f = list[0];
      out.opening = { date: isoAdd(f.date, -1), solde: f.balance != null ? r2(f.balance - f.amount) : 0 };
      const last = list[list.length - 1];
      out.closing = { date: last.date, solde: last.balance };
      let bad = 0, run = out.opening.solde;
      for (const t of list) { run = r2(run + t.amount); if (t.balance != null && Math.abs(run - t.balance) > 0.005) { bad++; run = t.balance; } }
      out.check = { ok: bad === 0, computed: run, printed: last.balance, badRows: bad };
    }
    if (skippedPocket) out.warnings.push(`${skippedPocket} mouvements internes à la Pocket épargne ignorés (déjà vus côté compte courant).`);
    if (skippedState) out.warnings.push(`${skippedState} opérations annulées ou en attente ignorées.`);
    if (skippedCur) out.warnings.push(`${skippedCur} opérations dans une autre devise ignorées.`);
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  Classement : règles de base + règles apprises
   * ------------------------------------------------------------------ */
  const GENERIC_PARTIES = /paypal|lydia|wero|sumup|stripe/;
  function partyKey(t) {
    const p = norm(t.party || t.raw).replace(/^(paiement envoye par|payment from|virement a|to|de|pour)\s+/, "");
    return p.split(" ").slice(0, 4).join(" ");
  }
  function ruleKey(t) {
    const p = partyKey(t);
    const motif = t.asset === "sg" ? norm(t.motif).split(" ").filter((w) => w.length > 2).slice(0, 2).join(" ") : "";
    const base = `${t.asset}|${t.dir}|${p}` + (motif && !/paypal|sepa|prlvt/.test(motif) ? "|" + motif : "");
    if (GENERIC_PARTIES.test(p) || !p) return `${base}|${Math.abs(t.amount).toFixed(2)}`; // récurrent : même intermédiaire, même montant
    return base;
  }

  function niceLabel(t) {
    const party = (t.party || "").trim();
    if (t.asset === "sg") {
      const raw = t.raw || "";
      const motif = (t.motif || "").replace(/\b\d{6,}\b|\/PAYPAL/gi, "").trim();
      let who = titleCase(party.replace(/\s*\(.*\)$/, ""));
      if (/paypal/i.test(who)) who = "PayPal";
      if (/TRANSFERT ?DU ?SOLDE/i.test(raw.replace(/\s/g, " ")) || /TRANSFERTDUSOLDE/i.test(raw.replace(/\s/g, ""))) return t.amount < 0 ? "Transfert du solde vers la nouvelle agence" : "Transfert du solde depuis l'ancienne agence";
      if (/INTERETS ?DEBITEURS/i.test(raw.replace(/\s/g, ""))) return "Intérêts débiteurs";
      if (/PRELEVEMENT/i.test(raw)) return "Prélèvement " + (who || "SEPA") + (motif && !/^SFR/i.test(motif) && !/^\d/.test(motif) && !/paypal/i.test(who) ? " · " + motif : "");
      const verb = t.amount < 0 ? "Virement à " : "Virement de ";
      if (motif && squash(motif).includes(squash(party).slice(0, 8))) return (who ? verb + who : "Virement");
      return (who ? verb + who : (t.amount < 0 ? "Virement émis" : "Virement reçu")) + (motif && !/NOT ?PROVIDED/i.test(motif) ? " · " + motif : "");
    }
    if (t.op === "vir") return (t.amount < 0 ? "Virement à " : "Virement de ") + (party || "un compte");
    if (t.op === "prlv") return "Prélèvement " + (party || "SEPA");
    if (t.op === "retrait") return "Retrait d'espèces";
    return party.replace(/^\d{4,}\s+/, "") || "Opération";
  }

  function baseRule(t) {
    const a = t.amount, has = (re) => re.test(t._h), word = (re) => re.test(t._w); // word : mots entiers (évite les faux positifs dans les références)
    // flux internes
    if (has(/transfertdusolde/)) return { type: "interne", cat: "Virement interne" };
    if (has(/balancemigration/)) return { type: "interne", cat: "Virement interne", label: "Migration du compte Revolut" }; // Revolut déplace le solde vers une autre entité : neutre
    if (t._self) return { type: "interne", cat: "Virement interne" }; // virement entre tes propres comptes (ton nom des deux côtés)
    if (has(/^changes?|changeen(eur|cny|usd)/)) return { type: "interne", cat: "Virement interne" };
    if (word(/ pea /) && (has(/epargne/) || t._self)) return { type: "epargne", cat: "Épargne & placements", cp: "pea" };
    if (word(/ livret a /)) return { type: "epargne", cat: "Épargne & placements", cp: "livret-a" };
    if (word(/ ldd |livret developpement/)) return { type: "epargne", cat: "Épargne & placements", cp: "ldd" };
    if (has(/\bpel\b|plandepargnelogement/)) return { type: "epargne", cat: "Épargne & placements", cp: "pel" };
    if (has(/comptedinvestissement|investmentaccount/)) return { type: "epargne", cat: "Épargne & placements", cp: "revolut-titres" };
    if (has(/pocket/)) return { type: "epargne", cat: "Épargne & placements", cp: "revolut-pocket" };
    if (has(/crypto|bitcoin/)) return { type: "epargne", cat: "Épargne & placements", cp: "crypto" };
    // revenus & frais pro
    if (a > 0 && has(/motifndf|notedefrais|motifnotesdefrais/)) return { type: "rembfrais", cat: "Frais pro", label: "Remboursement de notes de frais" };
    if (a > 0 && has(/motifstc|soldedetoutcompte/)) return { type: "revenu", cat: "Salaire", label: "Solde de tout compte" };
    if (a > 0 && has(/motifpaie|motifsalaire|motifremuneration/)) return { type: "revenu", cat: "Salaire", label: "Salaire" };
    if (has(/francetravail|poleemploi/)) return { type: "revenu", cat: "Allocations", label: "Allocations France Travail" };
    if (word(/ caf | cpam /) && a > 0) return { type: "rembourse", cat: "Santé" };
    if (has(/allianzprestations|virsante|mutuelle/)) return { type: "rembourse", cat: "Santé", label: "Remboursement mutuelle" };
    if (has(/leboncoin|vinted/) && a > 0) return { type: "revenu", cat: "Ventes" };
    // logement & ménage
    if (a > 0 && has(/loyer/)) return { type: "revenu", cat: "Revenus divers", label: "Loyer perçu" };
    if (has(/loyer/)) return { type: "depense", cat: "Loyer", label: "Loyer" };
    // crédits : échéances et assurance emprunteur
    if (a < 0 && (t.op === "pret" || has(/echeancepret|echpret|remboursementpret|assurancedepret|assuranceemprunteur|assu\w{0,10}pret|prethabitat/))) return { type: "depense", cat: "Crédits & emprunts" };
    // impôts
    if (a < 0 && has(/dgfip|directiongeneraledesfinances|tresorpublic|impotsgouv|impot/)) return { type: "depense", cat: "Impôts & taxes", label: /tf\b|foncier/i.test(t.raw || "") ? "Taxe foncière" : undefined };
    if (has(/comptecommun/)) return { type: "depense", cat: "Compte commun" };
    if (has(/edfetassurance/)) return { type: "depense", cat: "Énergie & assurance habitation", label: "EDF et assurance" };
    if (word(/ (edf|engie|totalenergies|ekwateur|maif|macif|matmut|luko|leocare) |assurance habitation/)) return { type: "depense", cat: "Énergie & assurance habitation" };
    if (a > 0 && t.asset === "sg" && has(/virinstre|virrecu|wero/)) { // virement reçu d'une personne
      if (has(/motif\w*(electricite|edf|energie)/)) return { type: "rembourse", cat: "Énergie & assurance habitation" };
      if (has(/motifsport/)) return { type: "rembourse", cat: "Sport" };
    }
    if (has(/interetsdebiteurs|fraisbancaires|cotisation|commission|arrete|fraisetextournes|aboncyber/)) return a > 0 ? { type: "rembourse", cat: "Frais bancaires" } : { type: "depense", cat: "Frais bancaires" };
    if (word(/ (sfr|orange|bouygues|sosh|free mobile|red by sfr) /)) return { type: "depense", cat: "Téléphone & internet" };
    // marchands
    const M = [
      ["Repas au travail", /newrest|sodexo|elior|compassgroup|eurest|api restauration/],
      ["Transports", /sncf|trainline|ratp|idfm|iledefrancemobilites|navigo|vinciautoroutes|autoroute|peripherique|escota|cofiroute|aprr|uber(?!eats)|bolt|freenow|getaround|sixt|totalenergies|shell|esso|parking|indigo|blablacar|lime|velib|g7|heetch|totalaccess|stationservice/],
      ["Voyages", /trip\.?com|tripcom|edreams|booking|airbnb|hotel|ryanair|easyjet|airfrance|transavia|ctrip/],
      ["Courses", /carrefour|monoprix|leclerc|intermarche|auchan|lidl|franprix|picard|casino|biocoop|naturalia|primeur|boulangerie|grandfrais|aldi|cora|systemeu|superu|hyperu/],
      ["Restaurants & bars", /restaurant|brasserie|bistro|cafe|mcdonald|burgerking|otacos|\bpaul\b|pretamanger|briochedoree|deliveroo|ubereats|sushi|pizza|kebab|tacos|starbucks|kfc|subway|bagelstein|cojean|exki|leon|hippopotamus|buffalogrill|courtepaille/],
      ["Streaming & divertissement", /netflix|spotify|disneyplus|disney\+|primevideo|amazonprime|deezer|canal|mycanal|youtubepremium|applemusic|appletv|crunchyroll|paramount|molotov|twitch/],
      ["Logiciels & services en ligne", /claude|anthropic|openai|chatgpt|ovh|icloud|apple\.com|google|aws|amazonwebservices|notion|github|microsoft|dropbox|adobe/],
      ["Sport", /gymlib|basicfit|fitnesspark|onair|neoness|keepcool|decathlon|athletisme|lefive|urbansoccer|anybuddy|wellpass|climbing|escalade|piscine/],
      ["Sorties & activités", /eurodisney|disneyland|steam|cinema|ugc|pathe|mk2|fnac|groupon|ticketmaster|fnacspectacles|seetickets|concert|musee|bowling|escapegame/],
      ["Santé", /pharmacie|doctolib|drp|docteur|dr |medecin|dentiste|kine|opticien|laboratoire/],
      ["Soins & services", /coiffure|pressing|retouche|barbier|laposte|cordonnerie/],
      ["Vêtements & accessoires", /uniqlo|zara|asos|mango|\bhm\b|handm|pullandbear|celio|jules|bershka|kiabi|nike|adidas|zalando|levis|sezane|galerieslafayette|printemps|courir|footlocker/],
      ["Équipement maison", /castorama|leroymerlin|ikea|conforama|maisonsdumonde|but|darty|boulanger|bricorama|monoprixmaison|habitat|lapeyre/],
      ["Shopping divers", /amazon|relay|philips|shein|fnac|cdiscount|aliexpress|action|normal|temu|ebay/],
      ["Cadeaux & dons", /cadeau|don /],
    ];
    for (const [cat, re] of M) if (re.test(t._h) || re.test(t._w)) return { type: "depense", cat };
    if (has(/retraitdespeces|cashwithdrawal/) || word(/ dab /)) return { type: "depense", cat: "Divers", label: "Retrait d'espèces" };
    if (a > 0 && t.rtype && /rembours/i.test(t.rtype)) return { type: "rembourse", cat: "À classer" };
    if (a > 0) return { type: "rembourse", cat: "À classer" };
    return { type: "depense", cat: "À classer" };
  }

  // Ton nom (lu sur tes relevés, jamais écrit dans le code) : un virement à ton nom est un virement entre tes comptes
  const NOT_NAME = new Set(["paiement", "envoye", "par", "revolut", "virement", "societe", "generale", "transfert", "solde", "compte", "change", "pocket", "payment", "from", "vers", "depuis", "des", "les", "pour", "eur", "inst", "instantane", "emis", "recu", "agence"]);
  function holderTokens(data) { return ((data.settings || {}).holder || []).filter((w) => w.length >= 3); }
  function isSelf(data, t) {
    const toks = holderTokens(data); if (toks.length < 2) return false;
    const words = new Set(norm(t.party + " " + (t.asset === "sg" ? "" : t.raw)).split(" "));
    return toks.filter((w) => words.has(w)).length >= 2;
  }
  function setHolder(data, name) {
    if (!name) return;
    const toks = norm(name).split(" ").filter((w) => w.length >= 3 && !NOT_NAME.has(w));
    if (toks.length >= 2) { data.settings = data.settings || {}; data.settings.holder = toks; }
  }
  function inferHolder(data) {
    const freq = {};
    for (const t of data.tx) if (t.type === "interne") for (const w of new Set(norm(t.party).split(" "))) if (w.length >= 3 && !NOT_NAME.has(w)) freq[w] = (freq[w] || 0) + 1;
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => w);
    if (top.length === 2) { data.settings = data.settings || {}; data.settings.holder = top; }
  }

  function classifyTx(data, t) {
    t._h = squash(t.party + " " + t.motif + " " + t.raw + " " + (t.rtype || "")).replace(/ /g, "");
    t._self = isSelf(data, t);
    t._w = " " + norm(t.party + " " + t.motif + " " + t.raw) + " ";
    t.key = ruleKey(t);
    const base = baseRule(t);
    delete t._h; delete t._self; delete t._w;
    const rule = data.rules[t.key];
    const learned = rule && rule.cat && !rule.ask ? rule : null;
    const src = learned || base;
    t.type = (rule && rule.type) || src.type; t.cat = src.cat; t.cp = src.cp || (rule && rule.cp) || null;
    if (t.cp) { const a = data.assets.find((x) => x.id === t.cp); if (!a || (a.closed && t.date > a.closed)) t.cp = null; } // compte supprimé ou déjà clôturé
    t.label = (rule && rule.label) || base.label || niceLabel(t);
    t.suggestedLabel = base.label || niceLabel(t);
    t.how = learned ? "appris" : (base.cat === UNCLASSED ? "à classer" : "règle");
    if (rule && rule.ask) { t.cat = UNCLASSED; t.how = "à demander"; }
    if (!knownCat(data, t.cat)) t.cat = UNCLASSED;
    // un remboursement de carte (retour marchand) prend la catégorie du marchand
    if (t.amount > 0 && t.rtype && /rembours/i.test(t.rtype) && t.how === "règle" && base.type === "depense") { t.type = "rembourse"; }
  }

  /* ------------------------------------------------------------------ *
   *  Import : anti-doublons, solde de départ, contrôles
   * ------------------------------------------------------------------ */
  function sameTx(a, b) {
    if (a.sub !== b.sub) return false;
    if (Math.abs(a.amount - b.amount) > 0.004) return false;
    if (a.balance != null && b.balance != null) return Math.abs(a.balance - b.balance) < 0.005 && Math.abs(daysBetween(a.date, b.date)) <= 2;
    if (a.ref && b.ref && a.asset === b.asset && (a.asset === "sg" || a.asset === "revolut")) return a.ref === b.ref && a.date === b.date; // un virement permanent garde la même référence chaque mois
    if (a.asset !== "sg" && a.asset !== "revolut") return a.date === b.date && squash(a.party).slice(0, 12) === squash(b.party).slice(0, 12);
    return a.date === b.date && squash(a.raw).slice(0, 40) === squash(b.raw).slice(0, 40);
  }

  function importParsed(data, parsed, fileName) {
    const start = data.startDate;
    const report = { file: fileName, kind: parsed.kind, csv: !!parsed.csv, sub: parsed.sub, subLabel: parsed.subLabel, period: parsed.period, total: parsed.txs.length, added: 0, dup: 0, before: 0, check: parsed.check || null, warnings: parsed.warnings || [], id: uid("imp_") };
    if (!data.subs[parsed.sub]) data.subs[parsed.sub] = { asset: parsed.asset, label: parsed.subLabel, anchor: null };
    if (!data.assets.some((a) => a.id === parsed.asset)) data.assets.push({ id: parsed.asset, name: (parsed.bank || BANKS[parsed.asset] || parsed.asset) + " — compte courant", kind: "courant", bank: parsed.bank || BANKS[parsed.asset] || "", fromStatements: true });
    if (parsed.holder && !holderTokens(data).length) {
      setHolder(data, parsed.holder);
      for (const t of data.tx) if (!t.byUser && !t.ok && t.key) classifyTx(data, t);
    }
    const sub = data.subs[parsed.sub];

    // solde de départ (veille du début du suivi) ou, à défaut, solde d'ouverture du relevé
    if (parsed.opening) {
      const dayBefore = isoAdd(start, -1);
      let cand = null;
      if (parsed.opening.date < start && (!parsed.closing || parsed.closing.date >= dayBefore)) {
        const before = parsed.txs.filter((t) => t.date < start).reduce((s, t) => s + t.amount, 0);
        cand = { date: dayBefore, solde: r2(parsed.opening.solde + before), from: fileName };
      } else if (parsed.opening.date >= dayBefore) {
        cand = { date: parsed.opening.date, solde: parsed.opening.solde, from: fileName };
      }
      if (cand && (!sub.anchor || cand.date < sub.anchor.date)) sub.anchor = cand;
    }
    // soldes imprimés (points de contrôle)
    const cps = [];
    if (parsed.closing && parsed.closing.solde != null) cps.push(parsed.closing);
    for (const mk of parsed.markers || []) cps.push(mk);
    for (const c of cps) {
      if (c.date < start) continue;
      if (!data.checkpoints.some((x) => x.sub === parsed.sub && x.date === c.date && Math.abs(x.solde - c.solde) < 0.005))
        data.checkpoints.push({ sub: parsed.sub, date: c.date, solde: c.solde, from: fileName });
    }

    const existing = data.tx.filter((t) => t.sub === parsed.sub);
    for (const p of parsed.txs) {
      if (p.date < start) { report.before++; continue; }
      const t = { id: uid("t_"), sub: parsed.sub, asset: parsed.asset, date: p.date, vdate: p.vdate || p.date, amount: r2(p.amount), balance: p.balance != null ? p.balance : null, party: p.party || "", motif: p.motif || "", ref: p.ref || "", raw: p.raw || "", rtype: p.rtype || "", op: p.op || "", dir: p.amount < 0 ? "out" : "in", src: report.id, group: null, note: "", byUser: false, ok: false };
      const twin = existing.find((e) => e.src !== report.id && sameTx(e, t));
      if (twin) { report.dup++; continue; }
      classifyTx(data, t);
      if (t.cat && !knownCat(data, t.cat)) { const d = DEFAULT_CATEGORIES.find((c) => c.name === t.cat); data.categories.push(d ? { ...d } : { name: t.cat, family: "Autres dépenses", icon: "" }); }
      data.tx.push(t); existing.push(t); report.added++;
    }
    data.tx.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    data.imports.push({ id: report.id, file: fileName, at: new Date().toISOString(), sub: parsed.sub, subLabel: parsed.subLabel, period: parsed.period || null, total: report.total, added: report.added, dup: report.dup, before: report.before, check: report.check });
    touch(data);
    return report;
  }

  function touch(data) { data.updatedAt = new Date().toISOString(); }

  /* ------------------------------------------------------------------ *
   *  Apprentissage
   * ------------------------------------------------------------------ */
  // Modifie une opération. Le choix est retenu pour les prochaines opérations du même marchand,
  // et appliqué aux opérations semblables pas encore vérifiées. L'historique vérifié ne bouge jamais.
  function setTx(data, id, patch, opts) {
    const t = data.tx.find((x) => x.id === id);
    if (!t) return { applied: 0 };
    Object.assign(t, patch);
    const isMeta = Object.keys(patch).every((k) => k === "note");
    if (!isMeta) { t.byUser = true; t.how = "toi"; t.ok = true; }
    let applied = 0;
    const rule0 = data.rules[t.key];
    const learn = (!opts || opts.learn !== false) && !(rule0 && rule0.ask) && !isMeta;
    if (learn) {
      const rule = rule0 || {};
      if ("cat" in patch) rule.cat = t.cat;
      if ("type" in patch) rule.type = t.type;
      if ("cp" in patch) rule.cp = t.cp;
      if ("label" in patch) rule.label = t.label;
      rule.cat = rule.cat || t.cat; rule.type = rule.type || t.type;
      rule.example = t.label; rule.at = new Date().toISOString();
      data.rules[t.key] = rule;
      for (const o of data.tx) {
        if (o === t || o.byUser || o.ok || o.key !== t.key) continue;
        let changed = false;
        if ("cat" in patch && o.cat !== t.cat) { o.cat = t.cat; changed = true; }
        if ("type" in patch && o.type !== t.type) { o.type = t.type; changed = true; }
        if ("cp" in patch && o.cp !== t.cp) { o.cp = t.cp; changed = true; }
        if ("label" in patch && o.label !== t.label) { o.label = t.label; changed = true; }
        if (changed) { o.how = "appris"; applied++; }
      }
    }
    touch(data);
    return { applied, key: t.key, learned: learn };
  }
  // « Toujours me demander » pour un marchand : plus de classement automatique, ni rétroactif ni futur
  function setAsk(data, key, on, example) {
    if (on) data.rules[key] = { ask: true, example: example || (data.rules[key] || {}).example || key, at: new Date().toISOString() };
    else if (data.rules[key]) delete data.rules[key].ask;
    if (data.rules[key] && !data.rules[key].ask && !data.rules[key].cat) delete data.rules[key];
    touch(data);
  }
  function validate(data, ids, value) {
    const set = new Set(ids); let n = 0;
    for (const t of data.tx) if (set.has(t.id) && !!t.ok !== (value !== false)) { t.ok = value !== false; n++; }
    touch(data);
    return n;
  }
  // Date jusqu'à laquelle tout est vérifié
  function verifiedUntil(data) {
    let first = null;
    for (const t of data.tx) if (!t.ok && (!first || t.date < first)) first = t.date;
    if (!data.tx.length) return null;
    if (!first) return data.tx.reduce((m, t) => (t.date > m ? t.date : m), data.tx[0].date);
    return first <= data.startDate ? null : isoAdd(first, -1);
  }
  function forgetRule(data, key) {
    delete data.rules[key];
    for (const t of data.tx) if (t.key === key && !t.byUser && !t.ok) classifyTx(data, t);
    touch(data);
  }

  /* ------------------------------------------------------------------ *
   *  Rapprochements (remboursements liés, frais pro)
   * ------------------------------------------------------------------ */
  function link(data, ids, note) {
    const txs = ids.map((id) => data.tx.find((t) => t.id === id)).filter(Boolean);
    const gids = [...new Set(txs.map((t) => t.group).filter(Boolean))];
    const gid = gids[0] || uid("g_");
    for (const g of gids.slice(1)) { for (const t of data.tx) if (t.group === g) t.group = gid; delete data.groups[g]; }
    data.groups[gid] = data.groups[gid] || { note: note || "", at: new Date().toISOString() };
    const isFrais = txs.some((t) => t.type === "frais" || t.type === "rembfrais");
    const outs = txs.filter((t) => t.amount < 0);
    for (const t of txs) {
      t.group = gid;
      if (t.amount > 0) {
        if (isFrais) t.type = "rembfrais";
        else { t.type = "rembourse"; if (outs[0] && (t.cat === "À classer" || !t.byUser)) t.cat = outs[0].cat; }
      }
    }
    touch(data);
    return gid;
  }
  function unlink(data, id) {
    const t = data.tx.find((x) => x.id === id);
    if (!t || !t.group) return;
    const g = t.group; t.group = null;
    const rest = data.tx.filter((x) => x.group === g);
    if (rest.length < 2) { for (const x of rest) x.group = null; delete data.groups[g]; }
    touch(data);
  }

  function groupInfo(data) {
    const map = {};
    for (const t of data.tx) if (t.group) (map[t.group] = map[t.group] || []).push(t);
    const out = {};
    for (const [gid, members] of Object.entries(map)) {
      const outs = members.filter((t) => t.amount < 0), ins = members.filter((t) => t.amount > 0);
      const spent = r2(-outs.reduce((s, t) => s + t.amount, 0)), back = r2(ins.reduce((s, t) => s + t.amount, 0));
      const frais = members.some((t) => t.type === "frais" || t.type === "rembfrais");
      const firstOut = outs.slice().sort((a, b) => (a.date < b.date ? -1 : 1))[0];
      out[gid] = {
        id: gid, members, frais, spent, back, net: r2(spent - back),
        settled: frais ? back >= spent - 0.01 : null,
        month: (firstOut ? firstOut.vdate || firstOut.date : members[0].date).slice(0, 7),
        cat: firstOut ? firstOut.cat : members[0].cat, note: (data.groups[gid] || {}).note || "",
      };
    }
    return out;
  }

  // Opérations qu'on peut rattacher à t : sens opposé, pas déjà rapprochées, ni revenus, ni virements internes, ni épargne
  function linkCandidates(data, t, days) {
    const out = [];
    const lim = days || 60;
    for (const o of data.tx) {
      if (o.id === t.id || o.group || Math.sign(o.amount) === Math.sign(t.amount)) continue;
      if (o.type === "interne" || o.type === "epargne" || o.type === "revenu") continue;
      if (o.hors) continue;
      if (t.amount < 0 && !(o.type === "rembourse" || (o.type === "rembfrais" && t.type === "frais"))) continue;
      if (t.amount > 0 && !(o.type === "depense" || o.type === "frais")) continue;
      if (t.type === "frais" && o.type === "rembourse") continue;
      const dd = Math.abs(daysBetween(o.date, t.date)); if (dd > lim) continue;
      const a = Math.abs(t.amount), b = Math.abs(o.amount);
      const near = (x, y) => Math.abs(x - y) <= 0.02;
      let hint = "", score = -dd / 10;
      if (near(a, b)) { hint = "même montant"; score += 5; } else if (near(a, b / 2) || near(b, a / 2)) { hint = "la moitié"; score += 5; } else if (near(a, b / 3) || near(b, a / 3)) { hint = "un tiers"; score += 3; }
      if ((t.type === "rembfrais" && o.type === "frais") || (t.type === "frais" && o.type === "rembfrais")) score += 3;
      out.push({ t: o, hint, score });
    }
    return out.sort((x, y) => y.score - x.score);
  }

  function suggestLinks(data) {
    const res = [];
    const usedIn = new Set();
    const ins = data.tx.filter((t) => t.amount > 0 && !t.group && !t.hors && (t.type === "rembourse" || t.type === "rembfrais"));
    for (const i of ins) {
      if (data.dismissed[i.id]) continue;
      let best = null;
      for (const o of data.tx) {
        if (o.amount >= 0 || o.group || !(o.type === "depense" || o.type === "frais")) continue;
        const dd = Math.abs(daysBetween(o.date, i.date));
        if (dd > 45) continue;
        const spent = -o.amount;
        let ratio = null, score = 0;
        if (Math.abs(i.amount - spent) <= 0.02) { ratio = "la totalité"; score = 3; }
        else if (Math.abs(i.amount - spent / 2) <= 0.02) { ratio = "la moitié"; score = 3; }
        else if (Math.abs(i.amount - spent / 3) <= 0.02) { ratio = "un tiers"; score = 2; }
        else if (Math.abs(i.amount - spent / 4) <= 0.02) { ratio = "un quart"; score = 2; }
        else continue;
        if (i.type === "rembfrais" && o.type === "frais") score += 2;
        if (o.cat !== "À classer") score += 0.5;
        score -= dd / 30;
        if (!best || score > best.score) best = { inId: i.id, outId: o.id, ratio, score };
      }
      if (best && best.score > 1.5 && !usedIn.has(best.outId + best.ratio)) { usedIn.add(best.outId + best.ratio); res.push(best); }
    }
    return res.sort((a, b) => b.score - a.score);
  }

  /* ------------------------------------------------------------------ *
   *  Calculs : mois, catégories, trésorerie et patrimoine jour par jour
   * ------------------------------------------------------------------ */
  // Contribution de chaque opération au suivi réel
  function contributions(data) {
    const G = groupInfo(data);
    const rows = [];
    for (const t of data.tx) {
      let rev = 0, dep = 0, epa = 0, month = (t.vdate || t.date).slice(0, 7), cat = t.cat, status = "";
      const g = t.group ? G[t.group] : null;
      switch (t.type) {
        case "revenu": rev = t.amount; break;
        case "depense": dep = -t.amount; break;
        case "rembourse":
          dep = -t.amount;
          if (g) { month = g.month; cat = g.cat; status = "lié"; }
          break;
        case "frais":
          if (g && g.settled) { status = "régularisé"; }
          else { dep = -t.amount; status = g ? "partiellement remboursé" : "en attente de remboursement"; }
          break;
        case "rembfrais":
          if (t.hors) status = "frais d'avant le suivi";
          else if (g && g.settled) status = "régularisé";
          else if (g) { dep = -t.amount; month = g.month; status = "partiel"; }
          else status = "à rapprocher";
          break;
        case "epargne": epa = -t.amount; break;
        default: break;
      }
      rows.push({ t, rev: r2(rev), dep: r2(dep), epa: r2(epa), month, cat, fam: famOf(data, cat), status });
    }
    return { rows, groups: G };
  }

  function monthsRange(a, b) {
    const out = []; let [y, m] = a.split("-").map(Number); const [y2, m2] = b.split("-").map(Number);
    while (y < y2 || (y === y2 && m <= m2)) { out.push(`${y}-${pad(m)}`); m++; if (m > 12) { m = 1; y++; } }
    return out;
  }

  function lastDate(data) {
    let d = isoAdd(data.startDate, -1);
    for (const t of data.tx) if (t.date > d) d = t.date;
    for (const c of data.checkpoints) if (c.date > d) d = c.date;
    return d;
  }

  function compute(data) {
    const { rows, groups } = contributions(data);
    const start = data.startDate, end = lastDate(data);
    const months = monthsRange(start.slice(0, 7), (end < start ? start : end).slice(0, 7));
    const M = Object.fromEntries(months.map((m) => [m, { month: m, rev: 0, dep: 0, epa: 0, cats: {}, fams: {}, revCats: {}, n: 0, toClass: 0, toCheck: 0 }]));
    for (const r of rows) {
      const m = M[r.month]; if (!m) continue;
      m.rev += r.rev; m.dep += r.dep; m.epa += r.epa; m.n++;
      if (r.dep) { m.cats[r.cat] = (m.cats[r.cat] || 0) + r.dep; m.fams[r.fam] = (m.fams[r.fam] || 0) + r.dep; }
      if (!r.t.ok) m.toCheck++;
      if (r.rev) m.revCats[r.cat] = (m.revCats[r.cat] || 0) + r.rev;
      if (r.t.cat === "À classer" && !r.t.byUser) m.toClass++;
    }
    let cum = 0;
    for (const m of months) {
      const o = M[m];
      o.rev = r2(o.rev); o.dep = r2(o.dep); o.epa = r2(o.epa);
      o.saved = r2(o.rev - o.dep); cum = r2(cum + o.saved); o.cumSaved = cum;
      o.rate = o.rev > 0 ? o.saved / o.rev : null;
      for (const k in o.cats) o.cats[k] = r2(o.cats[k]);
      for (const k in o.fams) o.fams[k] = r2(o.fams[k]);
    }

    // trésorerie jour par jour, par sous-compte
    const days = [];
    for (let d = isoAdd(start, -1); d <= end; d = isoAdd(d, 1)) days.push(d);
    const subIds = Object.keys(data.subs);
    const perSub = {};
    for (const s of subIds) {
      const sub = data.subs[s];
      const flows = {};
      for (const t of data.tx) if (t.sub === s) flows[t.date] = r2((flows[t.date] || 0) + t.amount);
      const anchor = sub.anchor || null;
      const series = []; let bal = null;
      for (const d of days) {
        if (anchor && d === anchor.date) bal = anchor.solde;
        if (anchor && d > anchor.date) bal = r2((bal == null ? 0 : bal) + (flows[d] || 0));
        if (!anchor) bal = r2((bal || 0) + (flows[d] || 0));
        series.push(anchor && d < anchor.date ? 0 : bal);
      }
      perSub[s] = series;
    }
    // autres actifs : dernière valorisation connue + flux suivis depuis
    const assets = data.assets;
    const assetSeries = {}, backFrom = {};
    // le PEA se calcule à partir des documents BoursoBank quand il y en a (positions au dernier cours connu + espèces)
    const PFd = data.portfolio && ((data.portfolio.orders || []).length || (data.portfolio.cashStm || []).length || (data.portfolio.snaps || []).length) ? computePortfolio(data) : null;
    const pfAsset = (data.portfolio && data.portfolio.asset) || "pea";
    const pfSeries = PFd && PFd.hasData && assets.some((a) => a.id === pfAsset) ? PFd.valueOn(days) : null;
    for (const a of assets) {
      if (a.fromStatements) continue;
      if (pfSeries && a.id === pfAsset) { assetSeries[a.id] = pfSeries.map((v, i) => (a.closed && days[i] >= a.closed ? 0 : v)); continue; }
      const vals = data.valuations.filter((v) => v.asset === a.id).sort((x, y) => (x.date < y.date ? -1 : 1));
      const flows = {};
      for (const t of data.tx) if (t.cp === a.id && t.type === "epargne") flows[t.date] = r2((flows[t.date] || 0) - t.amount);
      // immobilier sans valeur estimée : la valeur est le cumul des apports (saisis + virements rattachés)
      if (a.kind === "immo" && !vals.length) {
        const ap = apportsOf(data, a), add = {}; let v = 0;
        for (const x of ap.saisis) { if (x.date < days[0]) v += x.amount; else add[x.date] = (add[x.date] || 0) + x.amount; }
        for (const t of ap.suivis) { if (t.date < days[0]) v -= t.amount; }
        const s = []; v = r2(v);
        for (const d of days) { v = r2(v + (add[d] || 0) + (flows[d] || 0)); s.push(a.closed && d >= a.closed ? 0 : v); }
        assetSeries[a.id] = s; continue;
      }
      const byDate = {};
      for (const x of vals) byDate[x.date] = x.value;
      // valorisation antérieure au début du suivi : point de départ
      let v = 0;
      for (const x of vals) if (x.date < days[0]) v = x.value;
      // aucune valeur avant le début du suivi : on remonte le temps depuis la première valeur connue,
      // en retirant les virements faits entre-temps (les cours de bourse sont supposés stables avant)
      const firstIn = vals.find((x) => x.date >= days[0]);
      if (!vals.some((x) => x.date < days[0]) && firstIn) {
        let f = 0; for (const d of days) { if (d > firstIn.date) break; f += flows[d] || 0; }
        v = r2(firstIn.value - f);
        if (firstIn.date > days[0]) backFrom[a.id] = firstIn.date;
      }
      const s = [];
      for (const d of days) {
        if (byDate[d] != null) v = byDate[d]; // la valorisation du jour inclut les flux du jour
        else v = r2(v + (flows[d] || 0));
        s.push(a.closed && d >= a.closed ? 0 : v); // clôturé : vidé ce jour-là, l'historique d'avant reste
      }
      assetSeries[a.id] = s;
    }
    const stmtAssets = [...new Set(subIds.map((s) => data.subs[s].asset))];
    const daily = days.map((d, i) => {
      const o = { date: d, sg: 0, revolut: 0, treso: 0, epargne: 0, bourse: 0, crypto: 0, av: 0, immo: 0, autre: 0, patrimoine: 0 };
      for (const s of subIds) { const a = data.subs[s].asset; o[a] = r2((o[a] || 0) + (perSub[s][i] || 0)); }
      o.treso = r2(stmtAssets.reduce((s, id) => s + (o[id] || 0), 0));
      for (const a of assets) if (!a.fromStatements) { o[a.kind] = r2((o[a.kind] || 0) + assetSeries[a.id][i]); }
      o.patrimoine = r2(o.treso + o.epargne + o.av + o.bourse + o.crypto + o.immo + o.autre);
      return o;
    });
    // valeur actuelle de chaque actif
    const lastI = days.length - 1;
    const assetNow = assets.map((a) => {
      let value;
      if (a.fromStatements) value = daily[lastI] ? daily[lastI][a.id] : 0;
      else value = assetSeries[a.id][lastI] || 0;
      const vals = data.valuations.filter((v) => v.asset === a.id).sort((x, y) => (x.date < y.date ? -1 : 1));
      const lastVal = vals[vals.length - 1] || null;
      const flowsSince = data.tx.filter((t) => t.cp === a.id && t.type === "epargne" && (!lastVal || t.date > lastVal.date)).reduce((s, t) => s - t.amount, 0);
      const pfAuto = !!(pfSeries && a.id === pfAsset);
      const used = assetUsed(data, a.id) || pfAuto;
      // un compte pré-rempli jamais servi reste caché : on ne voit que ses vrais comptes
      const hidden = !a.user && !used && !(a.fromStatements && Math.abs(value || 0) > 0.004);
      return { ...a, value: r2(value || 0), lastVal, flowsSince: r2(flowsSince), used, hidden, backFrom: backFrom[a.id] || null, pfAuto };
    });

    // contrôles : solde calculé vs solde imprimé
    const idx = Object.fromEntries(days.map((d, i) => [d, i]));
    const checks = data.checkpoints.map((c) => {
      const i = idx[c.date];
      const computed = i != null && perSub[c.sub] ? perSub[c.sub][i] : null;
      return { ...c, computed, ok: computed != null && Math.abs(computed - c.solde) < 0.005 };
    }).sort((a, b) => (a.date < b.date ? -1 : 1));
    // raccord entre deux envois : un relevé exporté en cours de journée s'arrête avant les dernières écritures du jour.
    // On refait le calcul écriture par écriture depuis le solde de départ : si l'on retrouve son solde ce jour-là,
    // l'envoi suivant reprend là où il s'arrêtait, et ses écritures mènent à son propre solde (vérifié de son côté).
    const runs = {};
    for (const s of subIds) {
      const an = data.subs[s].anchor; let bal = an ? an.solde : 0; const list = [];
      for (const t of data.tx) { if (t.sub !== s || (an && t.date <= an.date)) continue; bal = r2(bal + t.amount); list.push({ t, bal }); }
      runs[s] = list;
    }
    for (const c of checks) {
      if (c.ok || c.computed == null) continue;
      const hit = (runs[c.sub] || []).find((x) => x.t.date === c.date && Math.abs(x.bal - c.solde) < 0.005);
      if (!hit) continue;
      const next = checks.find((n) => n.sub === c.sub && n.date > c.date && n.ok && !n.raccord);
      c.ok = true;
      c.raccord = { after: hit.t.label || hit.t.party || "", to: next ? next.date : null, toFrom: next ? next.from : null };
    }

    const banks = stmtAssets.map((id) => ({ id, name: BANKS[id] || id, short: BANK_SHORT[id] || id }));
    return { months: months.map((m) => M[m]), rows, groups, daily, assetNow, checks, start, end, perSub, banks };
  }

  /* ---------------------------------------------------------------- changer la date de début du suivi */
  // Plus tard : les opérations d'avant sont mises de côté (rien n'est effacé) et le solde de départ est recalculé.
  // Plus tôt : ce qui avait été mis de côté revient ; pour la période nouvelle, il faut importer les relevés.
  function changeStart(data, ns) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ns || "")) return { error: "Date incorrecte." };
    const os = data.startDate; if (ns === os) return { same: true };
    const dayBefore = isoAdd(ns, -1);
    data.txArchive = data.txArchive || []; data.cpArchive = data.cpArchive || [];
    const allTx = [...data.tx, ...data.txArchive];
    const solde = (sub, from, to) => { let v = from.solde; for (const t of allTx) if (t.sub === sub && t.date > from.date && t.date <= to) v += t.amount; return r2(v); };
    let restored = 0, archived = 0, missing = [];
    for (const [id, sub] of Object.entries(data.subs)) {
      const known = [...(sub.anchorHist || []), ...(sub.anchor ? [sub.anchor] : [])];
      const prior = known.filter((a) => a.date <= dayBefore).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
      if (prior) {
        const na = prior.date === dayBefore ? prior : { date: dayBefore, solde: solde(id, prior, dayBefore), from: "recalculé depuis le " + prior.date };
        if (sub.anchor && sub.anchor !== na && !(sub.anchorHist || []).includes(sub.anchor)) (sub.anchorHist = sub.anchorHist || []).push(sub.anchor);
        sub.anchor = na;
      } else if (known.length) {
        if (allTx.some((t) => t.sub === id)) missing.push(sub.label || id); // rien de connu avant : relevés à importer
      }
    }
    if (ns > os) {
      const keep = [];
      for (const t of data.tx) (t.date < ns ? data.txArchive : keep).push(t);
      archived = data.tx.length - keep.length; data.tx = keep;
      const kc = []; for (const c of data.checkpoints) (c.date < ns ? data.cpArchive : kc).push(c); data.checkpoints = kc;
    } else {
      const back = data.txArchive.filter((t) => t.date >= ns); restored = back.length;
      data.txArchive = data.txArchive.filter((t) => t.date < ns); data.tx.push(...back);
      data.tx.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      data.checkpoints.push(...data.cpArchive.filter((c) => c.date >= ns)); data.cpArchive = data.cpArchive.filter((c) => c.date < ns);
    }
    data.startDate = ns; data.settings = { ...(data.settings || {}), startSet: true };
    return { from: os, to: ns, archived, restored, missing };
  }

  /* ---------------------------------------------------------------- comptes du patrimoine */
  // apports d'un compte immobilier : saisis à la main (avant tes relevés) et virements rattachés ;
  // un apport saisi qui double un virement rattaché (même montant à 5 jours près) n'est compté qu'une fois
  function apportsOf(data, a) {
    const suivis = data.tx.filter((t) => t.cp === a.id && t.type === "epargne");
    const saisis = (a.apports || []).filter((x) => !suivis.some((t) => Math.abs(-t.amount - x.amount) < 0.01 && Math.abs(daysBetween(t.date, x.date)) <= 5));
    const doublons = (a.apports || []).length - saisis.length;
    const total = r2(saisis.reduce((s, x) => s + x.amount, 0) - suivis.reduce((s, t) => s + t.amount, 0));
    return { saisis, suivis, doublons, total };
  }
  function addApport(data, id, date, amount) {
    const a = data.assets.find((x) => x.id === id); if (!a) return { error: "Compte introuvable." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return { error: "Date incorrecte." };
    const v = r2(+amount); if (!Number.isFinite(v) || !v) return { error: "Montant incorrect." };
    a.apports = a.apports || []; a.apports.push({ id: uid("ap_"), date, amount: v }); a.apports.sort((x, y) => (x.date < y.date ? -1 : 1));
    return {};
  }
  function delApport(data, id, apId) {
    const a = data.assets.find((x) => x.id === id); if (!a) return { error: "Compte introuvable." };
    a.apports = (a.apports || []).filter((x) => x.id !== apId); return {};
  }
  function assetUsed(data, id) {
    const a = data.assets.find((x) => x.id === id); if (a && (a.apports || []).length) return true;
    return data.valuations.some((v) => v.asset === id) || data.tx.some((t) => t.cp === id || t.asset === id) || Object.values(data.subs).some((s) => s.asset === id);
  }
  function cleanAsset(f) {
    return { name: String(f.name || "").trim().slice(0, 60), bank: String(f.bank || "").trim().slice(0, 40), kind: ASSET_KINDS_USER.includes(f.kind) ? f.kind : "autre" };
  }
  function addAsset(data, f) {
    const c = cleanAsset(f);
    if (!c.name) return { error: "Donne un nom au compte." };
    if (data.assets.some((a) => !a.closed && a.name.toLowerCase() === c.name.toLowerCase())) return { error: "Un compte porte déjà ce nom." };
    const a = { id: uid("acc_"), ...c, user: true };
    data.assets.push(a);
    if (f.value != null && Number.isFinite(f.value) && !/^\d{4}-\d{2}-\d{2}$/.test(f.date || "")) { data.assets.pop(); return { error: "Date incorrecte." }; }
    if (f.value != null && Number.isFinite(f.value) && f.date) data.valuations.push({ asset: a.id, date: f.date, value: r2(f.value) });
    return { id: a.id };
  }
  function editAsset(data, id, f) {
    const a = data.assets.find((x) => x.id === id); if (!a) return { error: "Compte introuvable." };
    const c = cleanAsset({ kind: a.kind, ...f });
    if (!c.name) return { error: "Donne un nom au compte." };
    if (data.assets.some((x) => x !== a && !x.closed && x.name.toLowerCase() === c.name.toLowerCase())) return { error: "Un compte porte déjà ce nom." };
    a.name = c.name; a.bank = c.bank; if (!a.fromStatements) a.kind = c.kind; a.user = true;
    return {};
  }
  function closeAsset(data, id, date) {
    const a = data.assets.find((x) => x.id === id); if (!a) return { error: "Compte introuvable." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return { error: "Choisis la date de clôture." };
    a.closed = date; a.user = true;
    return {};
  }
  function reopenAsset(data, id) { const a = data.assets.find((x) => x.id === id); if (a) delete a.closed; return {}; }
  function assetUsage(data, id) {
    return { vals: data.valuations.filter((v) => v.asset === id).length + ((data.assets.find((x) => x.id === id) || {}).apports || []).length, tx: data.tx.filter((t) => t.cp === id || t.asset === id).length, subs: Object.values(data.subs).filter((s) => s.asset === id).length };
  }
  // supprime un compte ; avec force, efface aussi ses valeurs saisies et rattache ses virements à moveTo
  function deleteAsset(data, id, opts) {
    opts = opts || {};
    const a = data.assets.find((x) => x.id === id); if (!a) return { error: "Compte introuvable." };
    const u = assetUsage(data, id);
    if (u.subs) return { error: "Ce compte est suivi par tes relevés importés : il ne peut pas être supprimé." };
    if ((u.vals || u.tx) && !opts.force) return { error: "Ce compte a un historique : clôture-le plutôt, pour garder ton patrimoine passé juste." };
    const to = opts.moveTo ? data.assets.find((x) => x.id === opts.moveTo && x.id !== id) : null;
    if (u.tx && !to) return { error: "Choisis le compte où rattacher ses virements." };
    if (u.tx) for (const t of data.tx) { if (t.cp === id) t.cp = to.id; if (t.asset === id) t.asset = to.id; }
    data.valuations = data.valuations.filter((v) => v.asset !== id);
    data.assets = data.assets.filter((x) => x !== a);
    if (DEFAULT_ASSETS.some((d) => d.id === id)) { data.removedAssets = data.removedAssets || []; if (!data.removedAssets.includes(id)) data.removedAssets.push(id); }
    for (const k in data.rules) if (data.rules[k].cp === id) { if (to) data.rules[k].cp = to.id; else delete data.rules[k].cp; }
    return {};
  }


  const api = {
    parsePistes, upsertWatch, delWatch, setWatch, addWatchPrice, watchView, watchList, GRID_KEYS,
    changeStart, assetUsed, apportsOf, addApport, delApport, BANK_LIST, bankInfo, addAsset, editAsset, closeAsset, reopenAsset, deleteAsset, assetUsage, ASSET_KINDS_USER,
    SECTORS, lineLook, addLinePrice, delLinePrice, portfolio, importOrder, importPea, addAdjust, delAdjust, xirr, computePortfolio, setStartPosition, KNOWN_TICKERS,
    TYPES, TYPE_LABEL, BANKS, BANK_SHORT, CATEGORIES, CATS_DEP, CATS_REV, CATS_OTHER, DEFAULT_ASSETS, ASSET_KIND_LABEL, UNCLASSED,
    DEFAULT_FAMILIES, DEFAULT_CATEGORIES, cats, fams, famOf, famInfo, catInfo, knownCat,
    addCategory, renameCategory, mergeCategory, moveCategory, addFamily, renameFamily, deleteFamily, migrate,
    setAsk, validate, verifiedUntil, linkCandidates,
    setFamilyStyle, setCategoryIcon, emptyData, parsePdfPages, parseRevolutCsv, parseCsv, importParsed, classifyTx, setTx, forgetRule,
    link, unlink, groupInfo, suggestLinks, compute, contributions, monthsRange,
    util: { r2, isoAdd, daysBetween, norm, squash, titleCase, uid },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ArdoiseEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
