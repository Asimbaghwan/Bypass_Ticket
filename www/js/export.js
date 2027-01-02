import { deleteAnnotation } from './annotations.js';
import { dismissBanner, showBanner, updateBannerProgress } from './banners.js';
import { notifyDocChanged } from './bus.js';
import {
  canvasToBlob,
  captureElementToCanvas,
  createPdfFromCanvases,
  downloadBlob,
  pdfToBlob,
  sanitizeFilename,
} from './capture.js';
import { initializeOcrWorker, setFileError } from './document.js';
import { els } from './dom.js';
import { state } from './state.js';
import { showToast } from './toast.js';
import { refreshZoomLayout } from './zoom.js';

const DEFAULT_LABEL = 'Export';
const A4_POINTS = [595.28, 841.89];

const PDF_OPTIONS = {
  'pdf-a4-p': { format: 'a4', orientation: 'portrait', suffix: '' },
  'pdf-a4-l': { format: 'a4', orientation: 'landscape', suffix: '-landscape' },
  'pdf-letter-p': { format: 'letter', orientation: 'portrait', suffix: '-letter' },
  'pdf-letter-l': { format: 'letter', orientation: 'landscape', suffix: '-letter-landscape' },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getPageWrappers() {
  return Array.from(els.canvasContainer.querySelectorAll('.pdf-page-wrapper'));
}

function setMenuOpen(open) {
  if (!els.exportMenu || !els.exportPdf) return;
  els.exportMenu.classList.toggle('hidden', !open);
  els.exportPdf.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function beginCapture() {
  const scrollState = {
    windowX: window.scrollX,
    windowY: window.scrollY,
    pageScrollLeft: els.pageScroll ? els.pageScroll.scrollLeft : 0,
  };
  els.canvasContainer.classList.add('exporting');
  if (els.pdfExportPage) els.pdfExportPage.classList.add('exporting');
  if (els.pageZoomViewport) els.pageZoomViewport.classList.add('exporting');
  if (els.pageScroll) els.pageScroll.classList.add('exporting');
  // html2canvas offsets absolute annotations by the window's scroll position.
  // Capture from the top of the page, then restore the user's view afterwards.
  window.scrollTo(0, 0);
  if (els.pageScroll) els.pageScroll.scrollLeft = 0;
  return scrollState;
}

function endCapture(scrollState) {
  els.canvasContainer.classList.remove('exporting');
  if (els.pdfExportPage) els.pdfExportPage.classList.remove('exporting');
  if (els.pageZoomViewport) els.pageZoomViewport.classList.remove('exporting');
  if (els.pageScroll) els.pageScroll.classList.remove('exporting');
  refreshZoomLayout();
  if (els.pageScroll) els.pageScroll.scrollLeft = scrollState.pageScrollLeft;
  window.scrollTo(scrollState.windowX, scrollState.windowY);
}

/** Build the temporary "Added on export" overlay (watermark, numbers, header/footer). */
function createExportExtras(wrapper, index, total) {
  const extras = state.exportExtras || {};
  const watermark = String(extras.watermark || '').trim();
  const pageNumbers = Boolean(extras.pageNumbers);
  const preset = extras.headerFooter || 'none';
  if (!watermark && !pageNumbers && preset === 'none') return null;
  const layer = document.createElement('div');
  layer.className = 'export-extra-layer';
  layer.setAttribute('aria-hidden', 'true');
  if (watermark) {
    const mark = document.createElement('div');
    mark.className = 'export-extra-watermark';
    mark.textContent = watermark;
    layer.appendChild(mark);
  }
  if (preset === 'confidential' || preset === 'draft') {
    const header = document.createElement('div');
    header.className = 'export-extra-header';
    header.textContent = preset === 'confidential' ? 'CONFIDENTIAL' : 'DRAFT';
    layer.appendChild(header);
  }
  if (preset === 'date') {
    const header = document.createElement('div');
    header.className = 'export-extra-header export-extra-header--soft';
    header.textContent = state.documentName || 'Document';
    const footer = document.createElement('div');
    footer.className = 'export-extra-footer';
    footer.textContent = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    layer.append(header, footer);
  }
  if (pageNumbers) {
    const number = document.createElement('div');
    number.className = 'export-extra-pagenum';
    number.textContent = `${index + 1} / ${total}`;
    layer.appendChild(number);
  }
  wrapper.appendChild(layer);
  return layer;
}

async function capturePages(wrappers, onProgress = null, { allPages = wrappers } = {}) {
  const canvases = [];
  for (let index = 0; index < wrappers.length; index += 1) {
    const wrapper = wrappers[index];
    const pageIndex = Math.max(0, allPages.indexOf(wrapper));
    const overlay = createExportExtras(wrapper, pageIndex, allPages.length);
    if (overlay) {
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
    }
    let canvas;
    try {
      // eslint-disable-next-line no-await-in-loop
      canvas = await captureElementToCanvas(wrapper, { scale: 2 });
    } finally {
      if (overlay) overlay.remove();
    }
    canvases.push(canvas);
    if (typeof onProgress === 'function') onProgress(index + 1, wrappers.length);
    // Yield to the event loop between pages so large documents stay responsive.
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => window.setTimeout(resolve, 20));
  }
  return canvases;
}

function baseFileName() {
  return sanitizeFilename(els.fileName.textContent || 'Bypass-Annotated-Document', 'Bypass-Annotated-Document');
}

async function sharePdf(blob, filename) {
  let canShare = false;
  try {
    const file = new File([blob], filename, { type: 'application/pdf' });
    canShare =
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] });
    if (canShare) {
      try {
        await navigator.share({ files: [file], title: filename, text: 'Annotated document' });
        showToast('Shared.', { type: 'success' });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
        console.warn('Native share failed; downloading instead.', error);
      }
    }
  } catch (error) {
    console.warn('Native share check failed; downloading instead.', error);
  }
  downloadBlob(blob, filename);
  showToast(
    canShare
      ? 'Sharing failed — the PDF was downloaded instead.'
      : 'Sharing is not supported here — the PDF was downloaded instead.',
    { duration: 3200 },
  );
}

