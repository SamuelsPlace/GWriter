/**
 * GWriterDeep — Google Apps Script module for Google Docs
 * Features:
 *   1. Industry formatting presets (Manuscript, Book, Web, Academic, Screenplay)
 *      with full margins, first-line indent, spacing, and Normal-text styling
 *      without touching Heading 1-6 styles.
 *   2. Dialogue typography formatting (RU em-dash vs EN curly quotes).
 *   3. Sources & Bibliography generator (GOST R 7.0.5-2008, APA 7th, Chicago).
 */

const PT_PER_CM = 28.3464567;

function onOpen() {
  DocumentApp.getUi()
    .createMenu('GWriterDeep')
    .addItem('Открыть панель / Open Sidebar', 'showSidebar')
    .addToUi();
}

function showSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('GWriterDeep')
    .setWidth(300);
  DocumentApp.getUi().showSidebar(html);
}

function isRussianLocale_() {
  const locale = (Session.getActiveUserLocale() || 'en').toLowerCase();
  return locale.startsWith('ru');
}

function getPresetConfigs_() {
  const isRu = isRussianLocale_();
  return {
    manuscript: isRu
      ? {
          label: 'Издательство',
          font: 'Times New Roman',
          size: 12,
          lineSpacing: 1.5,
          alignment: DocumentApp.HorizontalAlignment.LEFT,
          spaceAfterPt: 0,
          firstLineCm: 1.25,
          marginsCm: { top: 2.5, bottom: 2.5, left: 2.5, right: 2.5 }
        }
      : {
          label: 'Manuscript',
          font: 'Times New Roman',
          size: 12,
          lineSpacing: 2.0,
          alignment: DocumentApp.HorizontalAlignment.LEFT,
          spaceAfterPt: 0,
          firstLineCm: 1.27,
          marginsCm: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 }
        },
    book: {
      label: isRu ? 'Книга' : 'Book',
      font: 'Georgia',
      size: 11,
      lineSpacing: 1.15,
      alignment: DocumentApp.HorizontalAlignment.JUSTIFY,
      spaceAfterPt: 0,
      firstLineCm: 1.0,
      marginsCm: { top: 2.0, bottom: 2.0, left: 2.0, right: 2.0 }
    },
    web: {
      label: isRu ? 'Веб / Новелла' : 'Web / Light Novel',
      font: 'Arial',
      size: 12,
      lineSpacing: 1.5,
      alignment: DocumentApp.HorizontalAlignment.LEFT,
      spaceAfterPt: 10,
      firstLineCm: 0,
      marginsCm: { top: 2.0, bottom: 2.0, left: 2.0, right: 2.0 }
    },
    academic: isRu
      ? {
          label: 'Научная (ГОСТ)',
          font: 'Times New Roman',
          size: 14,
          lineSpacing: 1.5,
          alignment: DocumentApp.HorizontalAlignment.JUSTIFY,
          spaceAfterPt: 0,
          firstLineCm: 1.25,
          marginsCm: { top: 2.0, bottom: 2.0, left: 3.0, right: 1.5 }
        }
      : {
          label: 'Academic (APA/MLA)',
          font: 'Times New Roman',
          size: 12,
          lineSpacing: 2.0,
          alignment: DocumentApp.HorizontalAlignment.LEFT,
          spaceAfterPt: 0,
          firstLineCm: 1.27,
          marginsCm: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 }
        },
    screenplay: {
      label: isRu ? 'Сценарий' : 'Screenplay',
      font: 'Courier New',
      size: 12,
      lineSpacing: 1.0,
      alignment: DocumentApp.HorizontalAlignment.LEFT,
      spaceAfterPt: 0,
      firstLineCm: 0,
      marginsCm: isRu
        ? { top: 2.5, bottom: 2.5, left: 3.75, right: 2.5 }
        : { top: 2.54, bottom: 2.54, left: 3.81, right: 2.54 }
    }
  };
}

/**
 * Applies formatting preset to all Normal-heading paragraphs and document margins,
 * leaving Headings 1-6 untouched.
 */
