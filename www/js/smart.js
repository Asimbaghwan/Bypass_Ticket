import { insertTextAnnotation } from './annotations.js';
import { dismissBanner, showBanner } from './banners.js';
import { notifyDocChanged } from './bus.js';
import { PDF_PAGE_WIDTH } from './config.js';
import {
  getDocumentSource,
  getPageWrappers,
  initializeOcrWorker,
} from './document.js';
import { els } from './dom.js';
import { closeSidePanels, onDrawerTabOpen, openDrawerTab } from './panels.js';
import { pdfTextLayouts, state } from './state.js';
import { showToast } from './toast.js';

const SMART_BANNER_ID = 'smart-detected';

const FIELD_PATTERNS = [
  {
    label: 'Invoice No',
    regex:
      /(?:invoice|inv|bill|receipt)\s*(?:no\.?|number|num|#)?\s*[:#\-]?\s*(?=[A-Z0-9/_-]*\d)([A-Z0-9][A-Z0-9/_-]{1,})/i,
  },
  {
    label: 'Date',
    regex:
      /(?:date|dated|dt)\s*[:\-]?\s*([0-9]{1,2}[\/.\-][0-9]{1,2}[\/.\-][0-9]{2,4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{2,4}|\d{1,2}\s+[A-Za-z]{3,9},?\s+\d{2,4})/i,
  },
  {
    label: 'Total',
    regex:
      /(?:grand\s+total|total\s+amount|amount\s+due|balance\s+due|net\s+payable|total)\s*[:\-]?\s*(?:rs\.?|inr|\$|₹|€|£)?\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  },
  {
    label: 'Tax/GST',
    regex:
      /(?:gstin|gst\s*(?:in|no\.?|number|amount|id)?|tax|vat)\s*[:\-]?\s*([A-Z0-9][A-Z0-9/\-]{4,}|[0-9][0-9,]*(?:\.[0-9]{1,2})?)/i,
  },
  {
    label: 'Email',
    regex: /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i,
  },
  {
    label: 'Phone',
    regex: /(?:phone|mobile|tel|contact|ph)\s*[:\-]?\s*(\+?[0-9][0-9\s\-()]{7,15})/i,
  },
];

let detectedFields = [];
let scanGeneration = 0;
let scanning = false;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getPdfLines(pageWrapper) {
  const layout = pdfTextLayouts.get(pageWrapper);
  if (!layout) return null;
  const layoutWidth = pageWrapper.offsetWidth || 794;
  const layoutHeight = pageWrapper.offsetHeight || 1123;
  const scale = layout.scale * (layoutWidth / PDF_PAGE_WIDTH);
  const items = [];
  layout.items.forEach((item) => {
    if (!item.str || !item.str.trim() || !Array.isArray(item.transform) || item.transform.length < 6) return;
    const [a, b, , , originX, originY] = item.transform;
    if (Math.abs(b) > 0.01 || Math.abs(a) <= 0) return;
    const style = layout.styles[item.fontName] || {};
    const fontSize = Math.hypot(a, b) * scale;
    const itemHeight = (item.height || Math.abs(a)) * scale;
    const top = (layout.pageHeight - originY) * scale - (style.ascent || 0.8) * itemHeight;
    const left = originX * scale;
    const width = item.width * scale;
    if (![left, top, width, fontSize].every(Number.isFinite) || width <= 0 || fontSize <= 0) return;
    items.push({ str: item.str, left, top, width, height: itemHeight, fontSize });
  });
  items.sort((first, second) => first.top - second.top || first.left - second.left);
  const rows = [];
  items.forEach((item) => {
    const center = item.top + item.height / 2;
    let row = rows.find(
      (candidate) => Math.abs(candidate.center - center) <= Math.max(3, Math.min(candidate.height, item.height) * 0.55),
    );
    if (!row) {
      row = {
        center,
        height: item.height,
        fontSize: item.fontSize,
        left: item.left,
        top: item.top,
        items: [],
      };
      rows.push(row);
    }
    row.items.push(item);
    row.center = (row.center * (row.items.length - 1) + center) / row.items.length;
    row.height = Math.max(row.height, item.height);
    row.fontSize = Math.max(row.fontSize, item.fontSize);
    row.left = Math.min(row.left, item.left);
    row.top = Math.min(row.top, item.top);
  });

  return rows
    .sort((first, second) => first.top - second.top)
    .map((row) => {
      row.items.sort((first, second) => first.left - second.left);
      let text = '';
      let previousRight = null;
      row.items.forEach((item) => {
        const gap = previousRight === null ? 0 : item.left - previousRight;
        if (previousRight !== null && gap > Math.max(1.2, item.fontSize * 0.14)) text += ' ';
        text += item.str;
        previousRight = item.left + item.width;
      });
      return {
        text: text.replace(/\s+/g, ' ').trim(),
        leftPct: clamp((row.left / layoutWidth) * 100, 0, 94),
        topPct: clamp((row.top / layoutHeight) * 100, 0, 98),
        fontSize: clamp(row.fontSize * 0.85, 9, 26),
        page: Number(pageWrapper.dataset.pageNumber) || 1,
      };
    })
    .filter((line) => line.text);
}

function collectOcrLines(data) {
  if (!data) return [];
  const lines = [];
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node.lines) && node.lines.length) {
      node.lines.forEach((line) => lines.push(line));
      return;
    }
    if (Array.isArray(node.paragraphs)) node.paragraphs.forEach(visit);
    else if (Array.isArray(node.blocks)) node.blocks.forEach(visit);
  };
  visit(data);
  if (!lines.length && Array.isArray(data.words)) {
    const buckets = new Map();
    data.words.forEach((word) => {
      if (!word?.text || !word.bbox) return;
      const key = Math.round((word.bbox.y0 + word.bbox.y1) / 2 / 12);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(word);
    });
    Array.from(buckets.values())
      .sort((first, second) => first[0].bbox.y0 - second[0].bbox.y0)
      .forEach((words) => {
        const x0 = Math.min(...words.map((word) => word.bbox.x0));
        const y0 = Math.min(...words.map((word) => word.bbox.y0));
        const x1 = Math.max(...words.map((word) => word.bbox.x1));
        const y1 = Math.max(...words.map((word) => word.bbox.y1));
        lines.push({
          bbox: { x0, y0, x1, y1 },
          text: words.map((word) => word.text).join(' '),
        });
      });
  }
  return lines;
}

