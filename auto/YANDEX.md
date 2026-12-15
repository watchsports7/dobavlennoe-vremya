# Яндекс на Selectel

Секретный файл `/home/football90/.config/football90/yandex.env` вне репозитория,
права 600, каталог 700:

```text
YANDEX_API_KEY=<секретный ключ>
AI_PROVIDER=yandex
YANDEX_FOLDER_ID=<идентификатор каталога>
YANDEX_MODEL=yandexgpt/latest
```

В Linux под пользователем football90:

```bash
cd ~/site
export PATH="/opt/football90-node/bin:$PATH"
node --env-file=/home/football90/.config/football90/yandex.env auto/check-yandex.mjs
```

Проверка платная, короткая, не изменяет ленту. Полный сбор:

```bash
node --env-file=/home/football90/.config/football90/yandex.env auto/report.mjs
```

Переключение задаётся окружением; GitHub Actions без AI_PROVIDER продолжает
использовать прежнего провайдера. Не запускайте два издателя одновременно.
До переноса расписания проверьте реальный API, баланс и успешную публикацию.
Установка расписания и обновление результатов браузером — отдельные шаги.
Ключи не добавлять в Git. API: https://aistudio.yandex.ru/ru/docs/ai-studio/text-generation/api-ref/TextGeneration/completion

## Публикация на Selectel

Под пользователем football90: `bash auto/selectel-run.sh`.
Скрипт сохраняет только данные и медиа, обновляется из main и публикует
через SSH deploy key. Незавершённые изменения сохраняет перед синхронизацией,
при конфликте rebase останавливается без удаления данных. Посторонние правки
останавливают запуск. flock запрещает два местных одновременных запуска.
Сбор ограничен 15 минутами, сбор результатов — 8 минутами.

До включения расписания: проверить ручную публикацию, установить Chromium
(`npx playwright install chromium` от football90; системные зависимости
`/opt/football90-node/bin/node /home/football90/site/node_modules/playwright/cli.js install-deps chromium`
от root), отключить workflow «Автоновости» в GitHub и резервный диспетчер.
Два независимых издателя не должны работать одновременно.

Для cron пользователя football90, каждые полчаса (минуты не зависят от часового пояса):

```cron
11,41 * * * * /bin/bash /home/football90/site/auto/selectel-run.sh >> /home/football90/.local/state/football90/cron.log 2>&1
```

Лог находится вне сайта. Ротацию логов следует настроить отдельно.

## Редактор на сервере

После обновления main от root: `bash /home/football90/site/auto/install-editor.sh`.
Служба football90-editor работает от football90 и слушает только 127.0.0.1:5180.
Не открывайте порт 5180 в публичную сеть. У службы нет необходимости читать API-ключи.
Доступ администратора: на своём компьютере выполнить
`ssh -N -L 5180:127.0.0.1:5180 root@<IP сервера>` и открыть
http://localhost:5180/admin/ (или кнопку «Админ» на сайте).
Авторизация выполняется SSH, соединение шифруется; локальный HTTP остаётся внутри туннеля.
Настройку существующего SSH на сервере установщик не меняет.

Сохранение под общей блокировкой с ботом проверяет ревизию ленты, записывает резервную
копию, делает коммит и отправляет main в GitHub. При изменении ленты после открытия
формы возвращается 409; скопируйте свои правки перед обновлением редактора.
Если сборщик занят, сохранение отклоняется без записи — попробуйте через несколько минут.
При недоступности GitHub сохранённые изменения остаются на сервере; не сбрасывайте Git.
Статус службы: `systemctl status football90-editor`; журнал:
`journalctl -u football90-editor -n 30 --no-pager` от root.
Установленное расписание работает при выключенном ПК. Проверка:
`crontab -l`, затем журнал и время свежего коммита в GitHub.
