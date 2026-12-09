# GWriterDeep (Google Apps Script)

Отдельный модуль на Google Apps Script (`DocumentApp`) для глубокого форматирования документов, оформления диалогов и генерации списка литературы. Вынесен из Chrome-расширения **GWriter**, чтобы не зависеть от DOM/Closure-меню Google Docs.

## Состав
- `Code.gs` — серверная логика Google Apps Script:
  - 5 отраслевых пресетов (`manuscript`, `book`, `web`, `academic`, `screenplay`) с учётом локали RU/EN, настройкой шрифта, кегля, интервалов, красной строки и полей страницы без изменения заголовков (`Heading 1–6`).
  - Конвертер диалогов (`formatDialogues`) для русской (`— Реплика`) и английской (`“Quote”`) систем.
  - Парсер и генератор библиографии (`collectSources`) по ГОСТ Р 7.0.5-2008, APA 7th и Chicago (ссылки, цитаты `[...]` / `(...)` и сноски документа).
- `Sidebar.html` — боковая панель интерфейса для `DocumentApp.getUi().showSidebar(...)`.

## Установка для теста
1. Откройте документ Google Docs → **Расширения → Apps Script**.
2. Вставьте содержимое `Code.gs` в `Код.gs` (`Code.gs`).
3. Создайте HTML-файл `Sidebar` (`Sidebar.html`) и вставьте содержимое `Sidebar.html`.
4. Сохраните и перезагрузите документ — появится меню **GWriterDeep**.

> **Важно:** при сборке zip-архива Chrome-расширения **GWriter** для Chrome Web Store папку `GWriterDeep/` включать в архив не нужно.