async function getImageLines(pageWrapper, generation) {
  const source = getDocumentSource(pageWrapper);
  if (!source) return [];
  const layoutWidth = pageWrapper.offsetWidth || 794;
  const layoutHeight = pageWrapper.offsetHeight || 1123;
  const targetWidth = Math.min(1600, Math.max(800, source.width));
  const scale = targetWidth / source.width;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext('2d');
  if (!context) return [];
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source.element, 0, 0, canvas.width, canvas.height);

  const worker = await initializeOcrWorker(state.ocrLanguage);
  if (!worker || generation !== scanGeneration) return [];
  const result = await worker.recognize(canvas, {}, { blocks: true, text: true });
  if (generation !== scanGeneration) return [];
  const lines = collectOcrLines(result?.data || {});
  return lines
    .filter((line) => line.text && line.text.trim() && line.bbox)
    .map((line) => {
      const bbox = line.bbox;
      if (![bbox.x0, bbox.y0, bbox.x1, bbox.y1].every(Number.isFinite)) return null;
      const topPct = clamp((bbox.y0 / canvas.height) * 100, 0, 98);
      const heightPx = ((bbox.y1 - bbox.y0) / canvas.height) * layoutHeight;
      return {
        text: String(line.text).replace(/\s+/g, ' ').trim(),
        leftPct: clamp((bbox.x0 / canvas.width) * 100, 0, 94),
        topPct,
        fontSize: clamp(heightPx * 0.72, 9, 28),
        page: Number(pageWrapper.dataset.pageNumber) || 1,
      };
    })
    .filter(Boolean);
}

function detectFieldsFromLines(lines, pageNumber) {
  const fields = [];
  const seen = new Set();
  lines.forEach((line) => {
    FIELD_PATTERNS.forEach((pattern) => {
      const match = line.text.match(pattern.regex);
      if (!match || !match[1]) return;
      const value = match[1].replace(/[\s,]+$/, '').trim();
      if (!value) return;
      const key = `${line.page}:${pattern.label}`;
      if (seen.has(key)) return;
      seen.add(key);
      fields.push({
        id: `${key}:${fields.length}`,
        label: pattern.label,
        value,
        page: line.page || pageNumber,
        leftPct: line.leftPct,
        topPct: line.topPct,
        fontSize: clamp(line.fontSize, 10, 20),
      });
    });
  });
  return fields;
}

function setSmartStatus(message, isError = false) {
  if (!els.smartStatus) return;
  els.smartStatus.textContent = message;
  els.smartStatus.classList.toggle('is-error', Boolean(isError));
}

function renderSmartFields() {
  if (!els.smartBody) return;
  els.smartBody.replaceChildren();
  if (!detectedFields.length) {
    const empty = document.createElement('p');
    empty.className = 'smart-empty';
    empty.textContent = scanning
      ? 'Scanning document for invoice fields…'
      : 'No invoice fields were detected. You can still add text annotations manually.';
    els.smartBody.appendChild(empty);
  } else {
    detectedFields.forEach((field) => {
      const row = document.createElement('label');
      row.className = 'smart-row';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'smart-check';
      checkbox.checked = true;
      checkbox.dataset.fieldId = field.id;
      const info = document.createElement('span');
      info.className = 'smart-row-info';
      const label = document.createElement('span');
      label.className = 'smart-row-label';
      label.textContent = field.label;
      const value = document.createElement('span');
      value.className = 'smart-row-value';
      value.textContent = field.value;
      const page = document.createElement('span');
      page.className = 'smart-row-page';
      page.textContent = `p${field.page}`;
      info.append(label, value, page);
      row.append(checkbox, info);
      els.smartBody.appendChild(row);
    });
  }
  if (els.smartInsertBtn) {
    els.smartInsertBtn.disabled = scanning || detectedFields.length === 0;
  }
  if (els.smartScanBtn) {
    els.smartScanBtn.disabled = scanning;
    els.smartScanBtn.textContent = scanning ? 'Scanning…' : 'Rescan';
  }
}

