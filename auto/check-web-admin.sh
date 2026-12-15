#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
file=/etc/nginx/football90-editor.htpasswd
if [ ! -f "$file" ]; then echo 'Файл пароля отсутствует.'; exit 1; fi
IFS=: read -r username stored < "$file"
if [ "$username" != admin ]; then echo 'Логин в файле отличается от admin.'; exit 1; fi
if [[ "$stored" != '$6$'* ]]; then echo 'Неожиданный формат сохранённого пароля.'; exit 1; fi
IFS= read -r -s -p 'Введите текущий пароль админки для проверки: ' password; printf '\n'
salt=${stored#\$6\$}; salt=${salt%%\$*}
candidate=$(printf '%s\n' "$password" | openssl passwd -6 -salt "$salt" -stdin)
if [ "$candidate" = "$stored" ]; then echo 'PASSWORD_MATCH: пароль совпадает с сохранённым.'; else echo 'PASSWORD_MISMATCH: введённый пароль отличается от сохранённого.'; fi
unset stored candidate salt
auth=$(printf 'admin:%s' "$password" | base64 -w0)
unset password
# Send credentials through stdin, never in command arguments or output.
status=$(printf 'header = "Authorization: Basic %s"\n' "$auth" | curl --config - --silent --output /dev/null --write-out '%{http_code}' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/admin/)
unset auth
echo "AUTH_HTTP: $status"
backend=$(curl --silent --output /dev/null --write-out '%{http_code}' -H 'Host: localhost:5180' -H 'x-admin: 1' http://127.0.0.1:5180/api/data || true)
echo "BACKEND_HTTP: $backend"
echo 'Файл пароля:'
stat -c '%a %U:%G' "$file"
for log in /var/log/nginx/football90-error.log /var/log/nginx/error.log; do
 if [ -f "$log" ]; then
  if tail -n 10 "$log" | grep -qi 'crypt_r.*failed'; then echo 'NGINX: ошибка проверки хеша crypt_r.'; fi
  if tail -n 10 "$log" | grep -qi 'football90-editor.htpasswd.*Permission denied'; then echo 'NGINX: нет прав чтения файла пароля.'; fi
 fi
done
