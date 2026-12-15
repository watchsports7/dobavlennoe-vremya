#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
project=/home/football90/site
site=/etc/nginx/sites-available/football90
test -f /etc/letsencrypt/live/90plus.ru/fullchain.pem
grep -q 'server_name 90plus.ru;' "$site"
command -v openssl >/dev/null
echo 'Логин редактора: admin'
IFS= read -r -s -p 'Придумайте пароль (не менее 12 символов): ' password; printf '\n'
IFS= read -r -s -p 'Повторите пароль: ' repeat; printf '\n'
if [ "${#password}" -lt 12 ] || [ "$password" != "$repeat" ]; then unset password repeat; echo 'Пароль короче 12 символов или значения не совпали. Запустите команду ещё раз.'; exit 1; fi
hash=$(printf '%s\n' "$password" | openssl passwd -6 -stdin)
unset password repeat
exec 9>/home/football90/.local/state/football90/run.lock
flock -w 300 9
tmp=$(mktemp)
printf 'admin:%s\n' "$hash" > "$tmp"
unset hash
install -o root -g www-data -m 640 "$tmp" /etc/nginx/football90-editor.htpasswd
rm -f "$tmp"
install -d -m 755 /etc/nginx/snippets
install -m 644 "$project/auto/football90-admin.conf" /etc/nginx/snippets/football90-admin.conf
printf 'limit_req_zone $binary_remote_addr zone=football90_admin:10m rate=2r/s;\n' > /etc/nginx/conf.d/football90-admin-limit.conf
backup=/var/backups/football90/admin-$(date +%s).conf
cp "$site" "$backup"
restore(){ cp "$backup" "$site"; nginx -t && systemctl reload nginx; }
trap restore ERR
/opt/football90-node/bin/node "$project/auto/enable-web-admin.mjs"
nginx -t
install -d -o football90 -g football90 -m 700 /home/football90/.config/football90
install -o football90 -g football90 -m 600 /etc/nginx/football90-editor.htpasswd /home/football90/.config/football90/editor-password.hash
systemctl restart football90-editor
systemctl reload nginx
runuser -u football90 -- /opt/football90-node/bin/node "$project/auto/build-pages.mjs"
runuser -u football90 -- /opt/football90-node/bin/node "$project/auto/publish-public.mjs"
code=$(curl -s -o /dev/null -w '%{http_code}' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/admin/)
if [ "$code" != 302 ]; then echo 'Проверка защиты не прошла: HTTP' "$code"; false; fi
trap - ERR
echo 'Готово. Откройте https://90plus.ru/admin/ — логин admin и заданный пароль.'