function buildPrintHtml(canvases, format = 'a4') {
  const images = canvases
    .map((canvas) => `<img src="${canvas.toDataURL('image/jpeg', 0.95)}" alt="">`)
    .join('');
  const pageSize = format === 'letter' ? 'letter' : 'A4';
  return `<!DOCTYPE html><html><head><title>Print</title><style>@page{size:${pageSize};margin:0}html,body{margin:0;padding:0;background:#fff}img{display:block;width:100%;height:auto;page-break-after:always;break-after:page}img:last-child{page-break-after:auto}</style></head><body>${images}</body></html>`;
}

async function printCanvases(canvases, format = 'a4') {
  const printHtml = buildPrintHtml(canvases, format);
  const desktopPageSize = format === 'letter' ? 'Letter' : 'A4';
  const desktop = window.bypassDesktop;

  // Electron shell: use Chromium's native print dialog through the preload bridge.
  if (desktop && typeof desktop.printHtml === 'function') {
    try {
      const result = await desktop.printHtml(printHtml, desktopPageSize);
      if (!result || !result.ok) {
        throw new Error((result && result.error) || 'Printing was canceled.');
      }
      return true;
    } catch (error) {
      console.error('Printing failed in the desktop app.', error);
      showToast('Printing could not start or was canceled.', { type: 'error' });
      return false;
    }
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    showToast('Printing is not available in this browser.', { type: 'error' });
    return false;
  }
  doc.open();
  doc.write(printHtml);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch (error) {
      console.error('Printing failed.', error);
      showToast('Printing could not start in this browser.', { type: 'error' });
    }
    window.setTimeout(() => iframe.remove(), 60000);
  }, 350);
  return true;
}