function applyPreset(presetKey) {
  const configs = getPresetConfigs_();
  const cfg = configs[presetKey];
  if (!cfg) throw new Error('Unknown preset: ' + presetKey);

  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();

  body.setMarginTop(cfg.marginsCm.top * PT_PER_CM);
  body.setMarginBottom(cfg.marginsCm.bottom * PT_PER_CM);
  body.setMarginLeft(cfg.marginsCm.left * PT_PER_CM);
  body.setMarginRight(cfg.marginsCm.right * PT_PER_CM);

  const firstLinePt = cfg.firstLineCm * PT_PER_CM;
  const paragraphs = body.getParagraphs();
  let updatedCount = 0;

  paragraphs.forEach((p) => {
    if (p.getHeading() !== DocumentApp.ParagraphHeading.NORMAL) return;

    p.setAlignment(cfg.alignment);
    p.setLineSpacing(cfg.lineSpacing);
    p.setSpacingAfter(cfg.spaceAfterPt);
    p.setIndentFirstLine(firstLinePt);
    p.setIndentStart(0);

    const text = p.editAsText();
    if (text.getText().length > 0) {
      text.setFontFamily(cfg.font);
      text.setFontSize(cfg.size);
    }
    updatedCount++;
  });

  return { ok: true, label: cfg.label, updatedParagraphs: updatedCount };
}

function transformDialogueText_(raw, lang) {
  return raw
    .split(/\r?\n/)
    .map((line) => {
      let text = line;
      if (lang === 'ru') {
        text = text.replace(/^[“"«]([^”"»]+)[”"»]\s*(.*)$/, (_, quote, tail) => {
          const cleanTail = tail.replace(/^[-–—]\s*/, '').trim();
          if (!cleanTail) return '—\u00A0' + quote.trim();
          const cleanQuote = quote.replace(/,$/, '');
          return '—\u00A0' + cleanQuote.trim() + ', — ' + cleanTail;
        });
        text = text.replace(/^[-–—]\s*/g, '—\u00A0');
        text = text.replace(/\s+[-–]\s+/g, ' — ');
      } else if (lang === 'en') {
        if (/^[“"].*[”"]$/.test(text.trim())) return text;
        if (/^[-–—]\s*(.+?),\s*[-–—]\s*(.+)$/.test(text)) {
          text = text.replace(/^[-–—]\s*(.+?),\s*[-–—]\s*(.+)$/, '“$1,” $2');
        } else {
          text = text.replace(/^[-–—]\s*(.+)$/, '“$1”');
        }
      }
      return text;
    })
    .join('\n');
}

/**
 * Formats dialogues in the active selection according to RU or EN rules.
 */
function formatDialogues(lang) {
  const doc = DocumentApp.getActiveDocument();
  const selection = doc.getSelection();
  if (!selection) {
    return { ok: false, error: 'NO_SELECTION' };
  }

  let modified = 0;
  selection.getRangeElements().forEach((rangeEl) => {
    const el = rangeEl.getElement();
    if (!el.editAsText) return;
    const textEl = el.editAsText();

    if (rangeEl.isPartial()) {
      const start = rangeEl.getStartOffset();
      const end = rangeEl.getEndOffsetInclusive();
      const sub = textEl.getText().slice(start, end + 1);
      const formatted = transformDialogueText_(sub, lang);
      if (formatted !== sub) {
        textEl.deleteText(start, end);
        textEl.insertText(start, formatted);
        modified++;
      }
    } else {
      const full = textEl.getText();
      const formatted = transformDialogueText_(full, lang);
      if (formatted !== full) {
        textEl.setText(formatted);
        modified++;
      }
    }
  });

  return { ok: true, modified };
}

function unwrapGoogleRedirect_(rawHref) {
  if (!rawHref || rawHref.startsWith('#')) return null;
  const qMatch = rawHref.match(/[?&](?:q|url)=([^&]+)/);
  if (rawHref.indexOf('google.') !== -1 && rawHref.indexOf('/url') !== -1 && qMatch) {
    try {
      return decodeURIComponent(qMatch[1]);
    } catch (_) {
      // Fallback
    }
  }
  return /^https?:\/\//i.test(rawHref) ? rawHref : null;
}

