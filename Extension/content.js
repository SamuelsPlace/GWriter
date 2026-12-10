(() => {
  const pathMatch = location.pathname.match(/^(\/document(?:\/u\/\d+)?)\/d\/([a-zA-Z0-9_-]+)/);
  if (!pathMatch) return;
  const docId = pathMatch[2];
  const STORAGE_KEY = `rukopis_${docId}`;
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

  // Локализация через chrome.i18n + встроенный фолбэк
  const FALLBACK_I18N = {
    ru: {
      collapsePanel: 'Свернуть панель',
      expandPanel: 'Развернуть панель',
      collapseTabTitle: 'Свернуть / развернуть вкладку',
      refreshTreeTitle: 'Обновить структуру и подсчёт слов',
      addTabBtn: '+ Вкладка',
      addH1Btn: '+ H1',
      addH2Btn: '+ H2',
      addH3Btn: '+ H3',
      initStructureBtn: '✨ Подхватить текст',
      initStructureTitle: 'Переименовать «Вкладка 1» в «Рукопись»',
      folderManuscript: 'Рукопись',
      exportTitle: 'Экспорт (Чистовик)',
      exportHint: 'Скачивает вкладку «Рукопись» через меню Google Docs.',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportTxt: '.txt',
      exportMd: '.md',
      hudTheme: 'Тема',
      hudTypewriter: 'Машинка',
      hudSound: 'Звук',
      hudSoundTitle: 'Звук клавиш',
      hudExit: 'Выход (Esc)',
      focusStatsWords: 'Статистика: $1 слов',
      focusStatsChars: 'Статистика: $1 символов',
      focusStatsSelectionWords: 'Статистика: $1 слов (выделено)',
      focusStatsSelectionChars: 'Статистика: $1 символов (выделено)',
      focusStatsTitle: 'Клик: слова / символы / скрыть',
      statusReady: 'Готово',
      wordsShort: '$1 сл.',
      wordsTotalTitle: 'Слов в активной вкладке',
      statusClickDoc: 'Кликните в текст документа',
      statusStructureReady: 'Структура уже настроена',
      statusExporting: 'Собираем чистовик...',
      statusTabAdded: 'Новая вкладка добавлена',
      statusAddTabNotFound: 'Кнопка добавления вкладки не найдена',
      statusHeadingAdded: 'Заголовок H$1 добавлен',
      statusTabRenamed: 'Вкладка переименована в «$1»',
      statusNoDefaultTab: 'Пользовательские названия вкладок сохранены',
      statusEmptyTree: 'Вкладки или заголовки не найдены',
      statusExportStarted: 'Экспорт вкладки «$1» запущен',
      statusExportMenuNotFound: 'Не удалось открыть меню Файл → Скачать',
      statusExportError: 'Ошибка экспорта: $1'
    },
    en: {
      collapsePanel: 'Collapse panel',
      expandPanel: 'Expand panel',
      collapseTabTitle: 'Collapse / expand tab',
      refreshTreeTitle: 'Refresh structure and word count',
      addTabBtn: '+ Tab',
      addH1Btn: '+ H1',
      addH2Btn: '+ H2',
      addH3Btn: '+ H3',
      initStructureBtn: '✨ Sync Manuscript',
      initStructureTitle: 'Rename default “Tab 1” to “Manuscript”',
      folderManuscript: 'Manuscript',
      exportTitle: 'Export (Clean)',
      exportHint: 'Downloads the “Manuscript” tab via Google Docs menu.',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportTxt: '.txt',
      exportMd: '.md',
      hudTheme: 'Theme',
      hudTypewriter: 'Typewriter',
      hudSound: 'Sound',
      hudSoundTitle: 'Keystroke sounds',
      hudExit: 'Exit (Esc)',
      focusStatsWords: 'Stats: $1 words',
      focusStatsChars: 'Stats: $1 chars',
      focusStatsSelectionWords: 'Stats: $1 words (selected)',
      focusStatsSelectionChars: 'Stats: $1 chars (selected)',
      focusStatsTitle: 'Click to cycle: words / chars / hide',
      statusReady: 'Ready',
      wordsShort: '$1 w.',
      wordsTotalTitle: 'Words in active tab',
      statusClickDoc: 'Click inside the document first',
      statusStructureReady: 'Structure is already set up',
      statusExporting: 'Building clean copy...',
      statusTabAdded: 'New tab added',
      statusAddTabNotFound: 'Add tab button not found',
      statusHeadingAdded: 'Heading H$1 added',
      statusTabRenamed: 'Tab renamed to “$1”',
      statusNoDefaultTab: 'Custom tab names preserved',
      statusEmptyTree: 'No tabs or headings detected yet',
      statusExportStarted: 'Export started for “$1”',
      statusExportMenuNotFound: 'Could not open File → Download menu',
      statusExportError: 'Export error: $1'
    }
  };

  function getFallbackLang() {
    let uiLang = '';
    try {
      uiLang = chrome.i18n?.getUILanguage?.() || '';
    } catch {
      uiLang = '';
    }
    const lang = (uiLang || document.documentElement?.lang || navigator.language || 'en').toLowerCase();
    return lang.startsWith('ru') ? 'ru' : 'en';
  }

  function t(key, ...subs) {
    try {
      const args = subs.map(String);
      const msg = args.length
        ? chrome.i18n?.getMessage?.(key, args)
        : chrome.i18n?.getMessage?.(key);
      if (msg) return msg;
    } catch {
      // Fallback
    }
    const dict = FALLBACK_I18N[getFallbackLang()] || FALLBACK_I18N.en;
    let template = dict[key] || key;
    subs.forEach((val, idx) => {
      template = template.replace(new RegExp(`\\$${idx + 1}`, 'g'), String(val));
    });
    return template;
  }

  const FOLDER_MANUSCRIPT = t('folderManuscript');

  function isManuscriptName(name) {
    const l = String(name || '').trim().toLowerCase();
    return l === 'рукопись' || l === 'manuscript' || l === FOLDER_MANUSCRIPT.toLowerCase();
  }

  function isDefaultTabName(name) {
    const l = String(name || '').trim().toLowerCase();
    return /^вкладка\s*1$/i.test(l) || /^tab\s*1$/i.test(l);
  }

  // Централизованные селекторы Google Docs
  const SEL = {
    chrome: '#docs-chrome',
    scroller: '.kix-appview-editor',
    cursor: '.kix-cursor:not(.kix-cursor-other)',
    cursorFallback: '.kix-cursor',
    cursorCaret: '.kix-cursor-caret',
    iframe: '.docs-texteventtarget-iframe',
    leftSidebar: '.left-sidebar-container, .navigation-widget',
    showTabsBtn: '[aria-label*="Показать вкладки"], [aria-label*="Show tabs"], [aria-label*="Показать структуру"], [aria-label*="Show document outline"], .left-sidebar-container-collapsed',
    addTabBtn: '[aria-label*="Добавить вкладку"], [aria-label*="Add tab"], [data-tooltip*="Добавить вкладку"], [data-tooltip*="Add tab"]',
    tabItem: '.chapter-item, .docs-chapter-item, [role="treeitem"][data-tab-id], .navigation-widget [role="treeitem"][aria-level="1"]',
    tabMenuBtn: '.chapter-item-menu-button, [aria-label*="Параметры вкладки"], [aria-label*="Tab options"], [aria-label*="Ещё"], [aria-label*="More"]',
    outlineContainer: '.navigation-widget-content, .left-sidebar-container, .docs-outline-container',
    outlineItem: '.navigation-item-content',
    fileMenu: '#docs-file-menu',
    menuItem: '.goog-menuitem-content, [role="menuitemradio"], [role="menuitem"], [role="option"]',
    modalDialog: '.modal-dialog, [role="dialog"], .docs-findinput-container'
  };

  const state = {
    focusMode: false,
    darkTheme: true,
    typewriter: true,
    typewriterSound: true,
    focusStatsMode: 'words', // 'words' | 'chars' | 'hidden'
    sidebarCollapsed: false,
    collapsedTabs: {}
  };

  let typewriterObserver = null;
  let outlineObserver = null;
  let wordCountTimer = null;
  let selectionStatsTimer = null;
  let totalManuscriptWords = 0;
  let totalManuscriptChars = 0;
  let activeTabHasDomText = false;
  let isProbingStats = false;
  let lastStatsProbedTab = '';
  let lastTypedWasWordChar = false;
  let lastTreeSignature = '';
  const tabHeadingsCache = new Map();
  let windowFullscreenActivated = false;
  let audioCtx = null;
  let strikeVariant = 0;
  let isMouseSelecting = false;
  const boundIframeWindows = new WeakSet();
  const handledEvents = new WeakSet();

  // === Безопасная обёртка для chrome.* ===
  function safeStorageGet(key, cb) {
    try {
      chrome.storage.local.get([key], (res) => {
        if (!chrome.runtime?.lastError) cb(res);
      });
    } catch {
      cb({});
    }
  }

  function saveState() {
    try {
      chrome.storage.local.set({
        [STORAGE_KEY]: {
          darkTheme: state.darkTheme,
          typewriter: state.typewriter,
          typewriterSound: state.typewriterSound,
          focusStatsMode: state.focusStatsMode,
          sidebarCollapsed: state.sidebarCollapsed,
          collapsedTabs: state.collapsedTabs
        }
      });
    } catch {
      // Extension context invalidated после обновления — игнорируем
    }
  }

  // === Инициализация ===
  if (!chrome?.runtime?.id) return;

  safeStorageGet(STORAGE_KEY, (res) => {
    if (res && res[STORAGE_KEY]) {
      Object.assign(state, res[STORAGE_KEY]);
    }
    initUI();
    attachIframeListeners();
    observeOutline();
    syncScenesTree();
    refreshWordCounts();
    watchLateDocsMount();
  });

  function setStatus(msg) {
    const el = document.getElementById('rk-status');
    if (el) {
      el.textContent = msg;
      el.title = msg;
    }
  }

  function toggleSidebarCollapsed() {
    const sidebar = document.getElementById('rukopis-sidebar');
    const edgeToggle = document.getElementById('rukopis-sidebar-toggle');
    if (!sidebar) return;

    state.sidebarCollapsed = !state.sidebarCollapsed;
    sidebar.classList.toggle('collapsed', state.sidebarCollapsed);
    if (edgeToggle) {
      edgeToggle.textContent = state.sidebarCollapsed ? '«' : '»';
      edgeToggle.title = state.sidebarCollapsed ? t('expandPanel') : t('collapsePanel');
    }
    saveState();
  }

  // === Построение UI ===
  function initUI() {
    if (document.getElementById('rukopis-sidebar')) return;

    const sidebar = document.createElement('aside');
    sidebar.id = 'rukopis-sidebar';
    if (state.sidebarCollapsed) sidebar.classList.add('collapsed');
    sidebar.innerHTML = `
      <button id="rukopis-sidebar-toggle" title="${state.sidebarCollapsed ? t('expandPanel') : t('collapsePanel')}">${state.sidebarCollapsed ? '«' : '»'}</button>
      <div class="rukopis-header">
        <span>✒️ GWriter</span>
        <div class="rukopis-header-actions">
          <button class="rukopis-btn" id="rk-toggle-focus" title="Alt+Shift+F" style="flex:0; white-space:nowrap;">Focus</button>
        </div>
      </div>

      <div id="rk-panel-main" class="rk-panel active">
        <div class="rukopis-actions">
          <button class="rukopis-btn" id="rk-refresh-tree" title="${t('refreshTreeTitle')}" style="flex:0;">↻</button>
          <button class="rukopis-btn" id="rk-add-tab">${t('addTabBtn')}</button>
          <button class="rukopis-btn" id="rk-add-h1">${t('addH1Btn')}</button>
          <button class="rukopis-btn" id="rk-add-h2">${t('addH2Btn')}</button>
          <button class="rukopis-btn" id="rk-add-h3">${t('addH3Btn')}</button>
        </div>

        <button class="rukopis-btn rukopis-btn-full" id="rk-init-structure" title="${t('initStructureTitle')}">${t('initStructureBtn')}</button>

        <div class="rukopis-tree" id="rk-tree"></div>

        <div class="rk-section">
          <p class="rk-section-title">${t('exportTitle')}</p>
          <p class="rk-hint">${t('exportHint')}</p>
          <div class="rk-export-row">
            <button class="rukopis-btn" id="rk-export-docx">${t('exportDocx')}</button>
            <button class="rukopis-btn" id="rk-export-rtf">${t('exportRtf')}</button>
            <button class="rukopis-btn" id="rk-export-txt">${t('exportTxt')}</button>
            <button class="rukopis-btn" id="rk-export-md">${t('exportMd')}</button>
          </div>
        </div>
      </div>

      <div class="rk-footer-status">
        <span id="rk-status">${t('statusReady')}</span>
        <span id="rk-word-total" title="${t('wordsTotalTitle')}"></span>
      </div>
    `;
    document.body.appendChild(sidebar);

    const hudWrap = document.createElement('div');
    hudWrap.id = 'rukopis-focus-hud-wrap';
    hudWrap.innerHTML = `
      <div id="rukopis-focus-stats" title="${t('focusStatsTitle')}"></div>
      <div id="rukopis-focus-hud">
        <button id="rk-theme" class="${state.darkTheme ? 'active' : ''}">${t('hudTheme')}</button>
        <button id="rk-typewriter" class="${state.typewriter ? 'active' : ''}">${t('hudTypewriter')}</button>
        <button id="rk-sound" class="${state.typewriterSound ? 'active' : ''}" title="${t('hudSoundTitle')}">${t('hudSound')}</button>
        <button id="rk-exit-focus">${t('hudExit')}</button>
      </div>
    `;
    document.body.appendChild(hudWrap);

    const focusHeadings = document.createElement('div');
    focusHeadings.id = 'rukopis-focus-headings';
    const shortcutMod = isMac ? 'Cmd+Option' : 'Ctrl+Alt';
    focusHeadings.innerHTML = `
      <button type="button" id="rk-focus-h1" title="${shortcutMod}+1">+H1</button>
      <button type="button" id="rk-focus-h2" title="${shortcutMod}+2">+H2</button>
      <button type="button" id="rk-focus-h3" title="${shortcutMod}+3">+H3</button>
    `;
    document.body.appendChild(focusHeadings);

    [1, 2, 3].forEach((level) => {
      const btn = document.getElementById(`rk-focus-h${level}`);
      if (!btn) return;
      btn.onmousedown = (e) => e.preventDefault();
      btn.onclick = () => addNativeHeading(level);
    });

    const statsEl = document.getElementById('rukopis-focus-stats');
    if (statsEl) {
      statsEl.onmousedown = (e) => e.preventDefault();
      statsEl.onclick = () => {
        const order = ['words', 'chars', 'hidden'];
        const idx = order.indexOf(state.focusStatsMode);
        state.focusStatsMode = order[(idx + 1) % order.length];
        saveState();
        updateFocusStatsDisplay();
      };
    }

    // Кнопки сайдбара
    document.getElementById('rukopis-sidebar-toggle').onclick = toggleSidebarCollapsed;
    document.getElementById('rk-toggle-focus').onclick = toggleFocusMode;
    document.getElementById('rk-exit-focus').onclick = () => setFocusMode(false);
    document.getElementById('rk-refresh-tree').onclick = () => {
      lastTreeSignature = '';
      lastStatsProbedTab = '';
      observeOutline();
      syncScenesTree();
      refreshWordCounts({ allowDialogProbe: true });
    };
    document.getElementById('rk-add-tab').onclick = addNativeTab;
    document.getElementById('rk-add-h1').onclick = () => addNativeHeading(1);
    document.getElementById('rk-add-h2').onclick = () => addNativeHeading(2);
    document.getElementById('rk-add-h3').onclick = () => addNativeHeading(3);
    document.getElementById('rk-init-structure').onclick = initStructure;

    // Экспорт
    document.getElementById('rk-export-docx').onclick = () => exportManuscript('docx');
    document.getElementById('rk-export-rtf').onclick = () => exportManuscript('rtf');
    document.getElementById('rk-export-txt').onclick = () => exportManuscript('txt');
    document.getElementById('rk-export-md').onclick = () => exportManuscript('md');

    // HUD
    document.getElementById('rk-theme').onclick = () => {
      state.darkTheme = !state.darkTheme;
      syncSettingControls();
      document.body.classList.toggle('rukopis-dark', state.focusMode && state.darkTheme);
      saveState();
    };

    document.getElementById('rk-typewriter').onclick = () => {
      state.typewriter = !state.typewriter;
      syncSettingControls();
      document.body.classList.toggle('rukopis-typewriter', state.focusMode && state.typewriter);
      if (state.typewriter && state.focusMode) startTypewriter();
      else stopTypewriter();
      triggerEditorRelayout();
      saveState();
    };

    document.getElementById('rk-sound').onclick = () => {
      state.typewriterSound = !state.typewriterSound;
      syncSettingControls();
      saveState();
    };

    // Слушатели только на window (основном и iframe) + дедупликация по WeakSet
    window.addEventListener('keydown', handleGlobalKeydown, true);
    window.addEventListener('keyup', handleGlobalKeyup, true);
    window.addEventListener('focusin', attachIframeListeners, true);
    window.addEventListener('mousedown', () => { isMouseSelecting = true; }, true);
    window.addEventListener('mouseup', () => {
      isMouseSelecting = false;
      scheduleSelectionStatsUpdate();
    }, true);
    window.addEventListener('pointerup', () => {
      isMouseSelecting = false;
      scheduleSelectionStatsUpdate();
    }, true);
    window.addEventListener('blur', () => { isMouseSelecting = false; });
    document.addEventListener('selectionchange', scheduleSelectionStatsUpdate);

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && state.focusMode && !windowFullscreenActivated) {
        setFocusMode(false, { skipFullscreen: true });
      } else if (document.fullscreenElement && state.focusMode) {
        triggerEditorRelayout();
      }
    });
  }

  // === Нативная структура (Вкладки + H1/H2/H3) ===

  function syncSettingControls() {
    const themeBtn = document.getElementById('rk-theme');
    const twBtn = document.getElementById('rk-typewriter');
    const sndBtn = document.getElementById('rk-sound');

    if (themeBtn) themeBtn.classList.toggle('active', state.darkTheme);
    if (twBtn) twBtn.classList.toggle('active', state.typewriter);
    if (sndBtn) sndBtn.classList.toggle('active', state.typewriterSound);
  }

  function isGoogleDocsDialogOpen() {
    const dialogs = document.querySelectorAll(`${SEL.modalDialog}, .goog-menu`);
    return Array.from(dialogs).some((el) => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && el.getAttribute('aria-hidden') !== 'true';
    });
  }

  function handleGlobalKeydown(e) {
    if (handledEvents.has(e)) return;
    handledEvents.add(e);

    if (e.altKey && e.shiftKey && e.code === 'KeyF') {
      e.preventDefault();
      e.stopPropagation();
      toggleFocusMode();
      return;
    }

    if (e.code === 'Escape' && state.focusMode) {
      if (isGoogleDocsDialogOpen()) return;
      e.preventDefault();
      e.stopPropagation();
      setFocusMode(false);
      return;
    }

    if (state.focusMode) {
      if (state.typewriter) {
        if (state.typewriterSound) {
          playTypewriterSound(e);
        }
        requestAnimationFrame(centerCursor);
      }
      trackLiveKeystrokeStats(e);
      scheduleSelectionStatsUpdate();
      scheduleDebouncedWordCount();
    } else if (!document.hidden) {
      scheduleDebouncedWordCount();
    }
  }

  function handleGlobalKeyup(e) {
    if (handledEvents.has(e)) return;
    handledEvents.add(e);

    if (e.code === 'Escape' && state.focusMode && !isGoogleDocsDialogOpen()) {
      e.preventDefault();
      e.stopPropagation();
      setFocusMode(false);
      return;
    }

    if (state.focusMode) {
      scheduleSelectionStatsUpdate();
    }
  }

  function attachIframeListeners() {
    const iframe = document.querySelector(SEL.iframe);
    if (!iframe) return;
    try {
      const win = iframe.contentWindow;
      if (win && !boundIframeWindows.has(win)) {
        win.addEventListener('keydown', handleGlobalKeydown, true);
        win.addEventListener('keyup', handleGlobalKeyup, true);
        win.addEventListener('paste', (e) => {
          if (!state.focusMode || activeTabHasDomText) return;
          const pasted = e.clipboardData?.getData('text/plain') || '';
          if (pasted) {
            totalManuscriptChars += pasted.length;
            totalManuscriptWords += countWordsInText(pasted);
            lastTypedWasWordChar = /\S$/.test(pasted);
            updateFocusStatsDisplay();
          }
        }, true);
        win.addEventListener('mouseup', () => {
          isMouseSelecting = false;
          scheduleSelectionStatsUpdate();
        }, true);
        win.addEventListener('pointerup', () => {
          isMouseSelecting = false;
          scheduleSelectionStatsUpdate();
        }, true);
        if (iframe.contentDocument) {
          iframe.contentDocument.addEventListener('selectionchange', scheduleSelectionStatsUpdate);
        }
        boundIframeWindows.add(win);
      }
    } catch {
      // Игнорируем, если iframe еще не готов
    }
  }

  // === Звуковая отдача пишущей машинки (Web Audio API) ===
  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function createNoiseBuffer(ctx, durationSec) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
    }
    return buffer;
  }

  function playMechanicalStrike(ctx, now, filterFreq, bodyFreq, gainLevel, duration) {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.6, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(gainLevel, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(bodyFreq, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + duration * 0.9);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(gainLevel * 0.65, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.9);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playCarriageBell(ctx, now) {
    playMechanicalStrike(ctx, now, 950, 120, 0.22, 0.045);
    [2180, 4360].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.015);

      const gain = ctx.createGain();
      const peak = idx === 0 ? 0.14 : 0.05;
      gain.gain.setValueAtTime(0.001, now + 0.015);
      gain.gain.linearRampToValueAtTime(peak, now + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.015);
      osc.stop(now + 0.5);
    });
  }

  function playTypewriterSound(e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const isTypingChar = e.key && e.key.length === 1 && e.code !== 'Space';
    const isSpecial = ['Enter', 'NumpadEnter', 'Space', 'Backspace', 'Delete'].includes(e.code);
    if (!isTypingChar && !isSpecial) return;

    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;

    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      playCarriageBell(ctx, now);
    } else if (e.code === 'Space') {
      playMechanicalStrike(ctx, now, 620 * jitter, 105 * jitter, 0.16, 0.032);
    } else if (e.code === 'Backspace' || e.code === 'Delete') {
      playMechanicalStrike(ctx, now, 1120 * jitter, 130 * jitter, 0.14, 0.024);
    } else {
      const profiles = [
        [2050, 160, 0.18, 0.022],
        [2420, 182, 0.16, 0.020],
        [1820, 146, 0.19, 0.024]
      ];
      strikeVariant = (strikeVariant + 1) % profiles.length;
      const [fFreq, bFreq, g, dur] = profiles[strikeVariant];
      playMechanicalStrike(ctx, now, fFreq * jitter, bFreq * jitter, g * (0.9 + Math.random() * 0.2), dur);
    }
  }

  // === Работа с документом ===
  function getEditorIframeTarget() {
    const iframe = document.querySelector(SEL.iframe);
    if (!iframe || !iframe.contentDocument) return null;
    iframe.focus();
    return {
      iframe,
      doc: iframe.contentDocument,
      target: iframe.contentDocument.activeElement || iframe.contentDocument.body
    };
  }

  function insertTextAtCursor(text) {
    const ctx = getEditorIframeTarget();
    if (!ctx) return false;
    const dt = new DataTransfer();
    dt.setData('text/plain', text);
    const pasteEvent = new ClipboardEvent('paste', {
      clipboardData: dt,
      bubbles: true,
      cancelable: true
    });
    ctx.target.dispatchEvent(pasteEvent);
    return true;
  }

  function dispatchHeadingShortcut(level) {
    const ctx = getEditorIframeTarget();
    if (!ctx) return false;
    const key = String(level);
    const init = {
      key,
      code: `Digit${key}`,
      keyCode: 48 + level,
      which: 48 + level,
      metaKey: isMac,
      ctrlKey: !isMac,
      altKey: true,
      bubbles: true,
      cancelable: true
    };
    const ok = ctx.target.dispatchEvent(new KeyboardEvent('keydown', init));
    ctx.target.dispatchEvent(new KeyboardEvent('keyup', init));
    return ok;
  }

  function pressEnterInEditor() {
    return insertTextAtCursor('\n');
  }

  function simulateClosureClick(el) {
    if (!el) return false;
    ['mouseover', 'mousedown', 'mouseup', 'click'].forEach((type) => {
      el.dispatchEvent(new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        view: window
      }));
    });
    return true;
  }

  async function applyHeadingStyle(level) {
    dispatchHeadingShortcut(level);
    focusEditorInput();
    return true;
  }

  // === Наблюдение за структурой и подсчёт слов ===
  function observeOutline() {
    const container = document.querySelector(SEL.outlineContainer);
    if (!container || outlineObserver) return false;
    outlineObserver = new MutationObserver(() => {
      if (document.hidden) return;
      syncScenesTree();
      scheduleDebouncedWordCount();
    });
    outlineObserver.observe(container, { childList: true, subtree: true, characterData: true });
    return true;
  }

  function watchLateDocsMount() {
    if (outlineObserver && document.querySelector(SEL.iframe)) return;

    let bootstrapTimer = null;
    const tryAttach = () => {
      attachIframeListeners();
      const attachedOutline = observeOutline();
      syncScenesTree();
      if (attachedOutline && document.querySelector(SEL.iframe)) {
        refreshWordCounts();
        return true;
      }
      return false;
    };

    const bodyObserver = new MutationObserver(() => {
      clearTimeout(bootstrapTimer);
      bootstrapTimer = setTimeout(() => {
        if (tryAttach()) {
          bodyObserver.disconnect();
        }
      }, 150);
    });

    if (document.body) {
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }

    setTimeout(() => {
      tryAttach();
    }, 1200);

    setTimeout(() => {
      tryAttach();
      bodyObserver.disconnect();
    }, 10000);
  }

  function scheduleDebouncedWordCount() {
    clearTimeout(wordCountTimer);
    const delay = state.focusMode ? 3500 : 25000;
    wordCountTimer = setTimeout(() => {
      if (!document.hidden) refreshWordCounts();
    }, delay);
  }

  function hasActiveDocsSelection() {
    const overlays = document.querySelectorAll('.kix-selection-overlay, .kix-canvas-tile-selection [style*="background"]');
    for (const el of overlays) {
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.height > 1) return true;
    }
    return false;
  }

  function readDocsSelectionViaCopyEvent(idoc) {
    if (!idoc || isProbingStats) return '';
    const target = idoc.activeElement || idoc.body;
    if (!target) return '';
    try {
      const dt = new DataTransfer();
      const copyEvt = new ClipboardEvent('copy', {
        clipboardData: dt,
        bubbles: true,
        cancelable: true
      });
      target.dispatchEvent(copyEvt);
      return (dt.getData('text/plain') || '').replace(/\u200B/g, '');
    } catch {
      return '';
    }
  }

  function getSelectedDocsText() {
    const winSel = window.getSelection()?.toString() || '';
    if (winSel.trim()) return winSel;

    const iframe = document.querySelector(SEL.iframe);
    const idoc = iframe?.contentDocument;
    if (idoc) {
      const iframeSel = idoc.getSelection()?.toString() || '';
      if (iframeSel.trim()) return iframeSel;

      const copiedSel = readDocsSelectionViaCopyEvent(idoc);
      if (copiedSel.trim()) return copiedSel;

      if (hasActiveDocsSelection()) {
        const target = idoc.activeElement || idoc.body;
        const txt = (target?.innerText || target?.textContent || '').replace(/\u200B/g, '');
        if (txt.trim()) return txt;
      }
    }
    return '';
  }

  function trackLiveKeystrokeStats(e) {
    if (activeTabHasDomText || isProbingStats) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      lastTypedWasWordChar = false;
      return;
    }
    if (e.code === 'Backspace' || e.code === 'Delete') {
      if (totalManuscriptChars > 0) totalManuscriptChars -= 1;
      lastTypedWasWordChar = false;
      return;
    }
    if (e.key && e.key.length === 1) {
      totalManuscriptChars += 1;
      if (/\s/.test(e.key)) {
        lastTypedWasWordChar = false;
      } else if (!lastTypedWasWordChar) {
        totalManuscriptWords += 1;
        lastTypedWasWordChar = true;
      }
    }
  }

  function scheduleSelectionStatsUpdate() {
    if (!state.focusMode) return;
    clearTimeout(selectionStatsTimer);
    selectionStatsTimer = setTimeout(updateFocusStatsDisplay, 80);
  }

  function updateFocusStatsDisplay() {
    const el = document.getElementById('rukopis-focus-stats');
    if (!el) return;

    const mode = state.focusStatsMode || 'words';
    el.classList.toggle('hidden-stats', mode === 'hidden');

    const selectedText = state.focusMode ? getSelectedDocsText() : '';
    const hasSelection = selectedText.trim().length > 0;
    const words = hasSelection ? countWordsInText(selectedText) : totalManuscriptWords;
    const chars = hasSelection ? selectedText.length : totalManuscriptChars;

    if (mode === 'chars') {
      el.textContent = hasSelection
        ? t('focusStatsSelectionChars', chars)
        : t('focusStatsChars', chars);
    } else {
      el.textContent = hasSelection
        ? t('focusStatsSelectionWords', words)
        : t('focusStatsWords', words);
    }
  }

  function countWordsInText(text) {
    return text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
  }

  function isVisibleElement(el) {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  async function ensureLeftTabsPanelOpen() {
    if (isVisibleElement(document.querySelector(SEL.addTabBtn))) return true;
    const showBtn = Array.from(document.querySelectorAll(SEL.showTabsBtn)).find(isVisibleElement);
    if (showBtn) {
      simulateClosureClick(showBtn);
      await sleep(220);
    }
    return isVisibleElement(document.querySelector(SEL.addTabBtn)) || Boolean(document.querySelector(SEL.tabItem));
  }

  function getTabLabelText(tabEl) {
    const labelEl = tabEl.querySelector('.chapter-item-label, .chapter-item-title, .navigation-item-content');
    const raw = labelEl ? labelEl.textContent : tabEl.getAttribute('aria-label') || tabEl.textContent;
    return String(raw || '').replace(/\s+/g, ' ').trim();
  }

  function detectHeadingLevel(node, hasTabs) {
    const cls = typeof node.className === 'string' ? node.className : '';
    const match = cls.match(/navigation-item-level-(\d+)/);
    if (match) return Math.min(3, Math.max(1, parseInt(match[1], 10) + 1));

    const treeItem = node.closest('[aria-level]');
    if (treeItem) {
      const ariaLevel = parseInt(treeItem.getAttribute('aria-level'), 10);
      if (!Number.isNaN(ariaLevel)) {
        const adjusted = hasTabs ? ariaLevel - 1 : ariaLevel;
        return Math.min(3, Math.max(1, adjusted));
      }
    }

    const pad = parseFloat(window.getComputedStyle(node).paddingLeft || '0');
    if (pad >= 28) return 3;
    if (pad >= 14) return 2;
    return 1;
  }

  let lastSelectedTabTitle = '';

  function isTabElementActive(el, root) {
    const targets = root && root !== el ? [el, root] : [el];
    return targets.some((target) => {
      if (!target) return false;
      if (
        target.getAttribute('aria-selected') === 'true' ||
        target.querySelector('[aria-selected="true"]') ||
        target.getAttribute('aria-current') === 'true' ||
        target.getAttribute('aria-current') === 'page' ||
        target.querySelector('[aria-current]') ||
        target.getAttribute('tabindex') === '0'
      ) {
        return true;
      }
      const cls = typeof target.className === 'string' ? target.className : '';
      if (/\b\S*(?:selected|active)\b/i.test(cls)) return true;
      return Boolean(target.querySelector('[class*="selected"], [class*="active"]'));
    });
  }

  function isOutlineNodeVisible(node) {
    if (!node || !node.isConnected) return false;
    if (node.closest('[aria-hidden="true"], [hidden]')) return false;
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function collectOwnedContainers(el, root) {
    const containers = [];
    [el, root].forEach((node) => {
      if (!node) return;
      ['aria-owns', 'aria-controls'].forEach((attr) => {
        const ids = (node.getAttribute(attr) || '').split(/\s+/).filter(Boolean);
        ids.forEach((id) => {
          const target = document.getElementById(id);
          if (target) containers.push(target);
        });
      });
      const tabId = node.getAttribute('data-tab-id');
      if (tabId) {
        document.querySelectorAll(`.navigation-widget-content[data-tab-id="${CSS.escape(tabId)}"], .docs-outline-container[data-tab-id="${CSS.escape(tabId)}"]`)
          .forEach((c) => containers.push(c));
      }
    });
    return containers;
  }

  function readNativeStructure() {
    const rawTabEls = Array.from(document.querySelectorAll(SEL.tabItem));
    const tabEls = rawTabEls.filter((el) => !rawTabEls.some((other) => other !== el && el.contains(other)));

    const tabs = tabEls
      .map((el, idx) => {
        let root = el;
        while (
          root.parentElement &&
          root.parentElement !== document.body &&
          !tabEls.some((other) => other !== el && root.parentElement.contains(other))
        ) {
          root = root.parentElement;
        }
        const title = getTabLabelText(el);
        const key = el.getAttribute('data-tab-id') || root.getAttribute('data-tab-id') || title;
        return {
          index: idx,
          key,
          el,
          root,
          ownedContainers: collectOwnedContainers(el, root),
          title,
          active: isTabElementActive(el, root),
          headings: []
        };
      })
      .filter((tItem) => tItem.title.length > 0);

    const hasTabs = tabs.length > 0;

    const rawHeadingNodes = Array.from(document.querySelectorAll(SEL.outlineItem)).filter((node) => {
      const isTabTitle = tabEls.some((te) => {
        if (te === node) return true;
        if (!te.contains(node)) return false;
        if (node.closest('.chapter-item-label, .chapter-item-title')) return true;
        const closestTreeItem = node.closest('[role="treeitem"]');
        return closestTreeItem === te && !node.closest('[role="group"]');
      });
      if (isTabTitle) return false;
      return node.textContent.replace(/\s+/g, ' ').trim().length > 0;
    });

    const toHeadingObj = (node) => ({
      el: node,
      title: node.textContent.replace(/\s+/g, ' ').trim(),
      level: detectHeadingLevel(node, hasTabs)
    });

    if (!hasTabs) {
      return { tabs: [], headings: rawHeadingNodes.map(toHeadingObj) };
    }

    // 1. Определение владельца по DOM-вложенности / aria-owns / aria-controls / data-tab-id
    let assignedByOwnership = false;
    const unassignedNodes = [];

    rawHeadingNodes.forEach((node) => {
      const owner = tabs.find(
        (t) => t.ownedContainers.some((c) => c.contains(node)) || t.root.contains(node)
      );
      if (owner) {
        owner.headings.push(toHeadingObj(node));
        assignedByOwnership = true;
      } else {
        unassignedNodes.push(node);
      }
    });

    // 2. Если заголовки идут вперемешку с вкладками в плоском DOM-дереве
    if (!assignedByOwnership && unassignedNodes.length > 0) {
      const interleaved = tabs.length > 1 && unassignedNodes.some(
        (node) => Boolean(tabs[1].el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)
      );

      if (interleaved) {
        unassignedNodes.forEach((node) => {
          let owner = null;
          for (const t of tabs) {
            if (t.el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) {
              owner = t;
            }
          }
          if (owner) owner.headings.push(toHeadingObj(node));
        });
        assignedByOwnership = true;
      }
    }

    // Определяем активную вкладку
    if (!tabs.some((x) => x.active) && lastSelectedTabTitle) {
      const matched = tabs.find((tItem) => tItem.title === lastSelectedTabTitle);
      if (matched) matched.active = true;
    }
    if (!tabs.some((x) => x.active) && tabs.length > 0) {
      tabs[0].active = true;
    }

    const activeTabObj = tabs.find((x) => x.active);
    if (activeTabObj) {
      if (lastSelectedTabTitle && lastSelectedTabTitle !== activeTabObj.title) {
        totalManuscriptWords = 0;
        totalManuscriptChars = 0;
        lastStatsProbedTab = '';
      }
      lastSelectedTabTitle = activeTabObj.title;
    }

    // 3. Внешние контейнеры структуры (.navigation-widget-content / .docs-outline-container)
    if (!assignedByOwnership && unassignedNodes.length > 0) {
      const externalContainers = Array.from(
        document.querySelectorAll('.navigation-widget-content, .docs-outline-container')
      ).filter((c) => !tabs.some((t) => t.root.contains(c)));

      if (externalContainers.length === tabs.length && tabs.length > 1) {
        unassignedNodes.forEach((node) => {
          const idx = externalContainers.findIndex((c) => c.contains(node));
          if (idx !== -1) tabs[idx].headings.push(toHeadingObj(node));
        });
      } else {
        const visibleNodes = unassignedNodes.filter(isOutlineNodeVisible);
        const targetNodes = visibleNodes.length > 0 ? visibleNodes : unassignedNodes;
        if (activeTabObj) {
          activeTabObj.headings.push(...targetNodes.map(toHeadingObj));
        }
      }
    }

    // Кэшируем заголовки каждой вкладки, чтобы неактивные вкладки сохраняли свои сцены
    tabs.forEach((tab) => {
      if (tab.headings.length > 0) {
        tabHeadingsCache.set(
          tab.key,
          tab.headings.map((h) => ({ ...h }))
        );
      } else if (tab.active) {
        tabHeadingsCache.set(tab.key, []);
      } else if (tabHeadingsCache.has(tab.key)) {
        tab.headings = tabHeadingsCache.get(tab.key).map((h) => ({ ...h }));
      }
    });

    return { tabs, headings: activeTabObj ? activeTabObj.headings : [] };
  }

  async function navigateToHeading(tab, heading) {
    if (heading.el && heading.el.isConnected) {
      simulateClosureClick(heading.el);
      focusEditorInput();
      return;
    }

    if (tab && tab.el && tab.el.isConnected) {
      lastSelectedTabTitle = tab.title;
      simulateClosureClick(tab.el);
      await sleep(280);
      lastTreeSignature = '';
      const structure = readNativeStructure();
      const refreshedTab = structure.tabs.find((t) => t.key === tab.key || t.title === tab.title);
      const match = (refreshedTab?.headings || []).find(
        (h) => h.title === heading.title && h.level === heading.level
      ) || (refreshedTab?.headings || []).find((h) => h.title === heading.title);
      if (match?.el?.isConnected) {
        simulateClosureClick(match.el);
      }
      syncScenesTree();
      refreshWordCounts();
      focusEditorInput();
    }
  }

  function syncScenesTree() {
    const treeEl = document.getElementById('rk-tree');
    if (!treeEl) return;

    const { tabs, headings } = readNativeStructure();
    const initBtn = document.getElementById('rk-init-structure');
    if (initBtn) {
      initBtn.style.display = tabs.some((tab) => isManuscriptName(tab.title)) ? 'none' : '';
    }

    const signature = JSON.stringify({
      tabs: tabs.map((x) => [
        x.key,
        x.title,
        x.active,
        Boolean(state.collapsedTabs?.[x.key]),
        x.headings.map((h) => [h.title, h.level])
      ]),
      headings: tabs.length === 0 ? headings.map((h) => [h.title, h.level]) : []
    });
    if (signature === lastTreeSignature) return;
    lastTreeSignature = signature;

    treeEl.innerHTML = '';

    if (tabs.length === 0 && headings.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'rk-empty-tree';
      empty.textContent = t('statusEmptyTree');
      treeEl.appendChild(empty);
      return;
    }

    const renderHeadingsList = (container, listItems, ownerTab) => {
      if (!listItems.length) return;
      const list = document.createElement('div');
      list.className = 'rk-headings-list';
      listItems.forEach((h) => {
        const item = document.createElement('div');
        item.className = `rk-heading-item rk-heading-h${h.level}`;
        item.textContent = h.title;
        item.title = h.title;
        item.onclick = () => navigateToHeading(ownerTab, h);
        list.appendChild(item);
      });
      container.appendChild(list);
    };

    if (tabs.length > 0) {
      if (!state.collapsedTabs || typeof state.collapsedTabs !== 'object') {
        state.collapsedTabs = {};
      }
      tabs.forEach((tab) => {
        const isCollapsed = Boolean(state.collapsedTabs[tab.key]);
        const group = document.createElement('div');
        group.className = 'rk-tab-group';

        const tabRow = document.createElement('div');
        tabRow.className = `rk-doc-tab ${tab.active ? 'active' : ''}`;
        tabRow.title = tab.title;

        const collapseBtn = document.createElement('button');
        collapseBtn.type = 'button';
        collapseBtn.className = 'rk-tab-collapse';
        collapseBtn.textContent = isCollapsed ? '▸' : '▾';
        collapseBtn.title = t('collapseTabTitle');
        collapseBtn.onclick = (e) => {
          e.stopPropagation();
          state.collapsedTabs[tab.key] = !isCollapsed;
          saveState();
          lastTreeSignature = '';
          syncScenesTree();
        };

        const titleSpan = document.createElement('span');
        titleSpan.className = 'rk-doc-tab-title';
        titleSpan.textContent = tab.title;

        tabRow.appendChild(collapseBtn);
        tabRow.appendChild(titleSpan);
        tabRow.onclick = () => {
          lastSelectedTabTitle = tab.title;
          lastStatsProbedTab = '';
          totalManuscriptWords = 0;
          totalManuscriptChars = 0;
          simulateClosureClick(tab.el);
          setTimeout(() => {
            lastTreeSignature = '';
            syncScenesTree();
            refreshWordCounts();
          }, 250);
        };

        group.appendChild(tabRow);
        if (!isCollapsed) renderHeadingsList(group, tab.headings, tab);
        treeEl.appendChild(group);
      });
    } else {
      const group = document.createElement('div');
      group.className = 'rk-tab-group';
      renderHeadingsList(group, headings, null);
      treeEl.appendChild(group);
    }
  }

  function parseStatsDialogNumbers(dialog) {
    let words = null;
    let chars = null;

    const rows = Array.from(dialog.querySelectorAll('tr, [role="row"]'));
    rows.forEach((row) => {
      const txt = row.textContent.replace(/\s+/g, ' ').trim();
      const numMatch = txt.match(/\d[\d\s,.\u00A0\u202F]*/);
      if (!numMatch) return;
      const num = parseInt(numMatch[0].replace(/\D/g, ''), 10);
      if (Number.isNaN(num)) return;

      if (/(слова|words)/i.test(txt)) {
        words = num;
      } else if (/(символы|знаки|characters)/i.test(txt) && !/(без\s+пробелов|excluding\s+spaces)/i.test(txt)) {
        chars = num;
      }
    });

    if (words === null && chars === null) {
      const text = dialog.textContent || '';
      const wMatch = text.match(/(?:слова|words)[^\d]*(\d[\d\s,.\u00A0\u202F]*)/i);
      const cMatch = text.match(/(?:символы|characters)(?!\s*(?:без\s+пробелов|excluding))[^\d]*(\d[\d\s,.\u00A0\u202F]*)/i);
      if (wMatch) words = parseInt(wMatch[1].replace(/\D/g, ''), 10);
      if (cMatch) chars = parseInt(cMatch[1].replace(/\D/g, ''), 10);
    }

    return words !== null || chars !== null ? { words: words || 0, chars: chars || 0 } : null;
  }

  async function probeActiveTabStatsFromDialog() {
    if (isProbingStats) return null;
    const ctx = getEditorIframeTarget();
    if (!ctx) return null;

    isProbingStats = true;
    document.body.classList.add('rukopis-stats-probe');
    try {
      const init = {
        key: 'c',
        code: 'KeyC',
        keyCode: 67,
        which: 67,
        metaKey: isMac,
        ctrlKey: !isMac,
        shiftKey: true,
        bubbles: true,
        cancelable: true
      };
      ctx.target.dispatchEvent(new KeyboardEvent('keydown', init));
      ctx.target.dispatchEvent(new KeyboardEvent('keyup', init));

      const dialog = await waitForVisibleElement(() => {
        const dialogs = Array.from(
          document.querySelectorAll('.kix-document-stats-dialog, .modal-dialog, [role="dialog"]')
        );
        return dialogs.find((d) => {
          const style = window.getComputedStyle(d);
          return style.display !== 'none' && /(слова|words|символы|characters)/i.test(d.textContent || '');
        }) || null;
      }, 650);

      if (!dialog) return null;

      const parsed = parseStatsDialogNumbers(dialog);
      const closeBtn = Array.from(dialog.querySelectorAll('button, [role="button"], .modal-dialog-title-close')).find((b) =>
        /^(ок|ok|закрыть|close|отмена|cancel)$/i.test(b.textContent.trim()) ||
        /(закрыть|close)/i.test(b.getAttribute('aria-label') || '')
      );
      if (closeBtn) {
        simulateClosureClick(closeBtn);
      } else {
        ['keydown', 'keyup'].forEach((type) => {
          dialog.dispatchEvent(new KeyboardEvent(type, {
            key: 'Escape',
            code: 'Escape',
            keyCode: 27,
            which: 27,
            bubbles: true,
            cancelable: true
          }));
        });
      }
      await sleep(40);
      return parsed;
    } catch {
      return null;
    } finally {
      document.body.classList.remove('rukopis-stats-probe');
      isProbingStats = false;
      focusEditorInput();
    }
  }

  async function refreshWordCounts(options = {}) {
    try {
      const paragraphs = Array.from(document.querySelectorAll('.kix-appview-editor .kix-paragraphrenderer'));
      let words = 0;
      let chars = 0;
      activeTabHasDomText = false;

      if (paragraphs.length > 0) {
        paragraphs.forEach((p) => {
          const txt = p.textContent.replace(/\u200B/g, '').trim();
          if (!txt) return;
          words += countWordsInText(txt);
          chars += txt.length;
        });
        if (words > 0 || chars > 0) activeTabHasDomText = true;
      }

      if (words === 0 && chars === 0) {
        const lineBlocks = Array.from(
          document.querySelectorAll('.kix-appview-editor .kix-lineview-text-block, .kix-appview-editor .kix-wordhtmlgenerator-word-node')
        );
        lineBlocks.forEach((el) => {
          const txt = el.textContent.replace(/\u200B/g, '').trim();
          if (!txt) return;
          words += countWordsInText(txt);
          chars += txt.length;
        });
        if (words > 0 || chars > 0) activeTabHasDomText = true;
      }

      if (words === 0 && chars === 0) {
        const statsWidget = document.querySelector('.kix-document-stats-widget');
        if (statsWidget) {
          const widgetTxt = statsWidget.textContent || '';
          const m = widgetTxt.match(/\d[\d\s,.\u00A0\u202F]*/);
          const parsedNum = m ? parseInt(m[0].replace(/\D/g, ''), 10) || 0 : 0;
          if (/(символ|знак|char)/i.test(widgetTxt)) {
            chars = parsedNum;
          } else {
            words = parsedNum;
          }
        }
      }

      const activeTabKey = lastSelectedTabTitle || '__default__';
      if ((words === 0 || chars === 0) && options.allowDialogProbe && lastStatsProbedTab !== activeTabKey) {
        const probed = await probeActiveTabStatsFromDialog();
        lastStatsProbedTab = activeTabKey;
        if (probed) {
          if (words === 0) words = probed.words;
          if (chars === 0) chars = probed.chars;
        }
      }

      if (words > 0 || chars > 0 || activeTabHasDomText) {
        totalManuscriptWords = words;
        totalManuscriptChars = chars;
      }

      const totalEl = document.getElementById('rk-word-total');
      if (totalEl) {
        totalEl.textContent = totalManuscriptWords > 0 ? t('wordsShort', totalManuscriptWords) : '';
      }
      updateFocusStatsDisplay();
      syncScenesTree();
    } catch {
      // Ignore DOM read errors
    }
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function isCursorOnNonEmptyLine() {
    const caret = document.querySelector(SEL.cursorCaret);
    if (!caret) return false;
    const caretRect = caret.getBoundingClientRect();
    if (caretRect.height === 0) return false;

    const lines = Array.from(document.querySelectorAll('.kix-lineview'));
    if (lines.length > 0) {
      const midY = caretRect.top + caretRect.height / 2;
      const currentLine = lines.find((line) => {
        const r = line.getBoundingClientRect();
        return r.height > 0 && midY >= r.top - 2 && midY <= r.bottom + 2;
      });
      if (currentLine) {
        return currentLine.textContent.replace(/\u200B/g, '').trim().length > 0;
      }
    }

    const page = document.querySelector('.kix-page-paginated');
    if (page) {
      const pageRect = page.getBoundingClientRect();
      if (caretRect.left - pageRect.left > 120) return true;
    }
    return false;
  }

  async function addNativeTab() {
    await ensureLeftTabsPanelOpen();
    const btn = Array.from(document.querySelectorAll(SEL.addTabBtn)).find(isVisibleElement);
    if (!btn) {
      setStatus(t('statusAddTabNotFound'));
      return;
    }
    simulateClosureClick(btn);
    setStatus(t('statusTabAdded'));
    setTimeout(() => {
      lastTreeSignature = '';
      syncScenesTree();
      refreshWordCounts();
    }, 350);
  }

  async function addNativeHeading(level) {
    if (!getEditorIframeTarget()) {
      setStatus(t('statusClickDoc'));
      return;
    }

    if (isCursorOnNonEmptyLine()) {
      pressEnterInEditor();
      await sleep(50);
    }

    await applyHeadingStyle(level);
    focusEditorInput();
    setStatus(t('statusHeadingAdded', level));
    setTimeout(() => {
      lastTreeSignature = '';
      syncScenesTree();
    }, 400);
  }

  async function waitForVisibleElement(finder, timeoutMs = 800) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const found = finder();
      if (found) return found;
      await sleep(50);
    }
    return null;
  }

  async function renameTabElement(tabEl, newName) {
    if (!tabEl) return false;
    const menuBtn = tabEl.querySelector(SEL.tabMenuBtn);
    if (menuBtn) {
      simulateClosureClick(menuBtn);
    } else {
      tabEl.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: window }));
    }

    const renameItem = await waitForVisibleElement(() => {
      const candidates = Array.from(
        document.querySelectorAll('[role="menuitem"], .goog-menuitem, .goog-menuitem-content')
      );
      return candidates.find(
        (el) => isVisibleElement(el) && /(переименовать|rename)/i.test(el.textContent.trim())
      );
    }, 800);
    if (!renameItem) return false;

    const menuTarget = renameItem.closest('[role="menuitem"], .goog-menuitem') || renameItem;
    simulateClosureClick(menuTarget);

    const input = await waitForVisibleElement(() => {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.isContentEditable) && isVisibleElement(active)) {
        return active;
      }
      const scoped = tabEl.querySelector('input, [contenteditable="true"]') ||
        document.querySelector('.left-sidebar-container input, .navigation-widget input, .chapter-item-input, .docs-rename-input');
      return scoped && isVisibleElement(scoped) ? scoped : null;
    }, 800);
    if (!input) return false;

    input.focus();
    if (input.tagName === 'INPUT') {
      input.select();
      document.execCommand('selectAll', false, null);
      document.execCommand('insertText', false, newName);
      if (input.value !== newName) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(input, newName);
        else input.value = newName;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      document.execCommand('selectAll', false, null);
      document.execCommand('insertText', false, newName);
    }

    await sleep(40);
    ['keydown', 'keypress', 'keyup'].forEach((type) => {
      input.dispatchEvent(new KeyboardEvent(type, {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      }));
    });
    return true;
  }

  async function initStructure() {
    await ensureLeftTabsPanelOpen();
    const { tabs } = readNativeStructure();

    if (tabs.some((tab) => isManuscriptName(tab.title))) {
      setStatus(t('statusStructureReady'));
      syncScenesTree();
      return;
    }

    const firstTab = tabs[0];
    if (firstTab && isDefaultTabName(firstTab.title)) {
      const ok = await renameTabElement(firstTab.el, FOLDER_MANUSCRIPT);
      if (ok) {
        setStatus(t('statusTabRenamed', FOLDER_MANUSCRIPT));
        setTimeout(() => {
          lastTreeSignature = '';
          syncScenesTree();
        }, 350);
        return;
      }
    }

    setStatus(t('statusNoDefaultTab'));
  }

  // === Нативный экспорт чистовика через UI Google Docs ===
  async function exportManuscript(mode) {
    try {
      setStatus(t('statusExporting'));
      await ensureLeftTabsPanelOpen();
      const { tabs } = readNativeStructure();
      const manuscriptTab = tabs.find((tab) => isManuscriptName(tab.title));
      const activeTabObj = tabs.find((tab) => tab.active);

      if (manuscriptTab && !manuscriptTab.active) {
        simulateClosureClick(manuscriptTab.el);
        await sleep(300);
        lastTreeSignature = '';
        syncScenesTree();
      }

      const targetName = manuscriptTab ? manuscriptTab.title : (activeTabObj?.title || FOLDER_MANUSCRIPT);
      const fileMenu = document.querySelector(SEL.fileMenu);
      if (!fileMenu) {
        setStatus(t('statusExportMenuNotFound'));
        return;
      }

      simulateClosureClick(fileMenu);
      await sleep(140);

      const downloadMenu = Array.from(document.querySelectorAll(SEL.menuItem)).find((el) =>
        /^(скачать|download)\b/i.test(el.textContent.trim())
      );
      if (!downloadMenu) {
        setStatus(t('statusExportMenuNotFound'));
        return;
      }

      simulateClosureClick(downloadMenu);
      await sleep(140);

      const formatPatterns = {
        docx: /(microsoft\s*word|\.docx)/i,
        rtf: /(rich\s*text|\.rtf)/i,
        txt: /(обычный\s*текст|plain\s*text|\.txt)/i,
        md: /(markdown|\.md)/i
      };
      const pattern = formatPatterns[mode] || formatPatterns.txt;
      const formatItem = Array.from(document.querySelectorAll(SEL.menuItem)).find((el) =>
        pattern.test(el.textContent.trim())
      );
      if (!formatItem) {
        setStatus(t('statusExportMenuNotFound'));
        return;
      }

      simulateClosureClick(formatItem);
      setStatus(t('statusExportStarted', targetName));
      focusEditorInput();
    } catch (err) {
      setStatus(t('statusExportError', err?.message || 'error'));
    }
  }

  // === Focus-режим, полноэкранный режим и масштаб ===
  function triggerEditorRelayout() {
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 150);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 450);
  }

  function focusEditorInput() {
    const iframe = document.querySelector(SEL.iframe);
    if (iframe) iframe.focus();
  }

  function requestWindowFullscreenFallback(enabled) {
    if (!enabled) windowFullscreenActivated = false;
    try {
      chrome.runtime.sendMessage({ type: 'SET_WINDOW_FULLSCREEN', enabled }, () => {
        if (!chrome.runtime?.lastError) {
          windowFullscreenActivated = enabled;
          triggerEditorRelayout();
        }
      });
    } catch {
      if (!enabled) windowFullscreenActivated = false;
    }
  }

  function toggleFocusMode() {
    setFocusMode(!state.focusMode);
  }

  function setFocusMode(enabled, options = {}) {
    state.focusMode = enabled;
    document.body.classList.toggle('rukopis-focus', enabled);
    document.body.classList.toggle('rukopis-dark', enabled && state.darkTheme);
    document.body.classList.toggle('rukopis-typewriter', enabled && state.typewriter);
    syncSettingControls();

    if (enabled) {
      attachIframeListeners();
      updateFocusStatsDisplay();
      if (!activeTabHasDomText) {
        setTimeout(() => refreshWordCounts({ allowDialogProbe: true }), 120);
      }
      if (!options.skipFullscreen && !document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {
            requestWindowFullscreenFallback(true);
          });
          setTimeout(() => {
            if (state.focusMode && !document.fullscreenElement && !windowFullscreenActivated) {
              requestWindowFullscreenFallback(true);
            }
          }, 120);
        } else {
          requestWindowFullscreenFallback(true);
        }
      }
      if (state.typewriter) {
        startTypewriter();
        setTimeout(centerCursor, 120);
      }
      triggerEditorRelayout();
      setTimeout(focusEditorInput, 60);
    } else {
      if (!options.skipFullscreen) {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        if (windowFullscreenActivated) {
          requestWindowFullscreenFallback(false);
        }
      }
      stopTypewriter();
      requestAnimationFrame(() => triggerEditorRelayout());
    }
  }

  // === Эффект пишущей машинки (Typewriter Scrolling) ===
  function centerCursor() {
    if (isMouseSelecting) return;
    const caret = document.querySelector(SEL.cursorCaret);
    const scroller = document.querySelector(SEL.scroller);
    if (!caret || !scroller) return;

    const rect = caret.getBoundingClientRect();
    if (rect.height === 0) return;

    const targetY = window.innerHeight / 2;
    const diff = rect.top - targetY;

    if (Math.abs(diff) > 16) {
      scroller.scrollBy({
        top: diff,
        behavior: Math.abs(diff) > 120 ? 'smooth' : 'auto'
      });
    }
  }

  function startTypewriter() {
    stopTypewriter();
    const cursorContainer = document.querySelector(SEL.cursor) || document.querySelector(SEL.cursorFallback);
    if (!cursorContainer) return;

    typewriterObserver = new MutationObserver(() => {
      if (state.focusMode && state.typewriter) {
        requestAnimationFrame(centerCursor);
      }
    });

    typewriterObserver.observe(cursorContainer, {
      attributes: true,
      attributeFilter: ['style']
    });
    requestAnimationFrame(centerCursor);
  }

  function stopTypewriter() {
    if (typewriterObserver) {
      typewriterObserver.disconnect();
      typewriterObserver = null;
    }
  }
})();