// ---------------------------------------------------------------------------
// Metadata sanitising — every exported PDF gets clean document properties.
// ---------------------------------------------------------------------------
async function sanitizePdfBlob(blob, title) {
  try {
    const PDFDocument = window.PDFLib?.PDFDocument;
    if (!PDFDocument) return blob;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
    pdf.setTitle(title || 'Document');
    pdf.setAuthor('');
    pdf.setSubject('');
    pdf.setKeywords([]);
    pdf.setCreator('Bypass Studio');
    pdf.setProducer('Bypass Studio');
    const now = new Date();
    pdf.setCreationDate(now);
    pdf.setModificationDate(now);
    const saved = await pdf.save({ useObjectStreams: false });
    return new Blob([saved], { type: 'application/pdf' });
  } catch (error) {
    console.warn('PDF metadata could not be cleaned; keeping the original export.', error);
    return blob;
  }
}

// ---------------------------------------------------------------------------
// Searchable PDF (invisible OCR text layer)
// ---------------------------------------------------------------------------
function collectOcrWords(data) {
  const words = [];
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node.words) && node.words.length) {
      node.words.forEach((word) => {
        if (word && word.text && word.bbox) words.push(word);
      });
      return;
    }
    if (Array.isArray(node.lines)) node.lines.forEach(visit);
    if (Array.isArray(node.paragraphs)) node.paragraphs.forEach(visit);
    if (Array.isArray(node.blocks)) node.blocks.forEach(visit);
  };
  visit(data);
  return words;
}

function getRedactionBoxes(wrapper) {
  const boxes = [];
  wrapper.querySelectorAll('.annotation-layer > .doc-object').forEach((element) => {
    const model = element._bypassModel;
    if (!model || (model.kind !== 'redact' && model.kind !== 'whiteout')) return;
    if (model.pageRotation) return;
    boxes.push({
      x: Number(model.x) || 0,
      y: Number(model.y) || 0,
      w: Number(model.w) || 0,
      h: Number(model.h) || 0,
    });
  });
  return boxes;
}

function isWordRedacted(bbox, canvas, boxes) {
  if (!boxes.length) return false;
  const cx = ((bbox.x0 + bbox.x1) / 2 / canvas.width) * 100;
  const cy = ((bbox.y0 + bbox.y1) / 2 / canvas.height) * 100;
  return boxes.some((box) => cx >= box.x - 0.5 && cx <= box.x + box.w + 0.5 && cy >= box.y - 0.5 && cy <= box.y + box.h + 0.5);
}

// Unicode fonts embedded (subset) for non-WinAnsi OCR text such as Hindi,
// Arabic, Bengali, Tamil, Telugu, Cyrillic and Greek. CJK characters are
// skipped because no bundled font covers them.
const UNICODE_FONT_FILES = {
  devanagari: 'NotoSansDevanagari-Regular.ttf',
  arabic: 'NotoSansArabic-Regular.ttf',
  bengali: 'NotoSansBengali-Regular.ttf',
  tamil: 'NotoSansTamil-Regular.ttf',
  telugu: 'NotoSansTelugu-Regular.ttf',
  cyrillic: 'NotoSans-Regular.ttf',
  greek: 'NotoSans-Regular.ttf',
  'latin-ext': 'NotoSans-Regular.ttf',
};

const WINANSI_EXTRA = new Set(
  [
    0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039,
    0x0152, 0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122,
    0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
  ],
);

function isWinAnsiCodePoint(cp) {
  return (cp >= 32 && cp <= 126) || (cp >= 160 && cp <= 255) || WINANSI_EXTRA.has(cp);
}

