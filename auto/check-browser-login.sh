#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Run as root.'; exit 1; fi
IFS= read -r -s -p 'Admin password (hidden): ' password
printf '\n'
printf '%s' "$password" | runuser -u football90 -- /opt/football90-node/bin/node /home/football90/site/auto/check-browser-login.mjs
unset password
