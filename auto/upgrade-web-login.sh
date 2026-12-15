#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
test -f /etc/nginx/football90-editor.htpasswd
exec 9>/home/football90/.local/state/football90/run.lock
flock -w 300 9
project=/home/football90/site
snippet=/etc/nginx/snippets/football90-admin.conf
backup=/var/backups/football90/admin-login-$(date +%s).conf
cp "$snippet" "$backup"
restore(){ cp "$backup" "$snippet"; nginx -t && systemctl reload nginx; }
trap restore ERR
install -m 644 "$project/auto/football90-admin.conf" "$snippet"
nginx -t
runuser -u football90 -- /opt/football90-node/bin/node "$project/auto/build-pages.mjs"
runuser -u football90 -- /opt/football90-node/bin/node "$project/auto/publish-public.mjs"
install -d -o football90 -g football90 -m 700 /home/football90/.config/football90
if [ ! -s /home/football90/.config/football90/editor-password.hash ]; then
 install -o football90 -g football90 -m 600 /etc/nginx/football90-editor.htpasswd /home/football90/.config/football90/editor-password.hash
fi
systemctl restart football90-editor
systemctl reload nginx
sleep 1
code=$(curl --silent --output /dev/null --write-out '%{http_code}' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/admin/)
api=$(curl --silent --output /dev/null --write-out '%{http_code}' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/api/data)
if [ "$code" != 302 ] || [ "$api" != 401 ]; then echo "Проверка защиты: admin=$code, api=$api. Остановка."; false; fi
trap - ERR
echo 'Готово. Откройте https://90plus.ru/login.html — логин admin, прежний пароль.'
