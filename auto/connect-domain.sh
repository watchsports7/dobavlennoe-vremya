#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
command -v certbot >/dev/null
command -v nginx >/dev/null
/opt/football90-node/bin/node --input-type=module <<'JS'
import {resolve4,resolve6} from 'node:dns/promises';
for(const domain of ['90plus.ru','www.90plus.ru']){
 let ips=[];try{ips=await resolve4(domain);}catch{}
 if(!ips.length||ips.some(ip=>ip!=='135.106.194.76')){console.error(domain+': DNS ещё не указывает на Selectel. Подождите и повторите эту команду.');process.exit(2);}
 let ipv6=[];try{ipv6=await resolve6(domain);}catch(e){if(!['ENODATA','ENOTFOUND'].includes(e.code))throw e;}
 if(ipv6.length){console.error(domain+': найдена AAAA-запись. Нужна проверка IPv6 перед выпуском сертификата.');process.exit(2);}
 console.log(domain+': DNS OK');
}
JS
test -f /etc/nginx/sites-available/football90
test -f /var/www/football90/current/index.html
install -d -m 755 /var/lib/football90-acme/.well-known/acme-challenge
install -d -m 700 /var/backups/football90
backup=/var/backups/football90/nginx-$(date +%s).conf
cp /etc/nginx/sites-available/football90 "$backup"
restore(){ cp "$backup" /etc/nginx/sites-available/football90; nginx -t && systemctl reload nginx; }
trap restore ERR
cat >/etc/nginx/sites-available/football90 <<'NGINX'
server {
 listen 80;
 listen [::]:80;
 server_name 135.106.194.76 90plus.ru www.90plus.ru;
 root /var/www/football90/current;
 index index.html;
 add_header X-Robots-Tag "noindex, nofollow" always;
 location ^~ /.well-known/acme-challenge/ { root /var/lib/football90-acme; try_files $uri =404; }
 location ~ (^|/)\. { return 404; }
 location ~ ^/(admin|api|auto|node_modules)(/|$) { return 404; }
 location ~ \.(mjs|env|bak|sh)$ { return 404; }
 location / { try_files $uri $uri/ =404; }
 access_log off;
}
NGINX
nginx -t
systemctl reload nginx
certbot certonly --non-interactive --agree-tos --email jekator@mail.ru --webroot -w /var/lib/football90-acme --cert-name 90plus.ru -d 90plus.ru -d www.90plus.ru --keep-until-expiring
cat >/etc/nginx/sites-available/football90 <<'NGINX'
server {
 listen 80;
 listen [::]:80;
 server_name 135.106.194.76 90plus.ru www.90plus.ru;
 location ^~ /.well-known/acme-challenge/ { root /var/lib/football90-acme; try_files $uri =404; }
 location / { return 301 https://90plus.ru$request_uri; }
 access_log off;
}
server {
 listen 443 ssl;
 listen [::]:443 ssl;
 server_name www.90plus.ru;
 ssl_certificate /etc/letsencrypt/live/90plus.ru/fullchain.pem;
 ssl_certificate_key /etc/letsencrypt/live/90plus.ru/privkey.pem;
 ssl_protocols TLSv1.2 TLSv1.3;
 return 301 https://90plus.ru$request_uri;
 access_log off;
}
server {
 listen 443 ssl;
 listen [::]:443 ssl;
 server_name 90plus.ru;
 ssl_certificate /etc/letsencrypt/live/90plus.ru/fullchain.pem;
 ssl_certificate_key /etc/letsencrypt/live/90plus.ru/privkey.pem;
 ssl_protocols TLSv1.2 TLSv1.3;
 root /var/www/football90/current;
 index index.html;
 server_tokens off;
 # Keep out of search until canonical URLs and the migration are finalized.
 add_header X-Robots-Tag "noindex, nofollow" always;
 add_header X-Content-Type-Options nosniff always;
 add_header Referrer-Policy strict-origin-when-cross-origin always;
 location ~ (^|/)\. { return 404; }
 location ~ ^/(admin|api|auto|node_modules)(/|$) { return 404; }
 location ~ \.(mjs|env|bak|sh)$ { return 404; }
 location / { try_files $uri $uri/ =404; }
 access_log off;
 error_log /var/log/nginx/football90-error.log warn;
}
NGINX
if [ -f /etc/nginx/snippets/football90-admin.conf ]; then /opt/football90-node/bin/node /home/football90/site/auto/enable-web-admin.mjs; fi
nginx -t
systemctl reload nginx
install -d -m 755 /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nnginx -t && systemctl reload nginx\n' > /etc/letsencrypt/renewal-hooks/deploy/football90-reload.sh
chmod 755 /etc/letsencrypt/renewal-hooks/deploy/football90-reload.sh
systemctl enable --now certbot.timer
trap - ERR
curl --fail --silent --output /dev/null --write-out 'HTTPS %{http_code}\n' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/
echo 'HTTPS подключён. Осталось проверить доступ извне и завершить перенос поисковых адресов.'
