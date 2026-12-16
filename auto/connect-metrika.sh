#!/usr/bin/env bash
set -euo pipefail
if [ "$(id -un)" != football90 ]; then echo 'Запустите от пользователя football90.'; exit 1; fi
cd /home/football90/site
IFS= read -r -s -p 'OAuth-токен Метрики (ввод скрыт): ' metrika_token
printf '\n'
trap 'unset metrika_token' EXIT
printf '%s' "$metrika_token" | /opt/football90-node/bin/node auto/configure-metrika.mjs
unset metrika_token
