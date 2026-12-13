#!/bin/sh
# agy-desktop macOS / Linux Uninstaller (GPL-3.0-only)
set -eu

PLUGINS_DIR="${AGY_DESKTOP_PLUGINS_DIR:-$HOME/.gemini/config/plugins}"
DEST_DIR="$PLUGINS_DIR/agy-desktop"
CONFIG_DIR="$HOME/.gemini/config/agy-desktop"

if [ -d "$DEST_DIR" ]; then
  rm -rf "$DEST_DIR"
  echo "[agy-desktop] Removed plugin from: $DEST_DIR"
else
  echo "[agy-desktop] Plugin directory not found (already uninstalled): $DEST_DIR"
fi

if [ "${1:-}" = "--purge" ]; then
  rm -rf "$CONFIG_DIR"
  echo "[agy-desktop] Purged settings directory: $CONFIG_DIR"
else
  echo "[agy-desktop] User settings kept at: $CONFIG_DIR (pass --purge to remove)"
fi
