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
