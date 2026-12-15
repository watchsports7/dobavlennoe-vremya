#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Run as root.'; exit 1; fi
bash /home/football90/site/auto/upgrade-web-login.sh
runuser -u football90 -- /opt/football90-node/bin/node /home/football90/site/auto/create-editor-recovery.mjs
