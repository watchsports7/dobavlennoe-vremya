#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
exec 9>/home/football90/.local/state/football90/run.lock
flock -w 300 9
test -f /etc/letsencrypt/live/90plus.ru/fullchain.pem
site=/etc/nginx/sites-available/football90
grep -q 'server_name 90plus.ru;' "$site"
runuser -u football90 -- /opt/football90-node/bin/node /home/football90/site/auto/build-pages.mjs
runuser -u football90 -- /opt/football90-node/bin/node /home/football90/site/auto/publish-public.mjs
html=$(curl --fail --silent --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/)
grep -Fq 'rel="canonical" href="https://90plus.ru/"' <<<"$html"
grep -Fq 'Sitemap: https://90plus.ru/sitemap.xml' /var/www/football90/current/robots.txt
backup=/var/backups/football90/finalize-$(date +%s).conf
cp "$site" "$backup"
restore(){ cp "$backup" "$site"; nginx -t && systemctl reload nginx; }
trap restore ERR
sed -i '/add_header X-Robots-Tag "noindex, nofollow" always;/d' "$site"
nginx -t
systemctl reload nginx
if systemctl is-active --quiet football90-editor; then systemctl restart football90-editor; fi
trap - ERR
echo 'Готово: основной адрес https://90plus.ru/, индексация разрешена.'