async function scanDocument() {
  if (scanning) return;
  const wrappers = getPageWrappers();
  if (!wrappers.length) return;
  const generation = ++scanGeneration;
  scanning = true;
  detectedFields = [];
  setSmartStatus('Scanning document for invoice fields…');
  renderSmartFields();
  try {
    const fields = [];
    let ocrPages = 0;
    for (const wrapper of wrappers) {
      if (generation !== scanGeneration) return;
      const pageNumber = Number(wrapper.dataset.pageNumber) || 1;
      const pdfLines = getPdfLines(wrapper);
      if (pdfLines && pdfLines.length) {
        fields.push(...detectFieldsFromLines(pdfLines, pageNumber));
      } else if (ocrPages < 3) {
        ocrPages += 1;
        setSmartStatus(`Reading page ${pageNumber} with OCR…`);
        // eslint-disable-next-line no-await-in-loop
        const imageLines = await getImageLines(wrapper, generation);
        fields.push(...detectFieldsFromLines(imageLines, pageNumber));
      }
    }
    if (generation !== scanGeneration) return;
    const deduped = [];
    const seen = new Set();
    fields.forEach((field) => {
      const key = `${field.label}:${field.value}`;
      if (seen.has(key)) return;
      seen.add(key);
      deduped.push(field);
    });
    detectedFields = deduped;
    setSmartStatus(
      detectedFields.length
        ? `Found ${detectedFields.length} field${detectedFields.length > 1 ? 's' : ''}. Uncheck any you do not want to insert.`
        : 'No invoice fields were detected on this document.',
    );
    if (detectedFields.length) {
      const count = detectedFields.length;
      showBanner({
        id: SMART_BANNER_ID,
        tone: 'success',
        message: `Detected ${count} field${count > 1 ? 's' : ''}`,
        detail: 'Review the matches or insert them all as editable annotations.',
        duration: 9000,
        actions: [
          { label: `Insert All (${count})`, primary: true, onClick: () => insertAllFields() },
          { label: 'Review', onClick: () => openDrawerTab('smart') },
        ],
      });
    }
  } catch (error) {
    console.error('Smart field detection failed.', error);
    if (generation === scanGeneration) {
      setSmartStatus('Could not scan this document. Try again or check the OCR language.', true);
    }
  } finally {
    if (generation === scanGeneration) {
      scanning = false;
      renderSmartFields();
    }
  }
}

function insertFields(chosen) {
  if (!chosen.length) {
    showToast('Select at least one field to insert.', { type: 'info' });
    return;
  }
  let inserted = 0;
  chosen.forEach((field) => {
    const element = insertTextAnnotation({
      pageNumber: field.page,
      leftPct: field.leftPct,
      topPct: field.topPct,
      text: `${field.label}: ${field.value}`,
      fontSize: clamp(field.fontSize, 10, 18),
      fontWeight: '600',
      color: '#172033',
      backgroundColor: '#ffffff',
      border: '1px solid rgba(79, 70, 229, 0.45)',
      borderRadius: '3px',
      padding: '1px 4px',
      lineHeight: '1.2',
      select: false,
      commit: false,
    });
    if (element) inserted += 1;
  });
  if (!inserted) {
    showToast('Could not insert fields — open a document first.', { type: 'error' });
    return;
  }
  notifyDocChanged('commit', 'smart fields');
  dismissBanner(SMART_BANNER_ID);
  closeSidePanels();
  showBanner({
    id: 'smart-inserted',
    tone: 'success',
    message: `Inserted ${inserted} field${inserted > 1 ? 's' : ''}`,
    detail: 'Drag to reposition or press V to select and style them.',
    duration: 8000,
    actions: [
      { label: 'View objects', onClick: () => openDrawerTab('objects') },
      { label: 'Undo', onClick: () => window.dispatchEvent(new CustomEvent('bypass:undo')) },
    ],
  });
}

function insertSelectedFields() {
  if (!els.smartBody) return;
  const checked = Array.from(els.smartBody.querySelectorAll('.smart-check:checked')).map(
    (input) => input.dataset.fieldId,
  );
  const chosen = detectedFields.filter((field) => checked.includes(field.id));
  insertFields(chosen);
}

function insertAllFields() {
  if (!detectedFields.length) {
    showToast('No fields detected to insert.', { type: 'info' });
    return;
  }
  insertFields(detectedFields.slice());
}

function setupSmart() {
  onDrawerTabOpen('smart', () => {
    if (!getPageWrappers().length) {
      showBanner({
        id: 'smart-needs-doc',
        tone: 'info',
        message: 'Upload a document first to detect smart fields.',
        duration: 4200,
      });
      closeSidePanels();
      return;
    }
    if (!els.smartModal) return;
    scanDocument();
  });
  if (els.smartScanBtn) els.smartScanBtn.addEventListener('click', () => scanDocument());
  if (els.smartInsertBtn) els.smartInsertBtn.addEventListener('click', insertSelectedFields);
}

setupSmart();
