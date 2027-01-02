/**
 * Fill PDF forms: detects AcroForm widget fields with pdf.js and overlays
 * editable text boxes at each field rectangle. Filled values are flattened
 * into the export just like any other text annotation.
 */
import { createAnnotationFromData } from './annotations.js';
import { on } from './bus.js';
import { getPageWrappers } from './document.js';
import { state } from './state.js';
import { showToast } from './toast.js';

let generation = 0;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function hasExistingField(wrapper, name) {
  const layer = wrapper.querySelector('.annotation-layer');
  if (!layer) return true;
  return Array.from(layer.querySelectorAll('.annotation')).some((annotation) => {
    if (annotation.dataset.formField === name) return true;
    const text = annotation.querySelector('.annotation-text');
    return Boolean(text && text.getAttribute('data-placeholder') === name);
  });
}

async function detectFormFields(token) {
  const file = state.currentFile;
  if (!file) return;
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf || !window.pdfjsLib) return;

  window.pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    './vendor/pdfjs/pdf.worker.min.js',
    document.baseURI,
  ).href;
  const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  if (token !== generation) {
    await pdf.destroy();
    return;
  }
  const fields = [];
  const seen = new Set();
  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      // eslint-disable-next-line no-await-in-loop
      const page = await pdf.getPage(pageNumber);
      let annotations = [];
      try {
        // eslint-disable-next-line no-await-in-loop
        annotations = await page.getAnnotations({ intent: 'display' });
      } catch {
        annotations = [];
      }
      const viewport = page.getViewport({ scale: 1 });
      for (const annotation of annotations) {
        if (!annotation || annotation.subtype !== 'Widget') continue;
        const name = annotation.fieldName;
        if (!name) continue;
        const fieldType = annotation.fieldType || '';
        if (fieldType === 'Btn' || fieldType === 'Sig') continue;
        const rect = annotation.rect;
        if (!Array.isArray(rect) || rect.length < 4) continue;
        const viewportRect = viewport.convertToViewportRectangle(rect).map(Number);
        if (!viewportRect.every(Number.isFinite)) continue;
        const [vx0, vy0, vx1, vy1] = viewportRect;
        const left = Math.min(vx0, vx1) / viewport.width;
        const right = Math.max(vx0, vx1) / viewport.width;
        const top = Math.min(vy0, vy1) / viewport.height;
        const bottom = Math.max(vy0, vy1) / viewport.height;
        const leftPct = clamp(left * 100, 0, 100);
        const topPct = clamp(top * 100, 0, 100);
        const widthPct = Math.min(100 - leftPct, Math.max(0, (right - left) * 100));
        const heightPct = Math.min(100 - topPct, Math.max(0, (bottom - top) * 100));
        if (widthPct < 2 || heightPct < 0.7) continue;
        const fieldKey = `${pageNumber}:${name}:${leftPct.toFixed(2)}:${topPct.toFixed(2)}`;
        if (seen.has(fieldKey)) continue;
        seen.add(fieldKey);
        fields.push({
          pageNumber,
          name,
          value: typeof annotation.fieldValue === 'string' ? annotation.fieldValue : '',
          leftPct,
          topPct,
          widthPct,
          heightPct,
        });
      }
    }
  } finally {
    await pdf.destroy();
  }
  if (token !== generation || !fields.length) return;

  let added = 0;
  fields.forEach((field) => {
    const wrapper = getPageWrappers()[field.pageNumber - 1];
    if (!wrapper || hasExistingField(wrapper, field.name)) return;
    const layer = wrapper.querySelector('.annotation-layer');
    if (!layer) return;
    const layoutWidth = wrapper.offsetWidth || 794;
    const layoutHeight = wrapper.offsetHeight || 1123;
    const widthPx = Math.max(18, (field.widthPct / 100) * layoutWidth - 2);
    const heightPx = Math.max(10, (field.heightPct / 100) * layoutHeight - 1);
    const fontSize = clamp(heightPx * 0.62, 8, 15);
    const cssText = [
      'display:inline-block',
      `width:${widthPx}px`,
      'min-width:0',
      'max-width:none',
      `min-height:${heightPx}px`,
      `height:${heightPx}px`,
      `line-height:${heightPx}px`,
      `font-size:${fontSize}px`,
      'font-family:Arial, Helvetica, sans-serif',
      'color:#172033',
      'background-color:transparent',
      'padding:0 2px',
      'border-radius:2px',
    ].join(';');
    try {
      const annotation = createAnnotationFromData(
        {
          left: `${field.leftPct}%`,
          top: `${field.topPct}%`,
          cssText,
          text: field.value || '',
          placeholder: field.name,
          fontSizeAuto: 'false',
          userEdited: field.value ? 'true' : 'false',
        },
        wrapper,
        { focus: false },
      );
      annotation.dataset.formField = field.name;
      const text = annotation.querySelector('.annotation-text');
      if (text) {
        text.style.backgroundColor = 'transparent';
        text.style.minWidth = '0';
      }
      added += 1;
    } catch (error) {
      console.warn('Unable to add a form field overlay.', error);
    }
  });

  if (added > 0 && token === generation) {
    showToast(
      `${added} PDF form field${added === 1 ? '' : 's'} detected — click a box to fill it.`,
      { duration: 4200 },
    );
  }
}

on('doc:loaded', () => {
  generation += 1;
  const token = generation;
  window.setTimeout(() => {
    if (token !== generation) return;
    detectFormFields(token).catch((error) => {
      console.warn('PDF form field detection failed.', error);
    });
  }, 350);
});

on('doc:cleared', () => {
  generation += 1;
});
