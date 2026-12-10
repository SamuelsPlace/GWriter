/**
 * GWriterDeep — Google Apps Script module for Google Docs
 * Features:
 *   1. Navigation: multi-tab H1-H3 structure, Drag & Drop moving, heading level controls,
 *      and clean Export (.docx, .rtf, .txt, .md, Obsidian .zip).
 *   2. Doctor: Quick Clean, empty lines, soft breaks, whitespace, typography,
 *      AI Markdown stripping, and background/font reset with formatting preservation.
 *   3. Settings: 5 industry formatting presets, dialogue systems, and bibliography generator.
 */

const PT_PER_CM = 28.3464567;

function onInstall(e) {
  onOpen(e);
}

function onOpen(e) {
  DocumentApp.getUi()
    .createAddonMenu()
    .addItem('Открыть окно / Open Window', 'showFloatingWindow')
    .addItem('Прикрепить сбоку / Dock to Sidebar', 'showSidebar')
    .addToUi();
}

function showFloatingWindow() {
  const html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setWidth(340)
    .setHeight(560);
  DocumentApp.getUi().showModelessDialog(html, '✒️ GWriter Deep');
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
  const LEFT = DocumentApp.HorizontalAlignment.LEFT;
  const CENTER = DocumentApp.HorizontalAlignment.CENTER;
  const JUSTIFY = DocumentApp.HorizontalAlignment.JUSTIFY;

  return {
    manuscript: isRu
      ? {
          label: 'Издательство',
          font: 'Times New Roman',
          size: 12,
          lineSpacing: 1.5,
          alignment: LEFT,
          spaceAfterPt: 0,
          firstLineCm: 1.25,
          marginsCm: { top: 2.5, bottom: 2.5, left: 2.5, right: 2.5 },
          headings: {
            h1: { size: 14, bold: true, italic: false, align: LEFT, before: 14, after: 6 },
            h2: { size: 13, bold: true, italic: false, align: LEFT, before: 12, after: 4 },
            h3: { size: 12, bold: true, italic: false, align: LEFT, before: 10, after: 4 }
          }
        }
      : {
          label: 'Manuscript',
          font: 'Times New Roman',
          size: 12,
          lineSpacing: 2.0,
          alignment: LEFT,
          spaceAfterPt: 0,
          firstLineCm: 1.27,
          marginsCm: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 },
          headings: {
            h1: { size: 12, bold: true, italic: false, align: CENTER, before: 14, after: 6 },
            h2: { size: 12, bold: true, italic: false, align: LEFT, before: 12, after: 4 },
            h3: { size: 12, bold: true, italic: true, align: LEFT, before: 10, after: 4 }
          }
        },
    book: {
      label: isRu ? 'Книга' : 'Book',
      font: 'Georgia',
      size: 11,
      lineSpacing: 1.15,
      alignment: JUSTIFY,
      spaceAfterPt: 0,
      firstLineCm: 1.0,
      marginsCm: { top: 2.0, bottom: 2.0, left: 2.0, right: 2.0 },
      headings: {
        h1: { size: 16, bold: true, italic: false, align: CENTER, before: 18, after: 8 },
        h2: { size: 13, bold: true, italic: false, align: LEFT, before: 14, after: 6 },
        h3: { size: 11, bold: true, italic: true, align: LEFT, before: 10, after: 4 }
      }
    },
    web: {
      label: isRu ? 'Веб / Новелла' : 'Web / Light Novel',
      font: 'Arial',
      size: 12,
      lineSpacing: 1.5,
      alignment: LEFT,
      spaceAfterPt: 10,
      firstLineCm: 0,
      marginsCm: { top: 2.0, bottom: 2.0, left: 2.0, right: 2.0 },
      headings: {
        h1: { size: 16, bold: true, italic: false, align: LEFT, before: 16, after: 8 },
        h2: { size: 14, bold: true, italic: false, align: LEFT, before: 14, after: 6 },
        h3: { size: 12, bold: true, italic: false, align: LEFT, before: 10, after: 4 }
      }
    },
    academic: isRu
      ? {
          label: 'Научная (ГОСТ)',
          font: 'Times New Roman',
          size: 14,
          lineSpacing: 1.5,
          alignment: JUSTIFY,
          spaceAfterPt: 0,
          firstLineCm: 1.25,
          marginsCm: { top: 2.0, bottom: 2.0, left: 3.0, right: 1.5 },
          headings: {
            h1: { size: 14, bold: true, italic: false, align: LEFT, before: 14, after: 8 },
            h2: { size: 14, bold: true, italic: false, align: LEFT, before: 12, after: 6 },
            h3: { size: 14, bold: true, italic: false, align: LEFT, before: 10, after: 4 }
          }
        }
      : {
          label: 'Academic (APA/MLA)',
          font: 'Times New Roman',
          size: 12,
          lineSpacing: 2.0,
          alignment: LEFT,
          spaceAfterPt: 0,
          firstLineCm: 1.27,
          marginsCm: { top: 2.54, bottom: 2.54, left: 2.54, right: 2.54 },
          headings: {
            h1: { size: 12, bold: true, italic: false, align: CENTER, before: 12, after: 4 },
            h2: { size: 12, bold: true, italic: false, align: LEFT, before: 12, after: 4 },
            h3: { size: 12, bold: true, italic: true, align: LEFT, before: 10, after: 4 }
          }
        },
    screenplay: {
      label: isRu ? 'Сценарий' : 'Screenplay',
      font: 'Courier New',
      size: 12,
      lineSpacing: 1.0,
      alignment: LEFT,
      spaceAfterPt: 0,
      firstLineCm: 0,
      marginsCm: isRu
        ? { top: 2.5, bottom: 2.5, left: 3.75, right: 2.5 }
        : { top: 2.54, bottom: 2.54, left: 3.81, right: 2.54 },
      headings: {
        h1: { size: 12, bold: true, italic: false, align: LEFT, before: 12, after: 6 },
        h2: { size: 12, bold: true, italic: false, align: LEFT, before: 10, after: 4 },
        h3: { size: 12, bold: true, italic: false, align: LEFT, before: 8, after: 4 }
      }
    }
  };
}

function getHeadingPresetStyle_(headingEnum, headingsCfg) {
  const PH = DocumentApp.ParagraphHeading;
  if (headingEnum === PH.TITLE || headingEnum === PH.HEADING1) return headingsCfg.h1;
  if (headingEnum === PH.SUBTITLE || headingEnum === PH.HEADING2) return headingsCfg.h2;
  return headingsCfg.h3;
}

function getActiveTabBody_(doc) {
  if (typeof doc.getActiveTab === 'function') {
    const active = doc.getActiveTab();
    if (active) return active.asDocumentTab().getBody();
  }
  return doc.getBody();
}

/**
 * Applies formatting preset to body text, headings (H1-H6/Title/Subtitle),
 * and document margins while preserving heading hierarchy.
 */
