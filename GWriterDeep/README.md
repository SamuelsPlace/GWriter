# GWriterDeep (Google Apps Script)

Отдельный модуль на Google Apps Script (`DocumentApp`) для глубокого форматирования документов, оформления диалогов и генерации списка литературы. Вынесен из Chrome-расширения **GWriter**, чтобы не зависеть от DOM/Closure-меню Google Docs.

## Состав
- `Code.gs` — серверная логика Google Apps Script (с поддержкой `getSelection()` и fallback на активную вкладку):
  - **Навигация**: дерево вкладок и заголовков `H1`–`H3` (`getStructure`, `focusHeading`), перенос глав через **Drag & Drop** (`moveSection`), управление уровнями заголовков (`setSelectionHeading`, `shiftHeadingLevel`) и экспорт активной вкладки / `Рукописи` в `.docx`, `.rtf`, `.txt` (`exportManuscript`), а также в **Markdown / Obsidian** (`.md` целиком, текущая глава и нарезанный `.zip` архив глав с `00 - Index.md` и опциональным YAML Frontmatter через `exportMarkdown`).
  - **Доктор**: комплексная уборка **Вылечить всё** (`doctorQuickClean`) и точечные команды (`doctorRemoveEmptyLines`, `doctorSoftBreaksToParagraphs`, `doctorCleanSpaces`, `doctorTypography`, `doctorCleanMarkdown`, `doctorResetBackgroundAndFont`) с сохранением форматирования, ссылок и заголовков.
  - **Настройки**:
    - 5 отраслевых пресетов (`manuscript`, `book`, `web`, `academic`, `screenplay`) с учётом локали RU/EN, настройкой шрифта, кегля, интервалов, красной строки, полей страницы и стилей заголовков (`H1`–`H3` / `Title` / `Subtitle`).
    - Конвертер диалогов (`formatDialogues`) для русской (`— Реплика`) и английской (`“Quote”`) систем.
    - Парсер и генератор библиографии (`collectSources`) по ГОСТ Р 7.0.5-2008, APA 7th и Chicago (ссылки, цитаты `[...]` / `(...)` и сноски документа).
    - Параметры экспорта **Markdown / Obsidian** (`00 - Index.md` и YAML Frontmatter, сохраняются в `PropertiesService` и `localStorage`).
- `Sidebar.html` — 3-вкладочная панель (`Навигация`, `Доктор`, `Настройки`) с поддержкой светлой/тёмной темы и RU/EN; открывается как перетаскиваемое плавающее окно (`showFloatingWindow` / `showModelessDialog`) или боковая панель (`showSidebar`).

## Установка для теста
1. Откройте документ Google Docs → **Расширения → Apps Script**.
2. Вставьте содержимое `Code.gs` в `Код.gs` (`Code.gs`).
3. Создайте HTML-файл `Sidebar` (`Sidebar.html`) и вставьте содержимое `Sidebar.html`.
4. Сохраните и перезагрузите документ — пункт появится в **Расширения → GWriterDeep** (`onInstall` / `createAddonMenu`).

> **Важно:** при сборке zip-архива Chrome-расширения **GWriter** для Chrome Web Store папку `GWriterDeep/` включать в архив не нужно.
