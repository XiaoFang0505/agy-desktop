#!/bin/sh
# agy-desktop macOS / Linux Installer (GPL-3.0-only)
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
SRC_DIR="$SCRIPT_DIR/plugin"
PLUGINS_DIR="${AGY_DESKTOP_PLUGINS_DIR:-$HOME/.gemini/config/plugins}"
DEST_DIR="$PLUGINS_DIR/agy-desktop"
CONFIG_DIR="$HOME/.gemini/config/agy-desktop"
MARKER="$DEST_DIR/.update-in-progress"

if [ ! -f "$SRC_DIR/plugin.json" ]; then
  echo "[agy-desktop] Error: plugin/plugin.json not found in $SCRIPT_DIR" >&2
  exit 1
fi

mkdir -p "$PLUGINS_DIR" "$CONFIG_DIR"

if [ -d "$DEST_DIR" ]; then
  : > "$MARKER"
fi

cleanup_marker() {
  rm -f "$MARKER" 2>/dev/null || true
}
trap cleanup_marker EXIT INT TERM

if command -v rsync >/dev/null 2>&1; then
  mkdir -p "$DEST_DIR"
  rsync -a --delete --exclude '.update-in-progress' --exclude '.DS_Store' --exclude 'theme/config.json' "$SRC_DIR/" "$DEST_DIR/"
else
  rm -rf "$DEST_DIR.staging"
  mkdir -p "$DEST_DIR.staging"
  cp -R "$SRC_DIR/." "$DEST_DIR.staging/"
  rm -rf "$DEST_DIR"
  mv "$DEST_DIR.staging" "$DEST_DIR"
fi

rm -f "$MARKER"

echo "[agy-desktop] Installed to: $DEST_DIR"
echo "[agy-desktop] User settings preserved in: $CONFIG_DIR"
echo ""
echo "Next steps:"
echo "  1. Enable local CDP debugging when launching Antigravity:"
echo "       macOS: sh \"$SCRIPT_DIR/launch-macos.sh\""
echo "       Linux: antigravity --remote-debugging-port=0"
echo "  2. In Antigravity, open Plugins / Extensions to verify 'agy-desktop' is enabled."
echo "  3. Click the prism triangle icon (△) in the titlebar for Theme & Motion settings,"
echo "     and open the agy-desktop sidebar panel for Context, Quota & Telemetry."