function applyPreset(presetKey) {
  const configs = getPresetConfigs_();
  const cfg = configs[presetKey];
  if (!cfg) throw new Error('Unknown preset: ' + presetKey);

  const doc = DocumentApp.getActiveDocument();
  const body = getActiveTabBody_(doc);

  body.setMarginTop(cfg.marginsCm.top * PT_PER_CM);
  body.setMarginBottom(cfg.marginsCm.bottom * PT_PER_CM);
  body.setMarginLeft(cfg.marginsCm.left * PT_PER_CM);
  body.setMarginRight(cfg.marginsCm.right * PT_PER_CM);

  const firstLinePt = cfg.firstLineCm * PT_PER_CM;
  const paragraphs = body.getParagraphs();
  let updatedCount = 0;

  paragraphs.forEach((p) => {
    const heading = p.getHeading();
    const text = p.editAsText();
    const hasText = text.getText().length > 0;

    if (heading === DocumentApp.ParagraphHeading.NORMAL) {
      p.setAlignment(cfg.alignment);
      p.setLineSpacing(cfg.lineSpacing);
      p.setSpacingAfter(cfg.spaceAfterPt);
      p.setIndentFirstLine(firstLinePt);
      p.setIndentStart(0);
      if (hasText) {
        text.setFontFamily(cfg.font);
        text.setFontSize(cfg.size);
      }
    } else {
      const hStyle = getHeadingPresetStyle_(heading, cfg.headings);
      p.setAlignment(hStyle.align);
      p.setLineSpacing(cfg.lineSpacing);
      p.setSpacingBefore(hStyle.before);
      p.setSpacingAfter(hStyle.after);
      p.setIndentFirstLine(0);
      p.setIndentStart(0);
      if (hasText) {
        text.setFontFamily(cfg.font);
        text.setFontSize(hStyle.size);
        text.setBold(hStyle.bold);
        text.setItalic(hStyle.italic);
      }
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
  const body = getActiveTabBody_(doc);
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

function getExportTargetTab_(doc, scope) {
  if (typeof doc.getTabs === 'function') {
    const tabs = doc.getTabs();
    const active = typeof doc.getActiveTab === 'function' ? doc.getActiveTab() : tabs[0];
    let target = active || tabs[0];

    if (scope === 'manuscript') {
      const manuscript = tabs.find((tab) => {
        const title = (tab.getTitle() || '').trim().toLowerCase();
        return title === 'рукопись' || title === 'manuscript';
      });
      if (manuscript) target = manuscript;
    }

    if (target) {
      return {
        tabId: target.getId(),
        title: target.getTitle() || 'Tab',
        body: target.asDocumentTab().getBody()
      };
    }
  }
  return {
    tabId: null,
    title: doc.getName() || 'Manuscript',
    body: doc.getBody()
  };
}

function escapeRtfText_(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (str[i] === '\\' || str[i] === '{' || str[i] === '}') {
      out += '\\' + str[i];
    } else if (code === 10) {
      out += '\\line ';
    } else if (code > 127) {
      const signed = code > 32767 ? code - 65536 : code;
      out += '\\u' + signed + '?';
    } else {
      out += str[i];
    }
  }
  return out;
}

function bodyToRtf_(body) {
  const lines = ['{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Georgia;}}\\uc1\\fs24\\sl276\\slmult1'];
  body.getParagraphs().forEach((p) => {
    const text = p.getText().trim();
    if (!text) return;
    const escaped = escapeRtfText_(text);
    const heading = p.getHeading();
    if (heading === DocumentApp.ParagraphHeading.HEADING1) {
      lines.push('\\pard\\sb240\\sa120\\b\\fs32 ' + escaped + '\\b0\\fs24\\par');
    } else if (heading === DocumentApp.ParagraphHeading.HEADING2 || heading === DocumentApp.ParagraphHeading.HEADING3) {
      lines.push('\\pard\\sb180\\sa80\\b\\fs28 ' + escaped + '\\b0\\fs24\\par');
    } else {
      lines.push('\\pard\\fi360\\sa60\\fs24 ' + escaped + '\\par');
    }
  });
  lines.push('}');
  return lines.join('\n');
}

function getExportPrefs_() {
  const defaults = { includeIndex: true, includeFrontmatter: false };
  try {
    const props = PropertiesService.getUserProperties();
    const rawIdx = props.getProperty('gwriter_deep_md_index');
    const rawFm = props.getProperty('gwriter_deep_md_frontmatter');
    return {
      includeIndex: rawIdx === null ? true : rawIdx === '1',
      includeFrontmatter: rawFm === null ? false : rawFm === '1'
    };
  } catch (e) {
    return defaults;
  }
}

function saveExportPrefs(prefs) {
  try {
    const props = PropertiesService.getUserProperties();
    if (prefs && typeof prefs.includeIndex === 'boolean') {
      props.setProperty('gwriter_deep_md_index', prefs.includeIndex ? '1' : '0');
    }
    if (prefs && typeof prefs.includeFrontmatter === 'boolean') {
      props.setProperty('gwriter_deep_md_frontmatter', prefs.includeFrontmatter ? '1' : '0');
    }
  } catch (e) {
    // Fallback cleanly to client localStorage when PropertiesService is unavailable
  }
  return { ok: true };
}

function sanitizeFilename_(name, fallback) {
  const clean = String(name || '')
    .replace(/[:/\\*?"<>|\r\n\u000b]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '');
  const trimmed = clean.slice(0, 80).replace(/[.\s]+$/g, '');
  return trimmed || fallback || 'Untitled';
}

function headingLevelAllMd_(headingEnum) {
  const PH = DocumentApp.ParagraphHeading;
  if (headingEnum === PH.TITLE || headingEnum === PH.HEADING1) return 1;
  if (headingEnum === PH.SUBTITLE || headingEnum === PH.HEADING2) return 2;
  if (headingEnum === PH.HEADING3) return 3;
  if (headingEnum === PH.HEADING4) return 4;
  if (headingEnum === PH.HEADING5) return 5;
  if (headingEnum === PH.HEADING6) return 6;
  return 0;
}

function headingSplitLevel_(headingEnum) {
  const PH = DocumentApp.ParagraphHeading;
  if (headingEnum === PH.HEADING1) return 1;
  if (headingEnum === PH.HEADING2) return 2;
  if (headingEnum === PH.HEADING3) return 3;
  if (headingEnum === PH.HEADING4) return 4;
  if (headingEnum === PH.HEADING5) return 5;
  if (headingEnum === PH.HEADING6) return 6;
  return 0;
}

function normalizeLinkForMd_(rawHref) {
  if (!rawHref) return null;
  const unwrapped = unwrapGoogleRedirect_(rawHref);
  if (unwrapped) return unwrapped;
  if (/^(?:https?:\/\/|mailto:|#)/i.test(rawHref)) return rawHref;
  return null;
}

function wrapInlineMdStyle_(str, bold, italic) {
  if (!str) return '';
  if (!bold && !italic) return str;
  const marker = bold && italic ? '***' : (bold ? '**' : '*');
  return str
    .split(/(\r\n|\r|\n|\u000b)/)
    .map((part) => {
      if (/^(\r\n|\r|\n|\u000b)$/.test(part) || !part) return part;
      const m = part.match(/^([ \t\u00A0]*)([\s\S]*?)([ \t\u00A0]*)$/);
      if (!m || !m[2]) return part;
      return m[1] + marker + m[2] + marker + m[3];
    })
    .join('');
}

function blockInlineToMarkdown_(blockEl, headingLevel) {
  const segments = [];
  const nChildren = blockEl.getNumChildren();

  for (let c = 0; c < nChildren; c++) {
    const child = blockEl.getChild(c);
    if (child.getType() !== DocumentApp.ElementType.TEXT) continue;
    const textEl = child.asText();
    const raw = textEl.getText();
    if (!raw) continue;

    const indices = textEl.getTextAttributeIndices();
    for (let i = 0; i < indices.length; i++) {
      const start = indices[i];
      const end = i + 1 < indices.length ? indices[i + 1] - 1 : raw.length - 1;
      if (start > end) continue;
      const chunk = raw.slice(start, end + 1);
      segments.push({
        text: chunk,
        bold: Boolean(textEl.isBold(start)),
        italic: Boolean(textEl.isItalic(start)),
        linkUrl: normalizeLinkForMd_(textEl.getLinkUrl(start))
      });
    }
  }

  if (segments.length === 0) return '';

  // For headings, avoid emitting "# **Title**" if all visible text is uniformly bold
  let ignoreBold = false;
  if (headingLevel > 0) {
    const visibleRuns = segments.filter((s) => s.text.trim().length > 0);
    if (visibleRuns.length > 0 && visibleRuns.every((s) => s.bold)) {
      ignoreBold = true;
    }
  }

  // Coalesce adjacent runs sharing identical inline styles
  const merged = [];
  segments.forEach((seg) => {
    const bold = ignoreBold ? false : seg.bold;
    const prev = merged.length > 0 ? merged[merged.length - 1] : null;
    if (
      prev &&
      prev.bold === bold &&
      prev.italic === seg.italic &&
      prev.linkUrl === seg.linkUrl
    ) {
      prev.text += seg.text;
    } else {
      merged.push({
        text: seg.text,
        bold: bold,
        italic: seg.italic,
        linkUrl: seg.linkUrl
      });
    }
  });

  // Group consecutive runs that belong to the same link URL
  const outParts = [];
  let idx = 0;
  while (idx < merged.length) {
    const cur = merged[idx];
    if (cur.linkUrl) {
      const url = cur.linkUrl;
      let anchor = '';
      while (idx < merged.length && merged[idx].linkUrl === url) {
        anchor += wrapInlineMdStyle_(merged[idx].text, merged[idx].bold, merged[idx].italic);
        idx++;
      }
      const m = anchor.match(/^([ \t\u00A0]*)([\s\S]*?)([ \t\u00A0]*)$/);
      if (m && m[2]) {
        const safeUrl = url.replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
        outParts.push(m[1] + '[' + m[2] + '](' + safeUrl + ')' + m[3]);
      } else {
        outParts.push(anchor);
      }
    } else {
      outParts.push(wrapInlineMdStyle_(cur.text, cur.bold, cur.italic));
      idx++;
    }
  }

  let md = outParts.join('');
  if (headingLevel > 0) {
    md = md.replace(/(\r\n|\r|\n|\u000b)+/g, ' ').trim();
  } else {
    md = md.replace(/(\r\n|\r|\u000b|\n)/g, '  \n');
  }
  return md;
}

function isOrderedGlyph_(glyphType) {
  const GT = DocumentApp.GlyphType;
  return (
    glyphType === GT.NUMBER ||
    glyphType === GT.LATIN_UPPER ||
    glyphType === GT.LATIN_LOWER ||
    glyphType === GT.ROMAN_UPPER ||
    glyphType === GT.ROMAN_LOWER
  );
}

function tableToMarkdown_(tableEl) {
  const numRows = tableEl.getNumRows();
  if (numRows === 0) return '';
  const rows = [];
  let maxCols = 0;

  for (let r = 0; r < numRows; r++) {
    const rowEl = tableEl.getRow(r);
    const numCells = rowEl.getNumCells();
    if (numCells > maxCols) maxCols = numCells;
    const cells = [];
    for (let c = 0; c < numCells; c++) {
      const cellEl = rowEl.getCell(c);
      const cellParts = [];
      for (let k = 0; k < cellEl.getNumChildren(); k++) {
        const ch = cellEl.getChild(k);
        if (ch.getType() === DocumentApp.ElementType.PARAGRAPH || ch.getType() === DocumentApp.ElementType.LIST_ITEM) {
          const line = blockInlineToMarkdown_(ch, 0).replace(/ {2}\n/g, '<br>').replace(/\|/g, '\\|').trim();
          if (line) cellParts.push(line);
        }
      }
      cells.push(cellParts.join('<br>'));
    }
    rows.push(cells);
  }
  if (maxCols === 0) return '';

  const padRow = (arr) => {
    const copy = arr.slice();
    while (copy.length < maxCols) copy.push('');
    return '| ' + copy.join(' | ') + ' |';
  };
  const sep = '| ' + new Array(maxCols).fill('---').join(' | ') + ' |';
  const out = [padRow(rows[0]), sep];
  for (let r = 1; r < rows.length; r++) out.push(padRow(rows[r]));
  return out.join('\n');
}

function elementsRangeToMarkdown_(body, startIdx, endIdx) {
  const total = body.getNumChildren();
  const s = Math.max(0, startIdx);
  const e = Math.min(total - 1, endIdx);
  const blocks = [];
  const listCounters = {};

  for (let i = s; i <= e; i++) {
    const child = body.getChild(i);
    const type = child.getType();

    if (type === DocumentApp.ElementType.PARAGRAPH) {
      const p = child.asParagraph();
      const lvl = headingLevelAllMd_(p.getHeading());
      const inline = blockInlineToMarkdown_(p, lvl);
      const trimmed = lvl > 0 ? inline : inline.replace(/^[ \t]+|[ \t]+$/g, '');
      if (!trimmed) continue;
      const line = lvl > 0 ? '#'.repeat(lvl) + ' ' + trimmed : trimmed;
      blocks.push({ kind: lvl > 0 ? 'heading' : 'para', text: line });
    } else if (type === DocumentApp.ElementType.LIST_ITEM) {
      const li = child.asListItem();
      const inline = blockInlineToMarkdown_(li, 0).trim();
      const nest = Math.max(0, li.getNestingLevel ? li.getNestingLevel() : 0);
      const indent = '  '.repeat(nest);
      const listId = typeof li.getListId === 'function' ? String(li.getListId() || 'default') : 'default';
      let prefix = '- ';

      if (typeof li.getGlyphType === 'function' && isOrderedGlyph_(li.getGlyphType())) {
        if (!listCounters[listId]) listCounters[listId] = [];
        listCounters[listId].length = nest + 1;
        const nextNum = (listCounters[listId][nest] || 0) + 1;
        listCounters[listId][nest] = nextNum;
        prefix = nextNum + '. ';
      }

      blocks.push({ kind: 'list', text: indent + prefix + inline });
    } else if (type === DocumentApp.ElementType.HORIZONTAL_RULE || type === DocumentApp.ElementType.PAGE_BREAK) {
      blocks.push({ kind: 'rule', text: '---' });
    } else if (type === DocumentApp.ElementType.TABLE) {
      const mdTable = tableToMarkdown_(child.asTable());
      if (mdTable) blocks.push({ kind: 'table', text: mdTable });
    }
  }

  let out = '';
  for (let i = 0; i < blocks.length; i++) {
    if (i > 0) {
      const sameList = blocks[i].kind === 'list' && blocks[i - 1].kind === 'list';
      out += sameList ? '\n' : '\n\n';
    }
    out += blocks[i].text;
  }
  return out;
}

function buildMarkdownFrontmatter_(title) {
  const safeTitle = String(title || 'Untitled').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  let dateStr;
  try {
    const tz = Session.getScriptTimeZone() || 'UTC';
    dateStr = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  } catch (e) {
    dateStr = new Date().toISOString().slice(0, 10);
  }
  return '---\ntitle: "' + safeTitle + '"\ncreated: ' + dateStr + '\nsource: Google Docs\n---\n\n';
}

function findChapterSliceAtCursor_(doc, body) {
  let anchorEl = null;
  const cursor = doc.getCursor();
  if (cursor) {
    anchorEl = cursor.getElement();
  } else {
    const selection = doc.getSelection();
    if (selection && selection.getRangeElements().length > 0) {
      anchorEl = selection.getRangeElements()[0].getElement();
    }
  }
  if (!anchorEl) return { ok: false, error: 'NO_CURSOR' };

  let topChild = anchorEl;
  let cursorChildIdx = -1;
  while (topChild) {
    const parent = topChild.getParent();
    if (!parent) break;
    if (parent.getType() === DocumentApp.ElementType.BODY_SECTION) {
      try {
        cursorChildIdx = body.getChildIndex(topChild);
      } catch (e) {
        cursorChildIdx = -1;
      }
      break;
    }
    topChild = parent;
  }

  if (cursorChildIdx < 0) return { ok: false, error: 'NOT_IN_CHAPTER' };

  let startIndex = -1;
  let parentLevel = 0;
  let chapterTitle = '';
  for (let i = cursorChildIdx; i >= 0; i--) {
    const child = body.getChild(i);
    if (child.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    const p = child.asParagraph();
    const lvl = headingSplitLevel_(p.getHeading());
    if (lvl === 1 || lvl === 2) {
      const txt = p.getText().trim();
      if (!txt) continue;
      startIndex = i;
      parentLevel = lvl;
      chapterTitle = txt;
      break;
    }
  }

  if (startIndex < 0) return { ok: false, error: 'NOT_IN_CHAPTER' };

  const total = body.getNumChildren();
  let endIndex = total - 1;
  for (let j = startIndex + 1; j < total; j++) {
    const child = body.getChild(j);
    if (child.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    const p = child.asParagraph();
    const lvl = headingSplitLevel_(p.getHeading());
    if (lvl >= 1 && lvl <= parentLevel && p.getText().trim()) {
      endIndex = j - 1;
      break;
    }
  }

  return {
    ok: true,
    startIndex: startIndex,
    endIndex: endIndex,
    title: chapterTitle,
    level: parentLevel
  };
}

/**
 * Exports Markdown in 3 modes:
 *   - 'full': entire selected tab as single .md
 *   - 'chapter': current H1/H2 chapter containing cursor as .md
 *   - 'obsidian': tab split by H1 (or H2 fallback) into numbered .md files + optional 00 - Index.md ZIP
 */
function exportMarkdown(mode, scope, options) {
  const doc = DocumentApp.getActiveDocument();
  const savedPrefs = getExportPrefs_();
  const includeIndex = options && typeof options.includeIndex === 'boolean'
    ? options.includeIndex
    : savedPrefs.includeIndex;
  const includeFrontmatter = options && typeof options.includeFrontmatter === 'boolean'
    ? options.includeFrontmatter
    : savedPrefs.includeFrontmatter;
  const uiIsRu = options && options.lang ? options.lang === 'ru' : isRussianLocale_();

  const effectiveScope = mode === 'chapter' ? 'active' : (scope || 'active');
  const target = getExportTargetTab_(doc, effectiveScope);
  const body = target.body;
  const tabsCount = typeof doc.getTabs === 'function' ? doc.getTabs().length : 1;
  const docSafe = sanitizeFilename_(doc.getName(), 'Manuscript');
  const tabSafe = sanitizeFilename_(target.title, 'Tab');

  if (mode === 'chapter') {
    const slice = findChapterSliceAtCursor_(doc, body);
    if (!slice.ok) return { ok: false, error: slice.error };
    let md = elementsRangeToMarkdown_(body, slice.startIndex, slice.endIndex);
    if (includeFrontmatter) md = buildMarkdownFrontmatter_(slice.title) + md;
    return {
      ok: true,
      filename: sanitizeFilename_(slice.title, 'Chapter') + '.md',
      mimeType: 'text/markdown;charset=utf-8',
      base64: Utilities.base64Encode(md + '\n', Utilities.Charset.UTF_8),
      tabTitle: slice.title
    };
  }

  if (mode === 'full') {
    const titleLabel = tabsCount > 1 && effectiveScope === 'active'
      ? target.title
      : (doc.getName() || target.title);
    let md = elementsRangeToMarkdown_(body, 0, body.getNumChildren() - 1);
    if (includeFrontmatter) md = buildMarkdownFrontmatter_(titleLabel) + md;
    const baseFilename = tabsCount > 1 && effectiveScope === 'active' && tabSafe !== docSafe
      ? sanitizeFilename_(docSafe + ' - ' + tabSafe, docSafe)
      : docSafe;
    return {
      ok: true,
      filename: baseFilename + '.md',
      mimeType: 'text/markdown;charset=utf-8',
      base64: Utilities.base64Encode(md + '\n', Utilities.Charset.UTF_8),
      tabTitle: target.title
    };
  }

  // Obsidian ZIP mode: split by H1, or fallback to H2 if no H1 exists
  const total = body.getNumChildren();
  const h1Markers = [];
  const h2Markers = [];
  for (let i = 0; i < total; i++) {
    const child = body.getChild(i);
    if (child.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    const p = child.asParagraph();
    const lvl = headingSplitLevel_(p.getHeading());
    const txt = p.getText().trim();
    if (!txt) continue;
    if (lvl === 1) h1Markers.push({ idx: i, title: txt });
    if (lvl === 2) h2Markers.push({ idx: i, title: txt });
  }

  const markers = h1Markers.length > 0 ? h1Markers : h2Markers;
  const files = [];
  const wikiTitles = [];
  const padWidth = Math.max(2, String(Math.max(1, markers.length)).length);
  const padZero = (num) => String(num).padStart(padWidth, '0');

  if (markers.length === 0) {
    const wholeTitle = tabSafe || docSafe;
    const baseName = padZero(1) + ' - ' + wholeTitle;
    let md = elementsRangeToMarkdown_(body, 0, total - 1);
    if (includeFrontmatter) md = buildMarkdownFrontmatter_(wholeTitle) + md;
    files.push({ filename: baseName + '.md', content: md + '\n' });
    wikiTitles.push(baseName);
  } else {
    // Text before first heading -> 00 - Вступление.md / 00 - Intro.md
    if (markers[0].idx > 0) {
      const introMd = elementsRangeToMarkdown_(body, 0, markers[0].idx - 1);
      if (introMd.trim().length > 0) {
        const introLabel = uiIsRu ? 'Вступление' : 'Intro';
        const introBase = '00 - ' + introLabel;
        const fullIntro = includeFrontmatter ? buildMarkdownFrontmatter_(introLabel) + introMd : introMd;
        files.push({ filename: introBase + '.md', content: fullIntro + '\n' });
        wikiTitles.push(introBase);
      }
    }

    for (let k = 0; k < markers.length; k++) {
      const start = markers[k].idx;
      const end = k + 1 < markers.length ? markers[k + 1].idx - 1 : total - 1;
      const rawTitle = markers[k].title;
      const fallbackChap = (uiIsRu ? 'Глава ' : 'Chapter ') + (k + 1);
      const safeTitle = sanitizeFilename_(rawTitle, fallbackChap);
      const baseName = padZero(k + 1) + ' - ' + safeTitle;
      let md = elementsRangeToMarkdown_(body, start, end);
      if (includeFrontmatter) md = buildMarkdownFrontmatter_(rawTitle) + md;
      files.push({ filename: baseName + '.md', content: md + '\n' });
      wikiTitles.push(baseName);
    }
  }

  if (includeIndex) {
    const indexTitle = tabsCount > 1 && effectiveScope === 'active'
      ? target.title
      : (doc.getName() || target.title);
    let indexBody = '# ' + indexTitle + '\n\n' +
      wikiTitles.map((name) => '- [[' + name + ']]').join('\n') + '\n';
    if (includeFrontmatter) {
      indexBody = buildMarkdownFrontmatter_(indexTitle + ' — Index') + indexBody;
    }
    files.unshift({ filename: '00 - Index.md', content: indexBody });
  }

  const zipBase = tabsCount > 1 && effectiveScope === 'active' && tabSafe !== docSafe
    ? sanitizeFilename_(docSafe + ' - ' + tabSafe, docSafe)
    : docSafe;
  const zipName = zipBase + ' - Obsidian.zip';

  const blobs = files.map((f) =>
    Utilities.newBlob('')
      .setDataFromString(f.content, 'UTF-8')
      .setContentType('text/markdown;charset=utf-8')
      .setName(f.filename)
  );
  const zipBlob = Utilities.zip(blobs, zipName);

  return {
    ok: true,
    filename: zipName,
    mimeType: 'application/zip',
    base64: Utilities.base64Encode(zipBlob.getBytes()),
    tabTitle: target.title,
    fileCount: files.length
  };
}

/**
 * Exports the active tab (default) or Manuscript tab in .docx, .rtf, or .txt format.
 */
function exportManuscript(format, scope) {
  const doc = DocumentApp.getActiveDocument();
  const safeName = (doc.getName() || 'Manuscript').replace(/[\\/:*?"<>|]/g, '_').trim();
  const target = getExportTargetTab_(doc, scope || 'active');

  if (format === 'txt') {
    const txt = target.body.getText();
    return {
      filename: safeName + '.txt',
      mimeType: 'text/plain;charset=utf-8',
      base64: Utilities.base64Encode(txt, Utilities.Charset.UTF_8),
      tabTitle: target.title
    };
  }

  if (format === 'rtf') {
    const rtf = bodyToRtf_(target.body);
    return {
      filename: safeName + '.rtf',
      mimeType: 'application/rtf',
      base64: Utilities.base64Encode(rtf, Utilities.Charset.UTF_8),
      tabTitle: target.title
    };
  }

  const url = 'https://docs.google.com/document/d/' + doc.getId() + '/export?format=docx' +
    (target.tabId ? '&tab=' + encodeURIComponent(target.tabId) : '');
  const res = UrlFetchApp.fetch(url, {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) {
    throw new Error('Export HTTP ' + res.getResponseCode());
  }
  return {
    filename: safeName + '.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    base64: Utilities.base64Encode(res.getBlob().getBytes()),
    tabTitle: target.title
  };
}

function getAllDocumentTabs_(doc) {
  if (typeof doc.getTabs === 'function') {
    const tabs = doc.getTabs();
    if (tabs && tabs.length > 0) {
      return tabs.map((tab) => ({
        tabId: tab.getId(),
        title: tab.getTitle() || 'Tab',
        body: tab.asDocumentTab().getBody()
      }));
    }
  }
  return [
    {
      tabId: '__body__',
      title: doc.getName() || 'Document',
      body: doc.getBody()
    }
  ];
}

function headingToLevel_(headingEnum) {
  if (headingEnum === DocumentApp.ParagraphHeading.HEADING1) return 1;
  if (headingEnum === DocumentApp.ParagraphHeading.HEADING2) return 2;
  if (headingEnum === DocumentApp.ParagraphHeading.HEADING3) return 3;
  return 0;
}

/**
 * Returns all tabs and their H1-H3 headings with element index ranges.
 */
function getStructure() {
  const doc = DocumentApp.getActiveDocument();
  const activeTabId = typeof doc.getActiveTab === 'function' && doc.getActiveTab()
    ? doc.getActiveTab().getId()
    : '__body__';

  const tabs = getAllDocumentTabs_(doc).map((tab) => {
    const body = tab.body;
    const total = body.getNumChildren();
    const rawHeadings = [];

    for (let i = 0; i < total; i++) {
      const child = body.getChild(i);
      if (child.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
      const p = child.asParagraph();
      const level = headingToLevel_(p.getHeading());
      if (level === 0) continue;
      const title = p.getText().trim();
      if (!title) continue;
      rawHeadings.push({ title: title, level: level, startIndex: i });
    }

    const headings = rawHeadings.map((h, idx) => {
      let endIndex = total - 1;
      for (let j = idx + 1; j < rawHeadings.length; j++) {
        if (rawHeadings[j].level <= h.level) {
          endIndex = rawHeadings[j].startIndex - 1;
          break;
        }
      }
      return {
        title: h.title,
        level: h.level,
        startIndex: h.startIndex,
        endIndex: endIndex
      };
    });

    return {
      tabId: tab.tabId,
      title: tab.title,
      active: tab.tabId === activeTabId,
      headings: headings
    };
  });

  return {
    ok: true,
    isRu: isRussianLocale_(),
    mdPrefs: getExportPrefs_(),
    tabs: tabs
  };
}

function levelToHeadingEnum_(level) {
  const PH = DocumentApp.ParagraphHeading;
  if (level === 1) return PH.HEADING1;
  if (level === 2) return PH.HEADING2;
  if (level === 3) return PH.HEADING3;
  if (level === 4) return PH.HEADING4;
  if (level === 5) return PH.HEADING5;
  if (level === 6) return PH.HEADING6;
  return PH.NORMAL;
}

function findEnclosingParagraph_(el) {
  let cur = el;
  while (cur) {
    const type = cur.getType();
    if (type === DocumentApp.ElementType.PARAGRAPH) return cur.asParagraph();
    if (type === DocumentApp.ElementType.BODY_SECTION) return null;
    cur = cur.getParent();
  }
  return null;
}

function getElementPathKey_(el) {
  if (!el) return '';
  const parts = [];
  let cur = el;
  while (cur) {
    const parent = cur.getParent();
    if (!parent) {
      parts.push(String(cur.getType()));
      break;
    }
    if (typeof parent.getChildIndex === 'function') {
      try {
        parts.push(parent.getChildIndex(cur));
      } catch (e) {
        parts.push(String(cur.getType()));
      }
    } else {
      parts.push(String(cur.getType()));
    }
    cur = parent;
  }
  parts.reverse();
  return parts.join('.');
}

/**
 * Applies heading level (0 = Normal, 1-3 = H1-H3) to selected paragraphs or cursor paragraph.
 */
function setSelectionHeading(level) {
  const doc = DocumentApp.getActiveDocument();
  const headingEnum = levelToHeadingEnum_(Number(level));
  const seen = [];
  const seenKeys = {};
  const selection = doc.getSelection();

  function addParagraphIfNew(p) {
    if (!p) return;
    const key = getElementPathKey_(p);
    if (!seenKeys[key]) {
      seenKeys[key] = true;
      seen.push(p);
    }
  }

  function collectParagraphsFromEl(el) {
    if (!el) return;
    const t = el.getType();
    if (t === DocumentApp.ElementType.PARAGRAPH) {
      addParagraphIfNew(el.asParagraph());
    } else if (t === DocumentApp.ElementType.TEXT) {
      addParagraphIfNew(findEnclosingParagraph_(el));
    } else if (
      t === DocumentApp.ElementType.TABLE ||
      t === DocumentApp.ElementType.TABLE_ROW ||
      t === DocumentApp.ElementType.TABLE_CELL
    ) {
      const container = el;
      const n = container.getNumChildren();
      for (let i = 0; i < n; i++) collectParagraphsFromEl(container.getChild(i));
    }
  }

  if (selection && selection.getRangeElements().length > 0) {
    selection.getRangeElements().forEach((re) => {
      const el = re.getElement();
      if (re.isPartial() && el.getType() !== DocumentApp.ElementType.TEXT && typeof el.getNumChildren === 'function') {
        const s = re.getStartOffset();
        const e = re.getEndOffsetInclusive();
        for (let i = s; i <= e; i++) collectParagraphsFromEl(el.getChild(i));
      } else {
        collectParagraphsFromEl(el);
      }
    });
  } else {
    const cursor = doc.getCursor();
    if (cursor) {
      addParagraphIfNew(findEnclosingParagraph_(cursor.getElement()));
    }
  }

  if (seen.length === 0) {
    return { ok: false, error: 'NO_CURSOR' };
  }

  seen.forEach((p) => p.setHeading(headingEnum));
  return { ok: true, updated: seen.length, structure: getStructure() };
}

/**
 * Promotes or demotes a heading inside the document outline tree (clamped to H1-H3).
 */
function shiftHeadingLevel(tabId, startIndex, delta) {
  const doc = DocumentApp.getActiveDocument();
  const tab = getAllDocumentTabs_(doc).find((t) => t.tabId === tabId);
  if (!tab || startIndex < 0 || startIndex >= tab.body.getNumChildren()) {
    return { ok: false, error: 'NOT_FOUND' };
  }
  const child = tab.body.getChild(startIndex);
  if (child.getType() !== DocumentApp.ElementType.PARAGRAPH) {
    return { ok: false, error: 'NOT_PARAGRAPH' };
  }
  const p = child.asParagraph();
  const curLevel = headingToLevel_(p.getHeading()) || 1;
  const nextLevel = Math.max(1, Math.min(3, curLevel + Number(delta)));
  p.setHeading(levelToHeadingEnum_(nextLevel));
  return { ok: true, level: nextLevel, structure: getStructure() };
}

/**
 * Moves the cursor to the specified heading in the given tab.
 */
function focusHeading(tabId, startIndex) {
  const doc = DocumentApp.getActiveDocument();
  const tab = getAllDocumentTabs_(doc).find((t) => t.tabId === tabId);
  if (!tab) return { ok: false };
  if (typeof doc.setActiveTab === 'function' && tabId !== '__body__') {
    doc.setActiveTab(tabId);
  }
  if (startIndex >= 0 && startIndex < tab.body.getNumChildren()) {
    const el = tab.body.getChild(startIndex);
    doc.setCursor(doc.newPosition(el, 0));
  }
  return { ok: true };
}

function insertBodyChildAt_(body, index, element) {
  const type = element.getType();
  if (type === DocumentApp.ElementType.PARAGRAPH) {
    return body.insertParagraph(index, element.asParagraph().copy());
  }
  if (type === DocumentApp.ElementType.LIST_ITEM) {
    return body.insertListItem(index, element.asListItem().copy());
  }
  if (type === DocumentApp.ElementType.TABLE) {
    return body.insertTable(index, element.asTable().copy());
  }
  if (type === DocumentApp.ElementType.HORIZONTAL_RULE) {
    return body.insertHorizontalRule(index);
  }
  if (type === DocumentApp.ElementType.PAGE_BREAK) {
    return body.insertPageBreak(index);
  }
  return null;
}

/**
 * Moves a heading section [startIndex..endIndex] from sourceTabId to targetTabId
 * at targetInsertIndex (or at the end of targetTabId if targetInsertIndex == null).
 */
function moveSection(sourceTabId, startIndex, endIndex, targetTabId, targetInsertIndex) {
  const doc = DocumentApp.getActiveDocument();
  const tabs = getAllDocumentTabs_(doc);
  const srcTab = tabs.find((t) => t.tabId === sourceTabId);
  const dstTab = tabs.find((t) => t.tabId === targetTabId);
  if (!srcTab || !dstTab) {
    throw new Error('Вкладка не найдена');
  }

  const srcBody = srcTab.body;
  const dstBody = dstTab.body;
  const srcTotal = srcBody.getNumChildren();

  if (startIndex < 0 || endIndex >= srcTotal || startIndex > endIndex) {
    throw new Error('Некорректный диапазон секции');
  }

  const sameTab = sourceTabId === targetTabId;
  let insertAt = targetInsertIndex === null || targetInsertIndex === undefined
    ? dstBody.getNumChildren()
    : Math.max(0, Math.min(dstBody.getNumChildren(), targetInsertIndex));

  if (sameTab && insertAt >= startIndex && insertAt <= endIndex + 1) {
    return getStructure();
  }

  const copies = [];
  for (let i = startIndex; i <= endIndex; i++) {
    copies.push(srcBody.getChild(i));
  }

  const dstWasEmptySingle =
    !sameTab &&
    dstBody.getNumChildren() === 1 &&
    dstBody.getChild(0).getType() === DocumentApp.ElementType.PARAGRAPH &&
    dstBody.getChild(0).asParagraph().getText() === '';

  if (dstWasEmptySingle) {
    insertAt = 0;
  }

  let insertedCount = 0;
  for (let i = 0; i < copies.length; i++) {
    const inserted = insertBodyChildAt_(dstBody, insertAt + insertedCount, copies[i]);
    if (inserted) insertedCount++;
  }

  let removeStart = startIndex;
  let removeEnd = endIndex;
  if (sameTab && insertAt <= startIndex) {
    removeStart += insertedCount;
    removeEnd += insertedCount;
  }

  // В Google Docs последний параграф секции удалять нельзя — если секция доходит до конца, добавляем новый пустой абзац в конец
  if (removeEnd >= srcBody.getNumChildren() - 1) {
    srcBody.appendParagraph('');
  }

  for (let i = removeEnd; i >= removeStart; i--) {
    srcBody.removeChild(srcBody.getChild(i));
  }

  return getStructure();
}

/* ============================================================================
 * GWriter Deep — Doctor (Document Cleanup & Repair)
 * ========================================================================== */

function getDoctorBlockContainer_(el) {
  let cur = el;
  while (cur) {
    const t = cur.getType();
    if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
      return cur;
    }
    if (t === DocumentApp.ElementType.BODY_SECTION) return null;
    cur = cur.getParent();
  }
  return null;
}

function collectContainerParagraphsRecursive_(container, out) {
  if (!container || typeof container.getNumChildren !== 'function') return;
  const n = container.getNumChildren();
  for (let i = 0; i < n; i++) {
    const child = container.getChild(i);
    const t = child.getType();
    if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
      out.push(child);
    } else if (
      t === DocumentApp.ElementType.TABLE ||
      t === DocumentApp.ElementType.TABLE_ROW ||
      t === DocumentApp.ElementType.TABLE_CELL
    ) {
      collectContainerParagraphsRecursive_(child, out);
    }
  }
}

function collectBlockTextSlices_(blockEl, out) {
  if (!blockEl || typeof blockEl.getNumChildren !== 'function') return;
  const n = blockEl.getNumChildren();
  for (let i = 0; i < n; i++) {
    const child = blockEl.getChild(i);
    if (child.getType() === DocumentApp.ElementType.TEXT) {
      const textEl = child.asText();
      const len = textEl.getText().length;
      if (len > 0) {
        out.push({
          textEl: textEl,
          blockEl: blockEl,
          sliceStart: 0,
          sliceEnd: len - 1,
          isPartial: false
        });
      }
    }
  }
}

function collectElementTextSlicesRecursive_(el, out) {
  if (!el) return;
  const t = el.getType();
  if (t === DocumentApp.ElementType.TEXT) {
    const textEl = el.asText();
    const len = textEl.getText().length;
    if (len > 0) {
      out.push({
        textEl: textEl,
        blockEl: getDoctorBlockContainer_(textEl),
        sliceStart: 0,
        sliceEnd: len - 1,
        isPartial: false
      });
    }
  } else if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
    collectBlockTextSlices_(el, out);
  } else if (
    t === DocumentApp.ElementType.TABLE ||
    t === DocumentApp.ElementType.TABLE_ROW ||
    t === DocumentApp.ElementType.TABLE_CELL ||
    t === DocumentApp.ElementType.BODY_SECTION
  ) {
    const n = el.getNumChildren();
    for (let i = 0; i < n; i++) {
      collectElementTextSlicesRecursive_(el.getChild(i), out);
    }
  }
}

/**
 * Extracts target paragraphs and text slices from current selection (if any)
 * or falls back to the entire active tab body.
 */
function getDoctorTargets_(doc) {
  const selection = doc.getSelection();
  const hasSelection = Boolean(selection && selection.getRangeElements().length > 0);

  if (!hasSelection) {
    const body = getActiveTabBody_(doc);
    const blocks = [];
    collectContainerParagraphsRecursive_(body, blocks);
    const paragraphEntries = blocks.map((b) => ({
      blockEl: b,
      blockKey: getElementPathKey_(b),
      isPartial: false,
      sliceStart: null,
      sliceEnd: null
    }));
    const textSlices = [];
    blocks.forEach((b) => collectBlockTextSlices_(b, textSlices));
    textSlices.forEach((s) => {
      s.blockKey = getElementPathKey_(s.blockEl);
    });
    return {
      scope: 'body',
      paragraphEntries: paragraphEntries,
      textSlices: textSlices
    };
  }

  const paragraphEntries = [];
  const paragraphByKey = {};
  const textSlices = [];
  const textSliceByKey = {};
  const rangeElements = selection.getRangeElements();

  function addParagraphEntry(blockEl, isPartial, sliceStart, sliceEnd) {
    if (!blockEl) return;
    const blockKey = getElementPathKey_(blockEl);
    const existing = paragraphByKey[blockKey];
    if (!existing) {
      const entry = {
        blockEl: blockEl,
        blockKey: blockKey,
        isPartial: isPartial,
        sliceStart: sliceStart,
        sliceEnd: sliceEnd
      };
      paragraphByKey[blockKey] = entry;
      paragraphEntries.push(entry);
    } else if (!isPartial) {
      existing.isPartial = false;
      existing.sliceStart = null;
      existing.sliceEnd = null;
    } else if (existing.isPartial && sliceStart !== null && sliceEnd !== null) {
      if (existing.sliceStart === null || sliceStart < existing.sliceStart) existing.sliceStart = sliceStart;
      if (existing.sliceEnd === null || sliceEnd > existing.sliceEnd) existing.sliceEnd = sliceEnd;
    }
  }

  function addTextSlice(textEl, blockEl, sliceStart, sliceEnd, isPartial) {
    if (!textEl || sliceStart > sliceEnd) return;
    const textKey = getElementPathKey_(textEl) + ':' + sliceStart + ':' + sliceEnd;
    if (!textSliceByKey[textKey]) {
      textSliceByKey[textKey] = true;
      textSlices.push({
        textEl: textEl,
        blockEl: blockEl,
        blockKey: getElementPathKey_(blockEl),
        sliceStart: sliceStart,
        sliceEnd: sliceEnd,
        isPartial: isPartial
      });
    }
  }

  function addBlocksFromElement(el) {
    const t = el.getType();
    if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
      addParagraphEntry(el, false, null, null);
    } else if (
      t === DocumentApp.ElementType.TABLE ||
      t === DocumentApp.ElementType.TABLE_ROW ||
      t === DocumentApp.ElementType.TABLE_CELL
    ) {
      const n = el.getNumChildren();
      for (let i = 0; i < n; i++) addBlocksFromElement(el.getChild(i));
    }
  }

  rangeElements.forEach((re) => {
    const el = re.getElement();
    const t = el.getType();

    if (t === DocumentApp.ElementType.TEXT) {
      const textEl = el.asText();
      const fullLen = textEl.getText().length;
      const blockEl = getDoctorBlockContainer_(textEl);
      if (re.isPartial()) {
        const s = re.getStartOffset();
        const e = re.getEndOffsetInclusive();
        const coversWhole = s === 0 && e >= fullLen - 1 && blockEl && blockEl.getNumChildren() === 1;
        addTextSlice(textEl, blockEl, s, e, true);
        addParagraphEntry(blockEl, !coversWhole, s, e);
      } else if (fullLen > 0) {
        addTextSlice(textEl, blockEl, 0, fullLen - 1, false);
        addParagraphEntry(blockEl, false, null, null);
      }
    } else if (re.isPartial() && typeof el.getNumChildren === 'function') {
      const s = re.getStartOffset();
      const e = re.getEndOffsetInclusive();
      for (let i = s; i <= e; i++) {
        const child = el.getChild(i);
        const childSlices = [];
        collectElementTextSlicesRecursive_(child, childSlices);
        childSlices.forEach((cs) => addTextSlice(cs.textEl, cs.blockEl, cs.sliceStart, cs.sliceEnd, cs.isPartial));
        addBlocksFromElement(child);
      }
      if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
        addParagraphEntry(el, true, null, null);
      }
    } else {
      const childSlices = [];
      collectElementTextSlicesRecursive_(el, childSlices);
      childSlices.forEach((cs) => addTextSlice(cs.textEl, cs.blockEl, cs.sliceStart, cs.sliceEnd, cs.isPartial));
      addBlocksFromElement(el);
    }
  });

  return {
    scope: 'selection',
    paragraphEntries: paragraphEntries,
    textSlices: textSlices
  };
}

function isTrulyEmptyParagraph_(el) {
  if (!el || el.getType() !== DocumentApp.ElementType.PARAGRAPH) return false;
  const numChildren = el.getNumChildren();
  for (let i = 0; i < numChildren; i++) {
    if (el.getChild(i).getType() !== DocumentApp.ElementType.TEXT) {
      return false;
    }
  }
  const raw = el.asParagraph().getText();
  return raw.replace(/[ \t\r\n\u000b\u00A0\u200B\uFEFF]+/g, '') === '';
}

function safeRemoveParagraph_(p) {
  const parent = p.getParent();
  if (!parent || typeof parent.getNumChildren !== 'function') return false;
  if (parent.getNumChildren() <= 1) return false;
  const idx = parent.getChildIndex(p);
  if (idx === parent.getNumChildren() - 1) {
    const prev = idx > 0 ? parent.getChild(idx - 1) : null;
    if (!prev || prev.getType() !== DocumentApp.ElementType.PARAGRAPH) return false;
  }
  try {
    parent.removeChild(p);
    return true;
  } catch (e) {
    return false;
  }
}

function deleteMaskRanges_(textEl, delMask, sliceStart, sliceEnd) {
  let runs = 0;
  let i = sliceEnd;
  while (i >= sliceStart) {
    if (delMask[i]) {
      const end = i;
      while (i > sliceStart && delMask[i - 1]) i--;
      textEl.deleteText(i, end);
      runs++;
    }
    i--;
  }
  return runs;
}

function buildUrlProtectedMask_(textEl, rawText) {
  const len = rawText.length;
  const mask = new Array(len);
  const urlRe = /https?:\/\/[^\s<>]+/g;
  let m;
  while ((m = urlRe.exec(rawText)) !== null) {
    for (let i = m.index; i < m.index + m[0].length && i < len; i++) {
      mask[i] = true;
    }
  }
  const indices = textEl.getTextAttributeIndices();
  for (let i = 0; i < indices.length; i++) {
    const start = indices[i];
    if (textEl.getLinkUrl(start)) {
      const end = i + 1 < indices.length ? indices[i + 1] - 1 : len - 1;
      for (let j = start; j <= end && j < len; j++) {
        mask[j] = true;
      }
    }
  }
  return mask;
}

function applySingleCharReplacementsRightToLeft_(textEl, patches) {
  if (!patches || patches.length === 0) return 0;
  patches.sort((a, b) => b.start - a.start);
  let count = 0;
  for (let k = 0; k < patches.length; k++) {
    const p = patches[k];
    const attrs = textEl.getAttributes(p.start) || {};
    const linkUrl = textEl.getLinkUrl(p.start);
    textEl.deleteText(p.start, p.end);
    textEl.insertText(p.start, p.replacement);
    const newEnd = p.start + p.replacement.length - 1;
    if (newEnd >= p.start) {
      textEl.setAttributes(p.start, newEnd, attrs);
      if (linkUrl) {
        textEl.setLinkUrl(p.start, newEnd, linkUrl);
      }
    }
    count++;
  }
  return count;
}

function runEmptyLinesOp_(targets, keepMaxConsecutive) {
  let fixes = 0;

  if (keepMaxConsecutive === 0) {
    // Also collapse consecutive soft breaks (\r\r / \u000b\u000b / \n\n -> single break)
    targets.textSlices.forEach((slice) => {
      const raw = slice.textEl.getText();
      if (!raw) return;
      const end = Math.min(slice.sliceEnd, raw.length - 1);
      if (slice.sliceStart > end) return;

      const delMask = {};
      let i = slice.sliceStart;
      while (i <= end) {
        if (/[\r\n\u000b]/.test(raw[i])) {
          // Skip one CRLF pair or single break char, delete consecutive breaks after it
          if (raw[i] === '\r' && i + 1 <= end && raw[i + 1] === '\n') {
            i += 2;
          } else {
            i += 1;
          }
          while (i <= end && /[\r\n\u000b]/.test(raw[i])) {
            delMask[i] = true;
            i++;
          }
        } else {
          i++;
        }
      }
      const deletedRuns = deleteMaskRanges_(slice.textEl, delMask, slice.sliceStart, end);
      if (deletedRuns > 0) {
        const delta = slice.textEl.getText().length - raw.length;
        slice.sliceEnd += delta;
        fixes += deletedRuns;
      }
    });
  }

  // Group contiguous empty paragraphs inside the same parent container
  const toDelete = [];
  let run = [];
  let runParent = null;
  let lastParentIdx = -1;

  function flushRun() {
    if (run.length === 0) return;
    if (keepMaxConsecutive === 0) {
      for (let i = 0; i < run.length; i++) toDelete.push(run[i]);
    } else if (run.length > keepMaxConsecutive) {
      for (let i = keepMaxConsecutive; i < run.length; i++) toDelete.push(run[i]);
    }
    run = [];
    runParent = null;
    lastParentIdx = -1;
  }

  targets.paragraphEntries.forEach((entry) => {
    if (entry.isPartial) {
      flushRun();
      return;
    }
    const p = entry.blockEl;
    if (!isTrulyEmptyParagraph_(p)) {
      flushRun();
      return;
    }
    const parent = p.getParent();
    const parentKey = getElementPathKey_(parent);
    const pIdx = parent ? parent.getChildIndex(p) : -1;
    if (parent && parentKey === runParent && pIdx === lastParentIdx + 1) {
      run.push(p);
      lastParentIdx = pIdx;
    } else {
      flushRun();
      runParent = parentKey;
      lastParentIdx = pIdx;
      run.push(p);
    }
  });
  flushRun();

  // Delete in reverse document order so parent indices stay valid
  for (let i = toDelete.length - 1; i >= 0; i--) {
    const emptyP = toDelete[i];
    if (safeRemoveParagraph_(emptyP)) {
      fixes++;
    } else if (emptyP.asParagraph().getText().length > 0) {
      emptyP.asParagraph().editAsText().setText('');
      fixes++;
    }
  }

  return fixes;
}

function runCleanSpacesOnSlice_(slice) {
  const textEl = slice.textEl;
  const raw = textEl.getText();
  if (!raw) return 0;
  const s = slice.sliceStart;
  const e = Math.min(slice.sliceEnd, raw.length - 1);
  if (s > e) return 0;

  const delMask = {};
  const isBreak = (ch) => ch === '\r' || ch === '\n' || ch === '\u000b';
  const isHSpace = (ch) => ch === ' ' || ch === '\t' || ch === '\u00A0';

  // 1. Leading spaces at true line/paragraph starts
  for (let i = s; i <= e; i++) {
    const atLineStart = i === 0 || isBreak(raw[i - 1]);
    if (atLineStart) {
      let j = i;
      while (j <= e && isHSpace(raw[j])) {
        delMask[j] = true;
        j++;
      }
      i = j;
    }
  }

  // 2. Trailing spaces at true line/paragraph ends
  for (let i = s; i <= e; i++) {
    const atLineEnd = i === raw.length - 1 || isBreak(raw[i + 1]);
    if (atLineEnd) {
      let j = i;
      while (j >= s && isHSpace(raw[j])) {
        delMask[j] = true;
        j--;
      }
    }
  }

  // 3. Hanging spaces before punctuation (, . ! ? : ;)
  for (let i = s; i <= e; i++) {
    if (raw[i] === ',' || raw[i] === '.' || raw[i] === '!' || raw[i] === '?' || raw[i] === ':' || raw[i] === ';') {
      let j = i - 1;
      let spaceCount = 0;
      while (j >= s && isHSpace(raw[j])) {
        spaceCount++;
        j--;
      }
      if (spaceCount > 0) {
        const beforeSpaces = j >= 0 ? raw[j] : '';
        const isDashEllipsis =
          (beforeSpaces === '—' || beforeSpaces === '–') &&
          raw[i] === '.' &&
          i + 1 < raw.length &&
          raw[i + 1] === '.';
        if (!isDashEllipsis) {
          for (let k = j + 1; k < i; k++) {
            delMask[k] = true;
          }
        }
      }
    }
  }

  // 4. Multiple consecutive horizontal spaces inside a line
  for (let i = s; i <= e; ) {
    if (!delMask[i] && isHSpace(raw[i])) {
      let j = i + 1;
      while (j <= e && isHSpace(raw[j])) {
        delMask[j] = true;
        j++;
      }
      i = j;
    } else {
      i++;
    }
  }

  const deletedRuns = deleteMaskRanges_(textEl, delMask, s, e);
  if (deletedRuns > 0) {
    const newLen = textEl.getText().length;
    slice.sliceEnd += newLen - raw.length;
  }
  return deletedRuns;
}

function runTypographyOnSlice_(slice, uiIsRu) {
  const textEl = slice.textEl;
  const raw = textEl.getText();
  if (!raw) return 0;
  const s = slice.sliceStart;
  const e = Math.min(slice.sliceEnd, raw.length - 1);
  if (s > e) return 0;

  const protectedMask = buildUrlProtectedMask_(textEl, raw);
  const patches = [];
  const isBreak = (ch) => ch === '\r' || ch === '\n' || ch === '\u000b';
  const useGuillemets = uiIsRu || /[а-яА-ЯёЁ]/.test(raw);
  const openQuote = useGuillemets ? '«' : '“';
  const closeQuote = useGuillemets ? '»' : '”';

  // 1. Replace straight double quotes line-by-line
  let pos = 0;
  while (pos < raw.length) {
    let lineEnd = pos;
    while (lineEnd < raw.length && !isBreak(raw[lineEnd])) lineEnd++;

    const scanStart = Math.max(pos, s);
    const scanEnd = Math.min(lineEnd - 1, e);
    if (scanStart <= scanEnd) {
      let inQuote = false;
      for (let i = pos; i <= scanEnd; i++) {
        if (raw[i] !== '"' || protectedMask[i]) continue;
        const prev = i > pos ? raw[i - 1] : '';
        const next = i + 1 < lineEnd ? raw[i + 1] : '';

        // Skip inch marks like 15" when not closing an active quote
        const looksLikeInch =
          !inQuote &&
          /[0-9]/.test(prev) &&
          (next === '' || /[\s.,;:!?)\]}—–\-]/.test(next));
        if (looksLikeInch) continue;

        let kind = null;
        const openBefore = prev === '' || /[\s(\[{«„—–\-/]/.test(prev);
        const openAfter = next !== '' && !/[\s)\]}.,;:!?»“”]/.test(next);
        const closeBefore = prev !== '' && !/[\s(\[{«„]/.test(prev);
        const closeAfter = next === '' || /[\s.,;:!?)\]}»“”—–\-]/.test(next);

        if (openBefore && openAfter) {
          kind = 'open';
        } else if (closeBefore && closeAfter) {
          kind = 'close';
        } else {
          kind = inQuote ? 'close' : 'open';
        }

        inQuote = kind === 'open';
        if (i >= scanStart) {
          patches.push({
            start: i,
            end: i,
            replacement: kind === 'open' ? openQuote : closeQuote
          });
        }
      }
    }
    pos = lineEnd + 1;
  }

  // 2. Spaced hyphens / en-dashes (" - ", " -- ", " – ") -> em-dash "—"
  const spacedDashRe = /([ \t\u00A0])([-–]{1,2})(?=[ \t\u00A0])/g;
  let dm;
  while ((dm = spacedDashRe.exec(raw)) !== null) {
    const dashStart = dm.index + dm[1].length;
    const dashEnd = dashStart + dm[2].length - 1;
    if (dashStart < s || dashEnd > e) continue;
    let isProtected = false;
    for (let k = dashStart; k <= dashEnd; k++) {
      if (protectedMask[k]) isProtected = true;
    }
    if (!isProtected) {
      patches.push({ start: dashStart, end: dashEnd, replacement: '—' });
    }
  }

  // 3. Double/triple hyphens between words ("слово--слово") -> em-dash "—"
  const tightDashRe = /([^\s\r\n\u000b-])(-{2,3})(?=[^\s\r\n\u000b-])/g;
  let tm;
  while ((tm = tightDashRe.exec(raw)) !== null) {
    const dashStart = tm.index + tm[1].length;
    const dashEnd = dashStart + tm[2].length - 1;
    if (dashStart < s || dashEnd > e) continue;
    let isProtected = false;
    for (let k = dashStart; k <= dashEnd; k++) {
      if (protectedMask[k]) isProtected = true;
    }
    if (!isProtected) {
      patches.push({ start: dashStart, end: dashEnd, replacement: '—' });
    }
  }

  // Deduplicate by start offset just in case
  const uniquePatches = [];
  const used = {};
  patches.forEach((p) => {
    for (let idx = p.start; idx <= p.end; idx++) {
      if (used[idx]) return;
    }
    for (let idx = p.start; idx <= p.end; idx++) used[idx] = true;
    uniquePatches.push(p);
  });

  const applied = applySingleCharReplacementsRightToLeft_(textEl, uniquePatches);
  if (applied > 0) {
    slice.sliceEnd += textEl.getText().length - raw.length;
  }
  return applied;
}

/**
 * Quick Clean:
 *   1. Collapses multiple consecutive empty paragraphs into a single one.
 *   2. Removes double/leading/trailing spaces and hanging spaces before punctuation.
 *   3. Converts straight quotes to typographic quotes and spaced hyphens to em-dashes.
 */
function doctorQuickClean(lang) {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const uiIsRu = lang ? lang === 'ru' : isRussianLocale_();
  let fixes = 0;

  fixes += runEmptyLinesOp_(targets, 1);

  targets.textSlices.forEach((slice) => {
    fixes += runCleanSpacesOnSlice_(slice);
  });

  targets.textSlices.forEach((slice) => {
    fixes += runTypographyOnSlice_(slice, uiIsRu);
  });

  return { ok: true, scope: targets.scope, fixes: fixes };
}

/**
 * Removes empty paragraphs and consecutive blank line breaks inside paragraphs.
 */
function doctorRemoveEmptyLines() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const fixes = runEmptyLinesOp_(targets, 0);
  return { ok: true, scope: targets.scope, fixes: fixes };
}

/**
 * Splits soft line breaks (Shift+Enter / \v / \r / \n) inside paragraphs into real paragraphs
 * while preserving rich text formatting, links, and paragraph styling.
 */
function doctorSoftBreaksToParagraphs() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  let fixes = 0;

  targets.paragraphEntries.forEach((entry) => {
    const block = entry.blockEl;
    if (!block) return;
    const blockType = block.getType();
    if (blockType !== DocumentApp.ElementType.PARAGRAPH && blockType !== DocumentApp.ElementType.LIST_ITEM) {
      return;
    }

    const parent = block.getParent();
    if (!parent || typeof parent.getChildIndex !== 'function') return;

    const textEl = block.editAsText();
    const raw = textEl.getText();
    const fullLen = raw.length;
    if (fullLen === 0) return;

    const rangeStart = entry.isPartial && entry.sliceStart !== null ? Math.max(0, entry.sliceStart) : 0;
    const rangeEnd = entry.isPartial && entry.sliceEnd !== null ? Math.min(fullLen - 1, entry.sliceEnd) : fullLen - 1;
    if (rangeStart > rangeEnd) return;

    const breaks = [];
    for (let i = rangeStart; i <= rangeEnd; i++) {
      const ch = raw[i];
      if (ch === '\r' && i + 1 <= rangeEnd && raw[i + 1] === '\n') {
        breaks.push({ pos: i, len: 2 });
        i++;
      } else if (ch === '\r' || ch === '\n' || ch === '\u000b') {
        breaks.push({ pos: i, len: 1 });
      }
    }
    if (breaks.length === 0) return;

    const chunks = [];
    let cursor = 0;
    breaks.forEach((br) => {
      chunks.push({ start: cursor, end: br.pos - 1 });
      cursor = br.pos + br.len;
    });
    chunks.push({ start: cursor, end: fullLen - 1 });

    const baseIdx = parent.getChildIndex(block);
    const hasNonText = (() => {
      for (let c = 0; c < block.getNumChildren(); c++) {
        if (block.getChild(c).getType() !== DocumentApp.ElementType.TEXT) return true;
      }
      return false;
    })();

    for (let k = 1; k < chunks.length; k++) {
      const ch = chunks[k];
      let inserted;
      if (blockType === DocumentApp.ElementType.PARAGRAPH) {
        inserted = parent.insertParagraph(baseIdx + k, block.asParagraph().copy());
      } else {
        inserted = parent.insertListItem(baseIdx + k, block.asListItem().copy());
      }

      if (hasNonText) {
        for (let c = inserted.getNumChildren() - 1; c >= 0; c--) {
          if (inserted.getChild(c).getType() !== DocumentApp.ElementType.TEXT) {
            inserted.removeChild(inserted.getChild(c));
          }
        }
      }

      const cloneText = inserted.editAsText();
      const cloneLen = cloneText.getText().length;
      if (ch.start > ch.end) {
        cloneText.setText('');
      } else {
        if (ch.end + 1 < cloneLen) {
          cloneText.deleteText(ch.end + 1, cloneLen - 1);
        }
        if (ch.start > 0) {
          cloneText.deleteText(0, ch.start - 1);
        }
      }
    }

    const firstChunk = chunks[0];
    if (firstChunk.start > firstChunk.end) {
      textEl.setText('');
    } else if (firstChunk.end + 1 < fullLen) {
      textEl.deleteText(firstChunk.end + 1, fullLen - 1);
    }

    fixes += breaks.length;
  });

  return { ok: true, scope: targets.scope, fixes: fixes };
}

/**
 * Cleans multiple spaces, leading/trailing line spaces, and hanging spaces before punctuation.
 */
function doctorCleanSpaces() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  let fixes = 0;

  targets.textSlices.forEach((slice) => {
    fixes += runCleanSpacesOnSlice_(slice);
  });

  return { ok: true, scope: targets.scope, fixes: fixes };
}

/**
 * Applies typographic quotes and em-dashes while preserving formatting and links.
 */
function doctorTypography(lang) {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const uiIsRu = lang ? lang === 'ru' : isRussianLocale_();
  let fixes = 0;

  targets.textSlices.forEach((slice) => {
    fixes += runTypographyOnSlice_(slice, uiIsRu);
  });

  return { ok: true, scope: targets.scope, fixes: fixes };
}

/**
 * Strips raw AI Markdown markers (**, __, `) and converts ### headings into real Docs headings.
 */
function doctorCleanMarkdown() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  let fixes = 0;
  let structureChanged = false;

  const isSceneBreak = (str) => /^[ \t]*(?:\*{3,}|_{3,}|\*\s+\*\s+\*)[ \t]*$/.test(str);

  // 1. Convert markdown headings (### Title) and remove standalone code fences (```lang)
  targets.paragraphEntries.forEach((entry) => {
    const block = entry.blockEl;
    if (!block || block.getType() !== DocumentApp.ElementType.PARAGRAPH) return;
    const p = block.asParagraph();
    const raw = p.getText();
    if (!raw || isSceneBreak(raw)) return;
    if (entry.isPartial && entry.sliceStart !== null && entry.sliceStart > 0) return;

    const fenceMatch = raw.match(/^[ \t]*```[a-zA-Z0-9_-]*[ \t]*$/);
    if (fenceMatch) {
      p.editAsText().setText('');
      fixes++;
      return;
    }

    const headingMatch = raw.match(/^([ \t]*(#{1,6})[ \t]+)(\S[\s\S]*)$/);
    if (headingMatch) {
      const prefixLen = headingMatch[1].length;
      const level = headingMatch[2].length;
      const textEl = p.editAsText();

      // Remove optional closing ATX hashes ("### Title ###")
      const closingMatch = raw.match(/([ \t]+#+)[ \t]*$/);
      if (closingMatch && closingMatch.index >= prefixLen) {
        textEl.deleteText(closingMatch.index, raw.length - 1);
      }

      textEl.deleteText(0, prefixLen - 1);
      p.setHeading(levelToHeadingEnum_(level));
      fixes++;
      structureChanged = true;

      // Keep any matching textSlice bounds in sync for inline cleanup
      const newLen = textEl.getText().length;
      const bKey = entry.blockKey || getElementPathKey_(block);
      targets.textSlices.forEach((s) => {
        if (s.blockKey === bKey) {
          if (s.isPartial) {
            s.sliceStart = Math.max(0, s.sliceStart - prefixLen);
            s.sliceEnd = Math.min(newLen - 1, s.sliceEnd - prefixLen);
          } else {
            s.sliceStart = 0;
            s.sliceEnd = newLen - 1;
          }
        }
      });
    }
  });

  // 2. Clean inline markdown tokens (**, __, `) preserving existing bold/italic/links
  targets.textSlices.forEach((slice) => {
    const textEl = slice.textEl;
    const raw = textEl.getText();
    if (!raw || isSceneBreak(raw)) return;
    const s = slice.sliceStart;
    const e = Math.min(slice.sliceEnd, raw.length - 1);
    if (s > e) return;

    const protectedMask = buildUrlProtectedMask_(textEl, raw);
    const delMask = {};
    const boldRanges = [];

    // 2a. Backticks: triple ``` first, then inline `code`, then orphan backticks
    let i = s;
    while (i <= e) {
      if (protectedMask[i]) {
        i++;
        continue;
      }
      if (raw[i] === '`') {
        delMask[i] = true;
      }
      i++;
    }

    // 2b. Paired **bold** markers (ignoring scene breaks)
    const boldRe = /\*\*([^\r\n\u000b*](?:[^\r\n\u000b]*?[^\r\n\u000b*])?)\*\*/g;
    let bm;
    while ((bm = boldRe.exec(raw)) !== null) {
      const openStart = bm.index;
      const closeEnd = openStart + bm[0].length - 1;
      if (openStart < s || closeEnd > e) continue;
      if (protectedMask[openStart] || protectedMask[closeEnd]) continue;
      delMask[openStart] = true;
      delMask[openStart + 1] = true;
      delMask[closeEnd - 1] = true;
      delMask[closeEnd] = true;
      boldRanges.push({ start: openStart + 2, end: closeEnd - 2 });
    }

    // 2c. Paired __bold__ markers (safe against snake_case / dunder identifiers)
    const underRe = /(^|[\s(\[{«„"—–,;:])__([^\s_\r\n\u000b](?:[^\r\n\u000b]*?[^\s_\r\n\u000b])?)__(?=$|[\s.,!?:;)\]}»“”—–])/g;
    let um;
    while ((um = underRe.exec(raw)) !== null) {
      const openStart = um.index + um[1].length;
      const closeEnd = openStart + 2 + um[2].length + 2 - 1;
      if (openStart < s || closeEnd > e) continue;
      if (protectedMask[openStart] || protectedMask[closeEnd]) continue;
      delMask[openStart] = true;
      delMask[openStart + 1] = true;
      delMask[closeEnd - 1] = true;
      delMask[closeEnd] = true;
      boldRanges.push({ start: openStart + 2, end: closeEnd - 2 });
    }

    // 2d. Remaining stray ** or standalone __
    const strayStarRe = /\*\*/g;
    let sm;
    while ((sm = strayStarRe.exec(raw)) !== null) {
      const st = sm.index;
      const en = st + 1;
      if (st < s || en > e || protectedMask[st] || delMask[st]) continue;
      // Avoid touching runs of 3+ asterisks (*** scene breaks)
      if ((st > 0 && raw[st - 1] === '*') || (en + 1 < raw.length && raw[en + 1] === '*')) continue;
      delMask[st] = true;
      delMask[en] = true;
    }

    const strayUnderRe = /(^|[\s(\[{])__(?=$|[\s.,!?:;)\]}])/g;
    let su;
    while ((su = strayUnderRe.exec(raw)) !== null) {
      const st = su.index + su[1].length;
      const en = st + 1;
      if (st < s || en > e || protectedMask[st] || delMask[st]) continue;
      delMask[st] = true;
      delMask[en] = true;
    }

    boldRanges.forEach((br) => {
      if (br.start <= br.end) {
        textEl.setBold(br.start, br.end, true);
      }
    });

    const deletedRuns = deleteMaskRanges_(textEl, delMask, s, e);
    fixes += deletedRuns;
  });

  return { ok: true, scope: targets.scope, fixes: fixes, structureChanged: structureChanged };
}

/**
 * Clears pasted background highlights (BACKGROUND_COLOR) and forced fonts (FONT_FAMILY)
 * while preserving bold, italic, underline, colors, links, and headings.
 */
function doctorResetBackgroundAndFont() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  let fixes = 0;

  targets.textSlices.forEach((slice) => {
    const textEl = slice.textEl;
    const raw = textEl.getText();
    if (!raw) return;
    const s = slice.sliceStart;
    const e = Math.min(slice.sliceEnd, raw.length - 1);
    if (s > e) return;

    const indices = textEl.getTextAttributeIndices();
    const segments = [];
    for (let i = 0; i < indices.length; i++) {
      const runStart = indices[i];
      const runEnd = i + 1 < indices.length ? indices[i + 1] - 1 : raw.length - 1;
      const segStart = Math.max(runStart, s);
      const segEnd = Math.min(runEnd, e);
      if (segStart <= segEnd) {
        segments.push({ start: segStart, end: segEnd });
      }
    }

    segments.forEach((seg) => {
      const hasBg = textEl.getBackgroundColor(seg.start) !== null;
      const hasFont = textEl.getFontFamily(seg.start) !== null;
      if (!hasBg && !hasFont) return;

      const linkUrl = textEl.getLinkUrl(seg.start);
      const attrs = textEl.getAttributes(seg.start) || {};
      attrs[DocumentApp.Attribute.BACKGROUND_COLOR] = null;
      attrs[DocumentApp.Attribute.FONT_FAMILY] = null;
      textEl.setAttributes(seg.start, seg.end, attrs);
      if (linkUrl) {
        textEl.setLinkUrl(seg.start, seg.end, linkUrl);
      }
      fixes++;
    });
  });

  return { ok: true, scope: targets.scope, fixes: fixes };
}