function normalizeUrlKey_(url) {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

function formatCitationEntry_(entry, style, clarifyText) {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const ddmmyyyy = dd + '.' + mm + '.' + yyyy;
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthDdYyyy = months[now.getMonth()] + ' ' + now.getDate() + ', ' + yyyy;

  if (entry.type === 'url') {
    const hasAnchor = Boolean(
      entry.anchor &&
      entry.anchor !== entry.url &&
      !/^https?:\/\//i.test(entry.anchor)
    );
    if (style === 'gost') {
      return hasAnchor
        ? entry.anchor + ' [Электронный ресурс]. — URL: ' + entry.url + ' (дата обращения: ' + ddmmyyyy + ').'
        : '[Электронный ресурс]. — URL: ' + entry.url + ' (дата обращения: ' + ddmmyyyy + ').';
    }
    if (style === 'apa') {
      return hasAnchor
        ? entry.anchor + '. (' + yyyy + '). Retrieved ' + monthDdYyyy + ', from ' + entry.url
        : 'Retrieved ' + monthDdYyyy + ', from ' + entry.url;
    }
    return hasAnchor
      ? '“' + entry.anchor + '.” Accessed ' + monthDdYyyy + '. ' + entry.url + '.'
      : 'Accessed ' + monthDdYyyy + '. ' + entry.url + '.';
  }

  if (entry.type === 'citation') {
    return entry.text + ' — ' + clarifyText;
  }

  return entry.text;
}

/**
 * Collects hyperlinks, bare URLs, in-text citations, and footnotes in the active document,
 * formats them, and optionally appends a Bibliography section at the end.
 */
function collectSources(style, insertAtEnd) {
  const doc = DocumentApp.getActiveDocument();
  const body = doc.getBody();
  const isRu = isRussianLocale_();
  const clarifyText = isRu ? '[Уточнить выходные данные]' : '[Clarify publication details]';
  const bibTitle = isRu ? 'Список литературы' : 'Bibliography';

  const entries = [];
  const seenKeys = {};

  function addUrlEntry(url, anchor) {
    const cleaned = url.replace(/[.,;:!?]+$/, '');
    if (!/^https?:\/\//i.test(cleaned)) return;
    const key = 'url:' + normalizeUrlKey_(cleaned);
    if (seenKeys[key]) return;
    seenKeys[key] = true;
    entries.push({ type: 'url', url: cleaned, anchor: (anchor || '').trim() });
  }

  function addTextEntry(type, rawText) {
    const clean = rawText.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const key = type + ':' + clean.toLowerCase();
    if (seenKeys[key]) return;
    seenKeys[key] = true;
    entries.push({ type, text: clean });
  }

  let skipBib = false;
  body.getParagraphs().forEach((p) => {
    const text = p.getText().trim();
    const lower = text.toLowerCase();
    const heading = p.getHeading();

    if (heading !== DocumentApp.ParagraphHeading.NORMAL) {
      skipBib = lower === 'список литературы' || lower === 'bibliography' || lower === 'references';
      return;
    }
    if (skipBib || !text) return;

    const textObj = p.editAsText();
    const indices = textObj.getTextAttributeIndices();
    for (let i = 0; i < indices.length; i++) {
      const start = indices[i];
      const url = textObj.getLinkUrl(start);
      if (url) {
        const end = i + 1 < indices.length ? indices[i + 1] : text.length;
        const realUrl = unwrapGoogleRedirect_(url);
        if (realUrl) addUrlEntry(realUrl, text.slice(start, end));
      }
    }

    const bareUrls = text.match(/https?:\/\/[^\s)>\]"'<`]+/g) || [];
    bareUrls.forEach((u) => addUrlEntry(u, ''));

    const sqRe = /\[([^\[\]]{1,80})\]/g;
    let sqMatch;
    while ((sqMatch = sqRe.exec(text)) !== null) {
      const inner = sqMatch[1].trim();
      if (/\d/.test(inner)) addTextEntry('citation', inner);
    }

    const parenRe = /\(([А-ЯA-ZЁ][а-яa-zё-]+(?:\s+(?:и\s+др\.|et\s+al\.|&\s+[А-ЯA-ZЁ][а-яa-zё-]+))?,\s*\d{4}(?:,\s*(?:с\.|p\.|pp\.)\s*\d+(?:[–-]\d+)?)?)\)/g;
    let pMatch;
    while ((pMatch = parenRe.exec(text)) !== null) {
      addTextEntry('citation', pMatch[1]);
    }
  });

  doc.getFootnotes().forEach((fn) => {
    const fnText = fn.getFootnoteContents().getText().trim();
    if (fnText) addTextEntry('footnote', fnText);
  });

  const formatted = entries.map((entry, idx) => ({
    type: entry.type,
    url: entry.url || null,
    line: (idx + 1) + '. ' + formatCitationEntry_(entry, style || 'gost', clarifyText)
  }));

  if (insertAtEnd && formatted.length > 0) {
    body.appendParagraph(bibTitle).setHeading(DocumentApp.ParagraphHeading.HEADING2);
    formatted.forEach((item) => body.appendParagraph(item.line));
  }

  return { ok: true, items: formatted };
}