function scriptForCodePoint(cp) {
  if (cp >= 0x0900 && cp <= 0x097f) return 'devanagari';
  if (cp >= 0xa8e0 && cp <= 0xa8ff) return 'devanagari';
  if (cp >= 0x0600 && cp <= 0x06ff) return 'arabic';
  if (cp >= 0x0750 && cp <= 0x077f) return 'arabic';
  if (cp >= 0x08a0 && cp <= 0x08ff) return 'arabic';
  if (cp >= 0xfb50 && cp <= 0xfdff) return 'arabic';
  if (cp >= 0xfe70 && cp <= 0xfeff) return 'arabic';
  if (cp >= 0x0980 && cp <= 0x09ff) return 'bengali';
  if (cp >= 0x0b80 && cp <= 0x0bff) return 'tamil';
  if (cp >= 0x0c00 && cp <= 0x0c7f) return 'telugu';
  if (cp >= 0x0400 && cp <= 0x052f) return 'cyrillic';
  if ((cp >= 0x0370 && cp <= 0x03ff) || (cp >= 0x1f00 && cp <= 0x1fff)) return 'greek';
  if (cp >= 0x3040 && cp <= 0x30ff) return null; // Japanese kana
  if (cp >= 0x3400 && cp <= 0x9fff) return null; // CJK ideographs
  if (cp >= 0xac00 && cp <= 0xd7af) return null; // Hangul
  if (cp >= 0x10000 && cp <= 0x1ffff) return null; // supplementary scripts/emoji
  if (isWinAnsiCodePoint(cp)) return 'helvetica';
  if (cp >= 0x0100 && cp <= 0x024f) return 'latin-ext';
  return 'latin-ext';
}

/** Split an OCR word into runs that can each be drawn with one font. */
function splitUnicodeRuns(text) {
  const runs = [];
  let previous = 'helvetica';
  for (const char of String(text || '')) {
    const cp = char.codePointAt(0);
    if (cp < 32 || cp === 0x7f) continue;
    let script;
    if (/\s/.test(char)) {
      script = previous;
    } else if (cp === 0x200c || cp === 0x200d) {
      script = previous;
    } else {
      script = scriptForCodePoint(cp);
    }
    if (!script) {
      previous = 'helvetica';
      continue;
    }
    previous = script;
    const last = runs[runs.length - 1];
    if (last && last.script === script) last.text += char;
    else runs.push({ script, text: char });
  }
  return runs.map((run) => ({ ...run, text: run.text.trim() })).filter((run) => run.text);
}

