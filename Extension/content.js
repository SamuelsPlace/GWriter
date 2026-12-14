(() => {
  const pathMatch = location.pathname.match(/^(\/document(?:\/u\/\d+)?)\/d\/([a-zA-Z0-9_-]+)/);
  if (!pathMatch) return;
  const docBasePath = pathMatch[1];
  const docId = pathMatch[2];
  const STORAGE_KEY = `rukopis_${docId}`;
  const EXPORT_SCOPE_KEY = 'gwriter_export_scope';
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

  // Резервные переводы для всех 6 поддерживаемых локалей (en, ru, ja, zh_TW, zh_CN, ko)
  const FALLBACK_I18N = {
    en: {
      panelToggleBtn: 'GWriter',
      panelToggleTip: 'Expand or collapse GWriter panel',
      focusBtn: 'Focus',
      focusTip: 'Enter Focus Mode (hide Google Docs UI)',
      exitBtn: 'Exit',
      exitTip: 'Exit Focus Mode (Esc)',
      addTabBtn: '+ Tab',
      addTabTip: 'Create new document tab',
      addH1Btn: '+H1',
      addH2Btn: '+H2',
      addH3Btn: '+H3',
      addH1Tip: 'Format line as Heading 1',
      addH2Tip: 'Format line as Heading 2',
      addH3Tip: 'Format line as Heading 3',
      structureTitle: 'Structure',
      structureTip: 'Navigate document tabs and headings',
      refreshTreeTitle: 'Refresh structure',
      collapseTabTitle: 'Collapse or expand this tab',
      initStructureBtn: '✨ Sync Manuscript',
      initStructureTitle: 'Rename default “Tab 1” to “Manuscript”',
      folderManuscript: 'Manuscript',
      exportTitle: 'Export',
      exportScopeTab: 'Current Tab',
      exportScopeH1: 'Current H1',
      exportScopeH2: 'Current H2',
      exportScopeH3: 'Current H3',
      exportScopeTip: 'Select export scope: active tab or current heading section',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportMd: '.md',
      exportBtnTip: 'Clean export of the active tab in $1 format',
      exportMdTip: 'Download Markdown (Alt+Click to copy to clipboard)',
      exportTabOnlyTip: 'Available only for Current Tab',
      statusCopiedMarkdown: 'Copied “$1” Markdown to clipboard',
      statusMarkdownEmpty: 'Could not extract text for Markdown',
      statsLabel: 'Stats',
      statsTip: 'Click to cycle: Words → Characters → Hide (counts selection when highlighted)',
      hudTheme: 'Theme',
      themeTip: 'Switch between Dark and Light Focus theme',
      hudTypewriter: 'Typewriter',
      typewriterTip: 'Keep active typing line centered on screen',
      hudSound: 'Key Sounds',
      soundTip: 'Toggle live mechanical keyboard sounds',
      focusStatsWords: 'Stats: $1 words',
      focusStatsChars: 'Stats: $1 chars',
      focusStatsSelectionWords: 'Stats: $1 words (selected)',
      focusStatsSelectionChars: 'Stats: $1 chars (selected)',
      wordsShort: '$1 w.',
      statusReady: 'Ready',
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
    },
    ru: {
      panelToggleBtn: 'GWriter',
      panelToggleTip: 'Развернуть или свернуть панель GWriter',
      focusBtn: 'Фокус',
      focusTip: 'Включить фокус-режим (скрыть лишний интерфейс)',
      exitBtn: 'Выйти',
      exitTip: 'Выйти из фокус-режима (Esc)',
      addTabBtn: '+ Вкладка',
      addTabTip: 'Создать новую вкладку документа',
      addH1Btn: '+H1',
      addH2Btn: '+H2',
      addH3Btn: '+H3',
      addH1Tip: 'Оформить строку как заголовок H1',
      addH2Tip: 'Оформить строку как заголовок H2',
      addH3Tip: 'Оформить строку как заголовок H3',
      structureTitle: 'Структура',
      structureTip: 'Навигация по вкладкам и заголовкам документа',
      refreshTreeTitle: 'Обновить структуру',
      collapseTabTitle: 'Свернуть или развернуть эту вкладку',
      initStructureBtn: '✨ Подхватить текст',
      initStructureTitle: 'Переименовать «Вкладка 1» в «Рукопись»',
      folderManuscript: 'Рукопись',
      exportTitle: 'Экспорт',
      exportScopeTab: 'Текущая вкладка',
      exportScopeH1: 'Текущий H1',
      exportScopeH2: 'Текущий H2',
      exportScopeH3: 'Текущий H3',
      exportScopeTip: 'Выберите область экспорта: вся вкладка или текущий заголовок',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportMd: '.md',
      exportBtnTip: 'Чистая выгрузка текущей активной вкладки в формате $1',
      exportMdTip: 'Скачать Markdown (Alt+клик — скопировать в буфер)',
      exportTabOnlyTip: 'Доступно только для всей вкладки',
      statusCopiedMarkdown: 'Markdown «$1» скопирован в буфер',
      statusMarkdownEmpty: 'Не удалось получить текст для Markdown',
      statsLabel: 'Статистика',
      statsTip: 'Нажмите для смены: слова → знаки → скрыть (считает выделенный фрагмент)',
      hudTheme: 'Тема',
      themeTip: 'Переключить тёмную и светлую тему',
      hudTypewriter: 'Пишущая машинка',
      typewriterTip: 'Удерживать активную строку по центру экрана',
      hudSound: 'Звук клавиш',
      soundTip: 'Включить или выключить звук механической клавиатуры',
      focusStatsWords: 'Статистика: $1 слов',
      focusStatsChars: 'Статистика: $1 символов',
      focusStatsSelectionWords: 'Статистика: $1 слов (выделено)',
      focusStatsSelectionChars: 'Статистика: $1 символов (выделено)',
      wordsShort: '$1 сл.',
      statusReady: 'Готово',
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
    ja: {
      panelToggleBtn: 'GWriter',
      panelToggleTip: 'GWriterパネルを開閉',
      focusBtn: '集中モード',
      focusTip: '集中モードを開始（画面のUIを非表示）',
      exitBtn: '終了',
      exitTip: '集中モードを終了 (Esc)',
      addTabBtn: '+ タブ',
      addTabTip: '新しいドキュメントタブを作成',
      addH1Btn: '+H1',
      addH2Btn: '+H2',
      addH3Btn: '+H3',
      addH1Tip: '見出し 1 を設定',
      addH2Tip: '見出し 2 を設定',
      addH3Tip: '見出し 3 を設定',
      structureTitle: '構成・見出し',
      structureTip: 'タブと見出しの構成から移動',
      refreshTreeTitle: '構成を更新',
      collapseTabTitle: 'このタブの折りたたみを切替',
      initStructureBtn: '✨ 原稿タブを設定',
      initStructureTitle: '既定のタブ名を「Manuscript」へ変更',
      folderManuscript: 'Manuscript',
      exportTitle: '書き出し',
      exportScopeTab: '現在のタブ',
      exportScopeH1: '現在の H1',
      exportScopeH2: '現在の H2',
      exportScopeH3: '現在の H3',
      exportScopeTip: '書き出し範囲を選択：現在のタブ全体または現在の見出し',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportMd: '.md',
      exportBtnTip: '現在のアクティブなタブを $1 形式で書き出し',
      exportMdTip: 'Markdownを保存（Alt+クリックでコピー）',
      exportTabOnlyTip: '現在のタブ全体でのみ利用可能',
      statusCopiedMarkdown: '「$1」のMarkdownをコピーしました',
      statusMarkdownEmpty: 'Markdown用のテキストを取得できませんでした',
      statsLabel: '文字数統計',
      statsTip: 'クリックで切替：単語数 → 文字数 → 非表示（選択範囲もカウント）',
      hudTheme: 'テーマ',
      themeTip: 'ダークテーマとライトテーマを切替',
      hudTypewriter: 'タイプライター',
      typewriterTip: '入力中の行を常に画面中央に固定',
      hudSound: '打鍵音',
      soundTip: 'メカニカルキーボードのタイプ音を切替',
      focusStatsWords: '文字数統計: $1 語',
      focusStatsChars: '文字数統計: $1 文字',
      focusStatsSelectionWords: '文字数統計: $1 語（選択範囲）',
      focusStatsSelectionChars: '文字数統計: $1 文字（選択範囲）',
      wordsShort: '$1 語',
      statusReady: '準備完了',
      statusClickDoc: '先に本文内をクリックしてください',
      statusStructureReady: '原稿構成は設定済みです',
      statusExporting: '清書を作成中...',
      statusTabAdded: '新しいタブを追加しました',
      statusAddTabNotFound: 'タブ追加ボタンが見つかりません',
      statusHeadingAdded: '見出し H$1 を設定しました',
      statusTabRenamed: 'タブ名を「$1」に変更しました',
      statusNoDefaultTab: '既存のタブ名を保持しました',
      statusEmptyTree: 'タブまたは見出しが見つかりません',
      statusExportStarted: '「$1」のエクスポートを開始しました',
      statusExportMenuNotFound: '「ファイル → ダウンロード」を開けませんでした',
      statusExportError: 'エクスポートエラー: $1'
    },
    zh_TW: {
      panelToggleBtn: 'GWriter',
      panelToggleTip: '展開或收合 GWriter 面板',
      focusBtn: '專注模式',
      focusTip: '進入專注模式（隱藏多餘介面）',
      exitBtn: '退出',
      exitTip: '退出專注模式 (Esc)',
      addTabBtn: '+ 分頁',
      addTabTip: '新增文件分頁',
      addH1Btn: '+H1',
      addH2Btn: '+H2',
      addH3Btn: '+H3',
      addH1Tip: '設定為標題 1',
      addH2Tip: '設定為標題 2',
      addH3Tip: '設定為標題 3',
      structureTitle: '文件結構',
      structureTip: '瀏覽文件分頁與標題大綱',
      refreshTreeTitle: '重新整理結構',
      collapseTabTitle: '摺疊或展開此分頁',
      initStructureBtn: '✨ 設定手稿分頁',
      initStructureTitle: '將預設分頁名稱改為「Manuscript」',
      folderManuscript: 'Manuscript',
      exportTitle: '匯出',
      exportScopeTab: '目前分頁',
      exportScopeH1: '目前 H1',
      exportScopeH2: '目前 H2',
      exportScopeH3: '目前 H3',
      exportScopeTip: '選擇匯出範圍：目前分頁或目前標題段落',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportMd: '.md',
      exportBtnTip: '乾淨匯出目前使用中的分頁（$1 格式）',
      exportMdTip: '下載 Markdown（Alt+點擊複製到剪貼簿）',
      exportTabOnlyTip: '僅適用於整個目前分頁',
      statusCopiedMarkdown: '已將「$1」的 Markdown 複製到剪貼簿',
      statusMarkdownEmpty: '找不到可匯出為 Markdown 的文字',
      statsLabel: '字數統計',
      statsTip: '點擊切換：單字數 → 字元數 → 隱藏（選取文字時顯示選區統計）',
      hudTheme: '主題',
      themeTip: '切換深色與淺色專注主題',
      hudTypewriter: '打字機模式',
      typewriterTip: '讓目前輸入行保持在螢幕中央',
      hudSound: '打字音效',
      soundTip: '開啟或關閉機械鍵盤打字音效',
      focusStatsWords: '字數統計：$1 詞',
      focusStatsChars: '字數統計：$1 字元',
      focusStatsSelectionWords: '字數統計：$1 詞（已選取）',
      focusStatsSelectionChars: '字數統計：$1 字元（已選取）',
      wordsShort: '$1 詞',
      statusReady: '就緒',
      statusClickDoc: '請先點擊文件內容區域',
      statusStructureReady: '文件結構已設定完成',
      statusExporting: '正在準備匯出...',
      statusTabAdded: '已新增分頁',
      statusAddTabNotFound: '找不到新增分頁按鈕',
      statusHeadingAdded: '已套用標題 H$1',
      statusTabRenamed: '分頁已重新命名為「$1」',
      statusNoDefaultTab: '已保留自訂分頁名稱',
      statusEmptyTree: '尚未偵測到分頁或標題',
      statusExportStarted: '已開始匯出「$1」',
      statusExportMenuNotFound: '無法開啟「檔案 → 下載」選單',
      statusExportError: '匯出失敗：$1'
    },
    zh_CN: {
      panelToggleBtn: 'GWriter',
      panelToggleTip: '展开或收起 GWriter 面板',
      focusBtn: '专注模式',
      focusTip: '进入专注模式（隐藏多余界面）',
      exitBtn: '退出',
      exitTip: '退出专注模式 (Esc)',
      addTabBtn: '+ 标签页',
      addTabTip: '新建文档标签页',
      addH1Btn: '+H1',
      addH2Btn: '+H2',
      addH3Btn: '+H3',
      addH1Tip: '设置为标题 1',
      addH2Tip: '设置为标题 2',
      addH3Tip: '设置为标题 3',
      structureTitle: '文档结构',
      structureTip: '浏览文档标签页与标题大纲',
      refreshTreeTitle: '刷新结构',
      collapseTabTitle: '折叠或展开此标签页',
      initStructureBtn: '✨ 关联手稿',
      initStructureTitle: '将默认标签页重命名为“Manuscript”',
      folderManuscript: 'Manuscript',
      exportTitle: '导出',
      exportScopeTab: '当前标签页',
      exportScopeH1: '当前 H1',
      exportScopeH2: '当前 H2',
      exportScopeH3: '当前 H3',
      exportScopeTip: '选择导出范围：当前标签页或当前标题章节',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportMd: '.md',
      exportBtnTip: '纯净导出当前活动标签页（$1 格式）',
      exportMdTip: '下载 Markdown（Alt+点击复制到剪贴板）',
      exportTabOnlyTip: '仅适用于整个当前标签页',
      statusCopiedMarkdown: '已将“$1”的 Markdown 复制到剪贴板',
      statusMarkdownEmpty: '未能提取用于 Markdown 的文本',
      statsLabel: '字数统计',
      statsTip: '点击切换：单词数 → 字符数 → 隐藏（选中文本时显示选区统计）',
      hudTheme: '主题',
      themeTip: '切换深色与浅色专注主题',
      hudTypewriter: '打字机模式',
      typewriterTip: '让当前输入行保持在屏幕中央',
      hudSound: '打字音效',
      soundTip: '开启或关闭机械键盘打字音效',
      focusStatsWords: '字数统计：$1 词',
      focusStatsChars: '字数统计：$1 字符',
      focusStatsSelectionWords: '字数统计：$1 词（已选中）',
      focusStatsSelectionChars: '字数统计：$1 字符（已选中）',
      wordsShort: '$1 词',
      statusReady: '就绪',
      statusClickDoc: '请先点击文档正文区域',
      statusStructureReady: '文档结构已配置',
      statusExporting: '正在生成导出文件...',
      statusTabAdded: '已添加新标签页',
      statusAddTabNotFound: '未找到添加标签页按钮',
      statusHeadingAdded: '已应用标题 H$1',
      statusTabRenamed: '标签页已重命名为“$1”',
      statusNoDefaultTab: '已保留自定义标签页名称',
      statusEmptyTree: '暂未检测到标签页或标题',
      statusExportStarted: '已开始导出“$1”',
      statusExportMenuNotFound: '无法打开“文件 → 下载”菜单',
      statusExportError: '导出错误：$1'
    },
    ko: {
      panelToggleBtn: 'GWriter',
      panelToggleTip: 'GWriter 패널 열기 또는 접기',
      focusBtn: '집중 모드',
      focusTip: '집중 모드 시작 (Google 문서 UI 숨기기)',
      exitBtn: '종료',
      exitTip: '집중 모드 종료 (Esc)',
      addTabBtn: '+ 탭',
      addTabTip: '새 문서 탭 만들기',
      addH1Btn: '+H1',
      addH2Btn: '+H2',
      addH3Btn: '+H3',
      addH1Tip: '제목 1 서식 적용',
      addH2Tip: '제목 2 서식 적용',
      addH3Tip: '제목 3 서식 적용',
      structureTitle: '문서 구조',
      structureTip: '문서 탭 및 제목 개요 탐색',
      refreshTreeTitle: '문서 구조 새로고침',
      collapseTabTitle: '이 탭 접기 또는 펼치기',
      initStructureBtn: '✨ 원고 탭 연결',
      initStructureTitle: "기본 탭 이름을 'Manuscript'로 변경",
      folderManuscript: 'Manuscript',
      exportTitle: '내보내기',
      exportScopeTab: '현재 탭',
      exportScopeH1: '현재 H1',
      exportScopeH2: '현재 H2',
      exportScopeH3: '현재 H3',
      exportScopeTip: '내보내기 범위 선택: 현재 탭 전체 또는 현재 제목 섹션',
      exportDocx: '.docx',
      exportRtf: '.rtf',
      exportMd: '.md',
      exportBtnTip: '현재 활성 탭을 $1 형식으로 깔끔하게 내보내기',
      exportMdTip: 'Markdown 다운로드 (Alt+클릭 시 클립보드 복사)',
      exportTabOnlyTip: '현재 탭 전체 선택 시에만 사용 가능',
      statusCopiedMarkdown: "'$1' Markdown이 클립보드에 복사되었습니다",
      statusMarkdownEmpty: 'Markdown으로 내보낼 텍스트를 가져올 수 없습니다',
      statsLabel: '글자 수 통계',
      statsTip: '클릭하여 전환: 단어 수 → 글자 수 → 숨기기 (드래그 시 선택 영역 계산)',
      hudTheme: '테마',
      themeTip: '다크 테마와 라이트 테마 전환',
      hudTypewriter: '타자기 모드',
      typewriterTip: '입력 중인 줄을 화면 중앙에 고정',
      hudSound: '타건음',
      soundTip: '기계식 키보드 타건음 켜기/끄기',
      focusStatsWords: '글자 수 통계: $1단어',
      focusStatsChars: '글자 수 통계: $1자',
      focusStatsSelectionWords: '글자 수 통계: $1단어 (선택됨)',
      focusStatsSelectionChars: '글자 수 통계: $1자 (선택됨)',
      wordsShort: '$1단어',
      statusReady: '준비 완료',
      statusClickDoc: '먼저 문서 본문을 클릭하세요',
      statusStructureReady: '문서 구조가 이미 설정되었습니다',
      statusExporting: '활성 탭 내보내기 준비 중...',
      statusTabAdded: '새 탭을 추가했습니다',
      statusAddTabNotFound: '탭 추가 버튼을 찾을 수 없습니다',
      statusHeadingAdded: '제목 H$1 서식을 적용했습니다',
      statusTabRenamed: "탭 이름을 '$1'(으)로 변경했습니다",
      statusNoDefaultTab: '사용자 지정 탭 이름을 유지했습니다',
      statusEmptyTree: '감지된 탭이나 제목이 아직 없습니다',
      statusExportStarted: "'$1' 내보내기를 시작했습니다",
      statusExportMenuNotFound: "'파일 → 다운로드' 메뉴를 열 수 없습니다",
      statusExportError: '내보내기 오류: $1'
    }
  };

  const FORCE_LANG = 'en';

  function getFallbackLang() {
    if (FORCE_LANG) return FORCE_LANG;
    let uiLang = '';
    try {
      uiLang = chrome.i18n?.getUILanguage?.() || '';
    } catch {
      uiLang = '';
    }
    const raw = (uiLang || document.documentElement?.lang || navigator.language || 'en').replace('-', '_').toLowerCase();
    if (raw.startsWith('ru')) return 'ru';
    if (raw.startsWith('ko')) return 'ko';
    if (raw.startsWith('ja')) return 'ja';
    if (raw === 'zh_tw' || raw === 'zh_hk' || raw === 'zh_mo' || raw.includes('hant')) return 'zh_TW';
    if (raw.startsWith('zh')) return 'zh_CN';
    return 'en';
  }

  function t(key, ...subs) {
    if (!FORCE_LANG) {
      try {
        const args = subs.map(String);
        const msg = args.length
          ? chrome.i18n?.getMessage?.(key, args)
          : chrome.i18n?.getMessage?.(key);
        if (msg) return msg;
      } catch {
        // Fallback
      }
    }
    const dict = FALLBACK_I18N[getFallbackLang()] || FALLBACK_I18N.en;
    let template = dict[key] || FALLBACK_I18N.en[key] || key;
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
    return (
      /^вкладка\s*1$/i.test(l) ||
      /^tab\s*1$/i.test(l) ||
      /^タブ\s*1$/i.test(l) ||
      /^分頁\s*1$/i.test(l) ||
      /^标签页\s*1$/i.test(l) ||
      /^탭\s*1$/i.test(l)
    );
  }

  // Централизованные селекторы Google Docs (поддержка RU, EN, JA, ZH_TW, ZH_CN, KO)
  const SEL = {
    chrome: '#docs-chrome',
    scroller: '.kix-appview-editor',
    cursor: '.kix-cursor:not(.kix-cursor-other)',
    cursorFallback: '.kix-cursor',
    cursorCaret: '.kix-cursor-caret',
    iframe: '.docs-texteventtarget-iframe',
    leftSidebar: '.left-sidebar-container, .navigation-widget',
    showTabsBtn: '[aria-label*="Показать вкладки"], [aria-label*="Show tabs"], [aria-label*="タブを表示"], [aria-label*="顯示分頁"], [aria-label*="显示标签页"], [aria-label*="탭 표시"], [aria-label*="Показать структуру"], [aria-label*="Show document outline"], [aria-label*="문서 개요 표시"], .left-sidebar-container-collapsed',
    addTabBtn: '[aria-label*="Добавить вкладку"], [aria-label*="Add tab"], [aria-label*="タブを追加"], [aria-label*="新增分頁"], [aria-label*="添加标签页"], [aria-label*="탭 추가"], [data-tooltip*="Добавить вкладку"], [data-tooltip*="Add tab"], [data-tooltip*="タブを追加"], [data-tooltip*="新增分頁"], [data-tooltip*="添加标签页"], [data-tooltip*="탭 추가"]',
    tabItem: '.chapter-item, .docs-chapter-item, [role="treeitem"][data-tab-id], .navigation-widget [role="treeitem"][aria-level="1"]',
    tabMenuBtn: '.chapter-item-menu-button, [aria-label*="Параметры вкладки"], [aria-label*="Tab options"], [aria-label*="タブのオプション"], [aria-label*="分頁選項"], [aria-label*="标签页选项"], [aria-label*="탭 옵션"], [aria-label*="Ещё"], [aria-label*="More"], [aria-label*="더보기"]',
    outlineContainer: '.navigation-widget-content, .left-sidebar-container, .docs-outline-container',
    outlineItem: '.navigation-item-content',
    fileMenu: '#docs-file-menu',
    menuItem: '.goog-menuitem-content, [role="menuitemradio"], [role="menuitem"], [role="option"]',
    modalDialog: '.modal-dialog, [role="dialog"], .docs-findinput-container'
  };

  // Изолированный CSS для Shadow DOM (#gwriter-ui-root), адаптированный под CJK (JA / ZH)
  const SHADOW_UI_CSS = `
    :host {
      all: initial;
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 2147483640;
      direction: ltr;
      writing-mode: horizontal-tb;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
        "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR",
        "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP",
        "Microsoft JhengHei", "PingFang TC", "Microsoft YaHei", "PingFang SC", sans-serif;
      font-size: 13px;
      line-height: 1.45;
      color: #202124;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .gw-ltr {
      direction: ltr;
      writing-mode: horizontal-tb;
    }

    button:focus {
      outline: none;
    }

    button:focus-visible {
      outline: 2px solid #1a73e8;
      outline-offset: 1px;
    }

    /* === Правый сайдбар GWriter === */
    #rukopis-sidebar {
      position: fixed;
      top: var(--gw-sidebar-top, 64px);
      right: 0;
      bottom: 0;
      width: 284px;
      max-width: calc(100vw - 44px);
      background: #f8f9fa;
      border-left: 1px solid #dadce0;
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      color: #202124;
      transition: transform 0.22s ease;
      box-shadow: -2px 0 8px rgba(0, 0, 0, 0.06);
      font-family: inherit;
      direction: ltr;
    }

    #rukopis-sidebar.collapsed {
      transform: translateX(100%);
    }

    :host(.gw-focus) #rukopis-sidebar {
      display: none !important;
    }

    /* Компактный язычок сворачивания, прижатый строго к левой границе панели */
    #rukopis-sidebar-toggle {
      position: absolute;
      top: 12px;
      right: 100%;
      left: auto;
      width: 22px;
      min-height: 32px;
      height: auto;
      background: #f8f9fa;
      border: 1px solid #dadce0;
      border-right: none;
      border-radius: 6px 0 0 6px;
      padding: 4px 0;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: inherit;
      font-size: 13px;
      line-height: 1;
      color: #5f6368;
      box-shadow: -1px 1px 3px rgba(0, 0, 0, 0.08);
      transition: background 0.15s, color 0.15s;
      outline: none;
    }

    #rukopis-sidebar-toggle:focus {
      outline: none;
    }

    #rukopis-sidebar-toggle:focus-visible {
      outline: 2px solid #1a73e8;
      outline-offset: 1px;
    }

    #rukopis-sidebar-toggle:hover {
      background: #e8eaed;
      color: #202124;
    }

    .rukopis-header {
      padding: 8px 10px;
      border-bottom: 1px solid #dadce0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      background: #fff;
      flex-shrink: 0;
    }

    .rk-focus-btn {
      flex: 0 0 auto;
      min-height: 28px;
      height: auto;
      padding: 5px 10px;
      border: 1px solid #202124;
      border-radius: 6px;
      background: #202124;
      color: #ffffff;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 600;
      line-height: 1.4;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
    }

    .rk-focus-btn:hover {
      background: #303134;
      border-color: #303134;
      color: #ffffff;
    }

    .rk-focus-btn .rk-focus-icon {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
      display: block;
    }

    .rk-focus-btn.active {
      background: #ffffff;
      border-color: #dadce0;
      color: #3c4043;
      font-weight: 500;
    }

    .rk-focus-btn.active:hover {
      background: #f1f3f4;
      border-color: #bdc1c6;
      color: #202124;
    }

    .rk-focus-btn.active .rk-focus-icon {
      display: none;
    }

    .rukopis-brand {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      min-width: 0;
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.35;
      color: #80868b;
      opacity: 0.85;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      user-select: none;
    }

    .rk-panel {
      display: flex;
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      padding: 10px 10px 24px;
      flex-direction: column;
      gap: 10px;
    }

    .rukopis-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 8px 10px;
      background: #f8f9fa;
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
    }

    .rukopis-btn {
      flex: 1 1 auto;
      min-height: 28px;
      height: auto;
      padding: 5px 8px;
      border: 1px solid #dadce0;
      border-radius: 6px;
      background: #fff;
      cursor: pointer;
      font-family: inherit;
      font-size: 11.5px;
      line-height: 1.4;
      color: #202124;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s, border-color 0.15s;
    }

    .rukopis-actions .rukopis-btn {
      flex: 0 0 auto;
      padding: 5px 7px;
    }

    #rk-add-tab {
      flex: 1 1 auto;
      min-width: 0;
      max-width: 100%;
    }

    .rukopis-btn:hover {
      background: #e8f0fe;
      border-color: #1a73e8;
    }

    .rukopis-btn-full {
      width: 100%;
      flex: none;
      justify-content: flex-start;
      text-align: left;
      padding: 7px 10px;
      white-space: normal;
      overflow-wrap: break-word;
      word-break: normal;
      line-break: strict;
    }

    .rk-section {
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .rk-structure-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 0 2px;
    }

    .rk-section-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #5f6368;
      margin: 0;
      line-height: 1.4;
      cursor: help;
      overflow-wrap: break-word;
      line-break: strict;
    }

    .rk-export-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
    }

    .rk-export-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #5f6368;
      line-height: 1.4;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .rk-export-dropdown {
      position: relative;
      flex: 1;
      min-width: 0;
    }

    .rk-export-trigger {
      width: 100%;
      min-height: 26px;
      height: auto;
      padding: 3px 8px;
      border: 1px solid #dadce0;
      border-radius: 5px;
      background: #fff;
      color: #202124;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1.4;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      text-align: left;
      transition: border-color 0.15s, background 0.15s;
    }

    .rk-export-trigger:hover {
      border-color: #1a73e8;
    }

    .rk-export-trigger:focus {
      outline: none;
    }

    .rk-export-trigger:focus-visible {
      outline: 2px solid #1a73e8;
      outline-offset: 1px;
    }

    .rk-export-trigger-text {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .rk-export-trigger-arrow {
      flex-shrink: 0;
      font-size: 10px;
      color: #5f6368;
      line-height: 1;
    }

    .rk-export-menu {
      position: absolute;
      bottom: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 20;
      background: #fff;
      border: 1px solid #dadce0;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
      padding: 4px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .rk-export-menu[hidden] {
      display: none;
    }

    .rk-export-option {
      width: 100%;
      border: none;
      background: transparent;
      border-radius: 4px;
      padding: 5px 8px;
      font-family: inherit;
      font-size: 11.5px;
      line-height: 1.4;
      color: #202124;
      text-align: left;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: background 0.12s, color 0.12s;
    }

    .rk-export-option:hover {
      background: #f1f3f4;
    }

    .rk-export-option.active {
      background: #e8f0fe;
      color: #1967d2;
      font-weight: 600;
    }

    .rk-export-target {
      font-size: 11px;
      line-height: 1.4;
      color: #5f6368;
      padding: 0 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-height: 16px;
      height: auto;
      cursor: default;
    }

    .rk-heading-item.selected {
      background: #eef3fd;
      color: #1967d2;
      font-weight: 500;
    }

    .rukopis-tree {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .rk-tab-group {
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 5px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .rk-doc-tab {
      padding: 5px 8px;
      border-radius: 5px;
      font-weight: 600;
      font-size: 12px;
      line-height: 1.4;
      color: #3c4043;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      transition: background 0.15s, color 0.15s;
    }

    .rk-doc-tab:hover {
      background: #f1f3f4;
    }

    .rk-doc-tab.active {
      background: transparent;
      color: #202124;
      border-radius: 0;
      border-bottom: 1.5px solid #9aa0a6;
      padding-bottom: 6px;
      margin-bottom: 2px;
    }

    .rk-doc-tab-title {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .rk-tab-collapse {
      border: none;
      background: transparent;
      color: #5f6368;
      cursor: pointer;
      padding: 3px 6px;
      font-size: 11px;
      line-height: 1.2;
      border-radius: 4px;
      flex-shrink: 0;
      transition: background 0.12s, color 0.12s;
    }

    .rk-tab-collapse:hover {
      background: rgba(0, 0, 0, 0.08);
      color: #202124;
    }

    .rk-headings-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: 2px;
    }

    .rk-heading-item {
      padding: 5px 6px;
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      line-height: 1.4;
      color: #202124;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: background 0.12s;
    }

    .rk-heading-item:hover {
      background: #e8f0fe;
    }

    .rk-heading-item.rk-heading-h1 {
      font-weight: 600;
      padding-left: 6px;
    }

    .rk-heading-item.rk-heading-h2 {
      padding-left: 18px;
      color: #3c4043;
    }

    .rk-heading-item.rk-heading-h3 {
      padding-left: 30px;
      font-size: 11px;
      color: #5f6368;
    }

    .rk-empty-tree {
      font-size: 11px;
      line-height: 1.45;
      color: #5f6368;
      padding: 8px 4px;
      text-align: center;
      overflow-wrap: break-word;
      line-break: strict;
    }

    .rk-export-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    .rk-export-row .rukopis-btn {
      flex: 1 1 0;
      min-width: 44px;
      text-align: center;
      padding: 6px 4px;
    }

    .rk-export-row .rukopis-btn.is-disabled {
      opacity: 0.45;
      background: #f1f3f4;
      border-color: #e0e0e0;
      color: #80868b;
      cursor: not-allowed;
    }

    .rk-export-row .rukopis-btn.is-disabled:hover {
      background: #f1f3f4;
      border-color: #e0e0e0;
      color: #80868b;
    }

    .rk-footer-status {
      padding: 6px 10px;
      border-top: 1px solid #dadce0;
      background: #fff;
      font-size: 11px;
      color: #5f6368;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      min-height: 28px;
      height: auto;
      flex-shrink: 0;
    }

    #rk-status {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.4;
    }

    .rk-stats-badge {
      flex-shrink: 0;
      border: 1px solid #e0e0e0;
      background: #f1f3f4;
      color: #3c4043;
      border-radius: 999px;
      padding: 2px 8px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 500;
      line-height: 1.4;
      height: auto;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s, border-color 0.15s;
    }

    .rk-stats-badge:hover {
      background: #e8f0fe;
      border-color: #1a73e8;
      color: #1967d2;
    }

    /* === Плавающий HUD в Focus-режиме === */
    #rukopis-focus-hud-wrap {
      position: fixed;
      bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      right: calc(24px + env(safe-area-inset-right, 0px));
      pointer-events: auto;
      z-index: 2147483641;
      display: none;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      direction: ltr;
    }

    :host(.gw-focus) #rukopis-focus-hud-wrap {
      display: flex;
    }

    #rukopis-focus-stats {
      font-family: inherit;
      font-size: 11.5px;
      line-height: 1.45;
      color: rgba(0, 0, 0, 0.8);
      padding: 3px 6px;
      min-width: 96px;
      min-height: 20px;
      height: auto;
      text-align: right;
      cursor: pointer;
      user-select: none;
      border-radius: 6px;
      transition: opacity 0.15s ease;
    }

    :host(.gw-focus.gw-dark) #rukopis-focus-stats {
      color: rgba(255, 255, 255, 0.82);
    }

    #rukopis-focus-stats.hidden-stats {
      opacity: 0.48;
      min-width: 0;
      width: 26px;
      height: 24px;
      padding: 3px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.58);
      border: 1px solid rgba(0, 0, 0, 0.14);
    }

    #rukopis-focus-stats.hidden-stats:hover,
    #rukopis-focus-stats.hidden-stats:focus-visible {
      opacity: 1;
    }

    :host(.gw-focus.gw-dark) #rukopis-focus-stats.hidden-stats {
      background: rgba(24, 24, 28, 0.65);
      border-color: rgba(255, 255, 255, 0.18);
    }

    #rukopis-focus-hud {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      max-width: calc(100vw - 48px);
      gap: 6px;
      padding: 7px 10px;
      border-radius: 10px;
      background: rgba(24, 24, 28, 0.9);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #fff;
      backdrop-filter: blur(8px);
      opacity: 0.45;
      transition: opacity 0.2s ease;
      font-family: inherit;
      font-size: 12px;
      align-items: center;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
    }

    #rukopis-focus-hud:hover,
    #rukopis-focus-hud:focus-within {
      opacity: 1;
    }

    #rukopis-focus-hud button {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 6px 10px;
      min-height: 28px;
      height: auto;
      cursor: pointer;
      font-family: inherit;
      font-size: 12px;
      line-height: 1.4;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s;
    }

    #rukopis-focus-hud button.active {
      background: #1a73e8;
    }

    #rukopis-focus-hud button:hover {
      background: rgba(255, 255, 255, 0.25);
    }

    /* Плавающие круглые кнопки +H1/+H2/+H3 в Focus-режиме */
    #rukopis-focus-headings {
      position: fixed;
      top: 20px;
      right: 24px;
      pointer-events: auto;
      z-index: 2147483641;
      display: none;
      flex-direction: column;
      gap: 8px;
      direction: ltr;
    }

    :host(.gw-focus) #rukopis-focus-headings {
      display: flex;
    }

    #rukopis-focus-headings button {
      min-width: 38px;
      min-height: 38px;
      width: auto;
      height: auto;
      padding: 6px;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.14);
      background: rgba(255, 255, 255, 0.72);
      color: #202124;
      backdrop-filter: blur(8px);
      font-family: inherit;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.2;
      letter-spacing: -0.02em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      opacity: 0.35;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      transition: opacity 0.2s ease, background 0.15s ease, transform 0.15s ease;
    }

    #rukopis-focus-headings button:hover,
    #rukopis-focus-headings button:focus-visible {
      opacity: 1;
      background: rgba(255, 255, 255, 0.96);
      transform: scale(1.05);
    }

    :host(.gw-focus.gw-dark) #rukopis-focus-headings button {
      border-color: rgba(255, 255, 255, 0.16);
      background: rgba(24, 24, 28, 0.78);
      color: #fff;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
    }

    :host(.gw-focus.gw-dark) #rukopis-focus-headings button:hover,
    :host(.gw-focus.gw-dark) #rukopis-focus-headings button:focus-visible {
      opacity: 1;
      background: rgba(24, 24, 28, 0.96);
    }

    /* Автоматически прячем плавающие оверлеи при открытом системном диалоге Docs (печать/поиск/статистика) */
    :host(.gw-dialog-hidden) #rukopis-focus-hud-wrap,
    :host(.gw-dialog-hidden) #rukopis-focus-headings,
    :host(.gw-dialog-hidden) #rukopis-sidebar {
      opacity: 0.08;
      pointer-events: none;
    }

    /* Японский и китайский интерфейсы (ja, zh): горизонтальный LTR и запрет висячих знаков препинания */
    :host([data-lang="ja"]) *,
    :host([data-lang="zh_TW"]) *,
    :host([data-lang="zh_CN"]) *,
    .gw-ltr[lang="ja"] *,
    .gw-ltr[lang^="zh"] * {
      line-break: strict;
      word-break: normal;
      overflow-wrap: break-word;
    }

    /* Корейский интерфейс (ko): горизонтальный LTR и перенос строк строго по пробелам */
    :host([data-lang="ko"]),
    :host([data-lang="ko"]) *,
    .gw-ltr[lang="ko"],
    .gw-ltr[lang="ko"] *,
    .gw-ltr[lang="ko"] #rukopis-focus-stats,
    .gw-ltr[lang="ko"] #rukopis-focus-hud button,
    .gw-ltr[lang="ko"] #rukopis-focus-headings button,
    .gw-ltr[lang="ko"] #rukopis-tab {
      word-break: keep-all;
      overflow-wrap: break-word;
    }

    @media (max-width: 1024px) {
      #rukopis-sidebar {
        width: 248px;
        max-width: min(82vw, 284px);
      }
    }

    @media (max-width: 768px) {
      #rukopis-sidebar {
        box-shadow: -6px 0 24px rgba(0, 0, 0, 0.22);
      }
    }

    @media (pointer: coarse) {
      #rukopis-sidebar-toggle {
        width: 28px;
        min-height: 40px;
      }

      .rukopis-btn,
      .rk-tab-collapse,
      .rk-export-trigger,
      .rk-export-option {
        min-height: 34px;
      }
    }

    ${window.GWriterTooltip ? window.GWriterTooltip.TOOLTIP_CSS : ''}
  `;

  const state = {
    focusMode: false,
    darkTheme: true,
    typewriter: true,
    typewriterSound: true,
    focusStatsMode: 'words', // 'words' | 'chars' | 'hidden'
    sidebarCollapsed: false,
    collapsedTabs: {},
    exportScope: 'tab' // 'tab' | 'h1' | 'h2' | 'h3'
  };

  let uiHost = null;
  let uiShadow = null;
  let tooltipCtrl = null;
  let wordSegmenter = null;
  let graphemeSegmenter = null;

  let typewriterObserver = null;
  let observedCursorEl = null;
  let outlineObserver = null;
  let observedOutlineEl = null;
  let chromeResizeObserver = null;
  let observedChromeEl = null;
  let dialogWatchObserver = null;
  let wordCountTimer = null;
  let lastWordCountRunAt = 0;
  let selectionStatsTimer = null;
  let totalManuscriptWords = 0;
  let totalManuscriptChars = 0;
  let activeTabHasDomText = false;
  let lastTabHadDomText = false;
  let isProbingStats = false;
  let lastStatsProbedTab = '';
  let lastTypedWasWordChar = false;
  let recentTypedBuffer = [];
  let liveEditRevision = 0;
  let isSyncingExportStats = false;
  let exportStatsSyncTimer = null;
  let lastTreeSignature = '';
  const tabHeadingsCache = new Map();
  let selectedHeadingRef = null;
  let exportTargetTimer = null;
  let windowFullscreenActivated = false;
  let audioCtx = null;
  let strikeVariant = 0;
  let isMouseSelecting = false;
  let isNavigatingTab = false;
  let isComposingInEditor = false;
  let lastCompositionEndedAt = 0;
  let lastCompositionData = '';
  let lastKeySoundAt = 0;
  let lastDirectKeyCountAt = 0;
  let selectAllPending = false;
  const boundIframeWindows = new WeakSet();
  const handledEvents = new WeakSet();

  const uiEl = (id) => (uiShadow ? uiShadow.getElementById(id) : document.getElementById(id));

  // === Безопасная обёртка для chrome.* ===
  function safeStorageGet(keys, cb) {
    try {
      const list = Array.isArray(keys) ? keys : [keys];
      chrome.storage.local.get(list, (res) => {
        if (!chrome.runtime?.lastError) cb(res || {});
        else cb({});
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

  function saveExportScope() {
    try {
      chrome.storage.local.set({ [EXPORT_SCOPE_KEY]: state.exportScope });
    } catch {
      // Extension context invalidated после обновления — игнорируем
    }
  }

  // === Инициализация ===
  if (!chrome?.runtime?.id) return;

  safeStorageGet([STORAGE_KEY, EXPORT_SCOPE_KEY], (res) => {
    const savedState = res && res[STORAGE_KEY];
    if (savedState) {
      Object.assign(state, savedState);
    }
    if ((!savedState || typeof savedState.sidebarCollapsed !== 'boolean') && window.innerWidth <= 1024) {
      state.sidebarCollapsed = true;
    }
    if (res && ['tab', 'h1', 'h2', 'h3'].includes(res[EXPORT_SCOPE_KEY])) {
      state.exportScope = res[EXPORT_SCOPE_KEY];
    }
    initUI();
    attachIframeListeners();
    observeOutline();
    watchDocsDialogs();
    syncScenesTree();
    refreshWordCounts();
    watchLateDocsMount();
    setupRuntimeMessaging();
  });

  function setStatus(msg) {
    const el = uiEl('rk-status');
    if (el) {
      el.textContent = msg;
      el.setAttribute('data-gw-tip', msg);
    }
  }

  function syncSidebarToggleUI() {
    const sidebar = uiEl('rukopis-sidebar');
    const edgeToggle = uiEl('rukopis-sidebar-toggle');
    if (sidebar) {
      sidebar.classList.toggle('collapsed', state.sidebarCollapsed);
    }
    if (edgeToggle) {
      edgeToggle.textContent = state.sidebarCollapsed ? '«' : '»';
      edgeToggle.setAttribute('aria-expanded', state.sidebarCollapsed ? 'false' : 'true');
      edgeToggle.setAttribute('data-gw-tip', t('panelToggleTip'));
      edgeToggle.setAttribute('aria-label', t('panelToggleTip'));
    }
  }

  function toggleSidebarCollapsed() {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    syncSidebarToggleUI();
    tooltipCtrl?.hide();
    saveState();
  }

  function setTipAttr(el, text, prefer = null) {
    if (!el || !text) return;
    el.setAttribute('data-gw-tip', text);
    el.setAttribute('aria-label', text);
    if (prefer) el.setAttribute('data-tip-prefer', prefer);
    if (el.hasAttribute('title')) el.removeAttribute('title');
  }

  function syncSidebarTopOffset() {
    if (!uiHost) return;
    const chromeEl = document.getElementById('docs-chrome');
    if (!chromeEl) return;
    const topPx = Math.max(0, Math.round(chromeEl.getBoundingClientRect().bottom));
    uiHost.style.setProperty('--gw-sidebar-top', `${topPx}px`);
  }

  function attachChromeResizeObserver() {
    const chromeEl = document.getElementById('docs-chrome');
    if (!chromeEl || typeof ResizeObserver === 'undefined') return;
    if (chromeResizeObserver && observedChromeEl === chromeEl) return;
    chromeResizeObserver?.disconnect();
    observedChromeEl = chromeEl;
    chromeResizeObserver = new ResizeObserver(() => {
      syncSidebarTopOffset();
    });
    chromeResizeObserver.observe(chromeEl);
  }

  // === Построение изолированного Shadow DOM UI ===
  function initUI() {
    if (document.getElementById('gwriter-ui-root')) return;

    const uiLang = getFallbackLang();
    const uiHtmlLang = uiLang.replace('_', '-');

    uiHost = document.createElement('div');
    uiHost.id = 'gwriter-ui-root';
    uiHost.setAttribute('dir', 'ltr');
    uiHost.setAttribute('data-lang', uiLang);
    uiShadow = uiHost.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = SHADOW_UI_CSS;
    uiShadow.appendChild(styleEl);

    const wrapper = document.createElement('div');
    wrapper.className = 'gw-ltr';
    wrapper.setAttribute('dir', 'ltr');
    wrapper.setAttribute('lang', uiHtmlLang);

    const shortcutMod = isMac ? 'Cmd+Option' : 'Ctrl+Alt';
    wrapper.innerHTML = `
      <aside id="rukopis-sidebar" dir="ltr" class="${state.sidebarCollapsed ? 'collapsed' : ''}">
        <button type="button" id="rukopis-sidebar-toggle" data-tip-prefer="left"></button>
        <div class="rukopis-header">
          <button type="button" class="rk-focus-btn" id="rk-toggle-focus">
            <svg class="rk-focus-icon" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2.5 6V3.5A1 1 0 0 1 3.5 2.5H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10"/>
              <circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none"/>
            </svg>
            <span class="rk-focus-btn-label">${t('focusBtn')}</span>
          </button>
          <span class="rukopis-brand">✒️ GWriter</span>
        </div>

        <div class="rukopis-actions">
          <button type="button" class="rukopis-btn" id="rk-refresh-tree" style="flex:0;">↻</button>
          <button type="button" class="rukopis-btn" id="rk-add-tab">${t('addTabBtn')}</button>
          <button type="button" class="rukopis-btn" id="rk-add-h1">${t('addH1Btn')}</button>
          <button type="button" class="rukopis-btn" id="rk-add-h2">${t('addH2Btn')}</button>
          <button type="button" class="rukopis-btn" id="rk-add-h3">${t('addH3Btn')}</button>
        </div>

        <div id="rk-panel-main" class="rk-panel active">

          <button type="button" class="rukopis-btn rukopis-btn-full" id="rk-init-structure">${t('initStructureBtn')}</button>

          <div class="rk-structure-head">
            <span class="rk-section-title" id="rk-structure-label">${t('structureTitle')}</span>
          </div>

          <div class="rukopis-tree" id="rk-tree"></div>

          <div class="rk-section rk-export-card">
            <div class="rk-export-head">
              <span class="rk-export-label" id="rk-export-label">${t('exportTitle')}:</span>
              <div class="rk-export-dropdown" id="rk-export-dropdown">
                <button type="button" class="rk-export-trigger" id="rk-export-scope" aria-haspopup="listbox" aria-expanded="false" data-tip-prefer="top">
                  <span class="rk-export-trigger-text" id="rk-export-scope-text">${getScopeOptionLabel(state.exportScope)}</span>
                  <span class="rk-export-trigger-arrow" aria-hidden="true">▾</span>
                </button>
                <div class="rk-export-menu" id="rk-export-menu" role="listbox" aria-labelledby="rk-export-label" hidden>
                  <button type="button" class="rk-export-option" role="option" data-scope="tab" aria-selected="false">${t('exportScopeTab')}</button>
                  <button type="button" class="rk-export-option" role="option" data-scope="h1" aria-selected="false">${t('exportScopeH1')}</button>
                  <button type="button" class="rk-export-option" role="option" data-scope="h2" aria-selected="false">${t('exportScopeH2')}</button>
                  <button type="button" class="rk-export-option" role="option" data-scope="h3" aria-selected="false">${t('exportScopeH3')}</button>
                </div>
              </div>
            </div>
            <div class="rk-export-target" id="rk-export-target" data-tip-prefer="top"></div>
            <div class="rk-export-row">
              <button type="button" class="rukopis-btn" id="rk-export-md" data-tip-prefer="top">${t('exportMd')}</button>
              <button type="button" class="rukopis-btn" id="rk-export-docx" data-tip-prefer="top">${t('exportDocx')}</button>
              <button type="button" class="rukopis-btn" id="rk-export-rtf" data-tip-prefer="top">${t('exportRtf')}</button>
            </div>
          </div>
        </div>

        <div class="rk-footer-status">
          <span id="rk-status">${t('statusReady')}</span>
          <button type="button" id="rk-word-total" class="rk-stats-badge" data-tip-prefer="top">${t('statsLabel')}</button>
        </div>
      </aside>

      <div id="rukopis-focus-hud-wrap" dir="ltr">
        <div id="rukopis-focus-stats" data-tip-prefer="top"></div>
        <div id="rukopis-focus-hud">
          <button type="button" id="rk-theme" class="${state.darkTheme ? 'active' : ''}" data-tip-prefer="top">${t('hudTheme')}</button>
          <button type="button" id="rk-typewriter" class="${state.typewriter ? 'active' : ''}" data-tip-prefer="top">${t('hudTypewriter')}</button>
          <button type="button" id="rk-sound" class="${state.typewriterSound ? 'active' : ''}" data-tip-prefer="top">${t('hudSound')}</button>
          <button type="button" id="rk-exit-focus" data-tip-prefer="top">${t('exitBtn')}</button>
        </div>
      </div>

      <div id="rukopis-focus-headings" dir="ltr">
        <button type="button" id="rk-focus-h1" data-tip-prefer="left">${t('addH1Btn')}</button>
        <button type="button" id="rk-focus-h2" data-tip-prefer="left">${t('addH2Btn')}</button>
        <button type="button" id="rk-focus-h3" data-tip-prefer="left">${t('addH3Btn')}</button>
      </div>
    `;

    uiShadow.appendChild(wrapper);
    (document.body || document.documentElement).appendChild(uiHost);
    syncSidebarTopOffset();
    attachChromeResizeObserver();
    window.addEventListener('resize', syncSidebarTopOffset);
    window.visualViewport?.addEventListener('resize', syncSidebarTopOffset);

    // Изолированные всплывающие подсказки (270 мс, учёт границ вьюпорта)
    if (window.GWriterTooltip) {
      tooltipCtrl = window.GWriterTooltip.attach({
        rootNode: uiShadow,
        container: wrapper,
        lang: uiHtmlLang,
        delayMs: 270,
        shouldHide: () => document.body.classList.contains('rukopis-stats-probe') || isGoogleDocsDialogOpen()
      });
    }

    // Привязка текстов и тултипов ко всем элементам управления
    syncSidebarToggleUI();
    syncSettingControls();
    syncExportUI();
    setTipAttr(uiEl('rk-refresh-tree'), t('refreshTreeTitle'));
    setTipAttr(uiEl('rk-add-tab'), t('addTabTip'));
    setTipAttr(uiEl('rk-add-h1'), `${t('addH1Tip')} (${shortcutMod}+1)`);
    setTipAttr(uiEl('rk-add-h2'), `${t('addH2Tip')} (${shortcutMod}+2)`);
    setTipAttr(uiEl('rk-add-h3'), `${t('addH3Tip')} (${shortcutMod}+3)`);
    setTipAttr(uiEl('rk-init-structure'), t('initStructureTitle'));
    setTipAttr(uiEl('rk-structure-label'), t('structureTip'));
    setTipAttr(uiEl('rk-export-scope'), t('exportScopeTip'), 'top');
    setTipAttr(uiEl('rk-word-total'), t('statsTip'), 'top');
    setTipAttr(uiEl('rukopis-focus-stats'), t('statsTip'), 'top');
    setTipAttr(uiEl('rk-theme'), t('themeTip'), 'top');
    setTipAttr(uiEl('rk-typewriter'), t('typewriterTip'), 'top');
    setTipAttr(uiEl('rk-sound'), t('soundTip'), 'top');
    setTipAttr(uiEl('rk-exit-focus'), t('exitTip'), 'top');
    setTipAttr(uiEl('rk-focus-h1'), `${t('addH1Tip')} (${shortcutMod}+1)`, 'left');
    setTipAttr(uiEl('rk-focus-h2'), `${t('addH2Tip')} (${shortcutMod}+2)`, 'left');
    setTipAttr(uiEl('rk-focus-h3'), `${t('addH3Tip')} (${shortcutMod}+3)`, 'left');

    [1, 2, 3].forEach((level) => {
      const btn = uiEl(`rk-focus-h${level}`);
      if (!btn) return;
      btn.onmousedown = (e) => e.preventDefault();
      btn.onclick = () => addNativeHeading(level);
    });

    const cycleStats = () => {
      const order = ['words', 'chars', 'hidden'];
      const idx = order.indexOf(state.focusStatsMode);
      state.focusStatsMode = order[(idx + 1) % order.length];
      saveState();
      updateFocusStatsDisplay();
    };

    const statsEl = uiEl('rukopis-focus-stats');
    if (statsEl) {
      statsEl.onmousedown = (e) => e.preventDefault();
      statsEl.onclick = cycleStats;
    }

    const totalBadge = uiEl('rk-word-total');
    if (totalBadge) {
      totalBadge.onclick = () => {
        refreshWordCounts({ allowDialogProbe: true });
      };
    }

    // Кнопки сайдбара
    const edgeToggleBtn = uiEl('rukopis-sidebar-toggle');
    edgeToggleBtn.onmousedown = (e) => e.preventDefault();
    edgeToggleBtn.onclick = toggleSidebarCollapsed;
    uiEl('rk-toggle-focus').onclick = toggleFocusMode;
    uiEl('rk-exit-focus').onclick = () => setFocusMode(false);
    uiEl('rk-refresh-tree').onclick = () => {
      lastTreeSignature = '';
      lastStatsProbedTab = '';
      observeOutline(true);
      syncScenesTree();
      refreshWordCounts();
    };
    uiEl('rk-add-tab').onclick = addNativeTab;
    uiEl('rk-add-h1').onclick = () => addNativeHeading(1);
    uiEl('rk-add-h2').onclick = () => addNativeHeading(2);
    uiEl('rk-add-h3').onclick = () => addNativeHeading(3);
    uiEl('rk-init-structure').onclick = initStructure;

    // Экспорт (кастомный дропдаун области и кнопки форматов)
    const exportDropdown = uiEl('rk-export-dropdown');
    const exportScopeTrigger = uiEl('rk-export-scope');
    const exportScopeMenu = uiEl('rk-export-menu');

    const closeExportMenu = () => {
      if (!exportScopeMenu || exportScopeMenu.hidden) return;
      exportScopeMenu.hidden = true;
      exportScopeTrigger?.setAttribute('aria-expanded', 'false');
    };

    const toggleExportMenu = () => {
      if (!exportScopeMenu) return;
      const willOpen = exportScopeMenu.hidden;
      exportScopeMenu.hidden = !willOpen;
      exportScopeTrigger?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      tooltipCtrl?.hide();
    };

    if (exportScopeTrigger && exportScopeMenu) {
      exportScopeTrigger.onmousedown = () => tooltipCtrl?.hide();
      exportScopeTrigger.onclick = (e) => {
        e.stopPropagation();
        toggleExportMenu();
      };
      exportScopeMenu.querySelectorAll('.rk-export-option').forEach((optBtn) => {
        optBtn.onclick = (e) => {
          e.stopPropagation();
          const chosen = optBtn.getAttribute('data-scope');
          state.exportScope = ['tab', 'h1', 'h2', 'h3'].includes(chosen) ? chosen : 'tab';
          closeExportMenu();
          tooltipCtrl?.hide();
          saveExportScope();
          syncExportUI();
        };
      });

      const handleOutsideExportClick = (e) => {
        if (exportScopeMenu.hidden) return;
        const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
        if (exportDropdown && path.includes(exportDropdown)) return;
        closeExportMenu();
      };
      uiShadow.addEventListener('pointerdown', handleOutsideExportClick, true);
      window.addEventListener('pointerdown', handleOutsideExportClick, true);

      const handleExportEsc = (e) => {
        if (e.key === 'Escape' && !exportScopeMenu.hidden) {
          e.stopPropagation();
          closeExportMenu();
          exportScopeTrigger.focus();
        }
      };
      uiShadow.addEventListener('keydown', handleExportEsc, true);
      window.addEventListener('keydown', handleExportEsc, true);
    }

    uiEl('rk-export-md').onclick = (e) => exportManuscript('md', e);
    ['docx', 'rtf'].forEach((fmt) => {
      const btn = uiEl(`rk-export-${fmt}`);
      if (!btn) return;
      btn.onclick = (e) => {
        if (btn.getAttribute('aria-disabled') === 'true') return;
        exportManuscript(fmt, e);
      };
    });

    // HUD
    uiEl('rk-theme').onclick = toggleDarkTheme;
    uiEl('rk-typewriter').onclick = toggleTypewriter;
    uiEl('rk-sound').onclick = toggleSound;

    // Слушатели только на window (основном и iframe) + дедупликация по WeakSet
    window.addEventListener('keydown', handleGlobalKeydown, true);
    window.addEventListener('keyup', handleGlobalKeyup, true);
    window.addEventListener('focusin', attachIframeListeners, true);
    window.addEventListener('mousedown', () => { isMouseSelecting = true; }, true);
    window.addEventListener('mouseup', () => {
      isMouseSelecting = false;
      scheduleSelectionStatsUpdate();
      scheduleExportTargetRefresh();
    }, true);
    window.addEventListener('pointerup', () => {
      isMouseSelecting = false;
      scheduleSelectionStatsUpdate();
      scheduleExportTargetRefresh();
    }, true);
    window.addEventListener('blur', () => { isMouseSelecting = false; });
    document.addEventListener('selectionchange', () => {
      scheduleSelectionStatsUpdate();
      scheduleExportTargetRefresh();
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && state.focusMode && !windowFullscreenActivated) {
        setFocusMode(false, { skipFullscreen: true });
      } else if (document.fullscreenElement && state.focusMode) {
        triggerEditorRelayout();
      }
    });
  }

  function toggleDarkTheme() {
    state.darkTheme = !state.darkTheme;
    syncSettingControls();
    const isFocusDark = state.focusMode && state.darkTheme;
    document.body.classList.toggle('rukopis-dark', isFocusDark);
    if (uiHost) uiHost.classList.toggle('gw-dark', isFocusDark);
    saveState();
  }

  function toggleTypewriter() {
    state.typewriter = !state.typewriter;
    syncSettingControls();
    const isTw = state.focusMode && state.typewriter;
    document.body.classList.toggle('rukopis-typewriter', isTw);
    if (uiHost) uiHost.classList.toggle('gw-typewriter', isTw);
    if (isTw) startTypewriter();
    else stopTypewriter();
    triggerEditorRelayout();
    saveState();
  }

  function toggleSound() {
    state.typewriterSound = !state.typewriterSound;
    syncSettingControls();
    saveState();
  }

  // === Связь с popup-окном расширения (без доп. разрешений) ===
  function setupRuntimeMessaging() {
    try {
      chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (!msg || typeof msg.type !== 'string') return;
        const payloadState = () => ({
          ok: true,
          docId,
          focusMode: state.focusMode,
          darkTheme: state.darkTheme,
          typewriter: state.typewriter,
          typewriterSound: state.typewriterSound,
          focusStatsMode: state.focusStatsMode,
          sidebarCollapsed: state.sidebarCollapsed,
          words: totalManuscriptWords,
          chars: totalManuscriptChars
        });

        if (msg.type === 'GWRITER_GET_STATE') {
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_TOGGLE_FOCUS') {
          toggleFocusMode();
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_TOGGLE_THEME') {
          toggleDarkTheme();
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_TOGGLE_TYPEWRITER') {
          toggleTypewriter();
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_TOGGLE_SOUND') {
          toggleSound();
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_CYCLE_STATS') {
          const order = ['words', 'chars', 'hidden'];
          const idx = order.indexOf(state.focusStatsMode);
          state.focusStatsMode = order[(idx + 1) % order.length];
          saveState();
          updateFocusStatsDisplay();
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_TOGGLE_SIDEBAR') {
          toggleSidebarCollapsed();
          sendResponse(payloadState());
        } else if (msg.type === 'GWRITER_ADD_HEADING' && [1, 2, 3].includes(Number(msg.level))) {
          addNativeHeading(Number(msg.level)).then(() => sendResponse(payloadState()));
          return true;
        }
      });
    } catch {
      // Ignore if messaging unavailable
    }
  }

  // === Нативная структура (Вкладки + H1/H2/H3) ===

  function syncSettingControls() {
    const focusBtn = uiEl('rk-toggle-focus');
    if (focusBtn) {
      focusBtn.classList.toggle('active', state.focusMode);
      const labelEl = focusBtn.querySelector('.rk-focus-btn-label');
      if (labelEl) {
        labelEl.textContent = state.focusMode ? t('exitBtn') : t('focusBtn');
      }
      setTipAttr(focusBtn, state.focusMode ? t('exitTip') : `${t('focusTip')} (Alt+Shift+F)`);
    }

    const themeBtn = uiEl('rk-theme');
    const twBtn = uiEl('rk-typewriter');
    const sndBtn = uiEl('rk-sound');

    if (themeBtn) themeBtn.classList.toggle('active', state.darkTheme);
    if (twBtn) twBtn.classList.toggle('active', state.typewriter);
    if (sndBtn) sndBtn.classList.toggle('active', state.typewriterSound);
  }

  function isVisibleOverlayElement(el) {
    if (!el || !el.isConnected) return false;
    if (el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
    if (el.style?.display === 'none' || el.style?.visibility === 'hidden' || el.style?.opacity === '0') {
      return false;
    }
    if (el.closest('[aria-hidden="true"], [hidden]')) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0) {
      return false;
    }
    const r = el.getBoundingClientRect();
    if (r.width <= 12 || r.height <= 12) return false;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    return r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;
  }

  function isGoogleDocsDialogOpen() {
    if (document.body?.classList.contains('rukopis-stats-probe')) return false;
    const blockingDialogs = document.querySelectorAll(
      '.modal-dialog, .kix-document-stats-dialog, .docs-findinput-container, [role="dialog"][aria-modal="true"]'
    );
    return Array.from(blockingDialogs).some((el) => isVisibleOverlayElement(el));
  }

  function hasOpenDocsMenuOrDialog() {
    if (isGoogleDocsDialogOpen()) return true;
    const menus = document.querySelectorAll('.goog-menu');
    return Array.from(menus).some((el) => isVisibleOverlayElement(el));
  }

  function syncDialogHiddenState() {
    if (!uiHost) return;
    const hidden = isGoogleDocsDialogOpen();
    uiHost.classList.toggle('gw-dialog-hidden', hidden);
    if (hidden) tooltipCtrl?.hide();
  }

  function watchDocsDialogs() {
    if (dialogWatchObserver || !document.body) return;
    let lastCheckAt = 0;
    let throttleTimer = null;
    const INTERVAL_MS = 220;

    const scheduleCheck = () => {
      const elapsed = Date.now() - lastCheckAt;
      if (elapsed >= INTERVAL_MS) {
        if (throttleTimer) {
          clearTimeout(throttleTimer);
          throttleTimer = null;
        }
        lastCheckAt = Date.now();
        syncDialogHiddenState();
        return;
      }
      if (!throttleTimer) {
        throttleTimer = setTimeout(() => {
          throttleTimer = null;
          lastCheckAt = Date.now();
          syncDialogHiddenState();
        }, INTERVAL_MS - elapsed);
      }
    };

    dialogWatchObserver = new MutationObserver(() => {
      scheduleCheck();
    });
    dialogWatchObserver.observe(document.body, {
      childList: true
    });
  }

  function isMainEditorInputTarget(e) {
    if (!e) return true;
    const iframe = document.querySelector(SEL.iframe);
    const target = e.target;

    // События из редакторского iframe (.docs-texteventtarget-iframe) принимаем всегда
    if (
      iframe &&
      (e.currentTarget === iframe.contentWindow ||
        target === iframe ||
        (iframe.contentDocument &&
          (target === iframe.contentDocument ||
            target?.ownerDocument === iframe.contentDocument)))
    ) {
      return true;
    }

    // В основном окне отсекаем поля заголовка документа, поиска Ctrl+F, переименования вкладок и комментариев
    const excludeSel = [
      'input',
      'textarea',
      'select',
      '.docs-title-input',
      '#docs-title-input',
      '.docs-title-outer',
      '.docs-findinput-container',
      '.docs-findinput-input',
      '.kix-findandreplaceview',
      '.chapter-item-input',
      '.docs-rename-input',
      '[class*="docos-"]',
      '[aria-label*="комментар" i]',
      '[aria-label*="comment" i]'
    ].join(', ');

    const topActive = document.activeElement;
    if (topActive && topActive !== document.body && topActive !== iframe) {
      if (
        topActive.tagName === 'INPUT' ||
        topActive.tagName === 'TEXTAREA' ||
        topActive.tagName === 'SELECT' ||
        topActive.closest(excludeSel)
      ) {
        return false;
      }
    }

    if (target && target !== window && target !== document) {
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        (target.closest && target.closest(excludeSel))
      ) {
        return false;
      }
    }

    return true;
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

    if ((e.ctrlKey || e.metaKey) && ['KeyF', 'KeyP'].includes(e.code)) {
      setTimeout(syncDialogHiddenState, 150);
    }

    if (e.code === 'Escape' && state.focusMode) {
      if (hasOpenDocsMenuOrDialog()) return;
      e.preventDefault();
      e.stopPropagation();
      setFocusMode(false);
      return;
    }

    if (!isMainEditorInputTarget(e)) return;

    const isUndoOrRedo =
      (e.ctrlKey || e.metaKey) &&
      !e.altKey &&
      (e.code === 'KeyZ' || (!e.shiftKey && e.code === 'KeyY'));

    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyA') {
      selectAllPending = true;
    } else if (e.code !== 'Backspace' && e.code !== 'Delete' && !['ControlLeft', 'ControlRight', 'MetaLeft', 'MetaRight'].includes(e.code)) {
      selectAllPending = false;
    }

    if (isUndoOrRedo) {
      clearRecentTypedBuffer();
      liveEditRevision += 1;
      scheduleExportStatsSync(2700);
    }

    if (state.focusMode) {
      if (state.typewriter) {
        if (state.typewriterSound) {
          playTypewriterSound(e);
        }
        requestAnimationFrame(centerCursor);
      }
      if (!isUndoOrRedo) {
        trackLiveKeystrokeStats(e);
      }
      scheduleSelectionStatsUpdate();
      scheduleThrottledWordCount();
    } else if (!document.hidden) {
      if (!activeTabHasDomText && !isUndoOrRedo) {
        const isPureModOrNav =
          ['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'MetaLeft', 'MetaRight', 'AltLeft', 'AltRight', 'CapsLock', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Tab'].includes(e.code) ||
          ((e.metaKey || e.ctrlKey) && e.code === 'KeyA');
        if (!isPureModOrNav) {
          liveEditRevision += 1;
          scheduleExportStatsSync(2700);
        }
      }
      scheduleThrottledWordCount();
    }
  }

  function handleGlobalKeyup(e) {
    if (handledEvents.has(e)) return;
    handledEvents.add(e);

    if (e.code === 'Escape' && state.focusMode && !hasOpenDocsMenuOrDialog()) {
      e.preventDefault();
      e.stopPropagation();
      setFocusMode(false);
      return;
    }

    if (!isMainEditorInputTarget(e)) return;

    if (state.focusMode) {
      scheduleSelectionStatsUpdate();
    }
  }

  function splitGraphemes(str) {
    const s = String(str || '');
    if (!s) return [];
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      try {
        const seg = new Intl.Segmenter(getLocaleTagForSegmenter(), { granularity: 'grapheme' });
        return Array.from(seg.segment(s), (part) => part.segment);
      } catch {
        // Fallback below
      }
    }
    return Array.from(s);
  }

  function clearRecentTypedBuffer() {
    recentTypedBuffer = [];
    lastTypedWasWordChar = false;
  }

  function getRecentBufferLastChar() {
    return recentTypedBuffer.length > 0 ? recentTypedBuffer[recentTypedBuffer.length - 1] : '';
  }

  function pushToRecentTypedBuffer(str) {
    const clean = String(str || '').replace(/\r\n/g, '\n');
    if (!clean) return;
    const parts = splitGraphemes(clean);
    for (let i = 0; i < parts.length; i++) {
      recentTypedBuffer.push(parts[i]);
    }
    if (recentTypedBuffer.length > 120) {
      recentTypedBuffer = recentTypedBuffer.slice(-120);
    }
    const last = getRecentBufferLastChar();
    lastTypedWasWordChar = Boolean(last && !/\s/.test(last));
  }

  function updateSidebarWordBadge() {
    const totalEl = uiEl('rk-word-total');
    if (totalEl) {
      totalEl.textContent = totalManuscriptWords > 0
        ? t('wordsShort', totalManuscriptWords)
        : t('statsLabel');
    }
  }

  function appendLiveInsertedText(inserted, isSingleImeCommit = false) {
    const str = String(inserted || '');
    if (!str || activeTabHasDomText || isProbingStats) return;

    const gCount = countGraphemes(str);
    totalManuscriptChars += gCount;

    const trimmed = str.trim();
    if (!trimmed) {
      pushToRecentTypedBuffer(str);
    } else {
      const startsWithSpace = /^\s/.test(str);
      if (isSingleImeCommit && gCount === 1 && !startsWithSpace && lastTypedWasWordChar) {
        // Непрерывный поток слогов хангыля в одном слове не увеличивает счётчик слов
      } else {
        const wCount = countWordsInText(trimmed);
        if (!startsWithSpace && lastTypedWasWordChar && wCount > 0 && /^[\p{L}\p{N}]/u.test(str)) {
          totalManuscriptWords += Math.max(0, wCount - 1);
        } else {
          totalManuscriptWords += wCount;
        }
      }
      pushToRecentTypedBuffer(str);
    }
    liveEditRevision += 1;
    updateSidebarWordBadge();
    updateFocusStatsDisplay();
  }

  function handleIframeCompositionEnd(e) {
    if (!isMainEditorInputTarget(e)) return;
    isComposingInEditor = false;
    const committed = String(e.data || '');
    lastCompositionData = committed;
    lastCompositionEndedAt = performance.now();

    if (state.focusMode) {
      if (state.typewriter && state.typewriterSound && performance.now() - lastKeySoundAt > 45) {
        playTypewriterSound({ key: committed || 'Process', code: 'ImeCommit' });
      }
      if (committed) {
        appendLiveInsertedText(committed, true);
        scheduleExportStatsSync(2700);
      }
      if (state.typewriter) requestAnimationFrame(centerCursor);
      scheduleThrottledWordCount();
    } else if (!document.hidden) {
      if (committed) {
        liveEditRevision += 1;
        scheduleExportStatsSync(2700);
      }
      scheduleThrottledWordCount();
    }
  }

  function handleIframeInput(e) {
    if (!isMainEditorInputTarget(e)) return;
    if (e.isComposing || isComposingInEditor) return;

    const now = performance.now();
    const data = String(e.data || '');
    const justComposed = now - lastCompositionEndedAt < 65 && data === lastCompositionData;
    const justCountedKeydown = now - lastDirectKeyCountAt < 65;

    if (!justComposed && !justCountedKeydown && data && e.inputType !== 'insertFromPaste') {
      if (state.focusMode) {
        if (state.typewriter && state.typewriterSound && now - lastKeySoundAt > 45) {
          playTypewriterSound({ key: data, code: 'ImeInput' });
        }
        appendLiveInsertedText(data, e.inputType === 'insertFromComposition' || e.inputType === 'insertCompositionText');
        scheduleExportStatsSync(2700);
      } else if (!activeTabHasDomText) {
        liveEditRevision += 1;
        scheduleExportStatsSync(2700);
      }
    }

    if (state.focusMode && state.typewriter) {
      requestAnimationFrame(centerCursor);
    }
    if (state.focusMode || !document.hidden) {
      scheduleThrottledWordCount();
    }
  }

  function attachIframeListeners() {
    if (state.focusMode && state.typewriter && (!observedCursorEl || !observedCursorEl.isConnected)) {
      startTypewriter();
    }
    const iframe = document.querySelector(SEL.iframe);
    if (!iframe) return;
    try {
      const win = iframe.contentWindow;
      if (win && !boundIframeWindows.has(win)) {
        win.addEventListener('keydown', handleGlobalKeydown, true);
        win.addEventListener('keyup', handleGlobalKeyup, true);
        win.addEventListener('compositionstart', (e) => {
          if (isMainEditorInputTarget(e)) isComposingInEditor = true;
        }, true);
        win.addEventListener('compositionend', handleIframeCompositionEnd, true);
        win.addEventListener('input', handleIframeInput, true);
        win.addEventListener('paste', (e) => {
          if (activeTabHasDomText || !isMainEditorInputTarget(e)) return;
          const pasted = e.clipboardData?.getData('text/plain') || '';
          if (pasted) {
            if (state.focusMode) {
              appendLiveInsertedText(pasted, false);
            } else {
              liveEditRevision += 1;
            }
            scheduleExportStatsSync(2700);
            scheduleThrottledWordCount();
          }
        }, true);
        win.addEventListener('cut', (e) => {
          if (activeTabHasDomText || !isMainEditorInputTarget(e)) return;
          if (state.focusMode) {
            if (selectAllPending) {
              selectAllPending = false;
              totalManuscriptWords = 0;
              totalManuscriptChars = 0;
              clearRecentTypedBuffer();
            } else {
              const cutText = getSelectedDocsText() || e.clipboardData?.getData('text/plain') || '';
              if (cutText) {
                totalManuscriptWords = Math.max(0, totalManuscriptWords - countWordsInText(cutText));
                totalManuscriptChars = Math.max(0, totalManuscriptChars - countGraphemes(cutText));
                clearRecentTypedBuffer();
              }
            }
            updateSidebarWordBadge();
            updateFocusStatsDisplay();
          }
          liveEditRevision += 1;
          scheduleExportStatsSync(2700);
          scheduleThrottledWordCount();
        }, true);
        win.addEventListener('mousedown', () => {
          tooltipCtrl?.hide();
          isMouseSelecting = true;
          selectAllPending = false;
          clearRecentTypedBuffer();
        }, true);
        win.addEventListener('mouseup', () => {
          isMouseSelecting = false;
          scheduleSelectionStatsUpdate();
          scheduleExportTargetRefresh();
        }, true);
        win.addEventListener('pointerup', () => {
          isMouseSelecting = false;
          scheduleSelectionStatsUpdate();
          scheduleExportTargetRefresh();
        }, true);
        if (iframe.contentDocument) {
          iframe.contentDocument.addEventListener('selectionchange', () => {
            scheduleSelectionStatsUpdate();
            scheduleExportTargetRefresh();
          });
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
    if (!e || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const isImeKey = Boolean(e.isComposing || isComposingInEditor || e.key === 'Process' || e.keyCode === 229);
    const isNonCharControl = ['Tab', 'End', 'Home', 'Insert', 'Alt', 'Meta', 'Help', 'Pause', 'Clear'].includes(e.key) || /^F\d{1,2}$/.test(e.key || '');
    const isTypingChar = Boolean(
      e.key &&
      !isNonCharControl &&
      e.key !== 'Process' &&
      e.code !== 'Space' &&
      (e.code === 'ImeCommit' || e.code === 'ImeInput' || countGraphemes(e.key) === 1)
    );
    const isSpecial = ['Enter', 'NumpadEnter', 'Space', 'Backspace', 'Delete'].includes(e.code);
    if (!isImeKey && !isTypingChar && !isSpecial) return;

    const ctx = ensureAudioContext();
    if (!ctx) return;

    lastKeySoundAt = performance.now();
    const now = ctx.currentTime;
    const jitter = 0.9 + Math.random() * 0.2;

    if (!isImeKey && (e.code === 'Enter' || e.code === 'NumpadEnter')) {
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
        view: window,
        detail: 1,
        button: 0,
        buttons: type === 'mousedown' ? 1 : 0
      }));
    });
    return true;
  }

  function activateTabElement(tabEl) {
    if (!tabEl) return false;
    const labelTarget = tabEl.querySelector(
      ':scope > .chapter-item-label, :scope > .chapter-item-title, :scope > .chapter-item-inner, .chapter-item-label, .chapter-item-title'
    );
    const target = (labelTarget && !labelTarget.closest('.chapter-item-menu-button')) ? labelTarget : tabEl;
    return simulateClosureClick(target);
  }

  async function applyHeadingStyle(level) {
    dispatchHeadingShortcut(level);
    focusEditorInput();
    return true;
  }

  // === Наблюдение за структурой и подсчёт слов ===
  function observeOutline(forceReconnect = false) {
    const container = document.querySelector(SEL.outlineContainer);
    if (!container) {
      if (outlineObserver && (!observedOutlineEl || !observedOutlineEl.isConnected)) {
        outlineObserver.disconnect();
        outlineObserver = null;
        observedOutlineEl = null;
      }
      return false;
    }

    if (!forceReconnect && outlineObserver && observedOutlineEl === container && observedOutlineEl.isConnected) {
      return true;
    }

    if (outlineObserver) {
      outlineObserver.disconnect();
      outlineObserver = null;
    }

    observedOutlineEl = container;
    outlineObserver = new MutationObserver(() => {
      if (document.hidden) return;
      syncScenesTree();
      scheduleThrottledWordCount();
    });
    outlineObserver.observe(container, { childList: true, subtree: true, characterData: true });
    return true;
  }

  function watchLateDocsMount() {
    let bootstrapTimer = null;
    let bodyObserver = null;

    const tryAttach = () => {
      attachIframeListeners();
      const attachedOutline = observeOutline();
      syncScenesTree();
      if (attachedOutline && document.querySelector(SEL.iframe)) {
        refreshWordCounts();
        if (bodyObserver) {
          bodyObserver.disconnect();
          bodyObserver = null;
        }
        if (bootstrapTimer) {
          clearTimeout(bootstrapTimer);
          bootstrapTimer = null;
        }
        return true;
      }
      return false;
    };

    if (tryAttach()) return;

    const scheduleTry = (delayMs = 200) => {
      if (bootstrapTimer) return;
      bootstrapTimer = setTimeout(() => {
        bootstrapTimer = null;
        tryAttach();
      }, delayMs);
    };

    bodyObserver = new MutationObserver((mutations) => {
      const outlineReady = Boolean(observedOutlineEl && observedOutlineEl.isConnected);
      const iframeReady = Boolean(document.querySelector(SEL.iframe));
      const onlyEditorMutations =
        outlineReady &&
        iframeReady &&
        mutations.every((m) => m.target?.nodeType === 1 && m.target.closest('.kix-appview-editor'));
      if (onlyEditorMutations) return;

      scheduleTry(200);
    });

    if (document.body) {
      bodyObserver.observe(document.body, { childList: true, subtree: true });
    }

    setTimeout(() => {
      tryAttach();
    }, 1200);
  }

  function scheduleThrottledWordCount() {
    if (document.hidden) return;
    const INTERVAL_MS = 2200;
    const elapsed = Date.now() - lastWordCountRunAt;

    if (elapsed >= INTERVAL_MS) {
      if (wordCountTimer) {
        clearTimeout(wordCountTimer);
        wordCountTimer = null;
      }
      lastWordCountRunAt = Date.now();
      refreshWordCounts();
      return;
    }

    if (!wordCountTimer) {
      wordCountTimer = setTimeout(() => {
        wordCountTimer = null;
        lastWordCountRunAt = Date.now();
        if (!document.hidden) refreshWordCounts();
      }, INTERVAL_MS - elapsed);
    }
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
    if (e.isComposing || isComposingInEditor || e.key === 'Process' || e.keyCode === 229) return;

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.code)) {
      clearRecentTypedBuffer();
      return;
    }

    const isWordBackspace =
      e.code === 'Backspace' &&
      ((isMac && e.altKey && !e.metaKey && !e.ctrlKey) ||
        (!isMac && e.ctrlKey && !e.metaKey && !e.altKey));

    if (e.metaKey || e.ctrlKey || (e.altKey && !isWordBackspace)) return;

    if (e.code === 'Backspace' || e.code === 'Delete') {
      if (selectAllPending) {
        selectAllPending = false;
        totalManuscriptWords = 0;
        totalManuscriptChars = 0;
        clearRecentTypedBuffer();
        liveEditRevision += 1;
        updateSidebarWordBadge();
        updateFocusStatsDisplay();
        scheduleExportStatsSync(2700);
        return;
      }

      const sel = getSelectedDocsText();
      if (sel && sel.length > 0) {
        const delWords = countWordsInText(sel);
        const delChars = countGraphemes(sel);
        totalManuscriptWords = Math.max(0, totalManuscriptWords - delWords);
        totalManuscriptChars = Math.max(0, totalManuscriptChars - delChars);
        clearRecentTypedBuffer();
        liveEditRevision += 1;
        updateSidebarWordBadge();
        updateFocusStatsDisplay();
        scheduleExportStatsSync(2700);
        return;
      }

      if (isWordBackspace) {
        liveEditRevision += 1;
        if (totalManuscriptWords > 0) totalManuscriptWords -= 1;
        let removedLen = 0;
        while (recentTypedBuffer.length > 0 && /\s/.test(getRecentBufferLastChar())) {
          recentTypedBuffer.pop();
          removedLen += 1;
        }
        while (recentTypedBuffer.length > 0 && !/\s/.test(getRecentBufferLastChar())) {
          recentTypedBuffer.pop();
          removedLen += 1;
        }
        totalManuscriptChars = Math.max(0, totalManuscriptChars - Math.max(1, removedLen));
        if (totalManuscriptChars === 0) totalManuscriptWords = 0;
        const newLast = getRecentBufferLastChar();
        lastTypedWasWordChar = Boolean(newLast && !/\s/.test(newLast));
        updateSidebarWordBadge();
        updateFocusStatsDisplay();
        scheduleExportStatsSync(2700);
        return;
      }

      liveEditRevision += 1;
      if (totalManuscriptChars > 0) totalManuscriptChars -= 1;
      if (e.code === 'Backspace' && recentTypedBuffer.length > 0) {
        const popped = recentTypedBuffer.pop();
        const prev = getRecentBufferLastChar();
        if (popped && !/\s/.test(popped) && (!prev || /\s/.test(prev))) {
          if (totalManuscriptWords > 0) totalManuscriptWords -= 1;
        }
        lastTypedWasWordChar = Boolean(prev && !/\s/.test(prev));
      } else {
        lastTypedWasWordChar = false;
      }
      if (totalManuscriptChars === 0) totalManuscriptWords = 0;
      updateSidebarWordBadge();
      updateFocusStatsDisplay();
      scheduleExportStatsSync(2700);
      return;
    }

    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      clearRecentTypedBuffer();
      liveEditRevision += 1;
      scheduleExportStatsSync(2700);
      return;
    }

    const isNonCharControl = ['Tab', 'End', 'Home', 'Insert', 'Alt', 'Meta', 'Help', 'Pause', 'Clear'].includes(e.key) || /^F\d{1,2}$/.test(e.key || '');
    if (e.key && !isNonCharControl && countGraphemes(e.key) === 1) {
      lastDirectKeyCountAt = performance.now();
      totalManuscriptChars += 1;
      if (!/\s/.test(e.key) && !lastTypedWasWordChar) {
        totalManuscriptWords += 1;
      }
      pushToRecentTypedBuffer(e.key);
      liveEditRevision += 1;
      updateSidebarWordBadge();
      updateFocusStatsDisplay();
      scheduleExportStatsSync(2700);
    }
  }

  function scheduleSelectionStatsUpdate() {
    if (!state.focusMode) return;
    clearTimeout(selectionStatsTimer);
    selectionStatsTimer = setTimeout(updateFocusStatsDisplay, 80);
  }

  function updateFocusStatsDisplay() {
    const el = uiEl('rukopis-focus-stats');
    if (!el) return;

    const mode = state.focusStatsMode || 'words';
    el.classList.toggle('hidden-stats', mode === 'hidden');
    if (mode === 'hidden') {
      el.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 13V8M8 13V3M13 13V6"/></svg>';
      return;
    }

    const selectedText = state.focusMode ? getSelectedDocsText() : '';
    const hasSelection = selectedText.trim().length > 0;
    const words = hasSelection ? countWordsInText(selectedText) : totalManuscriptWords;
    const chars = hasSelection ? countGraphemes(selectedText) : totalManuscriptChars;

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

  function getLocaleTagForSegmenter() {
    const langMap = {
      en: 'en',
      ru: 'ru',
      ko: 'ko',
      ja: 'ja',
      zh_TW: 'zh-Hant',
      zh_CN: 'zh-Hans'
    };
    return langMap[getFallbackLang()] || 'en';
  }

  function countGraphemes(text) {
    const str = String(text || '');
    if (!str) return 0;

    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      try {
        if (!graphemeSegmenter) {
          graphemeSegmenter = new Intl.Segmenter(getLocaleTagForSegmenter(), { granularity: 'grapheme' });
        }
        let count = 0;
        for (const _seg of graphemeSegmenter.segment(str)) {
          count++;
        }
        return count;
      } catch {
        // Fallback below
      }
    }

    return Array.from(str).length;
  }

  function countWordsInText(text) {
    const clean = String(text || '').trim();
    if (!clean) return 0;

    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      try {
        if (!wordSegmenter) {
          wordSegmenter = new Intl.Segmenter(getLocaleTagForSegmenter(), { granularity: 'word' });
        }
        let count = 0;
        for (const seg of wordSegmenter.segment(clean)) {
          if (seg.isWordLike) count++;
        }
        return count;
      } catch {
        // Fallback below
      }
    }

    return clean.split(/\s+/).filter((tok) => /[\p{L}\p{N}]/u.test(tok)).length;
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

  let lastActiveTabKey = '';

  function getStableTabKey(el, root, idx) {
    const directId =
      el.getAttribute('data-tab-id') ||
      root?.getAttribute?.('data-tab-id') ||
      el.getAttribute('data-id') ||
      root?.getAttribute?.('data-id') ||
      el.getAttribute('aria-controls') ||
      el.getAttribute('aria-owns');
    if (directId && directId.trim()) {
      return `id:${directId.trim()}`;
    }

    const domId = el.getAttribute('id') || root?.getAttribute?.('id');
    if (domId && domId.trim() && !/^:\w+$/.test(domId.trim())) {
      return `dom:${domId.trim()}`;
    }

    return `idx:${idx}`;
  }

  function isTabElementActive(el) {
    if (!el || !el.isConnected) return false;
    if (
      el.getAttribute('aria-selected') === 'true' ||
      el.getAttribute('aria-current') === 'true' ||
      el.getAttribute('aria-current') === 'page'
    ) {
      return true;
    }

    const headerChild = el.querySelector(
      ':scope > .chapter-item-inner, :scope > .chapter-item-label, :scope > .chapter-item-title, :scope > [role="button"]'
    );
    if (
      headerChild &&
      (headerChild.getAttribute('aria-selected') === 'true' ||
        headerChild.getAttribute('aria-current') === 'true' ||
        headerChild.getAttribute('aria-current') === 'page')
    ) {
      return true;
    }

    const explicitActiveRe = /(?:^|\s)(?:chapter-item-selected|docs-chapter-item-selected|navigation-item-selected|goog-tree-item-selected|is-selected|selected|active)(?=\s|$)/i;
    const ownClass = typeof el.className === 'string' ? el.className : '';
    if (explicitActiveRe.test(ownClass)) return true;

    const childClass = typeof headerChild?.className === 'string' ? headerChild.className : '';
    return explicitActiveRe.test(childClass);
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

  function readNativeStructure(fallbackActiveKey = '') {
    const rawTabEls = Array.from(document.querySelectorAll(SEL.tabItem));
    const tabEls = rawTabEls.filter((el) => !rawTabEls.some((other) => {
      if (other === el || !el.contains(other)) return false;
      const elId = el.getAttribute('data-tab-id');
      const otherId = other.getAttribute('data-tab-id');
      if (elId && otherId && elId !== otherId) return false;
      const group = other.closest('[role="group"]');
      if (group && group !== el && el.contains(group)) return false;
      return true;
    }));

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
        const key = getStableTabKey(el, root, idx);
        return {
          index: idx,
          key,
          el,
          root,
          ownedContainers: collectOwnedContainers(el, root),
          title,
          active: isTabElementActive(el),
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
      fromCache: false,
      title: node.textContent.replace(/\s+/g, ' ').trim(),
      level: detectHeadingLevel(node, hasTabs)
    });

    if (!hasTabs) {
      return { tabs: [], headings: rawHeadingNodes.map(toHeadingObj) };
    }

    let assignedByOwnership = false;
    const unassignedNodes = [];

    rawHeadingNodes.forEach((node) => {
      const owners = tabs.filter(
        (tab) => tab.ownedContainers.some((c) => c.contains(node)) || tab.root.contains(node)
      );
      const owner = owners.length <= 1
        ? owners[0]
        : owners.find((cand) => !owners.some((other) => other !== cand && cand.root.contains(other.root))) || owners[owners.length - 1];
      if (owner) {
        owner.headings.push(toHeadingObj(node));
        assignedByOwnership = true;
      } else {
        unassignedNodes.push(node);
      }
    });

    if (!assignedByOwnership && unassignedNodes.length > 0) {
      const sameTreeContainer = (elA, elB) => {
        const treeA = elA?.closest?.('[role="tree"], .chapter-list, .docs-chapter-list');
        return Boolean(treeA && treeA.contains(elB));
      };
      const interleaved = tabs.length > 1 && unassignedNodes.some((node) =>
        Boolean(tabs[1].el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING) ||
        sameTreeContainer(tabs[1].el, node)
      );

      if (interleaved) {
        unassignedNodes.forEach((node) => {
          let owner = null;
          for (const tab of tabs) {
            if (tab.el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) {
              owner = tab;
            }
          }
          if (owner) owner.headings.push(toHeadingObj(node));
        });
        assignedByOwnership = true;
      }
    }

    if (!tabs.some((x) => x.active) && fallbackActiveKey) {
      const matched = tabs.find((tItem) => tItem.key === fallbackActiveKey);
      if (matched) matched.active = true;
    }
    if (!tabs.some((x) => x.active) && tabs.length > 0) {
      tabs[0].active = true;
    }

    const activeTabObj = tabs.find((x) => x.active);

    if (!assignedByOwnership && unassignedNodes.length > 0) {
      const externalContainers = Array.from(
        document.querySelectorAll('.navigation-widget-content, .docs-outline-container')
      ).filter((c) => !tabs.some((tab) => tab.root.contains(c)));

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

    const resolvedTabs = tabs.map((tab) => {
      if (tab.headings.length === 0 && !tab.active && tabHeadingsCache.has(tab.key)) {
        return {
          ...tab,
          headings: tabHeadingsCache.get(tab.key).map((h) => ({ ...h, fromCache: true }))
        };
      }
      return tab;
    });

    const activeResolved = resolvedTabs.find((x) => x.active);
    return { tabs: resolvedTabs, headings: activeResolved ? activeResolved.headings : [] };
  }

  function findMatchingHeading(list, heading) {
    if (!Array.isArray(list) || !heading) return null;
    return (
      list.find((h) => !h.fromCache && h.el?.isConnected && h.title === heading.title && h.level === heading.level) ||
      list.find((h) => !h.fromCache && h.el?.isConnected && h.title === heading.title) ||
      null
    );
  }

  async function navigateToHeading(tab, heading) {
    if (!heading) return;
    isNavigatingTab = true;
    try {
      let structure = readNativeStructure(lastActiveTabKey);
      const findLiveTab = (s) => {
        if (!tab) return null;
        return (
          s.tabs.find((item) => item.key === tab.key) ||
          s.tabs.find((item) => item.title === tab.title) ||
          null
        );
      };

      let liveTab = findLiveTab(structure);
      const needsTabSwitch = Boolean(tab && ((liveTab && !liveTab.active) || (!liveTab && !tab.active)));

      if (needsTabSwitch) {
        let tabEl = liveTab?.el?.isConnected ? liveTab.el : (tab?.el?.isConnected ? tab.el : null);
        if (!tabEl || !isVisibleElement(tabEl)) {
          await ensureLeftTabsPanelOpen();
          structure = readNativeStructure(lastActiveTabKey);
          liveTab = findLiveTab(structure);
          tabEl = liveTab?.el?.isConnected ? liveTab.el : null;
        }

        if (tabEl) {
          lastActiveTabKey = liveTab?.key || tab.key;
          lastStatsProbedTab = '';
          totalManuscriptWords = 0;
          totalManuscriptChars = 0;
          clearRecentTypedBuffer();
          liveEditRevision += 1;
          activateTabElement(tabEl);

          const deadline = Date.now() + 1600;
          let match = null;
          let tabBecameActiveAt = 0;

          while (Date.now() < deadline) {
            await sleep(70);
            const next = readNativeStructure(lastActiveTabKey);
            const refreshedTab = findLiveTab(next);
            if (refreshedTab?.active && !tabBecameActiveAt) {
              tabBecameActiveAt = Date.now();
            }
            match = findMatchingHeading(refreshedTab?.headings || [], heading) || findMatchingHeading(next.headings, heading);
            if (tabBecameActiveAt && match && isOutlineNodeVisible(match.el)) {
              break;
            }
            if (match && tabBecameActiveAt && Date.now() - tabBecameActiveAt > 180) {
              break;
            }
          }

          if (match?.el?.isConnected) {
            match.el.scrollIntoView?.({ block: 'nearest' });
            await sleep(40);
            simulateClosureClick(match.el);
          }
          refreshWordCounts();
          focusEditorInput();
          return;
        }
      }

      if (!heading.fromCache && heading.el?.isConnected && isOutlineNodeVisible(heading.el)) {
        simulateClosureClick(heading.el);
        focusEditorInput();
        return;
      }

      await ensureLeftTabsPanelOpen();
      structure = readNativeStructure(lastActiveTabKey);
      liveTab = findLiveTab(structure);
      const liveMatch = findMatchingHeading(liveTab?.headings || structure.headings, heading);
      const fallbackTarget = liveMatch?.el || (heading.el?.isConnected ? heading.el : null);
      if (fallbackTarget) {
        fallbackTarget.scrollIntoView?.({ block: 'nearest' });
        simulateClosureClick(fallbackTarget);
      }
      focusEditorInput();
    } catch {
      // Безопасно подавляем сбои от перестройки DOM во время перехода между вкладками
    } finally {
      isNavigatingTab = false;
      lastTreeSignature = '';
      syncScenesTree();
    }
  }

  function syncScenesTree() {
    if (state.focusMode && state.typewriter && (!observedCursorEl || !observedCursorEl.isConnected)) {
      startTypewriter();
    }

    const treeEl = uiEl('rk-tree');
    if (!treeEl) return;

    const { tabs, headings } = readNativeStructure(lastActiveTabKey);

    tabs.forEach((tab) => {
      const hasLiveHeadings = tab.headings.some((h) => !h.fromCache);
      if (hasLiveHeadings) {
        tabHeadingsCache.set(
          tab.key,
          tab.headings.filter((h) => !h.fromCache).map((h) => ({ ...h, fromCache: true }))
        );
      } else if (tab.active && !isNavigatingTab) {
        tabHeadingsCache.set(tab.key, []);
      }
    });

    const activeTabObj = tabs.find((x) => x.active);
    if (activeTabObj) {
      if (lastActiveTabKey && lastActiveTabKey !== activeTabObj.key) {
        totalManuscriptWords = 0;
        totalManuscriptChars = 0;
        clearRecentTypedBuffer();
        liveEditRevision += 1;
        lastStatsProbedTab = '';
        lastTabHadDomText = false;
      }
      lastActiveTabKey = activeTabObj.key;
    }
    syncExportUI({ tabs, headings });

    const initBtn = uiEl('rk-init-structure');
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
      const tabKey = ownerTab ? ownerTab.key : '__default__';
      listItems.forEach((h, hIdx) => {
        const item = document.createElement('div');
        const isSel = Boolean(
          selectedHeadingRef &&
          selectedHeadingRef.tabKey === tabKey &&
          selectedHeadingRef.index === hIdx &&
          selectedHeadingRef.title === h.title
        );
        item.className = `rk-heading-item rk-heading-h${h.level}${isSel ? ' selected' : ''}`;
        item.textContent = h.title;
        setTipAttr(item, h.title);
        item.onclick = () => {
          selectedHeadingRef = { tabKey, index: hIdx, title: h.title, level: h.level };
          treeEl.querySelectorAll('.rk-heading-item.selected').forEach((node) => node.classList.remove('selected'));
          item.classList.add('selected');
          syncExportUI();
          navigateToHeading(ownerTab, h);
        };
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

        const collapseBtn = document.createElement('button');
        collapseBtn.type = 'button';
        collapseBtn.className = 'rk-tab-collapse';
        collapseBtn.textContent = isCollapsed ? '▸' : '▾';
        setTipAttr(collapseBtn, t('collapseTabTitle'));
        collapseBtn.onmousedown = (e) => e.preventDefault();
        collapseBtn.onclick = (e) => {
          e.stopPropagation();
          tooltipCtrl?.hide();
          state.collapsedTabs[tab.key] = !isCollapsed;
          saveState();
          lastTreeSignature = '';
          syncScenesTree();
        };

        const titleSpan = document.createElement('span');
        titleSpan.className = 'rk-doc-tab-title';
        titleSpan.textContent = tab.title;
        setTipAttr(titleSpan, tab.title);

        tabRow.appendChild(collapseBtn);
        tabRow.appendChild(titleSpan);
        tabRow.onclick = async () => {
          tooltipCtrl?.hide();
          lastActiveTabKey = tab.key;
          lastStatsProbedTab = '';
          totalManuscriptWords = 0;
          totalManuscriptChars = 0;
          clearRecentTypedBuffer();
          liveEditRevision += 1;
          let targetEl = tab.el?.isConnected ? tab.el : null;
          if (!targetEl || !isVisibleElement(targetEl)) {
            await ensureLeftTabsPanelOpen();
            const refreshed = readNativeStructure(lastActiveTabKey).tabs.find(
              (item) => item.key === tab.key || item.title === tab.title
            );
            targetEl = refreshed?.el?.isConnected ? refreshed.el : targetEl;
          }
          if (targetEl) activateTabElement(targetEl);
          setTimeout(() => {
            lastTreeSignature = '';
            syncScenesTree();
            refreshWordCounts();
          }, 300);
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

    const excludeSpacesRe = /(без\s+пробелов|excluding\s+spaces|スペースを除く|不含空格|不包含空格|공백\s*제외)/i;
    const wordsRe = /(слова|words|単語|字詞|字词|單詞|单词|단어)/i;
    const charsRe = /(символы|знаки|characters|文字|字元|字符|글자|문자)/i;

    const rows = Array.from(dialog.querySelectorAll('tr, [role="row"]'));
    rows.forEach((row) => {
      const txt = row.textContent.replace(/\s+/g, ' ').trim();
      const numMatch = txt.match(/\d[\d\s,.\u00A0\u202F]*/);
      if (!numMatch) return;
      const num = parseInt(numMatch[0].replace(/\D/g, ''), 10);
      if (Number.isNaN(num)) return;

      if (wordsRe.test(txt)) {
        words = num;
      } else if (charsRe.test(txt) && !excludeSpacesRe.test(txt)) {
        chars = num;
      }
    });

    if (words === null && chars === null) {
      const text = dialog.textContent || '';
      const wMatch = text.match(/(?:слова|words|単語|字詞|字词|單詞|单词|단어)[^\d]*(\d[\d\s,.\u00A0\u202F]*)/i);
      const cMatch = text.match(/(?:символы|знаки|characters|文字|字元|字符|글자|문자)(?!\s*(?:без\s+пробелов|excluding|スペースを除く|不含空格|不包含空格|공백\s*제외|（|\())[^\d]*(\d[\d\s,.\u00A0\u202F]*)/i);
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
          return style.display !== 'none' && /(слова|words|символы|characters|単語|文字|字詞|字词|字元|字符|단어|글자)/i.test(d.textContent || '');
        }) || null;
      }, 650);

      if (!dialog) return null;

      const parsed = parseStatsDialogNumbers(dialog);
      const closeBtn = Array.from(dialog.querySelectorAll('button, [role="button"], .modal-dialog-title-close')).find((b) =>
        /^(ок|ok|закрыть|close|отмена|cancel|閉じる|キャンセル|確定|關閉|取消|确定|关闭|확인|닫기|취소)$/i.test(b.textContent.trim()) ||
        /(закрыть|close|閉じる|關閉|关闭|닫기)/i.test(b.getAttribute('aria-label') || '')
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

  function scheduleExportStatsSync(delayMs = 2700) {
    clearTimeout(exportStatsSyncTimer);
    const scheduledRevision = liveEditRevision;
    exportStatsSyncTimer = setTimeout(() => {
      exportStatsSyncTimer = null;
      if (!document.hidden) {
        syncWordCountsFromExport(scheduledRevision);
      }
    }, delayMs);
  }

  async function syncWordCountsFromExport(expectedRevision = liveEditRevision) {
    if (isSyncingExportStats || !docId) return false;
    const reqRevision = typeof expectedRevision === 'number' ? expectedRevision : liveEditRevision;
    isSyncingExportStats = true;
    try {
      const url = buildDocsExportUrl(docId, 'txt', getActiveDocsTabId());
      const resp = await fetchExportViaBackground(url, 'text');
      if (!resp?.ok || typeof resp.text !== 'string') {
        return false;
      }
      if (liveEditRevision !== reqRevision) {
        return false;
      }

      const cleanText = resp.text.replace(/^\uFEFF/, '');
      const words = countWordsInText(cleanText);
      let chars = 0;
      const lines = cleanText.replace(/\r\n/g, '\n').split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].replace(/\u200B/g, '').trim();
        if (!line) continue;
        chars += countGraphemes(line);
      }

      totalManuscriptWords = words;
      totalManuscriptChars = chars;
      updateSidebarWordBadge();
      updateFocusStatsDisplay();
      return true;
    } catch {
      return false;
    } finally {
      isSyncingExportStats = false;
    }
  }

  async function refreshWordCounts(options = {}) {
    try {
      const paragraphs = Array.from(document.querySelectorAll('.kix-appview-editor .kix-paragraphrenderer'));
      let words = 0;
      let chars = 0;
      let lineBlocks = [];
      let hasDomContainers = false;
      let statsWidgetParsed = false;
      let dialogProbed = false;
      activeTabHasDomText = false;

      if (paragraphs.length > 0) {
        hasDomContainers = true;
        paragraphs.forEach((p) => {
          const txt = p.textContent.replace(/\u200B/g, '').trim();
          if (!txt) return;
          words += countWordsInText(txt);
          chars += countGraphemes(txt);
        });
        if (words > 0 || chars > 0) {
          activeTabHasDomText = true;
          lastTabHadDomText = true;
        }
      }

      if (words === 0 && chars === 0) {
        lineBlocks = Array.from(
          document.querySelectorAll('.kix-appview-editor .kix-lineview-text-block, .kix-appview-editor .kix-wordhtmlgenerator-word-node')
        );
        if (lineBlocks.length > 0) {
          hasDomContainers = true;
          lineBlocks.forEach((el) => {
            const txt = el.textContent.replace(/\u200B/g, '').trim();
            if (!txt) return;
            words += countWordsInText(txt);
            chars += countGraphemes(txt);
          });
          if (words > 0 || chars > 0) {
            activeTabHasDomText = true;
            lastTabHadDomText = true;
          }
        }
      }

      if (words === 0 && chars === 0) {
        const statsWidget = document.querySelector('.kix-document-stats-widget');
        if (statsWidget) {
          const widgetTxt = statsWidget.textContent || '';
          const m = widgetTxt.match(/\d[\d\s,.\u00A0\u202F]*/);
          if (m) {
            statsWidgetParsed = true;
            const parsedNum = parseInt(m[0].replace(/\D/g, ''), 10) || 0;
            if (/(символ|знак|char|文字|字元|字符|글자|문자)/i.test(widgetTxt)) {
              chars = parsedNum;
            } else {
              words = parsedNum;
            }
          }
        }
      }

      const activeTabKey = lastActiveTabKey || '__default__';
      if ((words === 0 || chars === 0) && options.allowDialogProbe && lastStatsProbedTab !== activeTabKey) {
        const probed = await probeActiveTabStatsFromDialog();
        lastStatsProbedTab = activeTabKey;
        if (probed) {
          dialogProbed = true;
          if (words === 0) words = probed.words;
          if (chars === 0) chars = probed.chars;
        }
      }

      if (words > 0 || chars > 0 || activeTabHasDomText || statsWidgetParsed || dialogProbed || (lastTabHadDomText && hasDomContainers)) {
        totalManuscriptWords = words;
        totalManuscriptChars = chars;
      }

      updateSidebarWordBadge();
      updateFocusStatsDisplay();
      syncScenesTree();

      if (!activeTabHasDomText && words === 0 && chars === 0) {
        syncWordCountsFromExport(liveEditRevision);
      }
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
        (el) => isVisibleElement(el) && /(переименовать|rename|名前を変更|重新命名|重命名|이름\s*바꾸기)/i.test(el.textContent.trim())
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

  function getScopeOptionLabel(scope) {
    if (scope === 'h1') return t('exportScopeH1');
    if (scope === 'h2') return t('exportScopeH2');
    if (scope === 'h3') return t('exportScopeH3');
    return t('exportScopeTab');
  }

  function normalizeHeadingComparable(text) {
    return String(text || '')
      .replace(/\s*\{#[^}]+\}\s*$/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, '$1')
      .replace(/[*_`~[\]]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function detectCursorHeadingIndex(activeTabKey, tabHeadings) {
    if (!Array.isArray(tabHeadings) || tabHeadings.length === 0) return -1;

    const activeOutlineIdx = tabHeadings.findIndex((h) => {
      if (h.fromCache || !h.el || !h.el.isConnected) return false;
      if (isTabElementActive(h.el)) return true;
      if (h.el.classList?.contains('location-indicator-highlight') || h.el.classList?.contains('navigation-item-selected')) {
        return true;
      }
      return Boolean(
        h.el.closest?.('.location-indicator-highlight, .navigation-item-selected, [aria-current], [aria-selected="true"]')
      );
    });
    if (activeOutlineIdx !== -1) return activeOutlineIdx;

    const caret = document.querySelector(SEL.cursorCaret);
    if (caret) {
      const caretRect = caret.getBoundingClientRect();
      if (caretRect.height > 0) {
        const headingEls = Array.from(
          document.querySelectorAll('.kix-appview-editor [role="heading"], .kix-appview-editor h1, .kix-appview-editor h2, .kix-appview-editor h3')
        );
        if (headingEls.length > 0) {
          let lastPassedTitle = '';
          headingEls.forEach((el) => {
            const r = el.getBoundingClientRect();
            const txt = (el.textContent || '').replace(/\u200B/g, '').replace(/\s+/g, ' ').trim();
            if (txt && r.height > 0 && r.top <= caretRect.top + 10) {
              lastPassedTitle = normalizeHeadingComparable(txt);
            }
          });
          if (lastPassedTitle) {
            const idx = tabHeadings.findIndex((h) => normalizeHeadingComparable(h.title) === lastPassedTitle);
            if (idx !== -1) return idx;
          }
        }
      }
    }

    if (selectedHeadingRef && selectedHeadingRef.tabKey === activeTabKey) {
      const byIdx = tabHeadings[selectedHeadingRef.index];
      if (byIdx && byIdx.title === selectedHeadingRef.title) return selectedHeadingRef.index;
      const byTitle = tabHeadings.findIndex(
        (h) => h.title === selectedHeadingRef.title && h.level === selectedHeadingRef.level
      );
      if (byTitle !== -1) return byTitle;
      const loose = tabHeadings.findIndex((h) => h.title === selectedHeadingRef.title);
      if (loose !== -1) return loose;
    }

    return -1;
  }

  function resolveExportTarget(structureOverride = null) {
    const { tabs, headings } = structureOverride || readNativeStructure(lastActiveTabKey);
    const activeTabObj = tabs.find((tab) => tab.active);
    const activeTabKey = activeTabObj?.key || lastActiveTabKey || '__default__';
    const activeTabName = activeTabObj?.title || FOLDER_MANUSCRIPT;
    const tabHeadings = activeTabObj ? activeTabObj.headings : headings;
    const requestedScope = ['tab', 'h1', 'h2', 'h3'].includes(state.exportScope) ? state.exportScope : 'tab';

    if (requestedScope === 'tab') {
      return {
        requestedScope,
        effectiveScope: 'tab',
        fallback: false,
        tabKey: activeTabKey,
        tabName: activeTabName,
        title: activeTabName,
        heading: null,
        headingIndex: -1,
        headings: tabHeadings
      };
    }

    const cursorIdx = detectCursorHeadingIndex(activeTabKey, tabHeadings);
    if (cursorIdx >= 0) {
      const reqLevel = Number(requestedScope.slice(1));
      let matchedIdx = -1;
      for (let lvl = reqLevel; lvl >= 1; lvl--) {
        for (let i = cursorIdx; i >= 0; i--) {
          const h = tabHeadings[i];
          if (!h) continue;
          if (h.level < lvl) break;
          if (h.level === lvl) {
            matchedIdx = i;
            break;
          }
        }
        if (matchedIdx !== -1) break;
      }

      if (matchedIdx !== -1) {
        const matched = tabHeadings[matchedIdx];
        const effectiveScope = `h${Math.min(3, Math.max(1, matched.level))}`;
        return {
          requestedScope,
          effectiveScope,
          fallback: effectiveScope !== requestedScope,
          tabKey: activeTabKey,
          tabName: activeTabName,
          title: matched.title,
          heading: matched,
          headingIndex: matchedIdx,
          headings: tabHeadings
        };
      }
    }

    return {
      requestedScope,
      effectiveScope: 'tab',
      fallback: true,
      tabKey: activeTabKey,
      tabName: activeTabName,
      title: activeTabName,
      heading: null,
      headingIndex: -1,
      headings: tabHeadings
    };
  }

  function syncExportUI(structureOverride = null) {
    const scopeTextEl = uiEl('rk-export-scope-text');
    const scopeMenu = uiEl('rk-export-menu');
    const targetEl = uiEl('rk-export-target');
    const target = resolveExportTarget(structureOverride);

    if (scopeTextEl) {
      scopeTextEl.textContent = getScopeOptionLabel(target.requestedScope);
    }
    if (scopeMenu) {
      scopeMenu.querySelectorAll('.rk-export-option').forEach((optBtn) => {
        const isSelected = optBtn.getAttribute('data-scope') === target.requestedScope;
        optBtn.classList.toggle('active', isSelected);
        optBtn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      });
    }

    if (targetEl) {
      const displayText = target.fallback
        ? `↳ [${getScopeOptionLabel(target.effectiveScope)}] ${target.title}`
        : `↳ ${target.title}`;
      if (targetEl.textContent !== displayText) {
        targetEl.textContent = displayText;
      }
      setTipAttr(targetEl, displayText, 'top');
    }

    const mdBtn = uiEl('rk-export-md');
    if (mdBtn) {
      mdBtn.classList.remove('is-disabled');
      mdBtn.setAttribute('aria-disabled', 'false');
      setTipAttr(mdBtn, t('exportMdTip'), 'top');
    }

    const allowTabFormats = target.requestedScope === 'tab';
    ['docx', 'rtf'].forEach((fmt) => {
      const btn = uiEl(`rk-export-${fmt}`);
      if (!btn) return;
      btn.classList.toggle('is-disabled', !allowTabFormats);
      btn.setAttribute('aria-disabled', allowTabFormats ? 'false' : 'true');
      setTipAttr(
        btn,
        allowTabFormats ? t('exportBtnTip', `.${fmt}`) : t('exportTabOnlyTip'),
        'top'
      );
    });
  }

  function scheduleExportTargetRefresh() {
    clearTimeout(exportTargetTimer);
    exportTargetTimer = setTimeout(() => {
      if (!state.focusMode && uiHost && !state.sidebarCollapsed) {
        syncExportUI();
      }
    }, 150);
  }

  function closeOpenMenus() {
    const target = document.activeElement || document.body;
    if (!target) return;
    ['keydown', 'keyup'].forEach((type) => {
      target.dispatchEvent(new KeyboardEvent(type, {
        key: 'Escape',
        code: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true
      }));
    });
  }

  function getActiveDocsTabId(targetOverride = null) {
    const validTabIdRe = /^t\.[a-zA-Z0-9_-]+$/;

    try {
      const searchTab = new URLSearchParams(location.search).get('tab');
      if (searchTab && validTabIdRe.test(searchTab.trim())) {
        return searchTab.trim();
      }
      const rawHash = location.hash.replace(/^#/, '');
      if (rawHash) {
        const hashTab = new URLSearchParams(rawHash).get('tab') || rawHash.match(/(?:^|&)tab=([^&]+)/)?.[1];
        const decoded = hashTab ? decodeURIComponent(hashTab.trim()) : '';
        if (decoded && validTabIdRe.test(decoded)) {
          return decoded;
        }
      }
    } catch {
      // Ignore malformed URL params
    }

    const tabNodes = Array.from(document.querySelectorAll(SEL.tabItem));
    const activeTabEl = tabNodes.find((el) => isTabElementActive(el));
    if (activeTabEl) {
      const domTabId =
        activeTabEl.getAttribute('data-tab-id') ||
        activeTabEl.querySelector?.('[data-tab-id]')?.getAttribute('data-tab-id');
      if (domTabId && validTabIdRe.test(domTabId.trim())) {
        return domTabId.trim();
      }
    }

    const tabKey = targetOverride?.tabKey || lastActiveTabKey || '';
    if (tabKey.startsWith('id:')) {
      const idVal = tabKey.slice(3).trim();
      if (validTabIdRe.test(idVal)) return idVal;
    }

    return '';
  }

  function buildDocsExportUrl(targetDocId, format, tabId = '') {
    const id = targetDocId || docId;
    const base = `${location.origin}${docBasePath}/d/${encodeURIComponent(id)}/export?format=${encodeURIComponent(format)}`;
    return tabId ? `${base}&tab=${encodeURIComponent(tabId)}` : base;
  }

  function fetchExportViaBackground(url, responseType = 'text') {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: 'GWRITER_FETCH_EXPORT', url, responseType }, (resp) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, error: chrome.runtime.lastError.message });
            return;
          }
          resolve(resp || { ok: false, error: 'Empty response from background' });
        });
      } catch (err) {
        resolve({ ok: false, error: err?.message || String(err) });
      }
    });
  }

  function base64ToBlob(base64, contentType = 'application/octet-stream') {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: contentType });
  }

  function plainTextWithHeadingsToMarkdown(plain, tabHeadings = []) {
    const lines = String(plain || '').replace(/\u200B/g, '').replace(/\u00A0/g, ' ').replace(/\r\n/g, '\n').split('\n');
    let headingCursor = 0;

    const result = lines.map((line) => {
      const normLine = normalizeHeadingComparable(line);
      if (normLine && headingCursor < tabHeadings.length && !/^#{1,6}\s+/.test(line.trim())) {
        for (let j = headingCursor; j < tabHeadings.length; j++) {
          if (normalizeHeadingComparable(tabHeadings[j].title) === normLine) {
            headingCursor = j + 1;
            const prefix = '#'.repeat(Math.min(3, Math.max(1, tabHeadings[j].level)));
            return `${prefix} ${line.trim()}`;
          }
        }
      }
      return line;
    });

    return result.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }

  async function extractActiveTabMarkdown(tabHeadings = [], tabId = '') {
    if (!docId) return '';
    const resolvedTabId = tabId || getActiveDocsTabId();

    const mdUrl = buildDocsExportUrl(docId, 'md', resolvedTabId);
    const mdResp = await fetchExportViaBackground(mdUrl, 'text');
    if (mdResp?.ok && mdResp.text && mdResp.text.trim()) {
      return mdResp.text;
    }
    console.warn('[GWriter export] md fetch failed:', mdUrl, mdResp?.status, mdResp?.error || 'empty');

    const txtUrl = buildDocsExportUrl(docId, 'txt', resolvedTabId);
    const txtResp = await fetchExportViaBackground(txtUrl, 'text');
    if (txtResp?.ok && txtResp.text && txtResp.text.trim()) {
      return plainTextWithHeadingsToMarkdown(txtResp.text, tabHeadings);
    }
    console.warn('[GWriter export] txt fallback failed:', txtUrl, txtResp?.status, txtResp?.error || 'empty');

    return '';
  }

  function sliceMarkdownSection(markdown, tabHeadings, targetHeadingIndex, stopLevel) {
    const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
    const mdHeadings = [];
    let inFence = false;

    lines.forEach((line, lineIdx) => {
      if (/^\s*(?:```|~~~)/.test(line)) {
        inFence = !inFence;
        return;
      }
      if (inFence) return;
      const m = line.match(/^(#{1,6})\s+(.+?)(?:\s+#*)?$/);
      if (m) {
        mdHeadings.push({
          lineIdx,
          level: m[1].length,
          norm: normalizeHeadingComparable(m[2])
        });
      }
    });

    if (!mdHeadings.length || targetHeadingIndex < 0 || !tabHeadings[targetHeadingIndex]) {
      return markdown;
    }

    let startMdPos = -1;
    if (tabHeadings.length > 0) {
      let mdCursor = 0;
      for (let tIdx = 0; tIdx <= targetHeadingIndex; tIdx++) {
        const th = tabHeadings[tIdx];
        const thNorm = normalizeHeadingComparable(th.title);
        let found = mdHeadings.findIndex(
          (mh, mIdx) => mIdx >= mdCursor && mh.norm === thNorm && mh.level === th.level
        );
        if (found === -1) {
          found = mdHeadings.findIndex((mh, mIdx) => mIdx >= mdCursor && mh.norm === thNorm);
        }
        if (found !== -1) {
          if (tIdx === targetHeadingIndex) startMdPos = found;
          mdCursor = found + 1;
        }
      }
    }

    if (startMdPos === -1) {
      const targetNorm = normalizeHeadingComparable(tabHeadings[targetHeadingIndex].title);
      startMdPos = mdHeadings.findIndex((mh) => mh.norm === targetNorm);
    }
    if (startMdPos === -1) return markdown;

    const startLine = mdHeadings[startMdPos].lineIdx;
    let endLine = lines.length;
    for (let k = startMdPos + 1; k < mdHeadings.length; k++) {
      if (mdHeadings[k].level <= stopLevel) {
        endLine = mdHeadings[k].lineIdx;
        break;
      }
    }

    const sliced = lines.slice(startLine, endLine).join('\n').trim();
    return sliced ? `${sliced}\n` : markdown;
  }

  function sanitizeFilename(rawName) {
    const clean = String(rawName || '')
      .replace(/[\\/:*?"<>|\x00-\x1F]/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 96);
    return clean || 'export';
  }

  function downloadBlobFile(filename, blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadTextFile(filename, content) {
    downloadBlobFile(filename, new Blob([content], { type: 'text/markdown;charset=utf-8' }));
  }

  async function copyTextToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const copied = document.execCommand('copy');
      ta.remove();
      return Boolean(copied);
    } catch {
      return false;
    }
  }

  function isMenuElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const menuRoot = el.closest('.goog-menu, [role="menu"]');
    if (menuRoot) {
      const cs = getComputedStyle(menuRoot);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function findVisibleMenuItem(pattern) {
    const candidates = Array.from(document.querySelectorAll(SEL.menuItem));
    return candidates.find((el) => {
      if (!isMenuElementVisible(el)) return false;
      const text = (el.textContent || '').replace(/\u00A0/g, ' ').trim();
      return pattern.test(text);
    }) || null;
  }

  async function waitForVisibleMenuItem(pattern, timeoutMs = 900) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const found = findVisibleMenuItem(pattern);
      if (found) return found;
      await sleep(35);
    }
    return null;
  }

  function dispatchHoverEvents(el) {
    if (!el) return;
    const target = el.closest('.goog-menuitem, [role="menuitem"]') || el;
    const rect = target.getBoundingClientRect();
    const clientX = Math.round(rect.left + rect.width / 2);
    const clientY = Math.round(rect.top + rect.height / 2);
    ['mouseover', 'mouseenter', 'mousemove'].forEach((type) => {
      target.dispatchEvent(new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX,
        clientY
      }));
    });
  }

  async function openTopDocsMenu(menuEl) {
    if (!menuEl) return;
    const rect = menuEl.getBoundingClientRect();
    const clientX = Math.round(rect.left + rect.width / 2);
    const clientY = Math.round(rect.top + rect.height / 2);
    menuEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, cancelable: true, view: window, clientX, clientY }));
    menuEl.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window, detail: 1, button: 0, buttons: 1, clientX, clientY }));
    await sleep(30);
    menuEl.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window, detail: 1, button: 0, buttons: 0, clientX, clientY }));
  }

  async function exportTabViaFetch(mode, targetName, tabId = '') {
    if (!docId) return false;
    const format = ['md', 'docx', 'rtf', 'txt'].includes(mode) ? mode : 'txt';
    const isBinary = format === 'docx' || format === 'rtf';
    const url = buildDocsExportUrl(docId, format, tabId);

    const resp = await fetchExportViaBackground(url, isBinary ? 'base64' : 'text');
    if (!resp?.ok) {
      console.warn('[GWriter export] tab export failed:', url, resp?.status, resp?.error);
      return false;
    }

    let blob;
    if (isBinary) {
      if (!resp.base64) {
        console.warn('[GWriter export] empty base64 response:', url);
        return false;
      }
      blob = base64ToBlob(resp.base64, resp.contentType || 'application/octet-stream');
    } else {
      if (typeof resp.text !== 'string' || resp.text.length === 0) {
        console.warn('[GWriter export] empty text response:', url);
        return false;
      }
      blob = new Blob([resp.text], { type: resp.contentType || 'text/plain;charset=utf-8' });
    }

    if (!blob || blob.size === 0) return false;
    const filename = `${sanitizeFilename(targetName || 'document')}.${format}`;
    downloadBlobFile(filename, blob);
    setStatus(t('statusExportStarted', filename));
    return true;
  }

  async function exportTabViaDocsMenu(mode, targetName) {
    const hadFocus = state.focusMode;
    if (hadFocus) {
      document.body.classList.add('rukopis-menu-probe');
      await sleep(40);
    }

    try {
      const fileMenu = document.querySelector(SEL.fileMenu);
      if (!fileMenu) {
        setStatus(t('statusExportMenuNotFound'));
        return;
      }

      const downloadPattern = /^(скачать|download|ダウンロード|下載|下载|다운로드)/i;

      await openTopDocsMenu(fileMenu);
      let downloadMenu = await waitForVisibleMenuItem(downloadPattern, 600);
      if (!downloadMenu) {
        simulateClosureClick(fileMenu);
        downloadMenu = await waitForVisibleMenuItem(downloadPattern, 700);
      }
      if (!downloadMenu) {
        closeOpenMenus();
        setStatus(t('statusExportMenuNotFound'));
        return;
      }

      const formatPatterns = {
        docx: /(microsoft\s*word|\.docx)/i,
        rtf: /(rich\s*text|\.rtf)/i,
        txt: /(обычный\s*текст|plain\s*text|書式なしテキスト|純文字|纯文本|일반\s*텍스트|\.txt)/i,
        md: /(markdown|\.md)/i
      };
      const pattern = formatPatterns[mode] || formatPatterns.txt;

      dispatchHoverEvents(downloadMenu);
      let formatItem = await waitForVisibleMenuItem(pattern, 450);
      if (!formatItem) {
        simulateClosureClick(downloadMenu);
        formatItem = await waitForVisibleMenuItem(pattern, 700);
      }
      if (!formatItem) {
        closeOpenMenus();
        setStatus(t('statusExportMenuNotFound'));
        return;
      }

      const itemTarget = formatItem.closest('.goog-menuitem, [role="menuitem"]') || formatItem;
      simulateClosureClick(itemTarget);
      setStatus(t('statusExportStarted', targetName));
      focusEditorInput();
    } finally {
      if (hadFocus) {
        document.body.classList.remove('rukopis-menu-probe');
      }
    }
  }

  // === Экспорт вкладки или раздела (Current Tab / Current H1-H3) ===
  async function exportManuscript(mode, evt = null) {
    try {
      const target = resolveExportTarget();
      const altCopy = Boolean(evt && evt.altKey);

      if (mode !== 'md' && target.requestedScope !== 'tab') {
        setStatus(t('exportTabOnlyTip'));
        return;
      }

      setStatus(t('statusExporting'));
      const tabId = getActiveDocsTabId(target);

      if (target.requestedScope === 'tab' && !altCopy) {
        const fetched = await exportTabViaFetch(mode, target.tabName, tabId);
        if (!fetched) {
          await exportTabViaDocsMenu(mode, target.tabName);
        }
        return;
      }

      const fullMd = await extractActiveTabMarkdown(target.headings, tabId);
      if (!fullMd || !fullMd.trim()) {
        setStatus(t('statusMarkdownEmpty'));
        return;
      }

      let outputMd = fullMd;
      if (target.effectiveScope !== 'tab' && target.headingIndex >= 0) {
        const stopLevel = Number(target.effectiveScope.slice(1));
        outputMd = sliceMarkdownSection(fullMd, target.headings, target.headingIndex, stopLevel) || fullMd;
      }

      if (altCopy) {
        const copied = await copyTextToClipboard(outputMd);
        setStatus(copied ? t('statusCopiedMarkdown', target.title) : t('statusMarkdownEmpty'));
      } else {
        const filename = `${sanitizeFilename(target.title)}.md`;
        downloadTextFile(filename, outputMd);
        setStatus(t('statusExportStarted', filename));
      }
    } catch (err) {
      closeOpenMenus();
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
    tooltipCtrl?.hide();

    document.body.classList.toggle('rukopis-focus', enabled);
    document.body.classList.toggle('rukopis-dark', enabled && state.darkTheme);
    document.body.classList.toggle('rukopis-typewriter', enabled && state.typewriter);

    if (uiHost) {
      uiHost.classList.toggle('gw-focus', enabled);
      uiHost.classList.toggle('gw-dark', enabled && state.darkTheme);
      uiHost.classList.toggle('gw-typewriter', enabled && state.typewriter);
    }
    syncSettingControls();

    if (enabled) {
      attachIframeListeners();
      observeOutline();
      updateFocusStatsDisplay();
      if (!activeTabHasDomText) {
        syncWordCountsFromExport(liveEditRevision);
        setTimeout(() => refreshWordCounts(), 120);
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
  function findCursorContainer() {
    return document.querySelector(SEL.cursor) || document.querySelector(SEL.cursorFallback);
  }

  function centerCursor() {
    if (isMouseSelecting) return;
    if (state.focusMode && state.typewriter && (!observedCursorEl || !observedCursorEl.isConnected)) {
      startTypewriter();
    }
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
    const cursorContainer = findCursorContainer();
    if (!cursorContainer) return;
    if (typewriterObserver && observedCursorEl === cursorContainer && observedCursorEl.isConnected) {
      requestAnimationFrame(centerCursor);
      return;
    }

    stopTypewriter();
    observedCursorEl = cursorContainer;
    typewriterObserver = new MutationObserver(() => {
      if (state.focusMode && state.typewriter) {
        if (!observedCursorEl || !observedCursorEl.isConnected) {
          startTypewriter();
          return;
        }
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
    observedCursorEl = null;
  }
})();
