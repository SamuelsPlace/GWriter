# ✒️ GWriter — Focus Mode for Google Docs

*[🇷🇺 Читать на русском](#-gwriter--фокус-режим-для-google-docs)*

A lightweight browser extension that turns standard Google Docs into a calm, distraction-free writing tool. No servers, no subscriptions, no analytics, and no visual clutter—just you, your text, and your manuscript structure.

> 🌐 **[Project Website](https://SamuelsPlace.github.io/GWriter/)** · 🔒 **[Privacy Policy](https://SamuelsPlace.github.io/GWriter/privacy.html)**

---

## What's Inside This Repository

The project is split into two independent parts built for different jobs:

* **`/extension`** — the main Chrome extension (Manifest V3). Handles the fast UI, Focus Mode, local dark theme, mechanical typewriter sounds, and navigation across native tabs and headings.
* **`/gwriterdeep`** — an advanced layout module built on Google Apps Script. Takes care of everything extension CSS can't reach: custom page margins, paragraph indents, presets for fiction/web/academic writing, and deep document structure via the Docs API.

---

## How to Use GWriter & What It Does

* **Focus Mode (`Focus` / `Alt+Shift+F`)** — Click the **“Focus”** button on the extension panel on the right (if it's collapsed, click the edge tab). Toolbars and UI noise disappear. To exit Focus Mode, click **“Exit”** or press `Esc`.
* **Quick Structure (`+H1`, `+H2`, `+H3`)** — Create subheadings in one click right from the panel. They show up immediately inside the extension's tab tree.
* **Live Stats** — In Focus Mode, you get a quick word or character count for your active tab by default. Click the **Stats** counter to cycle between words, characters, or hide it completely. Click again to bring it back.
* **Selection Stats** — Highlight any passage in Focus Mode to immediately see the word or character count for that specific selection.
* **Local Dark & Light Theme** — Switch themes on the fly right from the Focus HUD. Dark mode works locally in your browser without changing document colors for collaborators.
* **Typewriter Scrolling & Live Sound** — Keeps your active line centered vertically on the screen with optional mechanical key clicks and carriage bell.
* **Manuscript Navigation** — Instant access to your document's structure via native tabs and headings.

---

## Installation

### 1. GWriter (Chrome Extension)
* **From Chrome Web Store:** *(link coming right after store review)*
* **Locally from source (30 seconds):**
  1. Download the repository (`Code → Download ZIP`) and extract the archive.
  2. Open `chrome://extensions/` in your browser.
  3. Enable **Developer mode** (toggle in the top-right corner).
  4. Click **Load unpacked** and select the folder containing `manifest.json`.

### 2. GWriterDeep (Google Apps Script)
1. Open your document in Google Docs.
2. Go to the top menu: **Extensions → Apps Script**.
3. Copy the code from the `gwriterdeep` folder into the script editor and save (`Ctrl+S` / `Cmd+S`).
4. Reload the document tab—the `GWriterDeep` menu will appear in the toolbar.

---

## Privacy & License

* **Local-only:** The extension never sends your manuscripts to external servers, requires no sign-up, and collects zero telemetry. All settings (theme, sounds, panel state) stay strictly inside your browser's local `chrome.storage`.
* **Open source:** Free to use, fork, and adapt to your own writing workflow.

---
---

# ✒️ GWriter — Фокус-режим для Google Docs

*[🇬🇧 Read in English](#-gwriter--focus-mode-for-google-docs)*

Лёгкое расширение для браузера, которое превращает стандартные Google Документы в спокойный и удобный писательский инструмент. Никаких серверов, подписок, аналитики и визуального шума — только вы, текст и структура рукописи.

> 🌐 **[Сайт проекта](https://SamuelsPlace.github.io/GWriter/)** · 🔒 **[Политика конфиденциальности](https://SamuelsPlace.github.io/GWriter/privacy.html)**

---

## Что внутри репозитория

Проект разделён на две независимые части под разные задачи:

* **`/extension`** — основное Chrome-расширение (Manifest V3). Отвечает за быстрый интерфейс, режим фокуса, локальную тёмную тему, звук пишущей машинки и навигацию по вкладкам и заголовкам.
* **`/gwriterdeep`** — модуль глубокой вёрстки на базе Google Apps Script. Берёт на себя то, до чего не дотягиваются CSS-стили расширения: тонкую настройку полей страницы, отступов, пресетов под прозу/веб/академические тексты и работу со структурой документа на уровне API.

---

## Как пользоваться и что умеет GWriter

* **Режим фокуса (`Focus` / `Alt+Shift+F`)** — нажмите на кнопку **“Focus”** на панели расширения справа (если панель свёрнута, нажмите на язычок сбоку). Лишние тулбары и меню исчезнут. Чтобы вернуться обратно, нажмите **“Выйти”** или клавишу `Esc`.
* **Быстрая структура (`+H1`, `+H2`, `+H3`)** — создавайте подзаголовки в один клик прямо с панели. Они мгновенно подтягиваются в дерево вкладок внутри расширения.
* **Живая статистика** — в режиме фокусировки по умолчанию отображается счётчик слов или знаков активной вкладки. Нажмите на блок **«Статистика»**, чтобы переключать режим подсчёта (слова / символы / скрыть). Повторный клик вернёт счётчик на место.
* **Статистика выделенного фрагмента** — выделите любой кусок текста в режиме фокуса, чтобы сразу увидеть точное количество слов или символов именно в этом абзаце.
* **Локальная тёмная и светлая тема** — переключайте оформление листа на лету прямо из панели фокуса. Затемнение работает только в вашем браузере и не ломает цвета документа для соавторов.
* **Пишущая машинка и живой звук** — удерживает активную строку по центру экрана и добавляет мягкий механический отклик клавиш при наборе текста.
* **Навигация по рукописи** — быстрый доступ к структуре большого документа через нативные вкладки и заголовки.

---

## Установка

### 1. GWriter (Chrome-расширение)
* **Из Chrome Web Store:** *(ссылка появится сразу после прохождения модерации)*
* **Локально из исходников (за 30 секунд):**
  1. Скачайте репозиторий (`Code → Download ZIP`) и распакуйте архив.
  2. Откройте в браузере страницу `chrome://extensions/`.
  3. Включите **«Режим разработчика»** (переключатель в правом верхнем углу).
  4. Нажмите **«Загрузить распакованное расширение»** и укажите папку с `manifest.json`.

### 2. GWriterDeep (Google Apps Script)
1. Откройте нужный документ в Google Docs.
2. Перейдите в верхнем меню: **Расширения → Apps Script**.
3. Скопируйте код из папки `gwriterdeep` в редактор скриптов и сохраните проект (`Ctrl+S` / `Cmd+S`).
4. Обновите страницу с документом — в меню появится панель инструментов `GWriterDeep`.

---

## Приватность и лицензия

* **Локальная работа:** расширение не отправляет тексты рукописей на внешние серверы, не требует регистрации и не собирает телеметрию. Все настройки (тема, звук, состояние панели) хранятся исключительно в локальном `chrome.storage` вашего браузера.
* **Открытый код:** проект распространяется свободно — можно форкать, фыркать, допиливать под свои писательские привычки и использовать без ограничений.