async function loadUnicodeFont(pdf, script, cache, state) {
  if (cache[script]) return cache[script];
  const file = UNICODE_FONT_FILES[script];
  if (!file) return null;
  if (!window.fontkit || typeof pdf.registerFontkit !== 'function') {
    throw new Error('The Unicode font engine for searchable PDFs did not load.');
  }
  if (!state.registered) {
    pdf.registerFontkit(window.fontkit);
    state.registered = true;
  }
  const url = new URL(`./vendor/fonts/${file}`, document.baseURI).href;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load Unicode font ${file}.`);
  const bytes = await response.arrayBuffer();
  const font = await pdf.embedFont(bytes, { subset: true });
  cache[script] = font;
  return font;
}

async function drawSearchableWord({
  pdf,
  lib,
  page,
  helvetica,
  fontCache,
  fontState,
  text,
  bbox,
  drawX,
  drawY,
  drawW,
  drawH,
  scaleX,
  scaleY,
  counters,
}) {
  const runs = splitUnicodeRuns(text);
  if (!runs.length) {
    counters.skipped += 1;
    return;
  }
  const prepared = [];
  for (const run of runs) {
    let font;
    if (run.script === 'helvetica') font = helvetica;
    else {
      try {
        // eslint-disable-next-line no-await-in-loop
        font = await loadUnicodeFont(pdf, run.script, fontCache, fontState);
      } catch (error) {
        console.warn('Unicode font unavailable for searchable PDF.', error);
        font = null;
      }
    }
    if (font) prepared.push({ text: run.text, font, script: run.script });
  }
  if (!prepared.length) {
    counters.skipped += 1;
    return;
  }
  const width = (bbox.x1 - bbox.x0) * scaleX;
  const height = (bbox.y1 - bbox.y0) * scaleY;
  let size = Math.max(3, height * 0.94);
  try {
    const measuredTotal = prepared.reduce(
      (total, item) => total + item.font.widthOfTextAtSize(item.text, size),
      0,
    );
    if (measuredTotal > width * 1.06 && measuredTotal > 0) {
      size *= (width * 1.06) / measuredTotal;
    }
  } catch {
    counters.skipped += 1;
    return;
  }
  let x = drawX + bbox.x0 * scaleX;
  const y = drawY + drawH - bbox.y1 * scaleY + height * 0.08;
  let drew = 0;
  for (const item of prepared) {
    try {
      page.drawText(item.text, {
        x,
        y,
        size,
        font: item.font,
        opacity: 0,
        color: lib.rgb(0, 0, 0),
      });
      x += item.font.widthOfTextAtSize(item.text, size);
      drew += 1;
      if (item.script !== 'helvetica') counters.unicodeRuns += 1;
    } catch (error) {
      // Characters unsupported by the selected font are skipped.
    }
  }
  if (drew) counters.words += 1;
  else counters.skipped += 1;
}

async function exportSearchablePdf(base, allPages, reportProgress, busyText) {
  const PDFLib = window.PDFLib;
  if (!PDFLib?.PDFDocument) {
    throw new Error('The PDF library for searchable exports did not load.');
  }
  const canvases = await capturePages(allPages, (done, total) => {
    reportProgress((done / total) * 0.4, `${busyText} · page ${done} of ${total}`);
  });
  const worker = await initializeOcrWorker(state.ocrLanguage, { announce: true });
  if (!worker) throw new Error('The OCR language pack could not be loaded.');

  const pdf = await PDFLib.PDFDocument.create();
  const helvetica = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);
  const fontCache = {};
  const fontState = { registered: false };
  const counters = { words: 0, unicodeRuns: 0, skipped: 0 };

  for (let index = 0; index < canvases.length; index += 1) {
    const canvas = canvases[index];
    // eslint-disable-next-line no-await-in-loop
    const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
    // eslint-disable-next-line no-await-in-loop
    const image = await pdf.embedJpg(await jpegBlob.arrayBuffer());
    const landscape = canvas.width > canvas.height;
    const pageWidth = landscape ? A4_POINTS[1] : A4_POINTS[0];
    const pageHeight = landscape ? A4_POINTS[0] : A4_POINTS[1];
    const page = pdf.addPage([pageWidth, pageHeight]);
    const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
    const drawW = canvas.width * ratio;
    const drawH = canvas.height * ratio;
    const drawX = (pageWidth - drawW) / 2;
    const drawY = (pageHeight - drawH) / 2;
    page.drawImage(image, { x: drawX, y: drawY, width: drawW, height: drawH });

    reportProgress(0.4 + ((index + 0.25) / canvases.length) * 0.5, `${busyText} · OCR page ${index + 1} of ${canvases.length}`);
    // eslint-disable-next-line no-await-in-loop
    const result = await worker.recognize(canvas, {}, { blocks: true, text: true });
    const words = collectOcrWords(result?.data || {});
    const boxes = getRedactionBoxes(allPages[index]);
    const scaleX = drawW / canvas.width;
    const scaleY = drawH / canvas.height;
    for (const word of words) {
      const bbox = word.bbox;
      if (!bbox || ![bbox.x0, bbox.y0, bbox.x1, bbox.y1].every(Number.isFinite)) continue;
      if (bbox.x1 <= bbox.x0 || bbox.y1 <= bbox.y0) continue;
      if (isWordRedacted(bbox, canvas, boxes)) continue;
      // eslint-disable-next-line no-await-in-loop
      await drawSearchableWord({
        pdf,
        lib: PDFLib,
        page,
        helvetica,
        fontCache,
        fontState,
        text: word.text,
        bbox,
        drawX,
        drawY,
        drawW,
        drawH,
        scaleX,
        scaleY,
        counters,
      });
    }
    reportProgress(0.4 + ((index + 1) / canvases.length) * 0.5, `${busyText} · OCR page ${index + 1} of ${canvases.length}`);
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => window.setTimeout(resolve, 20));
  }

  pdf.setTitle(base);
  pdf.setAuthor('');
  pdf.setSubject('');
  pdf.setKeywords([]);
  pdf.setCreator('Bypass Studio');
  pdf.setProducer('Bypass Studio');
  const now = new Date();
  pdf.setCreationDate(now);
  pdf.setModificationDate(now);
  reportProgress(0.95, 'Saving searchable PDF…');
  const bytes = await pdf.save({ useObjectStreams: false });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const filename = `${base}-searchable.pdf`;
  downloadBlob(blob, filename);
  const parts = [
    `${canvases.length} page${canvases.length > 1 ? 's' : ''}`,
    `${counters.words} OCR words in invisible text layer`,
  ];
  if (counters.unicodeRuns > 0) parts.push('Unicode script fonts embedded');
  if (counters.skipped > 0) parts.push(`${counters.skipped} unsupported word${counters.skipped === 1 ? '' : 's'} skipped`);
  parts.push(filename);
  return {
    message: 'Saved searchable PDF',
    detail: parts.join(' · '),
  };
}

async function exportZip(base, allPages, reportProgress, busyText, type = 'jpg') {
  const JSZip = window.JSZip;
  if (!JSZip) throw new Error('The ZIP library did not load.');
  const mime = type === 'png' ? 'image/png' : 'image/jpeg';
  const canvases = await capturePages(allPages, (done, total) => {
    reportProgress((done / total) * 0.75, `${busyText} · page ${done} of ${total}`);
  });
  const zip = new JSZip();
  for (let index = 0; index < canvases.length; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const blob = await canvasToBlob(canvases[index], mime, 0.95);
    zip.file(`page-${String(index + 1).padStart(2, '0')}.${type}`, blob);
    reportProgress(0.75 + ((index + 1) / canvases.length) * 0.15, `Adding page ${index + 1} of ${canvases.length} to ZIP`);
  }
  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' }, (meta) => {
    reportProgress(0.9 + (meta.percent / 100) * 0.1, 'Finishing ZIP…');
  });
  const filename = `${base}-pages.zip`;
  downloadBlob(zipBlob, filename);
  return {
    message: `Saved ZIP with ${canvases.length} page${canvases.length > 1 ? 's' : ''}`,
    detail: `${type.toUpperCase()} images · ${filename}`,
  };
}

export async function exportPageRange(from, to) {
  const allPages = getPageWrappers();
  if (!allPages.length) return;
  if (!window.html2canvas || !window.jspdf?.jsPDF) {
    setFileError('Export libraries could not load. Reload the app and try again.');
    return;
  }
  const start = clamp(Math.round(Number(from) || 1), 1, allPages.length);
  const end = clamp(Math.round(Number(to) || allPages.length), 1, allPages.length);
  const first = Math.min(start, end);
  const last = Math.max(start, end);
  const subset = allPages.slice(first - 1, last);
  const progressId = 'export-progress';
  showBanner({
    id: progressId,
    tone: 'progress',
    sticky: true,
    dismissible: false,
    message: 'Preparing page range',
    detail: `Pages ${first}–${last} of ${allPages.length}…`,
    progress: 0,
  });
  els.canvasContainer.querySelectorAll('.annotation').forEach((annotation) => {
    if (!annotation.querySelector('.annotation-text')?.textContent.trim()) {
      deleteAnnotation(annotation);
      notifyDocChanged('commit', 'cleanup');
    }
  });
  const scrollState = beginCapture();
  try {
    const base = baseFileName();
    const canvases = await capturePages(
      subset,
      (done, total) => updateBannerProgress(progressId, (done / total) * 0.85, `Capturing page ${done} of ${total}`),
      { allPages },
    );
    updateBannerProgress(progressId, 0.92, 'Assembling PDF…');
    const pdf = createPdfFromCanvases(canvases, { format: 'a4', orientation: 'portrait' });
    const cleanBlob = await sanitizePdfBlob(pdfToBlob(pdf), base);
    const filename = `${base}-pages-${first}-${last}.pdf`;
    downloadBlob(cleanBlob, filename);
    dismissBanner(progressId);
    showToast(`Exported pages ${first}–${last} as PDF`, { type: 'success', duration: 2600 });
  } catch (error) {
    console.error('Page range export failed.', error);
    dismissBanner(progressId);
    showToast('The selected pages could not be exported. Please try again.', { type: 'error', duration: 4000 });
  } finally {
    endCapture(scrollState);
  }
}

async function runExport(mode) {
  if (!els.canvasContainer.querySelector('.pdf-page-wrapper img, .pdf-page-wrapper canvas')) {
    setFileError('Upload a document before exporting.');
    return;
  }
  if (!window.html2canvas || !window.jspdf?.jsPDF) {
    setFileError('Export libraries could not load. Reload the app and try again.');
    return;
  }

  const button = els.exportPdf;
  const label = button.querySelector('.export-label');
  const allPages = getPageWrappers();
  if (!allPages.length) return;
  let busyLabel = 'Preparing…';
  if (mode === 'pdf-searchable') busyLabel = 'Preparing searchable PDF…';
  else if (mode.startsWith('pdf')) busyLabel = 'Preparing PDF…';
  else if (mode.startsWith('zip')) busyLabel = 'Preparing ZIP…';
  else if (mode.startsWith('png') || mode.startsWith('jpg')) busyLabel = 'Preparing images…';
  else if (mode.startsWith('print')) busyLabel = 'Preparing print…';
  else if (mode === 'share-pdf') busyLabel = 'Preparing share…';

  button.disabled = true;
  setMenuOpen(false);
  if (label) label.textContent = busyLabel;
  setFileError('');

  let cleanedEmpty = false;
  els.canvasContainer.querySelectorAll('.annotation').forEach((annotation) => {
    if (!annotation.querySelector('.annotation-text')?.textContent.trim()) {
      deleteAnnotation(annotation);
      cleanedEmpty = true;
    }
  });
  if (cleanedEmpty) notifyDocChanged('commit', 'cleanup');

  const totalPages = allPages.length;
  const isPdfMode = mode.startsWith('pdf') || mode === 'share-pdf' || mode.startsWith('print');
  const busyText = busyLabel.replace(/…$/, '');
  const progressId = 'export-progress';
  const reportProgress = (fraction, text) => {
    updateBannerProgress(progressId, Math.max(0, Math.min(1, fraction)), text);
  };
  showBanner({
    id: progressId,
    tone: 'progress',
    sticky: true,
    dismissible: false,
    message: busyText,
    detail: totalPages > 1 ? `Starting page 1 of ${totalPages}…` : 'Preparing your file on this device…',
    progress: 0,
  });

  let completion = null;
  const scrollState = beginCapture();
  try {
    const base = baseFileName();
    if (mode === 'pdf-searchable') {
      completion = await exportSearchablePdf(base, allPages, reportProgress, busyText);
      dismissBanner(progressId);
    } else if (mode === 'zip-jpg' || mode === 'zip-png') {
      completion = await exportZip(base, allPages, reportProgress, busyText, mode === 'zip-png' ? 'png' : 'jpg');
      dismissBanner(progressId);
    } else if (isPdfMode) {
      const canvases = await capturePages(
        allPages,
        (done, total) => {
          reportProgress((done / total) * 0.85, `${busyText} · page ${done} of ${total}`);
        },
        { allPages },
      );
      if (mode.startsWith('print')) {
        dismissBanner(progressId);
        const format = mode === 'print-letter' ? 'letter' : 'a4';
        const started = await printCanvases(canvases, format);
        if (started) showToast('Print dialog requested.', { duration: 1800 });
      } else {
        reportProgress(0.92, 'Assembling PDF pages…');
        const config = PDF_OPTIONS[mode] || PDF_OPTIONS['pdf-a4-p'];
        const pdf = createPdfFromCanvases(canvases, {
          format: config.format,
          orientation: config.orientation,
        });
        reportProgress(0.96, 'Cleaning document metadata…');
        const blob = await sanitizePdfBlob(pdfToBlob(pdf), base);
        const filename = `${base}${config.suffix || ''}.pdf`;
        if (mode === 'share-pdf') {
          dismissBanner(progressId);
          await sharePdf(blob, filename);
        } else {
          reportProgress(1, 'Finishing PDF…');
          downloadBlob(blob, filename);
          const sizeLabel = config.format === 'letter' ? 'Letter' : 'A4';
          const orientationLabel = config.orientation === 'landscape' ? 'landscape' : 'portrait';
          dismissBanner(progressId);
          completion = {
            message: `Saved clean ${sizeLabel} PDF`,
            detail: `${canvases.length} page${canvases.length > 1 ? 's' : ''} · ${orientationLabel} · metadata cleaned · ${filename}`,
          };
        }
      }
    } else {
      const type = mode.startsWith('png') ? 'png' : 'jpg';
      const mime = type === 'png' ? 'image/png' : 'image/jpeg';
      const currentOnly = mode.endsWith('-current');
      let wrappers = allPages;
      if (currentOnly) {
        const index = Math.min(
          allPages.length - 1,
          Math.max(0, (state.currentPageNumber || 1) - 1),
        );
        wrappers = [allPages[index]];
      }
      const canvases = await capturePages(
        wrappers,
        (done, total) => {
          reportProgress((done / total) * 0.8, `${busyText} · page ${done} of ${total}`);
        },
        { allPages },
      );
      for (let i = 0; i < canvases.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        const blob = await canvasToBlob(canvases[i], mime, 0.95);
        const suffix = wrappers.length > 1 ? `-page-${(currentOnly ? allPages.indexOf(wrappers[0]) : i) + 1}` : '';
        downloadBlob(blob, `${base}${suffix}.${type}`);
        reportProgress(0.8 + ((i + 1) / canvases.length) * 0.2, `Saving ${type.toUpperCase()} · page ${i + 1} of ${canvases.length}`);
        if (i < canvases.length - 1) {
          // eslint-disable-next-line no-await-in-loop
          await new Promise((resolve) => window.setTimeout(resolve, 320));
        }
      }
      dismissBanner(progressId);
      completion = {
        message: `Saved ${canvases.length} clean ${type.toUpperCase()} image${canvases.length > 1 ? 's' : ''}`,
        detail: currentOnly ? 'Current page exported at high resolution.' : 'All pages exported at high resolution.',
      };
    }
  } catch (error) {
    console.error('Export failed.', error);
    dismissBanner(progressId);
    setFileError(error?.message || 'The export could not be completed. Please try again.');
    showBanner({
      id: 'export-error',
      tone: 'error',
      duration: 8000,
      message: 'Export could not be completed',
      detail: error?.message || 'Your document is still here. Try again — large documents may need a moment.',
      actions: [
        {
          label: 'Try again',
          primary: true,
          onClick: () => runExport(mode),
        },
      ],
    });
  } finally {
    endCapture(scrollState);
    button.disabled = false;
    if (label) label.textContent = DEFAULT_LABEL;
    if (completion) {
      showBanner({
        id: 'export-complete',
        tone: 'success',
        duration: 9000,
        message: completion.message,
        detail: completion.detail,
        actions: [
          {
            label: 'Export another',
            primary: true,
            onClick: () => {
              setMenuOpen(true);
              if (els.exportPdf) els.exportPdf.focus({ preventScroll: true });
            },
          },
          { label: 'Done' },
        ],
      });
    }
  }
}

if (els.exportPdf) {
  if (!els.exportPdf.querySelector('.export-label')) {
    els.exportPdf.textContent = DEFAULT_LABEL;
  }
  els.exportPdf.setAttribute('aria-haspopup', 'menu');
  els.exportPdf.setAttribute('aria-expanded', 'false');
  els.exportPdf.addEventListener('click', (event) => {
    event.stopPropagation();
    if (!els.exportMenu) {
      return;
    }
    const isHidden = els.exportMenu.classList.contains('hidden');
    const hasDocument = els.canvasContainer.querySelector('.pdf-page-wrapper');
    if (!hasDocument) {
      setFileError('Upload a document before exporting.');
      return;
    }
    setMenuOpen(isHidden);
  });
}

if (els.exportMenu) {
  els.exportMenu.addEventListener('click', (event) => {
    const option = event.target.closest('[data-export]');
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    runExport(option.dataset.export);
  });
  document.addEventListener('click', (event) => {
    if (!els.exportMenu || els.exportMenu.classList.contains('hidden')) return;
    if (event.target.closest('#exportMenu, #exportPdf')) return;
    setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });
}
