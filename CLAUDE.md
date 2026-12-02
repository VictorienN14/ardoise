# Ardoise

Application personnelle (une seule page HTML, sans serveur) : import des relevés bancaires SG et Revolut,
catégorisation apprenante, rapprochements, patrimoine, portefeuille boursier (avis d'opéré BoursoBank).
Publiée par GitHub Pages depuis la racine de ce dépôt.

## Règle absolue : aucune donnée personnelle dans ce dépôt

Ce dépôt est **public**. Les données de l'utilisateur vivent dans un dépôt privé séparé (`ardoise-donnees`),
lu par l'application avec un jeton stocké sur chaque appareil, chiffré par un code à 6 chiffres
(et, en option, fichier de données chiffré avec une clé de secours).

- Ne jamais écrire dans le code ni dans ce dépôt de noms de personnes, d'employeurs, de commerces
  fréquentés, de montants ou d'extraits de relevés. Les règles de classement personnelles vivent dans
  les données (`data.rules`), pas dans `engine.js`.
- Avant chaque commit, vérifier : `grep -rni "nom1\|nom2" .` avec les noms connus de l'utilisateur.
- Ne jamais demander ni utiliser l'accès au dépôt `ardoise-donnees`.

## Structure

- `index.html` : la page publiée (générée, ne pas modifier à la main).
- `sw.js`, `manifest.webmanifest`, icônes : application installable (PC, téléphone).
- `source/src/` : le code.
  - `engine.js` : lecture des relevés (PDF via pdf.js, CSV Revolut), anti-doublons, classement, apprentissage,
    rapprochements, calculs mensuels et journaliers, migration des données (`migrate`), portefeuille.
  - `xlsx.js` : export Excel à partir de `build/template.xlsx` (graphiques déjà en place).
  - `part_head.html` : en-tête, styles (jetons de couleur clair/sombre).
  - `part_core.js` : stockage (dossier local, fichier, GitHub `GH`), import des fichiers.
  - `secure.js` : code de verrouillage, chiffrement du jeton (PBKDF2 + AES-GCM), chiffrement optionnel des données.
  - `ui.js`, `ui_bourse.js`, `part_charts.js`, `part_welcome.js`, `part_boot.js` : interface.
- `source/build/` : `build.js` assemble tout en une page (bibliothèques intégrées, rien chargé ailleurs),
  `make_template.py` génère le classeur modèle Excel.

## Construire et publier

```
cd source
npm install
python3 build/make_template.py build/template.xlsx   # seulement si le modèle Excel change (openpyxl)
node build/build.js                                   # écrit ../index.html
```

Puis incrémenter `CACHE` dans `sw.js` (ex. `ardoise-v5`) pour que les appareils prennent la nouvelle version,
et pousser sur `main`. GitHub Pages republie en 1 à 2 minutes.

## Données et compatibilité

- Le fichier de données porte `version`. Toute évolution de format passe par `migrate()` dans `engine.js`,
  qui doit convertir sans perte les fichiers des versions précédentes.
- Les soldes recalculés doivent rester justes au centime par rapport aux soldes imprimés des relevés
  (onglet Réglages › Contrôle des soldes).
