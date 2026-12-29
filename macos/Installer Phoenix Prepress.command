#!/usr/bin/env bash
set -euo pipefail

EXT_ID="com.amranihani.phoenixprepress"
APP_NAME="Phoenix Prepress"
APP_VER="3.0.0"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Detecter la source (archive macOS ou depot GitHub)
if [ -f "$SCRIPT_DIR/$EXT_ID/CSXS/manifest.xml" ]; then
  SRC_DIR="$SCRIPT_DIR/$EXT_ID"
elif [ -f "$SCRIPT_DIR/../CSXS/manifest.xml" ]; then
  SRC_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
else
  echo "============================================================"
  echo "  ERREUR : Fichiers de $APP_NAME introuvables."
  echo "============================================================"
  echo "Verifiez que le dossier $EXT_ID (ou CSXS/manifest.xml) se trouve"
  echo "a cote de ce script."
  [ -t 0 ] && read -r -p "Appuyez sur Entree pour fermer..."
  exit 1
fi

# Verifier les fichiers requis
REQUIRED_FILES=(
  "index.html"
  "CSXS/manifest.xml"
  "jsx/hostscript.jsx"
  "icons/icon_dark.png"
  "icons/icon_light.png"
)
for f in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$SRC_DIR/$f" ]; then
    echo "ERREUR : Fichier manquant : $f"
    [ -t 0 ] && read -r -p "Appuyez sur Entree pour fermer..."
    exit 1
  fi
done

USE_SYSTEM=0
if [ "${1:-}" = "--system" ]; then
  USE_SYSTEM=1
fi

if [ "$USE_SYSTEM" -eq 1 ]; then
  DEST_BASE="/Library/Application Support/Adobe/CEP/extensions"
else
  DEST_BASE="$HOME/Library/Application Support/Adobe/CEP/extensions"
fi
DEST_DIR="$DEST_BASE/$EXT_ID"

echo "============================================================"
echo "  $APP_NAME v$APP_VER - Installation macOS"
echo "  Concu par AMRANI Hani"
echo "============================================================"
echo ""
echo "Source      : $SRC_DIR"
echo "Destination : $DEST_DIR"
echo ""

if [ "$USE_SYSTEM" -eq 1 ]; then
  echo "[1/3] Copie de l'extension (mode systeme, mot de passe requis)..."
  sudo mkdir -p "$DEST_BASE"
  sudo rm -rf "$DEST_DIR"
  sudo mkdir -p "$DEST_DIR/CSXS" "$DEST_DIR/icons" "$DEST_DIR/jsx"
  sudo cp "$SRC_DIR/index.html" "$DEST_DIR/index.html"
  sudo cp "$SRC_DIR/CSXS/manifest.xml" "$DEST_DIR/CSXS/manifest.xml"
  sudo cp "$SRC_DIR/jsx/hostscript.jsx" "$DEST_DIR/jsx/hostscript.jsx"
  sudo cp "$SRC_DIR/icons/icon_dark.png" "$DEST_DIR/icons/icon_dark.png"
  sudo cp "$SRC_DIR/icons/icon_light.png" "$DEST_DIR/icons/icon_light.png"
  sudo xattr -dr com.apple.quarantine "$DEST_DIR" 2>/dev/null || true
else
  echo "[1/3] Copie de l'extension..."
  mkdir -p "$DEST_BASE"
  rm -rf "$DEST_DIR"
  mkdir -p "$DEST_DIR/CSXS" "$DEST_DIR/icons" "$DEST_DIR/jsx"
  cp "$SRC_DIR/index.html" "$DEST_DIR/index.html"
  cp "$SRC_DIR/CSXS/manifest.xml" "$DEST_DIR/CSXS/manifest.xml"
  cp "$SRC_DIR/jsx/hostscript.jsx" "$DEST_DIR/jsx/hostscript.jsx"
  cp "$SRC_DIR/icons/icon_dark.png" "$DEST_DIR/icons/icon_dark.png"
  cp "$SRC_DIR/icons/icon_light.png" "$DEST_DIR/icons/icon_light.png"
  xattr -dr com.apple.quarantine "$DEST_DIR" 2>/dev/null || true
fi

echo "[2/3] Activation du mode extension Adobe CEP (CSXS.8 a CSXS.16)..."
for v in 8 9 10 11 12 13 14 15 16; do
  defaults write "com.adobe.CSXS.$v" PlayerDebugMode -string "1"
done

echo "[3/3] Actualisation du cache des preferences macOS (cfprefsd)..."
killall cfprefsd 2>/dev/null || true

echo ""
echo "============================================================"
echo "  $APP_NAME v$APP_VER a ete installe avec succes !"
echo "============================================================"
echo ""
if pgrep -if "Adobe Illustrator" >/dev/null 2>&1; then
  echo "  [!] Adobe Illustrator est actuellement ouvert."
  echo "  1. Quittez completement Adobe Illustrator (Cmd + Q) puis relancez-le."
else
  echo "  1. Lancez Adobe Illustrator."
fi
echo "  2. Ouvrez : Fenetre > Extensions (heritagees) > Phoenix Prepress."
echo ""
[ -t 0 ] && read -r -p "Appuyez sur Entree pour fermer cette fenetre..."
