# Добавленное время

Футбольные новости в вертикальной ленте. Чистый HTML, CSS и JS, сборка не нужна.

## Как вести ленту

1. Запустите `node server.mjs` в этой папке (нужен Node.js).
2. Откройте редактор: http://localhost:5180/admin/
3. Добавляйте и правьте карточки, загружайте фото, нажмите «Сохранить на сайт».
4. Сайт: http://localhost:5180/

Редактор записывает файл `articles.js` и фото в `assets/img`. Копия предыдущей версии лежит в `articles.backup.js`.

Видео: положите `.mp4` в `assets/video` и укажите путь в карточке типа «Видео».

## Публикация на GitHub Pages

1. Создайте на github.com новый пустой репозиторий (например, `dobavlennoe-vremya`).
2. В папке сайта выполните:

```powershell
git init
git add .
git commit -m "Сайт Добавленное время"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/dobavlennoe-vremya.git
git push -u origin main
```

3. В репозитории откройте Settings → Pages, выберите ветку `main` и папку `/ (root)`.
4. Через минуту сайт откроется по адресу `https://ВАШ_ЛОГИН.github.io/dobavlennoe-vremya/`.

Файлы `server.mjs`, `admin/` и `articles.backup.js` в `.gitignore`, на сайт они не попадут. Чтобы обновить опубликованный сайт: сохраните ленту в редакторе, затем `git add .`, `git commit`, `git push`.

## Перед публикацией

- Демо-новости вымышлены. Удалите их («Очистить ленту») и снимите галку «Показывать значок ДЕМО».
- Фото из Wikimedia Commons временные. Список авторов лежит в `credits.html` и появляется автоматически.
