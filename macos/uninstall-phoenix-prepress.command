#!/usr/bin/env bash
set -euo pipefail

EXT_ID="com.amranihani.phoenixprepress"
APP_NAME="Phoenix Prepress"

USER_DIR="$HOME/Library/Application Support/Adobe/CEP/extensions/$EXT_ID"
SYS_DIR="/Library/Application Support/Adobe/CEP/extensions/$EXT_ID"

echo "============================================================"
echo "  $APP_NAME - macOS Uninstallation"
echo "============================================================"
echo ""

REMOVED=0

if [ -d "$USER_DIR" ]; then
  rm -rf "$USER_DIR"
  echo "Removed (user): $USER_DIR"
  REMOVED=1
fi

if [ -d "$SYS_DIR" ]; then
  echo "System-wide installation found: $SYS_DIR"
  sudo rm -rf "$SYS_DIR"
  echo "Removed (system-wide): $SYS_DIR"
  REMOVED=1
fi

if [ "$REMOVED" -eq 0 ]; then
  echo "No installation of $APP_NAME was found."
else
  echo ""
  echo "$APP_NAME was successfully uninstalled."
  echo "Restart Adobe Illustrator to apply the change."
fi

echo ""
[ -t 0 ] && read -r -p "Press Enter to close this window..."
