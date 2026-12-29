#!/usr/bin/env bash
set -euo pipefail

EXT_ID="com.amranihani.phoenixprepress"
APP_NAME="Phoenix Prepress"

USER_DIR="$HOME/Library/Application Support/Adobe/CEP/extensions/$EXT_ID"
SYS_DIR="/Library/Application Support/Adobe/CEP/extensions/$EXT_ID"

echo "============================================================"
echo "  $APP_NAME - Desinstallation macOS"
echo "============================================================"
echo ""

REMOVED=0

if [ -d "$USER_DIR" ]; then
  rm -rf "$USER_DIR"
  echo "Supprime (utilisateur) : $USER_DIR"
  REMOVED=1
fi

if [ -d "$SYS_DIR" ]; then
  echo "Installation systeme detectee : $SYS_DIR"
  sudo rm -rf "$SYS_DIR"
  echo "Supprime (systeme)     : $SYS_DIR"
  REMOVED=1
fi

if [ "$REMOVED" -eq 0 ]; then
  echo "Aucune installation de $APP_NAME n'a ete trouvee."
else
  echo ""
  echo "$APP_NAME a ete desinstalle avec succes."
  echo "Redemarrez Adobe Illustrator pour appliquer le changement."
fi

echo ""
[ -t 0 ] && read -r -p "Appuyez sur Entree pour fermer cette fenetre..."
