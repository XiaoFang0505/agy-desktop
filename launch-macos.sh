#!/bin/sh
# Launch Antigravity on macOS with local ephemeral CDP enabled (--remote-debugging-port=0).
# Antigravity automatically starts the installed agy-desktop sidecar (themes + capsules + sidebar).
set -eu

if [ -d "/Applications/Antigravity.app" ]; then
  open -a "/Applications/Antigravity.app" --args --remote-debugging-port=0
elif [ -d "$HOME/Applications/Antigravity.app" ]; then
  open -a "$HOME/Applications/Antigravity.app" --args --remote-debugging-port=0
else
  open -a "Antigravity" --args --remote-debugging-port=0
fi

echo "[agy-desktop] Launched Antigravity with --remote-debugging-port=0"
