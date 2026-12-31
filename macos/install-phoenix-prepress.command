#!/usr/bin/env bash
set -euo pipefail

EXT_ID="com.amranihani.phoenixprepress"
APP_NAME="Phoenix Prepress"
APP_VER="3.0.0"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Detect the source (macOS archive or GitHub repository)
if [ -f "$SCRIPT_DIR/$EXT_ID/CSXS/manifest.xml" ]; then
  SRC_DIR="$SCRIPT_DIR/$EXT_ID"
elif [ -f "$SCRIPT_DIR/../CSXS/manifest.xml" ]; then
  SRC_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
else
  echo "============================================================"
  echo "  ERROR: $APP_NAME files were not found."
  echo "============================================================"
  echo "Make sure the $EXT_ID folder (or CSXS/manifest.xml) is located"
  echo "next to this script."
  [ -t 0 ] && read -r -p "Press Enter to close..."
  exit 1
fi

# Verify required files
REQUIRED_FILES=(
  "index.html"
  "CSXS/manifest.xml"
  "jsx/hostscript.jsx"
  "icons/icon_dark.png"
  "icons/icon_light.png"
)
for f in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$SRC_DIR/$f" ]; then
    echo "ERROR: Required file is missing: $f"
    [ -t 0 ] && read -r -p "Press Enter to close..."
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
echo "  $APP_NAME v$APP_VER - macOS Installation"
echo "  Developed by Karonxcx"
echo "============================================================"
echo ""
echo "Source      : $SRC_DIR"
echo "Destination : $DEST_DIR"
echo ""

if [ "$USE_SYSTEM" -eq 1 ]; then
  echo "[1/3] Copying extension (system-wide mode; administrator password required)..."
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
  echo "[1/3] Copying extension..."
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

echo "[2/3] Enabling Adobe CEP extension mode (CSXS.8 through CSXS.16)..."
for v in 8 9 10 11 12 13 14 15 16; do
  defaults write "com.adobe.CSXS.$v" PlayerDebugMode -string "1"
done

echo "[3/3] Refreshing the macOS preferences cache (cfprefsd)..."
killall cfprefsd 2>/dev/null || true

echo ""
echo "============================================================"
echo "  $APP_NAME v$APP_VER was installed successfully!"
echo "============================================================"
echo ""
if pgrep -if "Adobe Illustrator" >/dev/null 2>&1; then
  echo "  [!] Adobe Illustrator is currently running."
  echo "  1. Quit Adobe Illustrator completely (Cmd + Q), then relaunch it."
else
  echo "  1. Launch Adobe Illustrator."
fi
echo "  2. Open: Window > Extensions (Legacy) > Phoenix Prepress."
echo ""
[ -t 0 ] && read -r -p "Press Enter to close this window..."
