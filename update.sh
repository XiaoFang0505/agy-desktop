#!/bin/sh
# agy-desktop macOS / Linux Updater (GPL-3.0-only)
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
exec sh "$SCRIPT_DIR/install.sh" "$@"
