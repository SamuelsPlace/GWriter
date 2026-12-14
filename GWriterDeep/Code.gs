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
const APP_VERSION = 'v1.4';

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
    .setHeight(580);
  DocumentApp.getUi().showModelessDialog(html, '✒️ GWriter Deep ' + APP_VERSION);
}

function showSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('GWriter Deep ' + APP_VERSION)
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
          alignment: JUSTIFY,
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
      lineSpacing: 1.25,
      alignment: JUSTIFY,
      spaceAfterPt: 0,
      firstLineCm: 0.7,
      marginsCm: { top: 1.8, bottom: 1.8, left: 1.8, right: 1.8 },
      headings: {
        h1: { size: 15, bold: true, italic: false, align: CENTER, before: 16, after: 8 },
        h2: { size: 13, bold: true, italic: false, align: LEFT, before: 14, after: 6 },
        h3: { size: 11, bold: true, italic: true, align: LEFT, before: 10, after: 4 }
      }
    },
    web: {
      label: isRu ? 'Веб / Новелла' : 'Web / Light Novel',
      font: 'Inter',
      size: 11,
      lineSpacing: 1.35,
      alignment: LEFT,
      spaceAfterPt: 6,
      firstLineCm: 0,
      marginsCm: { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 },
      headings: {
        h1: { size: 15, bold: true, italic: false, align: LEFT, before: 14, after: 6 },
        h2: { size: 13, bold: true, italic: false, align: LEFT, before: 12, after: 5 },
        h3: { size: 12, bold: true, italic: true, align: LEFT, before: 10, after: 4 }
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
      font: 'Courier Prime',
      size: 12,
      lineSpacing: 1.0,
      alignment: LEFT,
      spaceAfterPt: 6,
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

function clearTableCellsBackgroundRecursive_(container) {
  if (!container || typeof container.getNumChildren !== 'function') return 0;
  let cleared = 0;
  const n = container.getNumChildren();
  for (let i = 0; i < n; i++) {
    const child = container.getChild(i);
    if (isUnsupportedElement_(child)) continue;
    const t = child.getType();
    if (t === DocumentApp.ElementType.TABLE_CELL) {
      const cell = child.asTableCell();
      if (cell.getBackgroundColor() !== null) {
        cell.setBackgroundColor(null);
        cleared++;
      }
      cleared += clearTableCellsBackgroundRecursive_(cell);
    } else if (
      t === DocumentApp.ElementType.TABLE ||
      t === DocumentApp.ElementType.TABLE_ROW ||
      t === DocumentApp.ElementType.BODY_SECTION
    ) {
      cleared += clearTableCellsBackgroundRecursive_(child);
    }
  }
  return cleared;
}

function setForegroundColorPreservingLinks_(textEl, color) {
  const raw = textEl.getText();
  if (!raw) return 0;
  const len = raw.length;
  const indices = textEl.getTextAttributeIndices();
  let changed = 0;

  for (let i = 0; i < indices.length; i++) {
    const start = indices[i];
    const end = i + 1 < indices.length ? indices[i + 1] - 1 : len - 1;
    if (start > end) continue;
    const linkUrl = textEl.getLinkUrl(start);
    const targetColor = linkUrl ? '#1155cc' : color;
    if (textEl.getForegroundColor(start) !== targetColor) {
      textEl.setForegroundColor(start, end, targetColor);
      changed++;
    }
  }
  return changed;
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

  clearTableCellsBackgroundRecursive_(body);

  const firstLinePt = cfg.firstLineCm * PT_PER_CM;
  const blocks = [];
  collectContainerParagraphsRecursive_(body, blocks);
  let updatedCount = 0;

  blocks.forEach((block) => {
    const isList = block.getType() === DocumentApp.ElementType.LIST_ITEM;
    const heading = isList ? DocumentApp.ParagraphHeading.NORMAL : block.getHeading();
    const text = block.editAsText();
    const len = text.getText().length;

    const bAttrs = block.getAttributes();
    if (bAttrs[DocumentApp.Attribute.BACKGROUND_COLOR] !== null || bAttrs[DocumentApp.Attribute.FOREGROUND_COLOR] !== null) {
      const clearPatch = {};
      clearPatch[DocumentApp.Attribute.BACKGROUND_COLOR] = null;
      clearPatch[DocumentApp.Attribute.FOREGROUND_COLOR] = null;
      block.setAttributes(clearPatch);
    }

    if (heading === DocumentApp.ParagraphHeading.NORMAL) {
      block.setAlignment(cfg.alignment);
      block.setLineSpacing(cfg.lineSpacing);
      block.setSpacingBefore(0);
      block.setSpacingAfter(cfg.spaceAfterPt);
      if (!isList) {
        block.setIndentFirstLine(firstLinePt);
        block.setIndentStart(0);
      }
      if (len > 0) {
        text.setFontFamily(cfg.font);
        text.setFontSize(cfg.size);
        text.setBackgroundColor(0, len - 1, null);
        setForegroundColorPreservingLinks_(text, '#000000');
      }
    } else {
      const hStyle = getHeadingPresetStyle_(heading, cfg.headings);
      block.setAlignment(hStyle.align);
      block.setLineSpacing(cfg.lineSpacing);
      block.setSpacingBefore(hStyle.before);
      block.setSpacingAfter(hStyle.after);
      block.setIndentFirstLine(0);
      block.setIndentStart(0);
      if (len > 0) {
        text.setFontFamily(cfg.font);
        text.setFontSize(hStyle.size);
        text.setBold(hStyle.bold);
        text.setItalic(hStyle.italic);
        text.setBackgroundColor(0, len - 1, null);
        setForegroundColorPreservingLinks_(text, '#000000');
      }
    }
    updatedCount++;
  });

  return { ok: true, label: cfg.label, updatedParagraphs: updatedCount };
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
        ? entry.anchor + '. (n.d.). Retrieved ' + monthDdYyyy + ', from ' + entry.url
        : '(n.d.). Retrieved ' + monthDdYyyy + ', from ' + entry.url;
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
    const totalChildren = body.getNumChildren();
    let bibStart = -1;
    let bibEnd = totalChildren - 1;
    for (let i = 0; i < totalChildren; i++) {
      const ch = body.getChild(i);
      if (ch.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
      const p = ch.asParagraph();
      if (p.getHeading() === DocumentApp.ParagraphHeading.NORMAL) continue;
      const lower = p.getText().trim().toLowerCase();
      if (lower === 'список литературы' || lower === 'bibliography' || lower === 'references') {
        bibStart = i;
        bibEnd = totalChildren - 1;
        for (let j = i + 1; j < totalChildren; j++) {
          const nextCh = body.getChild(j);
          if (nextCh.getType() === DocumentApp.ElementType.PARAGRAPH) {
            const nextHeading = nextCh.asParagraph().getHeading();
            if (nextHeading !== DocumentApp.ParagraphHeading.NORMAL) {
              bibEnd = j - 1;
              break;
            }
          }
        }
        break;
      }
    }

    if (bibStart !== -1) {
      if (bibStart === 0 && bibEnd === totalChildren - 1) {
        body.appendParagraph(bibTitle).setHeading(DocumentApp.ParagraphHeading.HEADING2);
        for (let i = bibEnd; i >= bibStart; i--) {
          body.removeChild(body.getChild(i));
        }
        formatted.forEach((item) => body.appendParagraph(item.line));
        return { ok: true, items: formatted };
      }

      for (let i = bibEnd; i >= bibStart; i--) {
        body.removeChild(body.getChild(i));
      }
      if (bibStart < body.getNumChildren()) {
        body.insertParagraph(bibStart, bibTitle).setHeading(DocumentApp.ParagraphHeading.HEADING2);
        formatted.forEach((item, idx) => body.insertParagraph(bibStart + 1 + idx, item.line));
        return { ok: true, items: formatted };
      }
    }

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

function paragraphRunsToRtf_(p, forceBold) {
  let out = '';
  const n = p.getNumChildren();
  for (let c = 0; c < n; c++) {
    const ch = p.getChild(c);
    if (ch.getType() !== DocumentApp.ElementType.TEXT) continue;
    const textEl = ch.asText();
    const raw = textEl.getText();
    if (!raw) continue;
    const indices = textEl.getTextAttributeIndices();
    for (let i = 0; i < indices.length; i++) {
      const start = indices[i];
      const end = i + 1 < indices.length ? indices[i + 1] - 1 : raw.length - 1;
      if (start > end) continue;
      const chunk = raw.slice(start, end + 1);
      const escaped = escapeRtfText_(chunk);
      const isBold = !forceBold && Boolean(textEl.isBold(start));
      const isItalic = Boolean(textEl.isItalic(start));
      const isUnder = Boolean(textEl.isUnderline(start));
      const isStrike = Boolean(textEl.isStrikethrough(start));
      let tags = '';
      if (isBold) tags += '\\b';
      if (isItalic) tags += '\\i';
      if (isUnder) tags += '\\ul';
      if (isStrike) tags += '\\strike';
      out += tags ? '{' + tags + ' ' + escaped + '}' : escaped;
    }
  }
  return out;
}

function bodyToRtf_(body) {
  const lines = ['{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Georgia;}}\\uc1\\fs24\\sl276\\slmult1'];
  const total = body.getNumChildren();
  for (let i = 0; i < total; i++) {
    const child = body.getChild(i);
    if (isUnsupportedElement_(child)) continue;
    const t = child.getType();
    if (t === DocumentApp.ElementType.PARAGRAPH) {
      const p = child.asParagraph();
      if (!p.getText().trim()) continue;
      const heading = p.getHeading();
      const isH1 = heading === DocumentApp.ParagraphHeading.HEADING1 || heading === DocumentApp.ParagraphHeading.TITLE;
      const isH23 = heading === DocumentApp.ParagraphHeading.HEADING2 || heading === DocumentApp.ParagraphHeading.HEADING3 || heading === DocumentApp.ParagraphHeading.SUBTITLE;
      const rtfBody = paragraphRunsToRtf_(p, isH1 || isH23);
      if (!rtfBody) continue;
      if (isH1) {
        lines.push('\\pard\\sb240\\sa120\\b\\fs32 ' + rtfBody + '\\b0\\fs24\\par');
      } else if (isH23) {
        lines.push('\\pard\\sb180\\sa80\\b\\fs28 ' + rtfBody + '\\b0\\fs24\\par');
      } else {
        lines.push('\\pard\\fi360\\sa60\\fs24 ' + rtfBody + '\\par');
      }
    } else if (t === DocumentApp.ElementType.LIST_ITEM) {
      const li = child.asListItem();
      if (!li.getText().trim()) continue;
      const rtfBody = paragraphRunsToRtf_(li, false);
      if (!rtfBody) continue;
      lines.push('\\pard\\fi-240\\li720\\sa60\\fs24 \\bullet\\tab ' + rtfBody + '\\par');
    }
  }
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

function blockInlineToMarkdown_(blockEl, headingLevel, footnotes) {
  const segments = [];
  const nChildren = blockEl.getNumChildren();

  for (let c = 0; c < nChildren; c++) {
    const child = blockEl.getChild(c);
    const cType = child.getType();
    if (cType === DocumentApp.ElementType.FOOTNOTE) {
      if (Array.isArray(footnotes)) {
        let fnText = '';
        try {
          fnText = child.asFootnote().getFootnoteContents().getText().replace(/\s+/g, ' ').trim();
        } catch (_) {}
        const fnNum = footnotes.length + 1;
        footnotes.push(fnText);
        segments.push({
          text: '[^' + fnNum + ']',
          bold: false,
          italic: false,
          linkUrl: null
        });
      }
      continue;
    }
    if (cType !== DocumentApp.ElementType.TEXT) continue;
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

function tableToMarkdown_(tableEl, footnotes) {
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
          const line = blockInlineToMarkdown_(ch, 0, footnotes).replace(/ {2}\n/g, '<br>').replace(/\|/g, '\\|').trim();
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
  const footnotes = [];
  const listCounters = {};

  for (let i = s; i <= e; i++) {
    const child = body.getChild(i);
    const type = child.getType();

    if (type === DocumentApp.ElementType.PARAGRAPH) {
      const p = child.asParagraph();
      const lvl = headingLevelAllMd_(p.getHeading());
      const inline = blockInlineToMarkdown_(p, lvl, footnotes);
      const trimmed = lvl > 0 ? inline : inline.replace(/^[ \t]+|[ \t]+$/g, '');
      if (!trimmed) continue;
      const line = lvl > 0 ? '#'.repeat(lvl) + ' ' + trimmed : trimmed;
      blocks.push({ kind: lvl > 0 ? 'heading' : 'para', text: line });
    } else if (type === DocumentApp.ElementType.LIST_ITEM) {
      const li = child.asListItem();
      const inline = blockInlineToMarkdown_(li, 0, footnotes).trim();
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
      const mdTable = tableToMarkdown_(child.asTable(), footnotes);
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
  if (footnotes.length > 0) {
    const fnLines = footnotes.map((txt, idx) => '[^' + (idx + 1) + ']: ' + txt);
    out += (out ? '\n\n' : '') + fnLines.join('\n');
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
    muteHttpExceptions: true,
    followRedirects: false
  });
  const code = res.getResponseCode();
  if (code !== 200) {
    throw new Error('Export HTTP ' + code + ' (проверьте права доступа к документу / scope drive.readonly)');
  }
  const bytes = res.getBlob().getBytes();
  if (!bytes || bytes.length < 2 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
    throw new Error('Экспорт вернул не DOCX (возможно, недостаточно прав OAuth)');
  }
  return {
    filename: safeName + '.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    base64: Utilities.base64Encode(bytes),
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
    version: APP_VERSION,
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
function shiftHeadingLevel(tabId, startIndex, delta, expectedTitle) {
  const doc = DocumentApp.getActiveDocument();
  const tab = getAllDocumentTabs_(doc).find((t) => t.tabId === tabId);
  if (!tab || startIndex < 0 || startIndex >= tab.body.getNumChildren()) {
    throw new Error('Документ изменился, обновите структуру');
  }
  const child = tab.body.getChild(startIndex);
  if (
    child.getType() !== DocumentApp.ElementType.PARAGRAPH ||
    (expectedTitle !== undefined && expectedTitle !== null && child.asParagraph().getText().trim() !== expectedTitle)
  ) {
    throw new Error('Документ изменился, обновите структуру');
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
function moveSection(sourceTabId, startIndex, endIndex, targetTabId, targetInsertIndex, expectedTitle, targetExpectedTitle) {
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

  if (startIndex < 0 || startIndex >= srcTotal) {
    throw new Error('Документ изменился, обновите структуру');
  }

  const head = srcBody.getChild(startIndex);
  if (
    head.getType() !== DocumentApp.ElementType.PARAGRAPH ||
    (expectedTitle !== undefined && expectedTitle !== null && head.asParagraph().getText().trim() !== expectedTitle)
  ) {
    throw new Error('Документ изменился, обновите структуру');
  }

  const headLevel = headingToLevel_(head.asParagraph().getHeading());
  if (headLevel === 0) {
    throw new Error('Документ изменился, обновите структуру');
  }

  // Пересчитываем актуальный конец секции на сервере, чтобы не опираться на устаревший endIndex
  let actualEndIndex = srcTotal - 1;
  for (let j = startIndex + 1; j < srcTotal; j++) {
    const ch = srcBody.getChild(j);
    if (ch.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    const lvl = headingToLevel_(ch.asParagraph().getHeading());
    if (lvl > 0 && lvl <= headLevel && ch.asParagraph().getText().trim()) {
      actualEndIndex = j - 1;
      break;
    }
  }

  if (actualEndIndex < startIndex || actualEndIndex >= srcTotal) {
    throw new Error('Некорректный диапазон секции');
  }

  const movable = ['PARAGRAPH', 'LIST_ITEM', 'TABLE'];
  for (let i = startIndex; i <= actualEndIndex; i++) {
    if (movable.indexOf(String(srcBody.getChild(i).getType())) === -1) {
      throw new Error('В разделе есть блок, который нельзя перенести');
    }
  }

  const sameTab = sourceTabId === targetTabId;
  let insertAt;
  if (targetInsertIndex === null || targetInsertIndex === undefined) {
    insertAt = dstBody.getNumChildren();
  } else {
    if (targetExpectedTitle) {
      if (targetInsertIndex < 0 || targetInsertIndex >= dstBody.getNumChildren()) {
        throw new Error('Документ изменился, обновите структуру');
      }
      const dstHead = dstBody.getChild(targetInsertIndex);
      if (
        dstHead.getType() !== DocumentApp.ElementType.PARAGRAPH ||
        dstHead.asParagraph().getText().trim() !== targetExpectedTitle
      ) {
        throw new Error('Документ изменился, обновите структуру');
      }
    }
    insertAt = Math.max(0, Math.min(dstBody.getNumChildren(), targetInsertIndex));
  }

  if (sameTab && insertAt >= startIndex && insertAt <= actualEndIndex + 1) {
    return getStructure();
  }

  const copies = [];
  for (let i = startIndex; i <= actualEndIndex; i++) {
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

  const insertedElements = [];
  try {
    for (let i = 0; i < copies.length; i++) {
      const inserted = insertBodyChildAt_(dstBody, insertAt + insertedElements.length, copies[i]);
      if (!inserted) {
        throw new Error('В разделе есть блок, который нельзя перенести');
      }
      insertedElements.push(inserted);
    }
  } catch (err) {
    for (let k = insertedElements.length - 1; k >= 0; k--) {
      try { dstBody.removeChild(insertedElements[k]); } catch (_) {}
    }
    throw err;
  }

  const insertedCount = insertedElements.length;
  let removeStart = startIndex;
  let removeEnd = actualEndIndex;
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
 * GWriter Deep — Doctor (Document Cleanup, Typography, Markdown & Dialogues)
 * ========================================================================== */

function isUnsupportedElement_(el) {
  if (!el) return false;
  try {
    const t = el.getType();
    return t === DocumentApp.ElementType.UNSUPPORTED || String(t) === 'UNSUPPORTED';
  } catch (e) {
    return true;
  }
}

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

function collectContainerParagraphsRecursive_(container, out, stats) {
  if (!container || typeof container.getNumChildren !== 'function') return;
  const n = container.getNumChildren();
  for (let i = 0; i < n; i++) {
    const child = container.getChild(i);
    if (isUnsupportedElement_(child)) {
      if (stats) stats.skippedUnsupported++;
      continue;
    }
    const t = child.getType();
    if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
      out.push(child);
    } else if (
      t === DocumentApp.ElementType.TABLE ||
      t === DocumentApp.ElementType.TABLE_ROW ||
      t === DocumentApp.ElementType.TABLE_CELL
    ) {
      collectContainerParagraphsRecursive_(child, out, stats);
    }
  }
}

function collectBlockTextSlices_(blockEl, out) {
  if (!blockEl || typeof blockEl.getNumChildren !== 'function') return;
  const n = blockEl.getNumChildren();
  for (let i = 0; i < n; i++) {
    const child = blockEl.getChild(i);
    if (isUnsupportedElement_(child)) continue;
    if (child.getType() === DocumentApp.ElementType.TEXT) {
      const textEl = child.asText();
      const len = textEl.getText().length;
      if (len > 0) {
        out.push({
          textEl: textEl,
          blockEl: blockEl,
          blockKey: getElementPathKey_(blockEl),
          sliceStart: 0,
          sliceEnd: len - 1,
          isPartial: false
        });
      }
    }
  }
}

function collectElementTextSlicesRecursive_(el, out, stats) {
  if (!el) return;
  if (isUnsupportedElement_(el)) {
    if (stats) stats.skippedUnsupported++;
    return;
  }
  const t = el.getType();
  if (t === DocumentApp.ElementType.TEXT) {
    const textEl = el.asText();
    const len = textEl.getText().length;
    if (len > 0) {
      const blockEl = getDoctorBlockContainer_(textEl);
      out.push({
        textEl: textEl,
        blockEl: blockEl,
        blockKey: getElementPathKey_(blockEl),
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
      collectElementTextSlicesRecursive_(el.getChild(i), out, stats);
    }
  }
}

/**
 * Extracts target paragraphs and text slices from current selection (if any)
 * or falls back to the entire active tab body. Tracks unsupported blocks (e.g. Docs Code Blocks).
 */
function getDoctorTargets_(doc) {
  const selection = doc.getSelection();
  const hasSelection = Boolean(selection && selection.getRangeElements().length > 0);
  const stats = { skippedUnsupported: 0 };

  if (!hasSelection) {
    const body = getActiveTabBody_(doc);
    const blocks = [];
    collectContainerParagraphsRecursive_(body, blocks, stats);
    const paragraphEntries = blocks.map((b) => ({
      blockEl: b,
      blockKey: getElementPathKey_(b),
      isPartial: false,
      sliceStart: null,
      sliceEnd: null
    }));
    const textSlices = [];
    blocks.forEach((b) => collectBlockTextSlices_(b, textSlices));
    return {
      scope: 'body',
      paragraphEntries: paragraphEntries,
      textSlices: textSlices,
      skippedUnsupported: stats.skippedUnsupported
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
    if (!el || isUnsupportedElement_(el)) return;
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
    if (isUnsupportedElement_(el)) {
      stats.skippedUnsupported++;
      return;
    }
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
        collectElementTextSlicesRecursive_(child, childSlices, stats);
        childSlices.forEach((cs) => addTextSlice(cs.textEl, cs.blockEl, cs.sliceStart, cs.sliceEnd, cs.isPartial));
        addBlocksFromElement(child);
      }
      if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
        addParagraphEntry(el, true, null, null);
      }
    } else {
      const childSlices = [];
      collectElementTextSlicesRecursive_(el, childSlices, stats);
      childSlices.forEach((cs) => addTextSlice(cs.textEl, cs.blockEl, cs.sliceStart, cs.sliceEnd, cs.isPartial));
      addBlocksFromElement(el);
    }
  });

  return {
    scope: 'selection',
    paragraphEntries: paragraphEntries,
    textSlices: textSlices,
    skippedUnsupported: stats.skippedUnsupported
  };
}

function pruneRemovedBlocks_(targets, removedKeys) {
  if (!removedKeys || Object.keys(removedKeys).length === 0) return;
  targets.paragraphEntries = targets.paragraphEntries.filter((e) => !removedKeys[e.blockKey]);
  targets.textSlices = targets.textSlices.filter((s) => !removedKeys[s.blockKey]);
}

function isTrulyEmptyParagraph_(el) {
  if (!el || isUnsupportedElement_(el) || el.getType() !== DocumentApp.ElementType.PARAGRAPH) return false;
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
    if (!prev || isUnsupportedElement_(prev) || prev.getType() !== DocumentApp.ElementType.PARAGRAPH) return false;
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

function buildUrlProtectedMask_(textEl, rawText, protectAllLinks) {
  const len = rawText.length;
  const mask = new Array(len);
  const urlRe = /https?:\/\/[^\s<>)\]]+/g;
  let m;
  while ((m = urlRe.exec(rawText)) !== null) {
    for (let i = m.index; i < m.index + m[0].length && i < len; i++) {
      mask[i] = true;
    }
  }
  if (protectAllLinks !== false) {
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
  }
  return mask;
}

/**
 * Applies text patches right-to-left while preserving character attributes and links.
 * Supports:
 *   - Replacement: p.end >= p.start && p.replacement.length > 0
 *   - Deletion:    p.end >= p.start && !p.replacement
 *   - Insertion:   p.end < p.start  && p.replacement.length > 0
 */
function applyTextPatchesRightToLeft_(textEl, patches) {
  if (!patches || patches.length === 0) return 0;
  patches.sort((a, b) => (b.start !== a.start ? b.start - a.start : b.end - a.end));
  let count = 0;
  for (let k = 0; k < patches.length; k++) {
    const p = patches[k];
    const textLen = textEl.getText().length;
    const isDeleteOrReplace = p.end >= p.start;
    const attrPos = textLen > 0
      ? Math.max(0, Math.min(textLen - 1, isDeleteOrReplace ? p.start : Math.max(0, p.start - 1)))
      : 0;
    const attrs = textLen > 0 ? (textEl.getAttributes(attrPos) || {}) : {};
    const linkUrl = textLen > 0 ? textEl.getLinkUrl(attrPos) : null;

    if (isDeleteOrReplace) {
      textEl.deleteText(p.start, p.end);
    }
    if (p.replacement && p.replacement.length > 0) {
      textEl.insertText(p.start, p.replacement);
      const newEnd = p.start + p.replacement.length - 1;
      textEl.setAttributes(p.start, newEnd, attrs);
      if (linkUrl && !p.clearLink) {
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
    targets.textSlices.forEach((slice) => {
      const raw = slice.textEl.getText();
      if (!raw) return;
      const end = Math.min(slice.sliceEnd, raw.length - 1);
      if (slice.sliceStart > end) return;

      const delMask = {};
      let i = slice.sliceStart;
      while (i <= end) {
        if (/[\r\n\u000b]/.test(raw[i])) {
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
        slice.sliceEnd += slice.textEl.getText().length - raw.length;
        fixes += deletedRuns;
      }
    });
  }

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
      run.push(entry);
      lastParentIdx = pIdx;
    } else {
      flushRun();
      runParent = parentKey;
      lastParentIdx = pIdx;
      run.push(entry);
    }
  });
  flushRun();

  const removedKeys = {};
  for (let i = toDelete.length - 1; i >= 0; i--) {
    const entry = toDelete[i];
    if (safeRemoveParagraph_(entry.blockEl)) {
      removedKeys[entry.blockKey] = true;
      fixes++;
    } else if (entry.blockEl.asParagraph().getText().length > 0) {
      entry.blockEl.asParagraph().editAsText().setText('');
      fixes++;
    }
  }
  pruneRemovedBlocks_(targets, removedKeys);

  return fixes;
}

function runCleanSpacesOnSlice_(slice) {
  const textEl = slice.textEl;
  let raw = textEl.getText();
  if (!raw) return 0;
  const s = slice.sliceStart;
  let e = Math.min(slice.sliceEnd, raw.length - 1);
  if (s > e) return 0;

  let totalFixes = 0;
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
    totalFixes += deletedRuns;
  }

  // 5. Missing space after punctuation (, ; : ! ?) followed directly by a letter (e.g. "отступы,а")
  raw = textEl.getText();
  e = Math.min(slice.sliceEnd, raw.length - 1);
  if (s <= e) {
    const protectedMask = buildUrlProtectedMask_(textEl, raw, false);
    const inserts = [];
    for (let i = s; i < e; i++) {
      if (protectedMask[i] || protectedMask[i + 1]) continue;
      if ((raw[i] === ',' || raw[i] === ';' || raw[i] === ':' || raw[i] === '!' || raw[i] === '?') &&
          /[a-zA-Zа-яА-ЯёЁ]/.test(raw[i + 1])) {
        inserts.push({ start: i + 1, end: i, replacement: ' ' });
      }
    }
    if (inserts.length > 0) {
      const inserted = applyTextPatchesRightToLeft_(textEl, inserts);
      slice.sliceEnd += textEl.getText().length - raw.length;
      totalFixes += inserted;
    }
  }

  return totalFixes;
}

function runTypographyOnSlice_(slice, uiIsRu) {
  const textEl = slice.textEl;
  let raw = textEl.getText();
  if (!raw) return 0;
  const s = slice.sliceStart;
  let e = Math.min(slice.sliceEnd, raw.length - 1);
  if (s > e) return 0;

  let totalFixes = 0;

  // Pass 1: Glue spaced Russian hyphenated particles ("Где - то" -> "Где-то", "всё - таки" -> "всё-таки", "кое - где" -> "кое-где")
  const particleProtected = buildUrlProtectedMask_(textEl, raw, true);
  const particlePatches = [];
  const postParticleRe = /([а-яА-ЯёЁ])([ \t\u00A0]+-[ \t\u00A0]+)(то|либо|нибудь|таки|ка)(?=$|[^а-яА-ЯёЁ])/gi;
  let pm;
  while ((pm = postParticleRe.exec(raw)) !== null) {
    const gapStart = pm.index + pm[1].length;
    const gapEnd = gapStart + pm[2].length - 1;
    if (gapStart < s || gapEnd > e || particleProtected[gapStart]) continue;
    particlePatches.push({ start: gapStart, end: gapEnd, replacement: '-' });
  }
  const koeRe = /(^|[^а-яА-ЯёЁ])(кое)([ \t\u00A0]+-[ \t\u00A0]+)(?=[а-яА-ЯёЁ])/gi;
  let km;
  while ((km = koeRe.exec(raw)) !== null) {
    const gapStart = km.index + km[1].length + km[2].length;
    const gapEnd = gapStart + km[3].length - 1;
    if (gapStart < s || gapEnd > e || particleProtected[gapStart]) continue;
    particlePatches.push({ start: gapStart, end: gapEnd, replacement: '-' });
  }
  if (particlePatches.length > 0) {
    const appliedP = applyTextPatchesRightToLeft_(textEl, particlePatches);
    slice.sliceEnd += textEl.getText().length - raw.length;
    totalFixes += appliedP;
    raw = textEl.getText();
    e = Math.min(slice.sliceEnd, raw.length - 1);
    if (s > e) return totalFixes;
  }

  // Pass 2: Smart nested quotes, em-dashes, ellipses, and № spacing
  const protectedMask = buildUrlProtectedMask_(textEl, raw, true);
  const patches = [];
  const isBreak = (ch) => ch === '\r' || ch === '\n' || ch === '\u000b';
  const hasParaCyr = /[а-яА-ЯёЁ]/.test(raw);

  // 2a. Straight double quotes line-by-line with nesting depth
  let pos = 0;
  while (pos < raw.length) {
    let lineEnd = pos;
    while (lineEnd < raw.length && !isBreak(raw[lineEnd])) lineEnd++;

    const lineStr = raw.slice(pos, lineEnd);
    const hasLineCyr = /[а-яА-ЯёЁ]/.test(lineStr);
    const hasLineLat = /[a-zA-Z]/.test(lineStr);
    const useGuillemets = hasLineCyr ? true : (hasLineLat ? false : hasParaCyr);
    const outerOpen = useGuillemets ? '«' : '“';
    const outerClose = useGuillemets ? '»' : '”';
    const innerOpen = useGuillemets ? '„' : '‘';
    const innerClose = useGuillemets ? '“' : '’';

    const scanStart = Math.max(pos, s);
    const scanEnd = Math.min(lineEnd - 1, e);
    if (scanStart <= scanEnd) {
      let depth = 0;
      for (let i = pos; i <= scanEnd; i++) {
        if (raw[i] !== '"' || protectedMask[i]) continue;
        const prev = i > pos ? raw[i - 1] : '';
        const next = i + 1 < lineEnd ? raw[i + 1] : '';

        // Skip inch marks like 15" when not inside quotes
        const looksLikeInch =
          depth === 0 &&
          /[0-9]/.test(prev) &&
          (next === '' || /[\s.,;:!?)\]}—–\-]/.test(next));
        if (looksLikeInch) continue;

        const openBefore = prev === '' || /[\s(\[{«„“"'—–\-/]/.test(prev);
        const openAfter = next !== '' && !/[\s)\]}.,;:!?»“”'—–\-]/.test(next);
        const closeBefore = prev !== '' && !/[\s(\[{«„—–\-/]/.test(prev);
        const closeAfter = next === '' || /[\s.,;:!?)\]}»“”"'—–\-]/.test(next);

        let kind;
        if (openBefore && openAfter) {
          kind = 'open';
        } else if (closeBefore && closeAfter) {
          kind = 'close';
        } else {
          kind = depth > 0 ? 'close' : 'open';
        }

        let repl;
        if (kind === 'open') {
          depth++;
          repl = depth >= 2 ? innerOpen : outerOpen;
        } else {
          repl = depth >= 2 ? innerClose : outerClose;
          depth = Math.max(0, depth - 1);
        }

        if (i >= scanStart) {
          patches.push({ start: i, end: i, replacement: repl });
        }
      }
    }
    pos = lineEnd + 1;
  }

  // 2b. Spaced hyphens / en-dashes (" - ", " -- ", " – ") -> em-dash "—"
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

  // 2c. Double/triple hyphens between words ("слово--слово") -> em-dash "—"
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

  // 2d. Three dots "..." -> ellipsis "…"
  const ellRe = /\.{3}/g;
  let em;
  while ((em = ellRe.exec(raw)) !== null) {
    const st = em.index;
    const en = st + 2;
    if (st < s || en > e) continue;
    if ((st > 0 && raw[st - 1] === '.') || (en + 1 < raw.length && raw[en + 1] === '.')) continue;
    if (protectedMask[st] || protectedMask[en]) continue;
    patches.push({ start: st, end: en, replacement: '…' });
  }

  // 2e. Number sign glued to digit ("№4" -> "№ 4" with non-breaking space)
  const numRe = /№(?=\d)/g;
  let nm;
  while ((nm = numRe.exec(raw)) !== null) {
    const idx = nm.index;
    if (idx < s || idx > e || protectedMask[idx]) continue;
    patches.push({ start: idx, end: idx, replacement: '№\u00A0' });
  }

  // Deduplicate overlapping patches
  const uniquePatches = [];
  const used = {};
  patches.forEach((p) => {
    for (let idx = p.start; idx <= p.end; idx++) {
      if (used[idx]) return;
    }
    for (let idx = p.start; idx <= p.end; idx++) used[idx] = true;
    uniquePatches.push(p);
  });

  const applied = applyTextPatchesRightToLeft_(textEl, uniquePatches);
  if (applied > 0) {
    slice.sliceEnd += textEl.getText().length - raw.length;
    totalFixes += applied;
  }
  return totalFixes;
}

function parseMdTableRow_(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.indexOf('|') === -1) return null;
  const pipeCount = (trimmed.match(/\|/g) || []).length;
  if (!trimmed.startsWith('|') && pipeCount < 2) return null;
  const inner = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  const cells = inner.split('|').map((c) => c.trim());
  return cells.length >= 2 ? cells : null;
}

function isMdTableSeparator_(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.indexOf('-') === -1 || trimmed.indexOf('|') === -1) return false;
  return /^\|?[ \t\u00A0]*:?-{2,}:?[ \t\u00A0]*(?:\|[ \t\u00A0]*:?-{2,}:?[ \t\u00A0]*)+\|?$/.test(trimmed);
}

function splitMarkdownSoftBreaks_(targets) {
  const mdBreakRe = /[\r\n\u000b][ \t\u00A0]*(?:#{1,6}[ \t\u00A0]|#{2,6}[^\s#]|>[ \t\u00A0]|[-*+][ \t\u00A0]|`{3,}|~{3,}|-{3,}[ \t\u00A0]*(?:[\r\n\u000b]|$)|\|)/;
  let splitCount = 0;
  const insertedBlocks = [];

  for (let idx = targets.paragraphEntries.length - 1; idx >= 0; idx--) {
    const entry = targets.paragraphEntries[idx];
    const block = entry.blockEl;
    if (!block || isUnsupportedElement_(block) || block.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    const parent = block.getParent();
    if (!parent || typeof parent.getChildIndex !== 'function') continue;

    const textEl = block.editAsText();
    const raw = textEl.getText();
    if (!raw || !mdBreakRe.test(raw)) continue;

    const breaks = [];
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (ch === '\r' && i + 1 < raw.length && raw[i + 1] === '\n') {
        breaks.push({ pos: i, len: 2 });
        i++;
      } else if (ch === '\r' || ch === '\n' || ch === '\u000b') {
        breaks.push({ pos: i, len: 1 });
      }
    }
    if (breaks.length === 0) continue;

    const chunks = [];
    let cursor = 0;
    breaks.forEach((br) => {
      chunks.push({ start: cursor, end: br.pos - 1 });
      cursor = br.pos + br.len;
    });
    chunks.push({ start: cursor, end: raw.length - 1 });

    const baseIdx = parent.getChildIndex(block);
    for (let k = 1; k < chunks.length; k++) {
      const ch = chunks[k];
      const inserted = parent.insertParagraph(baseIdx + k, block.asParagraph().copy());
      for (let c = inserted.getNumChildren() - 1; c >= 0; c--) {
        if (inserted.getChild(c).getType() !== DocumentApp.ElementType.TEXT) {
          inserted.removeChild(inserted.getChild(c));
        }
      }
      const cloneText = inserted.editAsText();
      const cloneLen = cloneText.getText().length;
      if (ch.start > ch.end) {
        cloneText.setText('');
      } else {
        if (ch.end + 1 < cloneLen) cloneText.deleteText(ch.end + 1, cloneLen - 1);
        if (ch.start > 0) cloneText.deleteText(0, ch.start - 1);
      }
      insertedBlocks.push(inserted);
    }

    const first = chunks[0];
    if (first.start > first.end) {
      textEl.setText('');
    } else if (first.end + 1 < raw.length) {
      textEl.deleteText(first.end + 1, raw.length - 1);
    }
    splitCount += breaks.length;
  }

  return { splitCount: splitCount, insertedBlocks: insertedBlocks };
}

function cleanTextElementStyle_(textEl, sliceStart, sliceEnd) {
  const raw = textEl.getText();
  if (!raw) return 0;
  const s = Math.max(0, sliceStart != null ? sliceStart : 0);
  const e = Math.min(raw.length - 1, sliceEnd != null ? sliceEnd : raw.length - 1);
  if (s > e) return 0;

  let fixes = 0;
  const indices = textEl.getTextAttributeIndices();
  const segments = [];
  let hadBgOrFont = false;

  for (let i = 0; i < indices.length; i++) {
    const runStart = indices[i];
    const runEnd = i + 1 < indices.length ? indices[i + 1] - 1 : raw.length - 1;
    const segStart = Math.max(runStart, s);
    const segEnd = Math.min(runEnd, e);
    if (segStart <= segEnd) {
      if (textEl.getBackgroundColor(segStart) !== null || textEl.getFontFamily(segStart) !== null) {
        hadBgOrFont = true;
      }
      segments.push({ start: segStart, end: segEnd });
    }
  }

  // Безусловно снимаем текстовую заливку и чужие шрифты (включая пробелы и ссылки)
  textEl.setBackgroundColor(s, e, null);
  textEl.setFontFamily(s, e, null);
  if (hadBgOrFont) fixes++;

  segments.forEach((seg) => {
    const linkUrl = textEl.getLinkUrl(seg.start);
    const curColor = (textEl.getForegroundColor(seg.start) || '').toLowerCase();

    if (linkUrl) {
      // Ссылки из тёмной темы часто приходят белыми/серыми — возвращаем читаемый синий Docs
      if (curColor !== '#1155cc') {
        textEl.setForegroundColor(seg.start, seg.end, '#1155cc');
        fixes++;
      }
    } else if (curColor !== '#000000') {
      // Принудительно ставим чёрный для любого не-ссылочного текста (белый, серый, цветной и унаследованный null)
      textEl.setForegroundColor(seg.start, seg.end, '#000000');
      fixes++;
    }
  });

  return fixes;
}

function canRebuildBlockCleanly_(block, bookmarkedKeys, isPartial) {
  if (isPartial) return false;
  if (!block || isUnsupportedElement_(block)) return false;
  const bType = block.getType();
  if (bType !== DocumentApp.ElementType.PARAGRAPH && bType !== DocumentApp.ElementType.LIST_ITEM) {
    return false;
  }
  if (bType === DocumentApp.ElementType.PARAGRAPH && block.asParagraph().getHeading() !== DocumentApp.ParagraphHeading.NORMAL) {
    return false;
  }
  if (typeof block.getPositionedImages === 'function') {
    try {
      if (block.getPositionedImages().length > 0) return false;
    } catch (_) {
      return false;
    }
  }
  if (bookmarkedKeys && bookmarkedKeys[getElementPathKey_(block)]) {
    return false;
  }
  const parent = block.getParent();
  if (!parent) return false;
  const pType = parent.getType();
  if (pType !== DocumentApp.ElementType.BODY_SECTION && pType !== DocumentApp.ElementType.TABLE_CELL) {
    return false;
  }
  const n = block.getNumChildren();
  for (let i = 0; i < n; i++) {
    const ch = block.getChild(i);
    if (isUnsupportedElement_(ch)) return false;
    const ct = ch.getType();
    if (
      ct !== DocumentApp.ElementType.TEXT &&
      ct !== DocumentApp.ElementType.INLINE_IMAGE &&
      ct !== DocumentApp.ElementType.HORIZONTAL_RULE &&
      ct !== DocumentApp.ElementType.PAGE_BREAK
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Пересобирает абзац/пункт списка с нуля, чтобы гарантированно снять скрытую
 * Paragraph Shading (заливку контейнера с тёмной темы сайтов) и чужие рамки,
 * полностью сохраняя B/I/U/S, ссылки и встроенные картинки.
 * Заголовки, блоки с закладками, плавающими картинками и частичные выделения не пересоздаются.
 */
function rebuildCleanBlock_(block, listIdMap, isPartial, sliceStart, sliceEnd, bookmarkedKeys) {
  if (!canRebuildBlockCleanly_(block, bookmarkedKeys, isPartial)) return null;

  const parent = block.getParent();
  const idx = parent.getChildIndex(block);
  const bType = block.getType();
  const isList = bType === DocumentApp.ElementType.LIST_ITEM;

  let newBlock = null;
  try {
    if (isList) {
      const li = block.asListItem();
      const oldListId = typeof li.getListId === 'function' ? li.getListId() : null;
      const glyphType = typeof li.getGlyphType === 'function' ? li.getGlyphType() : null;
      const nest = typeof li.getNestingLevel === 'function' ? li.getNestingLevel() : null;
      const align = li.getAlignment();
      const lineSpacing = li.getLineSpacing();

      newBlock = parent.insertListItem(idx, '');
      if (oldListId) {
        if (listIdMap[oldListId]) {
          try { newBlock.setListId(listIdMap[oldListId]); } catch (_) {}
        } else {
          listIdMap[oldListId] = newBlock;
        }
      }
      if (glyphType) try { newBlock.setGlyphType(glyphType); } catch (_) {}
      if (nest !== null) try { newBlock.setNestingLevel(nest); } catch (_) {}
      if (align) newBlock.setAlignment(align);
      if (lineSpacing) newBlock.setLineSpacing(lineSpacing);
    } else {
      const p = block.asParagraph();
      const heading = p.getHeading();
      const align = p.getAlignment();
      const lineSpacing = p.getLineSpacing();
      const indentFirst = p.getIndentFirstLine();
      const indentStart = p.getIndentStart();
      const spacingBefore = p.getSpacingBefore();
      const spacingAfter = p.getSpacingAfter();

      newBlock = parent.insertParagraph(idx, '');
      if (heading) newBlock.setHeading(heading);
      if (align) newBlock.setAlignment(align);
      if (lineSpacing) newBlock.setLineSpacing(lineSpacing);
      if (indentFirst !== null) newBlock.setIndentFirstLine(indentFirst);
      if (indentStart !== null) newBlock.setIndentStart(indentStart);
      if (spacingBefore !== null) newBlock.setSpacingBefore(spacingBefore);
      if (spacingAfter !== null) newBlock.setSpacingAfter(spacingAfter);
    }

    const n = block.getNumChildren();
    for (let c = 0; c < n; c++) {
      const ch = block.getChild(c);
      const ct = ch.getType();
      if (ct === DocumentApp.ElementType.TEXT) {
        const txt = ch.asText();
        if (txt.getText().length > 0) {
          newBlock.appendText(txt.copy());
        }
      } else if (ct === DocumentApp.ElementType.INLINE_IMAGE) {
        const img = ch.asInlineImage();
        const w = img.getWidth();
        const h = img.getHeight();
        const linkUrl = img.getLinkUrl();
        const altTitle = img.getAltTitle();
        const altDesc = img.getAltDescription();
        let newImg;
        try {
          newImg = newBlock.appendInlineImage(img.copy());
        } catch (_) {
          newImg = newBlock.appendInlineImage(img.getBlob());
        }
        if (w) newImg.setWidth(w);
        if (h) newImg.setHeight(h);
        if (linkUrl) newImg.setLinkUrl(linkUrl);
        if (altTitle) newImg.setAltTitle(altTitle);
        if (altDesc) newImg.setAltDescription(altDesc);
      } else if (ct === DocumentApp.ElementType.HORIZONTAL_RULE) {
        newBlock.appendHorizontalRule();
      } else if (ct === DocumentApp.ElementType.PAGE_BREAK) {
        newBlock.appendPageBreak();
      }
    }

    // Очищаем текст уже в свежем блоке
    if (isPartial && sliceStart !== null && sliceEnd !== null) {
      cleanTextElementStyle_(newBlock.editAsText(), sliceStart, sliceEnd);
    } else {
      const newCount = newBlock.getNumChildren();
      for (let c = 0; c < newCount; c++) {
        const nch = newBlock.getChild(c);
        if (nch.getType() === DocumentApp.ElementType.TEXT) {
          cleanTextElementStyle_(nch.asText(), 0, nch.asText().getText().length - 1);
        }
      }
    }

    // Удаляем старый блок со скрытой заливкой
    try {
      parent.removeChild(block);
    } catch (_) {
      parent.appendParagraph('');
      parent.removeChild(block);
    }

    return newBlock;
  } catch (err) {
    // Безопасный откат при любой ошибке, чтобы не задублировать абзац
    if (newBlock) {
      try { parent.removeChild(newBlock); } catch (_) {}
    }
    return null;
  }
}

function runResetStyleOnTargets_(targets, doc) {
  let fixes = 0;
  let structureChanged = false;

  // 1. Снимаем фон с ячеек таблиц (часто прилетает из веб-карточек DTF / X)
  if (targets.scope === 'body' && doc) {
    fixes += clearTableCellsBackgroundRecursive_(getActiveTabBody_(doc));
  } else {
    const seenCells = {};
    targets.paragraphEntries.forEach((entry) => {
      let cur = entry.blockEl ? entry.blockEl.getParent() : null;
      while (cur) {
        if (cur.getType() === DocumentApp.ElementType.TABLE_CELL) {
          const cellKey = getElementPathKey_(cur);
          if (!seenCells[cellKey]) {
            seenCells[cellKey] = true;
            const cell = cur.asTableCell();
            if (cell.getBackgroundColor() !== null) {
              cell.setBackgroundColor(null);
              fixes++;
            }
          }
          break;
        }
        if (cur.getType() === DocumentApp.ElementType.BODY_SECTION) break;
        cur = cur.getParent();
      }
    });
  }

  // 2. Пересобирает обычные абзацы и списки без закладок/плавающих картинок (убивает Paragraph Shading и рамки)
  const bookmarkedKeys = {};
  if (doc && typeof doc.getBookmarks === 'function') {
    try {
      doc.getBookmarks().forEach((bm) => {
        const pos = bm.getPosition();
        if (!pos) return;
        const blk = getDoctorBlockContainer_(pos.getElement());
        if (blk) bookmarkedKeys[getElementPathKey_(blk)] = true;
      });
    } catch (_) {}
  }

  const listIdMap = {};
  const rebuiltAny = [];

  targets.paragraphEntries.forEach((entry) => {
    const block = entry.blockEl;
    if (!block || isUnsupportedElement_(block)) return;

    const newBlock = rebuildCleanBlock_(block, listIdMap, entry.isPartial, entry.sliceStart, entry.sliceEnd, bookmarkedKeys);
    if (newBlock) {
      entry.blockEl = newBlock;
      entry.blockKey = getElementPathKey_(newBlock);
      rebuiltAny.push(entry);
      structureChanged = true;
      fixes++;
    } else {
      // Фолбэк для блоков со сносками/рисунками: чистим атрибуты на месте
      if (!entry.isPartial) {
        const pAttrs = block.getAttributes();
        if (pAttrs[DocumentApp.Attribute.BACKGROUND_COLOR] !== null || pAttrs[DocumentApp.Attribute.FOREGROUND_COLOR] !== null) {
          const patch = {};
          patch[DocumentApp.Attribute.BACKGROUND_COLOR] = null;
          patch[DocumentApp.Attribute.FOREGROUND_COLOR] = null;
          block.setAttributes(patch);
          fixes++;
        }
      }
      const n = block.getNumChildren();
      for (let c = 0; c < n; c++) {
        const ch = block.getChild(c);
        if (ch.getType() === DocumentApp.ElementType.TEXT) {
          const txt = ch.asText();
          const s = entry.isPartial && entry.sliceStart !== null ? entry.sliceStart : 0;
          const e = entry.isPartial && entry.sliceEnd !== null ? entry.sliceEnd : txt.getText().length - 1;
          fixes += cleanTextElementStyle_(txt, s, e);
        }
      }
    }
  });

  // 3. Обновляем textSlices, чтобы следующие шаги в doctorQuickClean работали со свежими блоками
  if (rebuiltAny.length > 0) {
    const freshSlices = [];
    targets.paragraphEntries.forEach((entry) => {
      const b = entry.blockEl;
      if (!b || isUnsupportedElement_(b)) return;
      if (entry.isPartial && entry.sliceStart !== null && entry.sliceEnd !== null) {
        const txt = b.editAsText();
        const len = txt.getText().length;
        if (len > 0) {
          freshSlices.push({
            textEl: txt,
            blockEl: b,
            blockKey: entry.blockKey,
            sliceStart: Math.max(0, entry.sliceStart),
            sliceEnd: Math.min(len - 1, entry.sliceEnd),
            isPartial: true
          });
        }
      } else {
        collectBlockTextSlices_(b, freshSlices);
      }
    });
    targets.textSlices = freshSlices;
  }

  return { fixes: fixes, structureChanged: structureChanged };
}

function runCleanMarkdownOnTargets_(targets, doc) {
  let fixes = 0;
  let structureChanged = false;

  // 0. Strip invisible zero-width chars (\u200B, \uFEFF) that break Markdown matching
  targets.textSlices.forEach((slice) => {
    const raw = slice.textEl.getText();
    if (!raw || !/[\u200B\uFEFF]/.test(raw)) return;
    const s = slice.sliceStart;
    const e = Math.min(slice.sliceEnd, raw.length - 1);
    const delMask = {};
    for (let i = s; i <= e; i++) {
      if (raw[i] === '\u200B' || raw[i] === '\uFEFF') delMask[i] = true;
    }
    const del = deleteMaskRanges_(slice.textEl, delMask, s, e);
    if (del > 0) {
      slice.sliceEnd += slice.textEl.getText().length - raw.length;
      fixes += del;
    }
  });

  // 0b. Split soft breaks inside paragraphs that contain block-level Markdown
  const splitRes = splitMarkdownSoftBreaks_(targets);
  if (splitRes.splitCount > 0) {
    fixes += splitRes.splitCount;
    structureChanged = true;
    if (targets.scope === 'body' && doc) {
      const fresh = getDoctorTargets_(doc);
      targets.paragraphEntries = fresh.paragraphEntries;
      targets.textSlices = fresh.textSlices;
    } else {
      splitRes.insertedBlocks.forEach((b) => {
        const bKey = getElementPathKey_(b);
        targets.paragraphEntries.push({ blockEl: b, blockKey: bKey, isPartial: false, sliceStart: null, sliceEnd: null });
        collectBlockTextSlices_(b, targets.textSlices);
      });
      targets.textSlices.forEach((s) => {
        const len = s.textEl.getText().length;
        if (!s.isPartial) s.sliceEnd = len - 1;
        else s.sliceEnd = Math.min(s.sliceEnd, len - 1);
      });
    }
  }

  const isSceneBreak = (str) => /^[ \t\u00A0]*(?:\*{3,}|_{3,}|\*\s+\*\s+\*)[ \t\u00A0]*$/.test(str);

  // 1a. Convert Markdown pipe tables (| A | B | + | --- | --- |) into real Docs Tables
  const tableGroups = [];
  let ti = 0;
  while (ti < targets.paragraphEntries.length - 1) {
    const e1 = targets.paragraphEntries[ti];
    const e2 = targets.paragraphEntries[ti + 1];
    if (
      !e1.isPartial && !e2.isPartial &&
      e1.blockEl.getType() === DocumentApp.ElementType.PARAGRAPH &&
      e2.blockEl.getType() === DocumentApp.ElementType.PARAGRAPH
    ) {
      const p1 = e1.blockEl.getParent();
      const p2 = e2.blockEl.getParent();
      if (
        p1 && p2 && p1.getType() === DocumentApp.ElementType.BODY_SECTION &&
        getElementPathKey_(p1) === getElementPathKey_(p2) &&
        p1.getChildIndex(e2.blockEl) === p1.getChildIndex(e1.blockEl) + 1
      ) {
        const headCells = parseMdTableRow_(e1.blockEl.asParagraph().getText());
        if (headCells && isMdTableSeparator_(e2.blockEl.asParagraph().getText())) {
          const groupEntries = [e1, e2];
          const rows = [headCells];
          let tj = ti + 2;
          let lastIdx = p1.getChildIndex(e2.blockEl);
          while (tj < targets.paragraphEntries.length) {
            const ej = targets.paragraphEntries[tj];
            if (ej.isPartial || ej.blockEl.getType() !== DocumentApp.ElementType.PARAGRAPH) break;
            const pj = ej.blockEl.getParent();
            if (!pj || getElementPathKey_(pj) !== getElementPathKey_(p1) || pj.getChildIndex(ej.blockEl) !== lastIdx + 1) break;
            const rowCells = parseMdTableRow_(ej.blockEl.asParagraph().getText());
            if (!rowCells) break;
            rows.push(rowCells);
            groupEntries.push(ej);
            lastIdx++;
            tj++;
          }
          tableGroups.push({ parent: p1, entries: groupEntries, rows: rows });
          ti = tj;
          continue;
        }
      }
    }
    ti++;
  }

  if (tableGroups.length > 0) {
    const removedTableKeys = {};
    const newTables = [];
    for (let g = tableGroups.length - 1; g >= 0; g--) {
      const grp = tableGroups[g];
      const maxCols = grp.rows.reduce((m, r) => Math.max(m, r.length), 0);
      const matrix = grp.rows.map((r) => {
        const copy = r.slice();
        while (copy.length < maxCols) copy.push('');
        return copy;
      });
      const firstIdx = grp.parent.getChildIndex(grp.entries[0].blockEl);
      const tbl = grp.parent.insertTable(firstIdx, matrix);
      const headerRow = tbl.getRow(0);
      for (let c = 0; c < headerRow.getNumCells(); c++) {
        const ct = headerRow.getCell(c).editAsText();
        if (ct.getText().length > 0) ct.setBold(true);
      }
      for (let r = grp.entries.length - 1; r >= 0; r--) {
        const rp = grp.entries[r].blockEl;
        removedTableKeys[grp.entries[r].blockKey] = true;
        try {
          grp.parent.removeChild(rp);
        } catch (e) {
          grp.parent.appendParagraph('');
          grp.parent.removeChild(rp);
        }
      }
      newTables.push(tbl);
      fixes++;
      structureChanged = true;
    }
    pruneRemovedBlocks_(targets, removedTableKeys);
    newTables.forEach((tbl) => collectElementTextSlicesRecursive_(tbl, targets.textSlices));
  }

  const fencesToDelete = [];
  const hrToConvert = [];
  const bulletsToConvert = [];

  // 1b. Block-level Markdown: fences (```/~~~), HR (---), headings (###), quotes (> ), lists (*, +, -, [ ])
  targets.paragraphEntries.forEach((entry) => {
    const block = entry.blockEl;
    if (!block || isUnsupportedElement_(block) || block.getType() !== DocumentApp.ElementType.PARAGRAPH) return;
    const p = block.asParagraph();
    const raw = p.getText();
    if (!raw || isSceneBreak(raw)) return;
    if (entry.isPartial && entry.sliceStart !== null && entry.sliceStart > 0) return;

    if (/^[ \t\u00A0]*(?:`{3,}|~{3,})[^\r\n\u000b]*$/.test(raw)) {
      fencesToDelete.push(entry);
      return;
    }

    if (!entry.isPartial && /^[ \t\u00A0]*-{3,}[ \t\u00A0]*$/.test(raw)) {
      hrToConvert.push(entry);
      return;
    }

    // Headings: "### Title" or "##Title" (2-6 hashes without space, skips single #hashtag)
    const headingMatch =
      raw.match(/^([ \t\u00A0]*(#{1,6})[ \t\u00A0]+)(\S[\s\S]*)$/) ||
      raw.match(/^([ \t\u00A0]*(#{2,6}))([^\s#][\s\S]*)$/);
    if (headingMatch) {
      const prefixLen = headingMatch[1].length;
      const level = headingMatch[2].length;
      const textEl = p.editAsText();

      const closingMatch = raw.match(/([ \t\u00A0]+#+)[ \t\u00A0]*$/);
      if (closingMatch && closingMatch.index >= prefixLen) {
        textEl.deleteText(closingMatch.index, raw.length - 1);
      }

      textEl.deleteText(0, prefixLen - 1);
      p.setHeading(levelToHeadingEnum_(level));
      fixes++;
      structureChanged = true;

      const newLen = textEl.getText().length;
      targets.textSlices.forEach((s) => {
        if (s.blockKey === entry.blockKey) {
          if (s.isPartial) {
            s.sliceStart = Math.max(0, s.sliceStart - prefixLen);
            s.sliceEnd = Math.min(newLen - 1, s.sliceEnd - prefixLen);
          } else {
            s.sliceStart = 0;
            s.sliceEnd = newLen - 1;
          }
        }
      });
      return;
    }

    // Blockquotes: "> text" / ">> text"
    const quoteMatch = raw.match(/^([ \t\u00A0]*(?:>[ \t\u00A0]*)+)(\S[\s\S]*)$/);
    if (quoteMatch) {
      const prefixLen = quoteMatch[1].length;
      const textEl = p.editAsText();
      textEl.deleteText(0, prefixLen - 1);
      if (p.getIndentStart() === null || p.getIndentStart() < 18) {
        p.setIndentStart(18);
      }
      fixes++;
      const newLen = textEl.getText().length;
      targets.textSlices.forEach((s) => {
        if (s.blockKey === entry.blockKey) {
          if (s.isPartial) {
            s.sliceStart = Math.max(0, s.sliceStart - prefixLen);
            s.sliceEnd = Math.min(newLen - 1, s.sliceEnd - prefixLen);
          } else {
            s.sliceStart = 0;
            s.sliceEnd = newLen - 1;
          }
        }
      });
      return;
    }

    // Task checkboxes: "- [ ] Task" / "- [x] Done"
    const taskMatch = raw.match(/^([ \t\u00A0]*[-*+][ \t\u00A0]+\[([ xX])\][ \t\u00A0]+)(\S[\s\S]*)$/);
    if (taskMatch) {
      const prefixLen = taskMatch[1].length;
      const box = taskMatch[2].toLowerCase() === 'x' ? '☑ ' : '☐ ';
      const textEl = p.editAsText();
      textEl.deleteText(0, prefixLen - 1);
      textEl.insertText(0, box);
      fixes++;
      const delta = box.length - prefixLen;
      targets.textSlices.forEach((s) => {
        if (s.blockKey === entry.blockKey) {
          if (s.isPartial) {
            s.sliceStart = Math.max(0, s.sliceStart + delta);
            s.sliceEnd = Math.max(0, s.sliceEnd + delta);
          } else {
            s.sliceStart = 0;
            s.sliceEnd = textEl.getText().length - 1;
          }
        }
      });
      return;
    }

    // Markdown bullet lists: "* item", "+ item", indented "  - item", or "- **item**"
    if (!entry.isPartial) {
      const bulletMatch = raw.match(/^([ \t\u00A0]*)([-*+])[ \t\u00A0]+(\S[\s\S]*)$/);
      if (bulletMatch) {
        const indentStr = bulletMatch[1];
        const marker = bulletMatch[2];
        const rest = bulletMatch[3];
        const hasInlineMd = /\*\*|__|`|\*[^\s*]|\[[^\]]+\]\(https?:\/\//.test(rest);
        const isDefiniteBullet = marker === '*' || marker === '+' || indentStr.length >= 2 || hasInlineMd;
        if (isDefiniteBullet) {
          const prefixLen = raw.length - rest.length;
          const nest = Math.min(4, Math.floor(indentStr.replace(/\t/g, '  ').length / 2));
          bulletsToConvert.push({ entry: entry, prefixLen: prefixLen, nest: nest });
        }
      }
    }
  });

  // Convert Markdown bullets into real Docs ListItems in reverse order
  const convertedKeys = {};
  const newListItems = [];
  for (let i = bulletsToConvert.length - 1; i >= 0; i--) {
    const item = bulletsToConvert[i];
    const p = item.entry.blockEl.asParagraph();
    const parent = p.getParent();
    if (!parent || parent.getType() !== DocumentApp.ElementType.BODY_SECTION) continue;
    const pIdx = parent.getChildIndex(p);
    p.editAsText().deleteText(0, item.prefixLen - 1);
    const li = parent.insertListItem(pIdx, '');
    li.setGlyphType(DocumentApp.GlyphType.BULLET);
    if (item.nest > 0) li.setNestingLevel(item.nest);
    let copied = false;
    try {
      for (let c = 0; c < p.getNumChildren(); c++) {
        const ch = p.getChild(c);
        if (ch.getType() === DocumentApp.ElementType.TEXT) {
          li.appendText(ch.asText().copy());
          copied = true;
        }
      }
    } catch (_) {
      copied = false;
    }
    if (!copied) li.setText(p.getText());
    try {
      parent.removeChild(p);
    } catch (_) {
      parent.appendParagraph('');
      parent.removeChild(p);
    }
    convertedKeys[item.entry.blockKey] = true;
    newListItems.push(li);
    fixes++;
    structureChanged = true;
  }
  if (newListItems.length > 0) {
    pruneRemovedBlocks_(targets, convertedKeys);
    newListItems.forEach((li) => collectBlockTextSlices_(li, targets.textSlices));
  }

  // Convert "---" into HorizontalRule
  const hrRemovedKeys = {};
  for (let i = hrToConvert.length - 1; i >= 0; i--) {
    const entry = hrToConvert[i];
    const p = entry.blockEl.asParagraph();
    const parent = p.getParent();
    if (parent && typeof parent.insertHorizontalRule === 'function') {
      const pIdx = parent.getChildIndex(p);
      parent.insertHorizontalRule(pIdx);
      try {
        parent.removeChild(p);
        hrRemovedKeys[entry.blockKey] = true;
      } catch (_) {
        p.editAsText().setText('');
      }
      fixes++;
      structureChanged = true;
    }
  }
  pruneRemovedBlocks_(targets, hrRemovedKeys);

  // Remove code fence paragraphs (``` / ~~~)
  const removedFenceKeys = {};
  for (let i = fencesToDelete.length - 1; i >= 0; i--) {
    const entry = fencesToDelete[i];
    if (safeRemoveParagraph_(entry.blockEl)) {
      removedFenceKeys[entry.blockKey] = true;
      structureChanged = true;
      fixes++;
    } else {
      entry.blockEl.asParagraph().editAsText().setText('');
      fixes++;
    }
  }
  pruneRemovedBlocks_(targets, removedFenceKeys);

  // 2. Inline Markdown: ![alt](url), [anchor](url), ***, **, __, ~~, *, _, `, escaped chars
  targets.textSlices.forEach((slice) => {
    const textEl = slice.textEl;
    let raw = textEl.getText();
    if (!raw || isSceneBreak(raw)) return;
    const s = slice.sliceStart;
    let e = Math.min(slice.sliceEnd, raw.length - 1);
    if (s > e) return;

    // 2a. Markdown links & images: ![alt](url) / [anchor](url) -> clickable Google Docs link
    const mdLinkRe = /(!?)\[([^\]\r\n\u000b]+)\]\((https?:\/\/[^\s)\r\n\u000b]+)\)/g;
    const linkMatches = [];
    let lm;
    while ((lm = mdLinkRe.exec(raw)) !== null) {
      const st = lm.index;
      const en = st + lm[0].length - 1;
      if (st < s || en > e) continue;
      linkMatches.push({ start: st, end: en, anchor: lm[2], url: lm[3] });
    }
    if (linkMatches.length > 0) {
      for (let i = linkMatches.length - 1; i >= 0; i--) {
        const item = linkMatches[i];
        const attrPos = Math.min(raw.length - 1, item.start + 1);
        const attrs = textEl.getAttributes(attrPos) || {};
        textEl.deleteText(item.start, item.end);
        textEl.insertText(item.start, item.anchor);
        const newEnd = item.start + item.anchor.length - 1;
        textEl.setAttributes(item.start, newEnd, attrs);
        textEl.setLinkUrl(item.start, newEnd, item.url);
        fixes++;
      }
      slice.sliceEnd += textEl.getText().length - raw.length;
      raw = textEl.getText();
      e = Math.min(slice.sliceEnd, raw.length - 1);
      if (s > e) return;
    }

    const protectedMask = buildUrlProtectedMask_(textEl, raw, false);
    const delMask = {};
    const boldRanges = [];
    const italicRanges = [];
    const strikeRanges = [];
    const isEscaped = (idx) => idx > 0 && raw[idx - 1] === '\\' && !(idx > 1 && raw[idx - 2] === '\\');

    // 2b. Backticks `
    for (let i = s; i <= e; i++) {
      if (!protectedMask[i] && !isEscaped(i) && raw[i] === '`') {
        delMask[i] = true;
      }
    }

    // 2c. ***bold italic***
    const triRe = /\*\*\*([^\r\n\u000b*](?:[^\r\n\u000b]*?[^\r\n\u000b*])?)\*\*\*/g;
    let trm;
    while ((trm = triRe.exec(raw)) !== null) {
      const st = trm.index;
      const en = st + trm[0].length - 1;
      if (st < s || en > e || protectedMask[st] || protectedMask[en] || isEscaped(st)) continue;
      delMask[st] = delMask[st + 1] = delMask[st + 2] = true;
      delMask[en - 2] = delMask[en - 1] = delMask[en] = true;
      boldRanges.push({ start: st + 3, end: en - 3 });
      italicRanges.push({ start: st + 3, end: en - 3 });
    }

    // 2d. **bold**
    const boldRe = /\*\*([^\r\n\u000b*](?:[^\r\n\u000b]*?[^\r\n\u000b*])?)\*\*/g;
    let bm;
    while ((bm = boldRe.exec(raw)) !== null) {
      const st = bm.index;
      const en = st + bm[0].length - 1;
      if (st < s || en > e || protectedMask[st] || protectedMask[en] || isEscaped(st)) continue;
      if (delMask[st] || delMask[en]) continue;
      delMask[st] = delMask[st + 1] = true;
      delMask[en - 1] = delMask[en] = true;
      boldRanges.push({ start: st + 2, end: en - 2 });
    }

    // 2e. __bold__ (safe against snake_case)
    const underBoldRe = /(^|[\s\u00A0(\[{«„"—–,;:])__([^\s_\r\n\u000b](?:[^\r\n\u000b]*?[^\s_\r\n\u000b])?)__(?=$|[\s\u00A0.,!?:;)\]}»“”—–])/g;
    let ubm;
    while ((ubm = underBoldRe.exec(raw)) !== null) {
      const st = ubm.index + ubm[1].length;
      const en = st + 2 + ubm[2].length + 2 - 1;
      if (st < s || en > e || protectedMask[st] || protectedMask[en] || isEscaped(st)) continue;
      if (delMask[st] || delMask[en]) continue;
      delMask[st] = delMask[st + 1] = true;
      delMask[en - 1] = delMask[en] = true;
      boldRanges.push({ start: st + 2, end: en - 2 });
    }

    // 2f. ~~strikethrough~~
    const strikeRe = /~~([^\s~\r\n\u000b](?:[^\r\n\u000b]*?[^\s~\r\n\u000b])?)~~/g;
    let stm;
    while ((stm = strikeRe.exec(raw)) !== null) {
      const st = stm.index;
      const en = st + stm[0].length - 1;
      if (st < s || en > e || protectedMask[st] || protectedMask[en] || isEscaped(st)) continue;
      if (delMask[st] || delMask[en]) continue;
      delMask[st] = delMask[st + 1] = true;
      delMask[en - 1] = delMask[en] = true;
      strikeRanges.push({ start: st + 2, end: en - 2 });
    }

    // 2g. *italic*
    const starItalicRe = /\*([^\s*\r\n\u000b](?:[^\r\n\u000b*]*?[^\s*\r\n\u000b])?)\*/g;
    let sim;
    while ((sim = starItalicRe.exec(raw)) !== null) {
      const st = sim.index;
      const en = st + sim[0].length - 1;
      if (st < s || en > e || protectedMask[st] || protectedMask[en] || isEscaped(st)) continue;
      if (delMask[st] || delMask[en]) continue;
      if ((st > 0 && raw[st - 1] === '*') || (en + 1 < raw.length && raw[en + 1] === '*')) continue;
      delMask[st] = true;
      delMask[en] = true;
      italicRanges.push({ start: st + 1, end: en - 1 });
    }

    // 2h. _italic_ (safe against snake_case)
    const underItalicRe = /_([^\s_\r\n\u000b](?:[^\r\n\u000b_]*?[^\s_\r\n\u000b])?)_/g;
    let uim;
    while ((uim = underItalicRe.exec(raw)) !== null) {
      const st = uim.index;
      const en = st + uim[0].length - 1;
      if (st < s || en > e || protectedMask[st] || protectedMask[en] || isEscaped(st)) continue;
      if (delMask[st] || delMask[en]) continue;
      const prev = st > 0 ? raw[st - 1] : '';
      const next = en + 1 < raw.length ? raw[en + 1] : '';
      if (prev !== '' && !/[\s\u00A0(\[{«„"—–,;:!?.]/.test(prev)) continue;
      if (next !== '' && !/[\s\u00A0.,!?:;)\]}»“”—–]/.test(next)) continue;
      delMask[st] = true;
      delMask[en] = true;
      italicRanges.push({ start: st + 1, end: en - 1 });
    }

    // 2i. Remaining stray ** or standalone __
    const strayStarRe = /\*\*/g;
    let sm;
    while ((sm = strayStarRe.exec(raw)) !== null) {
      const st = sm.index;
      const en = st + 1;
      if (st < s || en > e || protectedMask[st] || delMask[st] || isEscaped(st)) continue;
      if ((st > 0 && raw[st - 1] === '*') || (en + 1 < raw.length && raw[en + 1] === '*')) continue;
      delMask[st] = delMask[en] = true;
    }

    const strayUnderRe = /(^|[\s\u00A0(\[{])__(?=$|[\s\u00A0.,!?:;)\]}])/g;
    let su;
    while ((su = strayUnderRe.exec(raw)) !== null) {
      const st = su.index + su[1].length;
      const en = st + 1;
      if (st < s || en > e || protectedMask[st] || delMask[st]) continue;
      delMask[st] = delMask[en] = true;
    }

    // 2j. Unescape Markdown backslashes (\*, \_, \#, \-, \~, \`, \[, \])
    for (let i = s; i < e; i++) {
      if (!protectedMask[i] && !delMask[i] && raw[i] === '\\' && /[*_#\[\]()~`>-]/.test(raw[i + 1])) {
        delMask[i] = true;
        i++;
      }
    }

    boldRanges.forEach((r) => {
      if (r.start <= r.end) textEl.setBold(r.start, r.end, true);
    });
    italicRanges.forEach((r) => {
      if (r.start <= r.end) textEl.setItalic(r.start, r.end, true);
    });
    strikeRanges.forEach((r) => {
      if (r.start <= r.end) textEl.setStrikethrough(r.start, r.end, true);
    });

    const deletedRuns = deleteMaskRanges_(textEl, delMask, s, e);
    if (deletedRuns > 0) {
      slice.sliceEnd += textEl.getText().length - raw.length;
      fixes += deletedRuns;
    }
  });

  return { fixes: fixes, structureChanged: structureChanged };
}

/* --- Dialogue Parser & Formatter (RU / EN, preserves rich formatting) --- */

function findTopLevelQuoteSpans_(raw, rangeStart, rangeEnd) {
  const s = rangeStart != null ? Math.max(0, rangeStart) : 0;
  const e = rangeEnd != null ? Math.min(raw.length - 1, rangeEnd) : raw.length - 1;
  if (s > e) return [];
  const sub = raw.slice(s, e + 1);
  const spans = [];

  if (sub.indexOf('«') !== -1 && sub.indexOf('»') !== -1) {
    let depth = 0;
    let spanStart = -1;
    for (let i = s; i <= e; i++) {
      if (raw[i] === '«') {
        if (depth === 0) spanStart = i;
        depth++;
      } else if (raw[i] === '»' && depth > 0) {
        depth--;
        if (depth === 0 && spanStart >= 0) {
          spans.push({ start: spanStart, end: i });
          spanStart = -1;
        }
      }
    }
    return spans;
  }

  if (sub.indexOf('“') !== -1 && sub.indexOf('”') !== -1) {
    let depth = 0;
    let spanStart = -1;
    for (let i = s; i <= e; i++) {
      if (raw[i] === '“') {
        if (depth === 0) spanStart = i;
        depth++;
      } else if (raw[i] === '”' && depth > 0) {
        depth--;
        if (depth === 0 && spanStart >= 0) {
          spans.push({ start: spanStart, end: i });
          spanStart = -1;
        }
      }
    }
    return spans;
  }

  if (sub.indexOf('"') !== -1) {
    let depth = 0;
    let spanStart = -1;
    for (let i = s; i <= e; i++) {
      if (raw[i] !== '"') continue;
      const prev = i > s ? raw[i - 1] : '';
      const next = i < e ? raw[i + 1] : '';
      const openBefore = prev === '' || /[\s(\[{«„“"'—–\-/]/.test(prev);
      const openAfter = next !== '' && !/[\s)\]}.,;:!?»“”'—–\-]/.test(next);
      const closeBefore = prev !== '' && !/[\s(\[{«„—–\-/]/.test(prev);
      const closeAfter = next === '' || /[\s.,;:!?)\]}»“”"'—–\-]/.test(next);

      let kind;
      if (openBefore && openAfter) kind = 'open';
      else if (closeBefore && closeAfter) kind = 'close';
      else kind = depth > 0 ? 'close' : 'open';

      if (kind === 'open') {
        if (depth === 0) spanStart = i;
        depth++;
      } else if (depth > 0) {
        depth--;
        if (depth === 0 && spanStart >= 0) {
          spans.push({ start: spanStart, end: i });
          spanStart = -1;
        }
      }
    }
  }

  return spans;
}

function isLikelyQuotedDialogue_(raw, rangeStart, rangeEnd, spans) {
  if (!spans || spans.length === 0) return false;
  const prefix = raw.slice(rangeStart, spans[0].start).trim();
  const lastSpan = spans[spans.length - 1];
  const tail = raw.slice(lastSpan.end + 1, rangeEnd + 1).trim();
  const firstInner = raw.slice(spans[0].start + 1, spans[0].end).trim();
  const lastInner = raw.slice(lastSpan.start + 1, lastSpan.end).trim();

  if (prefix === '') {
    if (spans.length >= 2) return true;
    if (/[.,!?…]$/.test(firstInner)) return true;
    if (tail && /^[-–—]\s*(?!это\b)/i.test(tail)) return true;
    return false;
  }

  // Narrative sentence followed by direct speech at the end of the paragraph
  if (/[.!?…:]$/.test(prefix)) {
    const endsWithSpeechOrTag = tail === '' || /^[-–—]/.test(tail);
    const hasSpeechPunct = /[.!?…]$/.test(lastInner) || /[ \t\u00A0][-–—][ \t\u00A0]/.test(firstInner);
    return endsWithSpeechOrTag && hasSpeechPunct;
  }

  return false;
}

function patchRuDialogueOnTextEl_(textEl, sliceStart, sliceEnd) {
  const raw = textEl.getText();
  const s = Math.max(0, sliceStart);
  const e = Math.min(raw.length - 1, sliceEnd);
  if (s > e) return 0;

  const patches = [];
  const sub = raw.slice(s, e + 1);

  // Already starts with dash -> normalize leading dash & inline hyphens
  const dashLead = sub.match(/^([ \t\u00A0]*[-–—][ \t\u00A0]*)/);
  if (dashLead) {
    if (dashLead[1] !== '—\u00A0') {
      patches.push({ start: s, end: s + dashLead[1].length - 1, replacement: '—\u00A0' });
    }
    const midDashRe = /([ \t\u00A0]+)([-–])([ \t\u00A0]+)/g;
    let md;
    while ((md = midDashRe.exec(sub)) !== null) {
      const st = s + md.index + md[1].length;
      const en = st + md[2].length - 1;
      patches.push({ start: st, end: en, replacement: '—' });
    }
    return applyTextPatchesRightToLeft_(textEl, patches);
  }

  const spans = findTopLevelQuoteSpans_(raw, s, e);
  if (!isLikelyQuotedDialogue_(raw, s, e, spans)) return 0;

  function patchInnerQuotesAndDashes(innerStart, innerEnd) {
    if (innerStart > innerEnd) return;
    let innerStraightOpen = true;
    for (let i = innerStart; i <= innerEnd; i++) {
      const ch = raw[i];
      if (ch === '„') {
        patches.push({ start: i, end: i, replacement: '«' });
      } else if (ch === '“') {
        patches.push({ start: i, end: i, replacement: '»' });
      } else if (ch === '"') {
        patches.push({ start: i, end: i, replacement: innerStraightOpen ? '«' : '»' });
        innerStraightOpen = !innerStraightOpen;
      }
    }
    const innerStr = raw.slice(innerStart, innerEnd + 1);
    const dashRe = /([ \t\u00A0])([-–]{1,2})(?=[ \t\u00A0])/g;
    let dm;
    while ((dm = dashRe.exec(innerStr)) !== null) {
      const st = innerStart + dm.index + dm[1].length;
      const en = st + dm[2].length - 1;
      patches.push({ start: st, end: en, replacement: '—' });
    }
  }

  function pushSpeechToAuthorJoin(span, authorStart) {
    let lastIdx = span.end - 1;
    while (lastIdx > span.start && /[ \t\u00A0]/.test(raw[lastIdx])) lastIdx--;
    const lastChar = lastIdx > span.start ? raw[lastIdx] : '';
    const firstAuthorChar = raw[authorStart] || '';
    const startsLower = /^[a-zа-яё]/.test(firstAuthorChar);

    if (lastChar === '?' || lastChar === '!' || lastChar === '…' || lastChar === ',') {
      patches.push({ start: lastIdx + 1, end: authorStart - 1, replacement: ' — ' });
    } else if (lastChar === '.') {
      if (startsLower) {
        patches.push({ start: lastIdx, end: authorStart - 1, replacement: ', — ' });
      } else {
        patches.push({ start: lastIdx + 1, end: authorStart - 1, replacement: ' — ' });
      }
    } else {
      patches.push({ start: lastIdx + 1, end: authorStart - 1, replacement: startsLower ? ', — ' : '. — ' });
    }
  }

  // Replace leading quote (plus any leading spaces in slice) with "—\u00A0"
  patches.push({ start: s, end: spans[0].start, replacement: '—\u00A0' });

  for (let k = 0; k < spans.length; k++) {
    const span = spans[k];
    patchInnerQuotesAndDashes(span.start + 1, span.end - 1);

    if (k < spans.length - 1) {
      const nextSpan = spans[k + 1];
      const gapStart = span.end + 1;
      const gapEnd = nextSpan.start - 1;
      const gapRaw = raw.slice(gapStart, gapEnd + 1);
      const leadMatch = gapRaw.match(/^[ \t\u00A0]*(?:[-–—][ \t\u00A0]*)?/);
      const trailMatch = gapRaw.match(/[ \t\u00A0]*$/);
      const authorStart = gapStart + (leadMatch ? leadMatch[0].length : 0);
      const authorEnd = gapEnd - (trailMatch ? trailMatch[0].length : 0);

      if (authorStart <= authorEnd) {
        pushSpeechToAuthorJoin(span, authorStart);
        const authorLastChar = raw[authorEnd];
        const nextJoin = /[.!?…,:]/.test(authorLastChar) ? ' — ' : '. — ';
        patches.push({ start: authorEnd + 1, end: nextSpan.start, replacement: nextJoin });
      } else {
        patches.push({ start: span.end, end: nextSpan.start, replacement: ' ' });
      }
    } else {
      const afterStart = span.end + 1;
      const afterRaw = raw.slice(afterStart, e + 1);
      const leadMatch = afterRaw.match(/^[ \t\u00A0]*(?:[-–—][ \t\u00A0]*)?/);
      const trailMatch = afterRaw.match(/[ \t\u00A0]*$/);
      const authorStart = afterStart + (leadMatch ? leadMatch[0].length : 0);
      const authorEnd = e - (trailMatch ? trailMatch[0].length : 0);

      if (authorStart <= authorEnd) {
        pushSpeechToAuthorJoin(span, authorStart);
      } else {
        let lastIdx = span.end - 1;
        while (lastIdx > span.start && /[ \t\u00A0]/.test(raw[lastIdx])) lastIdx--;
        patches.push({ start: lastIdx + 1, end: span.end, replacement: '' });
      }
    }
  }

  return applyTextPatchesRightToLeft_(textEl, patches);
}

function patchEnDialogueOnTextEl_(textEl, sliceStart, sliceEnd) {
  const raw = textEl.getText();
  const s = Math.max(0, sliceStart);
  const e = Math.min(raw.length - 1, sliceEnd);
  if (s > e) return 0;

  const sub = raw.slice(s, e + 1);
  const leadMatch = sub.match(/^([ \t\u00A0]*[-–—][ \t\u00A0]+)/);
  if (!leadMatch) return 0;

  const patches = [];
  const contentStart = s + leadMatch[1].length;
  const content = raw.slice(contentStart, e + 1);

  // Split by spaced em/en dashes (" — ", " – ")
  const seps = [];
  const sepRe = /[ \t\u00A0]+[—–][ \t\u00A0]+/g;
  let sm;
  while ((sm = sepRe.exec(content)) !== null) {
    seps.push({ start: contentStart + sm.index, end: contentStart + sm.index + sm[0].length - 1 });
  }

  // Opening quote
  patches.push({ start: s, end: contentStart - 1, replacement: '“' });

  // Convert inner «» to English single quotes ‘’ inside speech parts
  const parts = [];
  let cursor = contentStart;
  seps.forEach((sep) => {
    parts.push({ start: cursor, end: sep.start - 1 });
    cursor = sep.end + 1;
  });
  let trimEnd = e;
  while (trimEnd >= cursor && /[ \t\u00A0]/.test(raw[trimEnd])) trimEnd--;
  parts.push({ start: cursor, end: trimEnd });

  for (let pIdx = 0; pIdx < parts.length; pIdx++) {
    const part = parts[pIdx];
    const isSpeech = pIdx % 2 === 0;
    if (isSpeech) {
      for (let i = part.start; i <= part.end; i++) {
        if (raw[i] === '«') patches.push({ start: i, end: i, replacement: '‘' });
        else if (raw[i] === '»') patches.push({ start: i, end: i, replacement: '’' });
      }
    }

    if (pIdx < seps.length) {
      const sep = seps[pIdx];
      if (isSpeech) {
        const lastChar = part.end >= part.start ? raw[part.end] : '';
        const closeStr = /[.,!?…]/.test(lastChar) ? '” ' : ',” ';
        patches.push({ start: sep.start, end: sep.end, replacement: closeStr });
      } else {
        patches.push({ start: sep.start, end: sep.end, replacement: ' “' });
      }
    } else if (isSpeech && part.end >= part.start) {
      patches.push({ start: part.end + 1, end: part.end, replacement: '”' });
    }
  }

  return applyTextPatchesRightToLeft_(textEl, patches);
}

function runDialoguesOnTargets_(targets, lang) {
  let fixes = 0;
  let structureChanged = false;

  // Iterate in reverse so paragraph splits never invalidate earlier indices
  for (let idx = targets.paragraphEntries.length - 1; idx >= 0; idx--) {
    const entry = targets.paragraphEntries[idx];
    const block = entry.blockEl;
    if (!block || isUnsupportedElement_(block)) continue;
    const blockType = block.getType();
    if (blockType !== DocumentApp.ElementType.PARAGRAPH && blockType !== DocumentApp.ElementType.LIST_ITEM) continue;

    const textEl = block.editAsText();
    const raw = textEl.getText();
    if (!raw || !raw.trim()) continue;

    const s = entry.isPartial && entry.sliceStart !== null ? Math.max(0, entry.sliceStart) : 0;
    const e = entry.isPartial && entry.sliceEnd !== null ? Math.min(raw.length - 1, entry.sliceEnd) : raw.length - 1;
    if (s > e) continue;

    if (lang === 'en') {
      const changed = patchEnDialogueOnTextEl_(textEl, s, e);
      if (changed > 0) fixes++;
      continue;
    }

    // Russian system: if paragraph has narrative prefix + direct speech, split speech onto a new paragraph
    if (!entry.isPartial && blockType === DocumentApp.ElementType.PARAGRAPH) {
      const spans = findTopLevelQuoteSpans_(raw, 0, raw.length - 1);
      if (spans.length > 0 && raw.slice(0, spans[0].start).trim() !== '' && isLikelyQuotedDialogue_(raw, 0, raw.length - 1, spans)) {
        const parent = block.getParent();
        if (parent && typeof parent.getChildIndex === 'function') {
          const splitAt = spans[0].start;
          const baseIdx = parent.getChildIndex(block);
          const newP = parent.insertParagraph(baseIdx + 1, block.asParagraph().copy());

          // Remove non-text children from cloned paragraph if any
          for (let c = newP.getNumChildren() - 1; c >= 0; c--) {
            if (newP.getChild(c).getType() !== DocumentApp.ElementType.TEXT) {
              newP.removeChild(newP.getChild(c));
            }
          }

          const newTextEl = newP.editAsText();
          if (splitAt > 0) {
            newTextEl.deleteText(0, splitAt - 1);
          }

          let cutStart = splitAt;
          while (cutStart > 0 && /[ \t\u00A0]/.test(raw[cutStart - 1])) cutStart--;
          if (cutStart < raw.length) {
            textEl.deleteText(cutStart, raw.length - 1);
          }

          patchRuDialogueOnTextEl_(newTextEl, 0, newTextEl.getText().length - 1);
          fixes++;
          structureChanged = true;
          continue;
        }
      }
    }

    const changed = patchRuDialogueOnTextEl_(textEl, s, e);
    if (changed > 0) fixes++;
  }

  return { fixes: fixes, structureChanged: structureChanged };
}

/**
 * Formats dialogues in the active selection, or across the active tab if nothing is selected.
 */
function formatDialogues(lang) {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const res = runDialoguesOnTargets_(targets, lang === 'en' ? 'en' : 'ru');
  return {
    ok: true,
    scope: targets.scope,
    fixes: res.fixes,
    structureChanged: res.structureChanged,
    skippedUnsupported: targets.skippedUnsupported
  };
}

function safeRemoveBlock_(block) {
  if (!block || isUnsupportedElement_(block)) return false;
  const parent = block.getParent();
  if (!parent || typeof parent.getNumChildren !== 'function') return false;
  if (parent.getNumChildren() <= 1) return false;
  const idx = parent.getChildIndex(block);
  if (idx === parent.getNumChildren() - 1) {
    const prev = idx > 0 ? parent.getChild(idx - 1) : null;
    if (!prev || isUnsupportedElement_(prev) || prev.getType() !== DocumentApp.ElementType.PARAGRAPH) {
      return false;
    }
  }
  try {
    parent.removeChild(block);
    return true;
  } catch (e) {
    return false;
  }
}

function isBlockEmptyAfterImageRemoval_(block) {
  if (!block || isUnsupportedElement_(block)) return false;
  const t = block.getType();
  if (t !== DocumentApp.ElementType.PARAGRAPH && t !== DocumentApp.ElementType.LIST_ITEM) return false;
  const n = block.getNumChildren();
  for (let i = 0; i < n; i++) {
    const ch = block.getChild(i);
    if (isUnsupportedElement_(ch) || ch.getType() !== DocumentApp.ElementType.TEXT) {
      return false;
    }
  }
  const raw = block.getText();
  return raw.replace(/[ \t\r\n\u000b\u00A0\u200B\uFEFF]+/g, '') === '';
}

function collectImagesFromElement_(el, inlineImages, blocksForPositioned) {
  if (!el || isUnsupportedElement_(el)) return;
  const t = el.getType();
  if (t === DocumentApp.ElementType.INLINE_IMAGE) {
    inlineImages.push(el);
  } else if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
    blocksForPositioned.push(el);
    const n = el.getNumChildren();
    for (let i = 0; i < n; i++) {
      const ch = el.getChild(i);
      if (!isUnsupportedElement_(ch) && ch.getType() === DocumentApp.ElementType.INLINE_IMAGE) {
        inlineImages.push(ch);
      }
    }
  } else if (
    t === DocumentApp.ElementType.TABLE ||
    t === DocumentApp.ElementType.TABLE_ROW ||
    t === DocumentApp.ElementType.TABLE_CELL ||
    t === DocumentApp.ElementType.BODY_SECTION
  ) {
    const n = el.getNumChildren();
    for (let i = 0; i < n; i++) {
      collectImagesFromElement_(el.getChild(i), inlineImages, blocksForPositioned);
    }
  }
}

/**
 * Удаляет встроенные и плавающие изображения в выделении или на всей активной вкладке,
 * убирая опустевшие абзацы и буллеты. Все текстовые ссылки сохраняются.
 */
function runRemoveImages_(doc, targets) {
  const inlineImages = [];
  const blocksForPositioned = [];
  const selection = doc.getSelection();
  const hasSelection = Boolean(selection && selection.getRangeElements().length > 0);

  if (!hasSelection) {
    collectImagesFromElement_(getActiveTabBody_(doc), inlineImages, blocksForPositioned);
  } else {
    selection.getRangeElements().forEach((re) => {
      const el = re.getElement();
      if (isUnsupportedElement_(el)) return;
      const t = el.getType();
      if (t === DocumentApp.ElementType.TEXT) return;

      if (re.isPartial() && typeof el.getNumChildren === 'function') {
        const s = re.getStartOffset();
        const e = re.getEndOffsetInclusive();
        for (let i = s; i <= e; i++) {
          collectImagesFromElement_(el.getChild(i), inlineImages, blocksForPositioned);
        }
      } else {
        collectImagesFromElement_(el, inlineImages, blocksForPositioned);
      }
    });
  }

  // Дедупликация встроенных картинок в прямом порядке документа
  const uniqueImages = [];
  const seenImgKeys = {};
  inlineImages.forEach((img) => {
    const key = getElementPathKey_(img);
    if (!seenImgKeys[key]) {
      seenImgKeys[key] = true;
      uniqueImages.push(img);
    }
  });

  const touchedBlocks = [];
  const touchedBlockKeys = {};
  let fixes = 0;
  let structureChanged = false;

  // Удаляем картинки с конца документа к началу
  for (let i = uniqueImages.length - 1; i >= 0; i--) {
    const img = uniqueImages[i];
    const block = getDoctorBlockContainer_(img);
    if (block) {
      const bKey = getElementPathKey_(block);
      if (!touchedBlockKeys[bKey]) {
        touchedBlockKeys[bKey] = true;
        touchedBlocks.push({ block: block, key: bKey });
      }
    }
    try {
      img.removeFromParent();
      fixes++;
      structureChanged = true;
    } catch (_) {
      if (block && typeof block.clear === 'function') {
        try {
          block.clear();
          fixes++;
          structureChanged = true;
        } catch (__) {}
      }
    }
  }

  // Удаляем плавающие (обтекаемые) картинки
  const seenPosBlockKeys = {};
  for (let i = blocksForPositioned.length - 1; i >= 0; i--) {
    const block = blocksForPositioned[i];
    const bKey = getElementPathKey_(block);
    if (seenPosBlockKeys[bKey]) continue;
    seenPosBlockKeys[bKey] = true;
    if (typeof block.getPositionedImages === 'function') {
      const posImgs = block.getPositionedImages();
      for (let p = posImgs.length - 1; p >= 0; p--) {
        try {
          block.removePositionedImage(posImgs[p].getId());
          fixes++;
          structureChanged = true;
        } catch (_) {}
      }
    }
  }

  // Удаляем пустые абзацы и пустые пункты списков, оставшиеся после вырезки картинок
  const removedKeys = {};
  for (let i = 0; i < touchedBlocks.length; i++) {
    const item = touchedBlocks[i];
    try {
      if (!isBlockEmptyAfterImageRemoval_(item.block)) continue;
      if (safeRemoveBlock_(item.block)) {
        removedKeys[item.key] = true;
        structureChanged = true;
      } else if (item.block.getText().length > 0) {
        item.block.editAsText().setText('');
      }
    } catch (_) {}
  }

  if (targets && Object.keys(removedKeys).length > 0) {
    pruneRemovedBlocks_(targets, removedKeys);
  }

  return {
    scope: hasSelection ? 'selection' : 'body',
    fixes: fixes,
    structureChanged: structureChanged
  };
}

/**
 * Точечная команда Доктора: удалить картинки, сохранив текст и ссылки.
 */
function doctorRemoveImages() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const res = runRemoveImages_(doc, targets);
  return {
    ok: true,
    scope: res.scope,
    fixes: res.fixes,
    structureChanged: res.structureChanged,
    skippedUnsupported: targets.skippedUnsupported
  };
}

function doctorQuickClean(lang, options) {
  const doc = DocumentApp.getActiveDocument();
  let targets = getDoctorTargets_(doc);
  const uiIsRu = lang ? lang === 'ru' : isRussianLocale_();
  const opts = options || {};
  const doRemoveImages = Boolean(opts.removeImages);
  const doMarkdown = opts.cleanMarkdown !== false;
  const doDialogues = Boolean(opts.fixDialogues);
  const doResetStyle = Boolean(opts.resetStyle);

  let fixes = 0;
  let structureChanged = false;

  if (doRemoveImages) {
    const imgRes = runRemoveImages_(doc, targets);
    fixes += imgRes.fixes;
    if (imgRes.structureChanged) {
      structureChanged = true;
      if (targets.scope === 'body') {
        targets = getDoctorTargets_(doc);
      }
    }
  }

  if (doMarkdown) {
    const mdRes = runCleanMarkdownOnTargets_(targets, doc);
    fixes += mdRes.fixes;
    if (mdRes.structureChanged) {
      structureChanged = true;
      if (targets.scope === 'body') {
        targets = getDoctorTargets_(doc);
      }
    }
  }

  if (doResetStyle) {
    const resetRes = runResetStyleOnTargets_(targets, doc);
    fixes += resetRes.fixes;
    if (resetRes.structureChanged) {
      structureChanged = true;
    }
  }

  const emptyFixes = runEmptyLinesOp_(targets, 1);
  if (emptyFixes > 0) {
    fixes += emptyFixes;
    structureChanged = true;
  }

  targets.textSlices.forEach((slice) => {
    fixes += runCleanSpacesOnSlice_(slice);
  });

  targets.textSlices.forEach((slice) => {
    fixes += runTypographyOnSlice_(slice, uiIsRu);
  });

  if (doDialogues) {
    const dlgRes = runDialoguesOnTargets_(targets, uiIsRu ? 'ru' : 'en');
    fixes += dlgRes.fixes;
    if (dlgRes.structureChanged) structureChanged = true;
  }

  return {
    ok: true,
    scope: targets.scope,
    fixes: fixes,
    structureChanged: structureChanged,
    skippedUnsupported: targets.skippedUnsupported
  };
}

/**
 * Removes empty paragraphs and consecutive blank line breaks inside paragraphs.
 */
function doctorRemoveEmptyLines() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const fixes = runEmptyLinesOp_(targets, 0);
  return {
    ok: true,
    scope: targets.scope,
    fixes: fixes,
    structureChanged: fixes > 0,
    skippedUnsupported: targets.skippedUnsupported
  };
}

/**
 * Splits soft line breaks (Shift+Enter / \v / \r / \n) inside paragraphs into real paragraphs
 * while preserving rich text formatting, links, and paragraph styling.
 */
function doctorSoftBreaksToParagraphs() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  let fixes = 0;

  for (let idx = targets.paragraphEntries.length - 1; idx >= 0; idx--) {
    const entry = targets.paragraphEntries[idx];
    const block = entry.blockEl;
    if (!block || isUnsupportedElement_(block)) continue;
    const blockType = block.getType();
    if (blockType !== DocumentApp.ElementType.PARAGRAPH && blockType !== DocumentApp.ElementType.LIST_ITEM) {
      continue;
    }

    const parent = block.getParent();
    if (!parent || typeof parent.getChildIndex !== 'function') continue;

    const textEl = block.editAsText();
    const raw = textEl.getText();
    const fullLen = raw.length;
    if (fullLen === 0) continue;

    const rangeStart = entry.isPartial && entry.sliceStart !== null ? Math.max(0, entry.sliceStart) : 0;
    const rangeEnd = entry.isPartial && entry.sliceEnd !== null ? Math.min(fullLen - 1, entry.sliceEnd) : fullLen - 1;
    if (rangeStart > rangeEnd) continue;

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
    if (breaks.length === 0) continue;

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
  }

  return {
    ok: true,
    scope: targets.scope,
    fixes: fixes,
    structureChanged: fixes > 0,
    skippedUnsupported: targets.skippedUnsupported
  };
}

/**
 * Cleans multiple spaces, leading/trailing line spaces, hanging spaces before punctuation,
 * and inserts missing spaces after , ; : ! ? before letters.
 */
function doctorCleanSpaces() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  let fixes = 0;

  targets.textSlices.forEach((slice) => {
    fixes += runCleanSpacesOnSlice_(slice);
  });

  return {
    ok: true,
    scope: targets.scope,
    fixes: fixes,
    skippedUnsupported: targets.skippedUnsupported
  };
}

/**
 * Applies smart nested quotes, em-dashes, Russian particle gluing, ellipses, and № spacing.
 */
function doctorTypography(lang) {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const uiIsRu = lang ? lang === 'ru' : isRussianLocale_();
  let fixes = 0;

  targets.textSlices.forEach((slice) => {
    fixes += runTypographyOnSlice_(slice, uiIsRu);
  });

  return {
    ok: true,
    scope: targets.scope,
    fixes: fixes,
    skippedUnsupported: targets.skippedUnsupported
  };
}

function doctorCleanMarkdown() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const res = runCleanMarkdownOnTargets_(targets, doc);
  return {
    ok: true,
    scope: targets.scope,
    fixes: res.fixes,
    structureChanged: res.structureChanged,
    skippedUnsupported: targets.skippedUnsupported
  };
}

function doctorResetBackgroundAndFont() {
  const doc = DocumentApp.getActiveDocument();
  const targets = getDoctorTargets_(doc);
  const res = runResetStyleOnTargets_(targets, doc);
  return {
    ok: true,
    scope: targets.scope,
    fixes: res.fixes,
    structureChanged: res.structureChanged,
    skippedUnsupported: targets.skippedUnsupported
  };
}
