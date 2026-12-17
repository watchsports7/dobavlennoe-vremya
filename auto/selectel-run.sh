#!/usr/bin/env bash
# Run as football90. Credentials and logs stay outside the public repository.
set -Eeuo pipefail
export PATH="/opt/football90-node/bin:/usr/local/bin:/usr/bin:/bin"
export GIT_TERMINAL_PROMPT=0
export GIT_SSH_COMMAND='ssh -o BatchMode=yes -o ConnectTimeout=20'
cd /home/football90/site
mkdir -p /home/football90/.local/state/football90
exec 9>/home/football90/.local/state/football90/run.lock
if ! flock -n 9; then echo 'Сбор уже работает; пропуск.'; exit 0; fi
trap 'echo "Сбой на строке $LINENO. Изменения сохранены; проверьте журнал."' ERR
env_file=/home/football90/.config/football90/yandex.env
test -s "$env_file"
node -e 'const c=require("./auto/config.json");process.exit(c.enabled?0:10)' || {
 code=$?; if [ "$code" = 10 ]; then echo 'Бот выключен в настройках.'; exit 0; fi; exit "$code";
}
generated=(article-links.js auto/article-urls.json articles.js tables.js auto/seen.json auto/results.json auto/status.json auto/config.json auto/article-archive.json auto/editorial-queue.json news sections teams guides insights digest sitemap.xml)
save_generated() {
 git add -A -- "${generated[@]}"
 for dir in assets/img assets/news assets/video; do
  if [ -d "$dir" ]; then git add -A -- "$dir"; fi
 done
 if ! git diff --cached --quiet; then
  git commit -m "Автоновости Selectel: $(date -u +'%Y-%m-%d %H:%M') UTC"
 fi
}
# Preserve generated work after a network outage before synchronizing.
save_generated
if [ -n "$(git status --porcelain)" ]; then
 echo 'В проекте есть посторонние изменения. Сбор остановлен для проверки.'; exit 1
fi
git pull --rebase origin main
# Re-read the owner's switch after pulling the latest configuration.
if ! node -e 'process.exit(require("./auto/config.json").enabled?0:1)'; then
 echo 'Бот выключен в настройках.'; exit 0
fi
if [ "$(node auto/results-due.mjs)" = needed=true ]; then
 if node --input-type=module -e 'import {chromium} from "playwright"; import fs from "node:fs"; process.exit(fs.existsSync(chromium.executablePath())?0:1)'; then
  timeout 8m node auto/collect-results.mjs || echo 'Результаты не обновлены; продолжаем сбор новостей.'
 else
  echo 'Браузер ещё не установлен: сохраняем имеющиеся результаты матчей.'
 fi
fi
result=0
timeout 15m node --env-file="$env_file" auto/report.mjs || result=$?
node auto/build-pages.mjs
save_generated
git pull --rebase origin main
git push origin main
node auto/publish-public.mjs
echo "Публикация завершена. Код сборщика: $result"
exit "$result"
