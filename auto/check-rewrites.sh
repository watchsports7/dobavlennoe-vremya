#!/usr/bin/env bash
set -Eeuo pipefail
export PATH="/opt/football90-node/bin:/usr/local/bin:/usr/bin:/bin"
cd /home/football90/site
mkdir -p /home/football90/.local/state/football90
exec 9>/home/football90/.local/state/football90/run.lock
flock -w 300 9
echo 'Контроль пяти примеров. Новости, очередь и сайт не изменяются.'
node --env-file=/home/football90/.config/football90/yandex.env auto/model-access.mjs
node --env-file=/home/football90/.config/football90/yandex.env auto/rewrite-control.mjs --limit=5
