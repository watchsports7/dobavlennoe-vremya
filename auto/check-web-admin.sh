#!/usr/bin/env bash
set -Eeuo pipefail
if [ "$(id -u)" != 0 ]; then echo 'Выполните от root.'; exit 1; fi
file=/home/football90/.config/football90/editor-password.hash
if [ ! -f "$file" ]; then echo 'Файл пароля отсутствует.'; exit 1; fi
IFS=: read -r username stored < "$file"
if [ "$username" != admin ]; then echo 'Логин в файле отличается от admin.'; exit 1; fi
if [[ "$stored" != '$6$'* ]]; then echo 'Неожиданный формат сохранённого пароля.'; exit 1; fi
IFS= read -r -s -p 'Введите текущий пароль админки для проверки: ' password; printf '\n'
salt=${stored#\$6\$}; salt=${salt%%\$*}
candidate=$(printf '%s\n' "$password" | openssl passwd -6 -salt "$salt" -stdin)
if [ "$candidate" = "$stored" ]; then echo 'PASSWORD_MATCH: пароль совпадает с сохранённым.'; else echo 'PASSWORD_MISMATCH: введённый пароль отличается от сохранённого.'; fi
unset stored candidate salt
reply=$(printf '%s' "$password" | /opt/football90-node/bin/node -e 'const fs=require("fs");process.stdout.write(JSON.stringify({username:"admin",password:fs.readFileSync(0,"utf8")}))' | curl --silent --include --request POST -H 'x-admin: 1' -H 'content-type: application/json' -H 'Origin: https://90plus.ru' --data-binary @- --write-out '\nF90_STATUS:%{http_code}\n' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/api/login)
unset password
status=$(printf '%s\n' "$reply" | sed -n 's/^F90_STATUS://p')
echo "LOGIN_HTTP: $status"
if printf '%s' "$reply" | grep -q '"error"[[:space:]]*:[[:space:]]*"forbidden"'; then echo 'LOGIN_GUARD: приложение отклонило заголовки запроса.'; fi
if printf '%s' "$reply" | grep -q 'invalid credentials'; then echo 'LOGIN_CREDENTIALS: Приложение отклонило учётные данные.'; fi
cookie=$(printf '%s\n' "$reply" | sed -n 's/^[Ss]et-[Cc]ookie: \(f90_admin=[^;]*\).*/\1/p')
unset reply
if [ -n "$cookie" ]; then
 echo 'SESSION_COOKIE: получена.'
 status=$(printf 'header = "Cookie: %s"\n' "$cookie" | curl --config - --silent --output /dev/null --write-out '%{http_code}' --resolve 90plus.ru:443:127.0.0.1 https://90plus.ru/admin/)
 echo "AUTH_HTTP: $status"
else
 echo 'SESSION_COOKIE: отсутствует.'
fi
unset cookie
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
