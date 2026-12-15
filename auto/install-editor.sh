#!/usr/bin/env bash
set -euo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните эту команду от root.'; exit 1; fi
test -f /home/football90/site/server.mjs
install -m 644 /home/football90/site/auto/football90-editor.service /etc/systemd/system/football90-editor.service
systemctl daemon-reload
systemctl enable --now football90-editor
systemctl --no-pager --full status football90-editor
