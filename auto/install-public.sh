#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
project=/home/football90/site
site=/etc/nginx/sites-available/football90
enabled=/etc/nginx/sites-enabled/football90
command -v nginx >/dev/null
exec 9>/home/football90/.local/state/football90/run.lock
flock -w 300 9
if [ -L /var/www/football90 ]; then echo 'Небезопасный путь публичной папки'; exit 1; fi
install -d -m 755 -o football90 -g football90 /var/www/football90
runuser -u football90 -- /opt/football90-node/bin/node "$project/auto/publish-public.mjs"
backup=$(mktemp)
had_config=0
if [ -f "$site" ]; then cp "$site" "$backup"; had_config=1; fi
if [ -e "$enabled" ] && [ ! -L "$enabled" ]; then echo 'В sites-enabled уже есть другой файл football90; нужна проверка.'; exit 1; fi
had_link=0
if [ -L "$enabled" ]; then
 if [ "$(readlink -f "$enabled")" != "$site" ]; then echo 'Ссылка football90 ведёт на другую конфигурацию'; exit 1; fi
 had_link=1
fi
install -m 644 "$project/auto/football90-nginx.conf" "$site"
if [ "$had_link" = 0 ]; then ln -s "$site" "$enabled"; fi
if ! nginx -t; then
 if [ "$had_config" = 1 ]; then cp "$backup" "$site"; else rm -f "$site"; fi
 if [ "$had_link" = 0 ]; then rm -f "$enabled"; fi
 rm -f "$backup"; exit 1
fi
rm -f "$backup"
systemctl reload nginx
if systemctl is-active --quiet football90-editor; then systemctl restart football90-editor; fi
echo 'Проверка сайта:'
curl --fail --silent --output /dev/null --write-out 'HTTP %{http_code}\n' -H 'Host: 135.106.194.76' http://127.0.0.1/
