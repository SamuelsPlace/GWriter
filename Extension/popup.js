(() => {
  const FORCE_LANG = 'en';
  const FORCE_EN_DICT = {
    panelToggleBtn: 'GWriter',
    panelToggleTip: 'Expand or collapse GWriter panel',
    focusBtn: 'Focus',
    focusTip: 'Enter Focus Mode (hide Google Docs UI)',
    exitBtn: 'Exit',
    exitTip: 'Exit Focus Mode (Esc)',
    addH1Btn: '+H1',
    addH2Btn: '+H2',
    addH3Btn: '+H3',
    addH1Tip: 'Format line as Heading 1',
    addH2Tip: 'Format line as Heading 2',
    addH3Tip: 'Format line as Heading 3',
    structureTitle: 'Structure',
    structureTip: 'Navigate document tabs and heading outline',
    statsLabel: 'Stats',
    statsTip: 'Click to cycle: Words → Characters → Hide (counts selection when highlighted)',
    hudTheme: 'Theme',
    themeTip: 'Switch between Dark and Light Focus theme',
    hudTypewriter: 'Typewriter',
    typewriterTip: 'Keep active typing line centered on screen',
    hudSound: 'Key Sounds',
    soundTip: 'Toggle live mechanical keyboard sounds',
    focusStatsChars: 'Stats: $1 chars',
    wordsShort: '$1 w.',
    popupConnected: 'Connected to active Google Doc',
    popupOpenDocHint: 'Open a Google Docs document tab for live Focus Mode and heading controls',
    popupSectionFocus: 'Focus Environment',
    popupSectionHeadings: 'Quick Headings',
    popupShortcutHint: 'Toggle Focus: Alt+Shift+F'
  };

  const UI_LANG = (() => {
    if (FORCE_LANG) return FORCE_LANG;
    let raw = '';
    try {
      raw = chrome.i18n?.getUILanguage?.() || '';
    } catch {
      raw = '';
    }
    const norm = raw.replace('-', '_').toLowerCase();
    if (norm.startsWith('ru')) return 'ru';
    if (norm.startsWith('ko')) return 'ko';
    if (norm.startsWith('ja')) return 'ja';
    if (norm === 'zh_tw' || norm === 'zh_hk' || norm === 'zh_mo' || norm.includes('hant')) return 'zh_TW';
    if (norm.startsWith('zh')) return 'zh_CN';
    return 'en';
  })();

  function t(key, ...subs) {
    if (FORCE_LANG === 'en' && FORCE_EN_DICT[key]) {
      let template = FORCE_EN_DICT[key];
      subs.forEach((val, idx) => {
        template = template.replace(new RegExp(`\\$${idx + 1}`, 'g'), String(val));
      });
      return template;
    }
    try {
      const args = subs.map(String);
      const msg = args.length
        ? chrome.i18n?.getMessage?.(key, args)
        : chrome.i18n?.getMessage?.(key);
      if (msg) return msg;
    } catch {
      // Fallback
    }
    return key;
  }

  function setTip(el, text, prefer = null) {
    if (!el || !text) return;
    el.setAttribute('data-gw-tip', text);
    el.setAttribute('aria-label', text);
    if (prefer) el.setAttribute('data-tip-prefer', prefer);
    if (el.hasAttribute('title')) el.removeAttribute('title');
  }

  let activeTabId = null;
  let connected = false;
  let liveState = {
    focusMode: false,
    darkTheme: true,
    typewriter: true,
    typewriterSound: true,
    focusStatsMode: 'words',
    sidebarCollapsed: false,
    words: 0,
    chars: 0
  };

  function injectTooltipStyles() {
    if (!window.GWriterTooltip?.TOOLTIP_CSS) return;
    const style = document.createElement('style');
    style.textContent = window.GWriterTooltip.TOOLTIP_CSS;
    document.head.appendChild(style);
  }

  function applyStaticTranslations() {
    document.documentElement.lang = UI_LANG.replace('_', '-');
    document.documentElement.setAttribute('dir', 'ltr');

    const titleEl = document.getElementById('pop-title');
    if (titleEl) titleEl.textContent = t('panelToggleBtn');

    document.getElementById('pop-sidebar-toggle').textContent = t('panelToggleBtn');
    document.getElementById('pop-sec-focus').textContent = t('popupSectionFocus');
    document.getElementById('pop-sec-headings').textContent = t('popupSectionHeadings');
    document.getElementById('pop-structure-chip').textContent = t('structureTitle');
    document.getElementById('pop-theme-label').textContent = t('hudTheme');
    document.getElementById('pop-typewriter-label').textContent = t('hudTypewriter');
    document.getElementById('pop-sound-label').textContent = t('hudSound');
    document.getElementById('pop-h1').textContent = t('addH1Btn');
    document.getElementById('pop-h2').textContent = t('addH2Btn');
    document.getElementById('pop-h3').textContent = t('addH3Btn');
    document.getElementById('pop-shortcut').textContent = t('popupShortcutHint');

    setTip(document.getElementById('pop-sidebar-toggle'), t('panelToggleTip'), 'bottom');
    setTip(document.getElementById('pop-stats-badge'), t('statsTip'), 'top');
    setTip(document.getElementById('pop-theme'), t('themeTip'));
    setTip(document.getElementById('pop-typewriter'), t('typewriterTip'));
    setTip(document.getElementById('pop-sound'), t('soundTip'));
    setTip(document.getElementById('pop-structure-chip'), t('structureTip'));
    setTip(document.getElementById('pop-h1'), t('addH1Tip'), 'top');
    setTip(document.getElementById('pop-h2'), t('addH2Tip'), 'top');
    setTip(document.getElementById('pop-h3'), t('addH3Tip'), 'top');
  }

  function renderLiveState() {
    const connBar = document.getElementById('pop-conn-bar');
    const connText = document.getElementById('pop-conn-text');
    connBar.classList.toggle('connected', connected);
    connText.textContent = connected ? t('popupConnected') : t('popupOpenDocHint');

    const focusBtn = document.getElementById('pop-focus-toggle');
    if (liveState.focusMode) {
      focusBtn.textContent = t('exitBtn');
      setTip(focusBtn, t('exitTip'), 'bottom');
    } else {
      focusBtn.textContent = t('focusBtn');
      setTip(focusBtn, t('focusTip'), 'bottom');
    }

    document.getElementById('pop-theme').classList.toggle('active', Boolean(liveState.darkTheme));
    document.getElementById('pop-typewriter').classList.toggle('active', Boolean(liveState.typewriter));
    document.getElementById('pop-sound').classList.toggle('active', Boolean(liveState.typewriterSound));

    const statsBadge = document.getElementById('pop-stats-badge');
    if (connected) {
      if (liveState.focusStatsMode === 'chars') {
        statsBadge.textContent = t('focusStatsChars', liveState.chars || 0);
      } else if (liveState.focusStatsMode === 'hidden') {
        statsBadge.textContent = t('statsLabel');
      } else if (liveState.words > 0) {
        statsBadge.textContent = t('wordsShort', liveState.words);
      } else {
        statsBadge.textContent = t('statsLabel');
      }
    } else {
      statsBadge.textContent = t('statsLabel');
    }

    [
      'pop-sidebar-toggle',
      'pop-focus-toggle',
      'pop-stats-badge',
      'pop-theme',
      'pop-typewriter',
      'pop-sound',
      'pop-h1',
      'pop-h2',
      'pop-h3'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.disabled = !connected;
    });
  }

  function sendToActiveDoc(type, extra = {}) {
    if (!activeTabId) return;
    try {
      chrome.tabs.sendMessage(activeTabId, { type, ...extra }, (resp) => {
        if (chrome.runtime?.lastError || !resp || !resp.ok) {
          connected = false;
          renderLiveState();
          return;
        }
        connected = true;
        Object.assign(liveState, resp);
        renderLiveState();
      });
    } catch {
      connected = false;
      renderLiveState();
    }
  }

  function init() {
    injectTooltipStyles();
    applyStaticTranslations();

    if (window.GWriterTooltip) {
      window.GWriterTooltip.attach({
        rootNode: document,
        container: document.body,
        lang: UI_LANG.replace('_', '-'),
        delayMs: 270
      });
    }

    document.getElementById('pop-sidebar-toggle').addEventListener('click', () => sendToActiveDoc('GWRITER_TOGGLE_SIDEBAR'));
    document.getElementById('pop-focus-toggle').addEventListener('click', () => sendToActiveDoc('GWRITER_TOGGLE_FOCUS'));
    document.getElementById('pop-stats-badge').addEventListener('click', () => sendToActiveDoc('GWRITER_CYCLE_STATS'));
    document.getElementById('pop-theme').addEventListener('click', () => sendToActiveDoc('GWRITER_TOGGLE_THEME'));
    document.getElementById('pop-typewriter').addEventListener('click', () => sendToActiveDoc('GWRITER_TOGGLE_TYPEWRITER'));
    document.getElementById('pop-sound').addEventListener('click', () => sendToActiveDoc('GWRITER_TOGGLE_SOUND'));
    document.getElementById('pop-h1').addEventListener('click', () => sendToActiveDoc('GWRITER_ADD_HEADING', { level: 1 }));
    document.getElementById('pop-h2').addEventListener('click', () => sendToActiveDoc('GWRITER_ADD_HEADING', { level: 2 }));
    document.getElementById('pop-h3').addEventListener('click', () => sendToActiveDoc('GWRITER_ADD_HEADING', { level: 3 }));

    renderLiveState();

    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (chrome.runtime?.lastError || !tabs || !tabs[0]) {
          connected = false;
          renderLiveState();
          return;
        }
        activeTabId = tabs[0].id;
        sendToActiveDoc('GWRITER_GET_STATE');
      });
    } catch {
      connected = false;
      renderLiveState();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
