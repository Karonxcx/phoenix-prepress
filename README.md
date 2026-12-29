# Phoenix Prepress v3.0

Extension CEP (Common Extensibility Platform) pour **Adobe Illustrator** dédiée à l'automatisation de la préparation **prépresse**, à la **vectorisation sélective** et à l'**export multi-plans** (PDF & `.ai`).

Conçu par **AMRANI Hani** — Gratuit & Illimité.

---

## Fonctionnalités

### Diagnostic & Interface
- **Diagnostic du document actif** : nom du fichier, nombre de plans de travail et mode colorimétrique (`CMJN` / `RVB`).
- **Thème Sombre / Clair** mémorisé localement.
- **4 presets rapides** en un clic :
  - **Complet** : préparation complète + fichier maître (`_imp`) + export PDF individuel par plan.
  - **PDF Print** : préparation complète + export PDF par plan en laissant le document original intact.
  - **Maître `_imp`** : préparation complète + enregistrement du fichier maître (`.ai`/`.eps` et PDF global).
  - **Plans `.AI`** : découpage des plans de travail en fichiers `.ai` individuels sans altérer l'original.

### 1. Préparation & Vectorisation sélective
- Suppression récursive des calques et sous-calques masqués.
- Déverrouillage des calques et objets visibles.
- Incorporation automatique de toutes les images liées (avec détection et comptage des liens manquants).
- Nettoyage des points isolés et des blocs de texte vides.
- Vectorisation indépendante :
  - Vectorisation des textes (`createOutline`)
  - Vectorisation des contours / tracés (`OffsetPath v22`)
  - Décomposition de l'aspect (`expandStyle`), avec protection automatique des textes si leur vectorisation est décochée.

### 2. Paramètres PDF & Fonds perdus
- Sélection directe parmi les presets PDF installés dans Adobe Illustrator.
- Gestion des fonds perdus :
  - Réglage du preset PDF choisi
  - Forcer un débord personnalisé en millimètres (`0` à `100 mm`, appliqué aux 4 côtés)
  - Aucun fond perdu (`0 mm`)
- Activation optionnelle des **traits de coupe** et **repères de montage**.

### 3. Fichier Maître global (`_imp`)
- Enregistrement d'une copie globale à côté du fichier d'origine avec suffixe personnalisable (`_imp` par défaut).
- Formats disponibles : **Illustrator (`.ai` / `.eps`)** et/ou **PDF Global** (avec option de conservation de l'édition Illustrator hors profils `PDF/X`).

### 4. Export par Plan de Travail
- Export individuel de **tous les plans** ou d'une **plage personnalisée** (ex. `1-3, 5`).
- Formats : **PDF (Print)** et/ou **Illustrator (`.ai`)**, avec séparation optionnelle en sous-dossiers `/PDF` et `/AI`.
- 3 conventions de nommage :
  - `[NomDuPlan]`
  - `[NomFichier]_[NomDuPlan]`
  - `[01]_[NomDuPlan]` (numéroté)
- Gestion automatique des doublons, protection contre l'écrasement de fichiers existants, option **Original intact** et ouverture automatique du dossier d'export.

---

## Structure du projet

```text
phoenix-prepress/
├── CSXS/
│   └── manifest.xml       # Manifeste CEP 7.0 (Illustrator v22.0+, CSXS 9.0+)
├── icons/
│   ├── icon_dark.png      # Icône du panneau (thème sombre)
│   └── icon_light.png     # Icône du panneau (thème clair)
├── jsx/
│   └── hostscript.jsx     # Moteur ExtendScript (ES3) : PHX_getState & PHX_runJob
└── index.html             # Interface du panneau CEP (HTML/CSS/JS)
```

---

## Compatibilité

- **Adobe Illustrator** CC 2018 et supérieur (`v22.0+`, runtime `CSXS 9.0+`).
- **Windows** (et compatible **macOS** en installation manuelle CEP).

---

## Installation manuelle

### Windows
1. Copier le contenu de ce dépôt dans :
   ```text
   C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.amranihani.phoenixprepress
   ```
2. Activer le mode debug CEP dans le Registre Windows (clé `PlayerDebugMode` de type `REG_SZ` avec la valeur `1` dans `HKEY_CURRENT_USER\Software\Adobe\CSXS.8` jusqu'à `CSXS.15`).
3. Redémarrer **Adobe Illustrator**.
4. Ouvrir le panneau via : **Fenêtre > Extensions (héritées) > Phoenix Prepress**.

### macOS
1. Copier le dossier du dépôt dans :
   ```text
   ~/Library/Application Support/Adobe/CEP/extensions/com.amranihani.phoenixprepress
   ```
2. Activer le mode debug CEP dans le Terminal (adapter le numéro `CSXS` selon votre version d'Illustrator, ex. `CSXS.11`, `CSXS.12`) :
   ```bash
   defaults write com.adobe.CSXS.11 PlayerDebugMode 1
   defaults write com.adobe.CSXS.12 PlayerDebugMode 1
   ```
3. Redémarrer **Adobe Illustrator** et ouvrir **Fenêtre > Extensions (héritées) > Phoenix Prepress**.

---

## Auteur

**AMRANI Hani**
