import { notifyDocChanged, on } from './bus.js';
import {
  OCR_REGION_HEIGHT,
  OCR_REGION_WIDTH,
  OCR_UPSCALE,
  PDF_PAGE_WIDTH,
} from './config.js';
import { isTextBorderOn, refreshContextBar, setSwatch } from './contextbar.js';
import { els } from './dom.js';
import {
  getDocumentSource,
  initializeOcrWorker,
  setFileError,
} from './document.js';
import {
  clearSelection,
  getSelection,
  isSelected,
  removeFromSelection,
  selectOnly,
  toggleSelection,
} from './selection.js';
import { pdfTextLayouts, state } from './state.js';
import { placeRectCover, placeShape } from './tools.js';

const DEFAULT_TEXT_CSS = {
  display: 'inline-block',
  width: 'max-content',
  maxWidth: 'none',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: '14px',
  lineHeight: '1',
  color: '#172033',
  backgroundColor: '#ffffff',
  padding: '0',
};

function getTransliterationEngine() {
  return typeof window !== 'undefined' ? window.BypassTransliteration : null;
}

function applyLanguageToTextElement(text, language = state.ocrLanguage, annotation = null) {
  const engine = getTransliterationEngine();
  if (!engine || !text) return;
  if (annotation) engine.applyLanguageStyle(annotation, language);
  engine.applyLanguageStyle(text, language);
  engine.initTransliteration(text, language);
}

function updateDeleteAvailability() {
  if (!els.deleteAnnotation) return;
  els.deleteAnnotation.disabled = !state.activeAnnotation && getSelection().length === 0;
}

// ---------------------------------------------------------------------------
// Live phonetic preview chip (shown beside the active text box while typing)
// ---------------------------------------------------------------------------

function getTransliterationDirection(language) {
  const engine = getTransliterationEngine();
  if (!engine || typeof engine.getLanguageDirectionAndFont !== 'function') return 'ltr';
  const info = engine.getLanguageDirectionAndFont(language);
  return info && info.dir === 'rtl' ? 'rtl' : 'ltr';
}

export function hidePhoneticChip() {
  const chip = els.phoneticChip;
  if (!chip) return;
  chip.classList.add('hidden');
}

function positionPhoneticChip(anchor) {
  const chip = els.phoneticChip;
  if (!chip || chip.classList.contains('hidden') || !anchor) return;
  const rect = anchor.getBoundingClientRect();
  const box = chip.getBoundingClientRect();
  const width = box.width || 160;
  const height = box.height || 30;
  let top = rect.top - height - 10;
  const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.left));
  const mini = els.selectionMiniBar;
  if (mini && !mini.classList.contains('hidden')) {
    const miniRect = mini.getBoundingClientRect();
    const overlapsHorizontally = left < miniRect.right + 8 && left + width > miniRect.left - 8;
    const overlapsVertically = top + height > miniRect.top - 4 && top < miniRect.bottom + 4;
    if (overlapsHorizontally && overlapsVertically) top = miniRect.top - height - 8;
    else if (overlapsHorizontally && top + height > miniRect.top - 4) top = miniRect.top - height - 8;
  }
  if (top < 68) top = rect.bottom + 10;
  top = Math.max(8, Math.min(window.innerHeight - height - 8, top));
  chip.style.left = `${Math.round(left)}px`;
  chip.style.top = `${Math.round(top)}px`;
}

function renderPhoneticChip(annotation, typed, converted, direction) {
  const chip = els.phoneticChip;
  if (!chip) return;
  chip.replaceChildren();
  const source = document.createElement('span');
  source.className = 'phonetic-source';
  source.textContent = typed;
  const arrow = document.createElement('span');
  arrow.className = 'phonetic-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';
  const result = document.createElement('span');
  result.className = 'phonetic-result';
  result.textContent = converted;
  result.dir = direction;
  const badge = document.createElement('span');
  badge.className = 'phonetic-dir';
  badge.textContent = direction.toUpperCase();
  chip.append(source, arrow, result, badge);
  chip.classList.remove('hidden');
  positionPhoneticChip(annotation);
}

function updatePhoneticChip(annotation) {
  const chip = els.phoneticChip;
  if (!chip) return;
  const language = state.ocrLanguage || 'eng';
  const engine = getTransliterationEngine();
  const textElement = annotation?.querySelector('.annotation-text');
  const active =
    annotation &&
    annotation.isConnected &&
    textElement &&
    (textElement === document.activeElement || textElement.classList.contains('is-editing'));
  if (!engine || !active || language === 'eng') {
    hidePhoneticChip();
    return;
  }
  const content = textElement.textContent || '';
  const trailing = content.match(/[A-Za-z][A-Za-z'-]*$/);
  let typed = '';
  let converted = '';
  if (trailing) {
    typed = trailing[0];
    converted = engine.convertPhonetic(typed, language);
    if (typeof converted !== 'string' || !converted) {
      hidePhoneticChip();
      return;
    }
    // Remember the conversion so the chip stays visible after the engine
    // swaps the Latin word for its native-script result.
    annotation._phoneticLast = { typed, converted, language };
  } else {
    const last = annotation._phoneticLast;
    if (
      !last ||
      last.language !== language ||
      !last.converted ||
      !content.trimEnd().endsWith(last.converted)
    ) {
      hidePhoneticChip();
      return;
    }
    typed = last.typed;
    converted = last.converted;
  }
  renderPhoneticChip(annotation, typed, converted, getTransliterationDirection(language));
}

/** Reset annotation state when the document is cleared. */
export function resetAnnotations() {
  state.activeAnnotation = null;
  clearSelection();
  hidePhoneticChip();
  if (els.deleteAnnotation) els.deleteAnnotation.disabled = true;
  if (els.boldText) els.boldText.setAttribute('aria-pressed', 'false');
  refreshContextBar();
}

export function setActiveAnnotation(annotation, { preserveSelection = false } = {}) {
  state.activeAnnotation = annotation || null;
  if (annotation && !preserveSelection) selectOnly(annotation);
  updateDeleteAvailability();
  if (!annotation) {
    hidePhoneticChip();
    refreshContextBar();
    return;
  }
  const text = annotation.querySelector('.annotation-text');
  if (!text) {
    refreshContextBar();
    return;
  }

  const family = text.style.fontFamily.split(',')[0].replace(/['"]/g, '').trim() || 'Arial';
  if (els.fontName) {
    els.fontName.value = Array.from(els.fontName.options).some(
      (option) => option.value === family,
    )
      ? family
      : 'Arial';
  }

  if (els.fontSize) {
    els.fontSize.querySelectorAll('option[data-custom-size="true"]').forEach((option) => option.remove());
    const fontSize = text.style.fontSize.replace('px', '') || '16';
    if (!Array.from(els.fontSize.options).some((option) => option.value === fontSize)) {
      const rounded = Math.round(Number.parseFloat(fontSize) * 10) / 10;
      const customOption = new Option(`${Number.isFinite(rounded) ? rounded : fontSize} px`, fontSize);
      customOption.dataset.customSize = 'true';
      els.fontSize.add(customOption);
    }
    els.fontSize.value = fontSize;
  }

  const rgb = text.style.color.match(/\d+/g);
  if (rgb && rgb.length >= 3) {
    setSwatch(
      els.textColor,
      `#${rgb
        .slice(0, 3)
        .map((part) => Number(part).toString(16).padStart(2, '0'))
        .join('')}`,
    );
  }
  if (els.boldText) els.boldText.setAttribute('aria-pressed', text.style.fontWeight === '700' ? 'true' : 'false');
  refreshContextBar();
}

export function deleteAnnotation(annotation) {
  if (!annotation) return;
  annotation.remove();
  removeFromSelection(annotation);
  if (state.activeAnnotation === annotation) {
    state.activeAnnotation = null;
    updateDeleteAvailability();
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function serializeTextAnnotation(annotation, pageNumber) {
  const text = annotation.querySelector('.annotation-text');
  if (!text) return null;
  return {
    kind: 'text',
    page: pageNumber,
    left: annotation.style.left || '0%',
    top: annotation.style.top || '0%',
    cssText: text.style.cssText,
    text: text.textContent || '',
    placeholder: text.getAttribute('data-placeholder') || '',
    fontSizeAuto: text.dataset.fontSizeAuto || 'false',
    userEdited: text.dataset.userEdited || 'false',
    rotation: Number(annotation.dataset.pageRotation) || 0,
    rotationScale: Number(annotation.dataset.pageScale) || 1,
    formField: annotation.dataset.formField || '',
  };
}

function attachAnnotationBehavior(annotation, text) {
  text.addEventListener('focus', () => {
    text.classList.add('is-editing');
    setActiveAnnotation(annotation);
    updatePhoneticChip(annotation);
  });
  text.addEventListener('blur', () => {
    text.classList.remove('is-editing');
    hidePhoneticChip();
  });
  text.addEventListener('input', () => {
    text.dataset.userEdited = 'true';
    notifyDocChanged('debounce', 'text edit');
    updatePhoneticChip(annotation);
  });
  text.addEventListener('beforeinput', () => {
    text.dataset.userEdited = 'true';
  });
  text.addEventListener('paste', (event) => {
    event.preventDefault();
    const plainText = event.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, plainText);
  });
  // Shift-click selects multiple annotations without entering text-edit mode.
  annotation.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.annotation-control')) return;
    if (event.shiftKey) {
      event.preventDefault();
      event.stopPropagation();
      toggleSelection(annotation);
      updateDeleteAvailability();
    }
  });

  const controls = document.createElement('span');
  controls.className = 'annotation-controls';
  const dragButton = document.createElement('button');
  dragButton.className = 'annotation-control annotation-drag';
  dragButton.type = 'button';
  dragButton.textContent = '⋮⋮';
  dragButton.title = 'Drag to move annotation';
  dragButton.setAttribute('aria-label', 'Drag to move annotation');
  dragButton.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isSelected(annotation)) {
      selectOnly(annotation);
      setActiveAnnotation(annotation, { preserveSelection: true });
    }
    const selection = getSelection();
    const items =
      selection.includes(annotation) && selection.length > 1 ? selection : [annotation];
    const startX = event.clientX;
    const startY = event.clientY;
    const starts = items
      .map((element) => {
        const pageWrapper = element.closest('.pdf-page-wrapper');
        if (!pageWrapper) return null;
        const bounds = pageWrapper.getBoundingClientRect();
        if (bounds.width <= 0 || bounds.height <= 0) return null;
        const layoutWidth = pageWrapper.offsetWidth;
        const layoutHeight = pageWrapper.offsetHeight;
        return {
          element,
          layoutWidth,
          layoutHeight,
          scaleX: layoutWidth / bounds.width,
          scaleY: layoutHeight / bounds.height,
          leftPct: parseFloat(element.style.left) || 0,
          topPct: parseFloat(element.style.top) || 0,
          widthPct: (element.offsetWidth / layoutWidth) * 100,
          heightPct: (element.offsetHeight / layoutHeight) * 100,
        };
      })
      .filter(Boolean);
    let moved = false;
    function move(moveEvent) {
      const dxScreen = moveEvent.clientX - startX;
      const dyScreen = moveEvent.clientY - startY;
      if (Math.hypot(dxScreen, dyScreen) > 2) moved = true;
      starts.forEach((start) => {
        const maxLeft = Math.max(0, 100 - start.widthPct);
        const maxTop = Math.max(0, 100 - start.heightPct);
        const left = clamp(
          start.leftPct + (dxScreen * start.scaleX * 100) / start.layoutWidth,
          0,
          maxLeft,
        );
        const top = clamp(
          start.topPct + (dyScreen * start.scaleY * 100) / start.layoutHeight,
          0,
          maxTop,
        );
        start.element.style.left = `${left}%`;
        start.element.style.top = `${top}%`;
      });
    }
    function stop() {
      dragButton.removeEventListener('pointermove', move);
      dragButton.removeEventListener('pointerup', stop);
      dragButton.removeEventListener('pointercancel', stop);
      if (moved) notifyDocChanged('commit', 'move');
    }
    dragButton.setPointerCapture(event.pointerId);
    dragButton.addEventListener('pointermove', move);
    dragButton.addEventListener('pointerup', stop);
    dragButton.addEventListener('pointercancel', stop);
  });

  const removeButton = document.createElement('button');
  removeButton.className = 'annotation-control';
  removeButton.type = 'button';
  removeButton.textContent = '×';
  removeButton.title = 'Delete annotation';
  removeButton.setAttribute('aria-label', 'Delete annotation');
  removeButton.addEventListener('pointerdown', (event) => event.stopPropagation());
  removeButton.addEventListener('click', () => {
    deleteAnnotation(annotation);
    notifyDocChanged('commit', 'delete');
  });
  controls.append(dragButton, removeButton);
  annotation.append(text, controls);
}

/**
 * Rebuild a text annotation from serialized data (restore, undo/redo, projects).
 */
export function createAnnotationFromData(
  data,
  pageWrapper,
  { focus = false, applyLanguage = false } = {},
) {
  const layer = pageWrapper.querySelector('.annotation-layer');
  if (!layer) throw new Error('Annotation layer missing.');
  const annotation = document.createElement('div');
  annotation.className = 'annotation';
  annotation.dataset.object = 'text';
  annotation.style.left = data.left || '0%';
  annotation.style.top = data.top || '0%';

  const text = document.createElement('div');
  text.className = 'annotation-text';
  text.contentEditable = 'true';
  text.setAttribute('role', 'textbox');
  text.setAttribute('aria-label', 'Document annotation');
  text.spellcheck = true;
  if (data.cssText) {
    text.style.cssText = data.cssText;
  } else {
    Object.assign(text.style, DEFAULT_TEXT_CSS, {
      fontSize: typeof data.fontSize === 'number' ? `${data.fontSize}px` : data.fontSize || '14px',
    });
  }
  text.setAttribute('data-placeholder', data.placeholder || '');
  text.dataset.fontSizeAuto = data.fontSizeAuto || 'false';
  text.dataset.userEdited = data.userEdited || 'false';
  text.textContent = data.text || '';
  if (data.formField) annotation.dataset.formField = data.formField;
  if (data.rotation || (data.rotationScale && Number(data.rotationScale) !== 1)) {
    const rotation = Number(data.rotation) || 0;
    const rotationScale = Number(data.rotationScale) || 1;
    annotation.dataset.pageRotation = String(rotation);
    annotation.dataset.pageScale = String(rotationScale);
    annotation.style.transform = `rotate(${rotation}deg) scale(${rotationScale})`;
    annotation.style.transformOrigin = 'center';
  }
  const engine = getTransliterationEngine();
  if (engine) {
    if (applyLanguage || (state.ocrLanguage && state.ocrLanguage !== 'eng')) {
      applyLanguageToTextElement(text, state.ocrLanguage, annotation);
    } else {
      engine.initTransliteration(text, state.ocrLanguage);
    }
  }
  attachAnnotationBehavior(annotation, text);
  layer.appendChild(annotation);
  if (focus) {
    setActiveAnnotation(annotation);
    text.focus();
  }
  return annotation;
}

function createAnnotation(x, y, fontSize = '14px', annotationLayer) {
  const pageWrapper = annotationLayer.closest('.pdf-page-wrapper');
  const data = {
    left: `${clamp(x, 0, 1) * 100}%`,
    top: `${clamp(y, 0, 1) * 100}%`,
    text: '',
    placeholder: 'Type here…',
    fontSizeAuto: 'true',
    userEdited: 'false',
    cssText: (() => {
      const probe = document.createElement('div');
      Object.assign(probe.style, DEFAULT_TEXT_CSS, { fontSize });
      return probe.style.cssText;
    })(),
  };
  const annotation = createAnnotationFromData(data, pageWrapper, {
    focus: true,
    applyLanguage: true,
  });
  return annotation;
}

/** Insert a ready-made text annotation at page layout percentages. */
export function insertTextAnnotation({
  pageNumber = state.currentPageNumber,
  leftPct = 50,
  topPct = 50,
  text = '',
  fontSize = 16,
  fontFamily = 'Arial, Helvetica, sans-serif',
  fontWeight = '400',
  fontStyle = 'normal',
  color = '#172033',
  backgroundColor = '#ffffff',
  border = '0',
  borderRadius = '0',
  padding = '0',
  lineHeight = '1.2',
  focus = false,
  select = true,
  commit = true,
}) {
  const pages = Array.from(document.querySelectorAll('#pdf-canvas-container .pdf-page-wrapper'));
  const pageWrapper = pages[clamp(pageNumber, 1, Math.max(1, pages.length)) - 1];
  if (!pageWrapper) return null;
  const probe = document.createElement('div');
  Object.assign(probe.style, {
    display: 'inline-block',
    width: 'max-content',
    maxWidth: 'none',
    fontFamily,
    fontSize: `${fontSize}px`,
    fontWeight,
    fontStyle,
    lineHeight,
    color,
    backgroundColor,
    padding,
    border,
    borderRadius,
  });
  const data = {
    left: `${clamp(leftPct, 0, 100)}%`,
    top: `${clamp(topPct, 0, 100)}%`,
    cssText: probe.style.cssText,
    text,
    placeholder: '',
    fontSizeAuto: 'false',
    userEdited: 'true',
  };
  const annotation = createAnnotationFromData(data, pageWrapper, { focus });
  if (select) {
    setActiveAnnotation(annotation);
    updateDeleteAvailability();
  }
  if (commit) notifyDocChanged('commit', 'insert');
  return annotation;
}

function getMappedClick(event, pageWrapper) {
  const bounds = pageWrapper.getBoundingClientRect();
  if (
    !Number.isFinite(bounds.width) ||
    !Number.isFinite(bounds.height) ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    throw new Error('The document canvas has no measurable dimensions.');
  }
  const offsetX = event.clientX - bounds.left;
  const offsetY = event.clientY - bounds.top;
  if (!Number.isFinite(offsetX) || !Number.isFinite(offsetY)) {
    throw new Error('The document click has invalid coordinates.');
  }
  return {
    x: Math.max(0, Math.min(1, offsetX / bounds.width)),
    y: Math.max(0, Math.min(1, offsetY / bounds.height)),
    bounds,
  };
}

function createOcrRegion(event, bounds, pageWrapper) {
  const source = getDocumentSource(pageWrapper);
  if (!source) return null;

  // Convert the rendered (possibly zoomed) click into the page layout coordinate
  // system (794px wide), so OCR metrics stay independent of the zoom level.
  const layoutWidth = pageWrapper.offsetWidth;
  const layoutHeight = pageWrapper.offsetHeight;
  const visualToLayoutX = layoutWidth / bounds.width;
  const visualToLayoutY = layoutHeight / bounds.height;
  const clickX = (event.clientX - bounds.left) * visualToLayoutX;
  const clickY = (event.clientY - bounds.top) * visualToLayoutY;
  const sourceScaleX = source.width / layoutWidth;
  const sourceScaleY = source.height / layoutHeight;
  if (![sourceScaleX, sourceScaleY].every(Number.isFinite) || sourceScaleX <= 0 || sourceScaleY <= 0) {
    throw new Error('The document canvas could not be mapped to its source image.');
  }

  const regionHalfWidth = (OCR_REGION_WIDTH / 2) * visualToLayoutX;
  const regionHalfHeight = (OCR_REGION_HEIGHT / 2) * visualToLayoutY;
  const left = Math.max(0, clickX - regionHalfWidth);
  const top = Math.max(0, clickY - regionHalfHeight);
  const right = Math.min(layoutWidth, clickX + regionHalfWidth);
  const bottom = Math.min(layoutHeight, clickY + regionHalfHeight);
  const sourceLeft = Math.max(0, Math.floor(left * sourceScaleX));
  const sourceTop = Math.max(0, Math.floor(top * sourceScaleY));
  const sourceRight = Math.min(source.width, Math.ceil(right * sourceScaleX));
  const sourceBottom = Math.min(source.height, Math.ceil(bottom * sourceScaleY));
  const width = sourceRight - sourceLeft;
  const height = sourceBottom - sourceTop;
  if (width <= 0 || height <= 0) return null;

  const canvas = document.createElement('canvas');
  canvas.width = width * OCR_UPSCALE;
  canvas.height = height * OCR_UPSCALE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('A canvas context could not be created for OCR.');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    source.element,
    sourceLeft,
    sourceTop,
    width,
    height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return {
    canvas,
    clickX: (clickX * sourceScaleX - sourceLeft) * OCR_UPSCALE,
    clickY: (clickY * sourceScaleY - sourceTop) * OCR_UPSCALE,
    sourceLeft,
    sourceTop,
    sourceScaleX,
    sourceScaleY,
    maxDistance: 4 * OCR_UPSCALE * Math.max(sourceScaleX, sourceScaleY),
  };
}

function getClosestRecognizedWord(words, clickX, clickY, maxDistance) {
  let closest = null;
  let nearestDistance = Infinity;

  words.forEach((word) => {
    const box = word.bbox;
    if (!word.text || !box || ![box.x0, box.y0, box.x1, box.y1].every(Number.isFinite)) return;
    if (box.x1 <= box.x0 || box.y1 <= box.y0) return;

    const tolerance = 2;
    const insideX = clickX >= box.x0 - tolerance && clickX <= box.x1 + tolerance;
    const insideY = clickY >= box.y0 - tolerance && clickY <= box.y1 + tolerance;
    if (!insideX || !insideY) return;

    const dx = Math.max(box.x0 - clickX, 0, clickX - box.x1);
    const dy = Math.max(box.y0 - clickY, 0, clickY - box.y1);
    const distance = Math.hypot(dx, dy);
    if (distance < nearestDistance && distance <= maxDistance) {
      closest = word;
      nearestDistance = distance;
    }
  });

  return closest;
}

function getPdfWordAtPoint(pageWrapper, clickX, clickY, layoutWidth, layoutHeight) {
  const layout = pdfTextLayouts.get(pageWrapper);
  if (!layout) return null;

  const measureCanvas = document.createElement('canvas');
  const measureContext = measureCanvas.getContext('2d');
  if (!measureContext) return null;

  let closest = null;
  let closestDistance = Infinity;
  layout.items.forEach((item) => {
    if (!item.str || !item.str.trim() || !Array.isArray(item.transform) || item.transform.length < 6) return;
    const [a, b, , , originX, originY] = item.transform;
    if (Math.abs(b) > 0.01 || Math.abs(a) <= 0) return;

    const scale = layout.scale * (layoutWidth / PDF_PAGE_WIDTH);
    const style = layout.styles[item.fontName] || {};
    const fontSize = Math.hypot(a, b) * scale;
    const itemHeight = (item.height || Math.abs(a)) * scale;
    const top = (layout.pageHeight - originY) * scale - (style.ascent || 0.8) * itemHeight;
    const left = originX * scale;
    const width = item.width * scale;
    const verticalTolerance = Math.max(2, itemHeight * 0.2);
    if (clickY < top - verticalTolerance || clickY > top + itemHeight + verticalTolerance) return;
    if (width <= 0 || fontSize <= 0) return;

    const fontFamily = style.fontFamily || 'Arial, Helvetica, sans-serif';
    measureContext.font = `${fontSize}px ${fontFamily}`;
    const tokens = [...item.str.matchAll(/\S+/g)];
    const measuredWidth = measureContext.measureText(item.str).width;
    if (!tokens.length || measuredWidth <= 0) return;

    tokens.forEach((token) => {
      const prefixWidth = measureContext.measureText(item.str.slice(0, token.index)).width;
      const tokenWidth = measureContext.measureText(token[0]).width;
      const tokenLeft = left + (prefixWidth / measuredWidth) * width;
      const tokenRight = left + ((prefixWidth + tokenWidth) / measuredWidth) * width;
      if (clickX < tokenLeft || clickX > tokenRight) return;

      const distance = Math.abs(clickY - (top + itemHeight / 2));
      if (distance >= closestDistance) return;
      closestDistance = distance;
      closest = {
        text: token[0],
        left: tokenLeft,
        top,
        width: tokenRight - tokenLeft,
        height: itemHeight,
        fontSize,
        fontFamily,
        fontWeight: /bold|black|demi|semibold/i.test(item.fontName) ? '700' : '400',
        fontStyle: /italic|oblique/i.test(item.fontName) ? 'italic' : 'normal',
        fontName: item.fontName,
      };
    });
  });

  if (!closest || closest.left > layoutWidth || closest.top > layoutHeight) return null;
  return closest;
}

function getSampledTextColor(pageWrapper, left, top, width, height) {
  const source = getDocumentSource(pageWrapper);
  if (!source) return null;
  const layoutWidth = pageWrapper.offsetWidth;
  const layoutHeight = pageWrapper.offsetHeight;
  const sourceScaleX = source.width / layoutWidth;
  const sourceScaleY = source.height / layoutHeight;
  const x = Math.max(0, Math.floor(left * sourceScaleX));
  const y = Math.max(0, Math.floor(top * sourceScaleY));
  const sampleWidth = Math.min(source.width - x, Math.ceil(width * sourceScaleX));
  const sampleHeight = Math.min(source.height - y, Math.ceil(height * sourceScaleY));
  if (sampleWidth <= 0 || sampleHeight <= 0) return null;

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = sampleWidth;
  sampleCanvas.height = sampleHeight;
  const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!sampleContext) return null;
  sampleContext.drawImage(
    source.element,
    x,
    y,
    sampleWidth,
    sampleHeight,
    0,
    0,
    sampleWidth,
    sampleHeight,
  );
  const pixels = sampleContext.getImageData(0, 0, sampleWidth, sampleHeight).data;
  const colors = new Map();

  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];
    const luminance = (red + green + blue) / 3;
    if (pixels[index + 3] < 200 || luminance > 220) continue;
    const key = [red, green, blue].map((channel) => Math.round(channel / 16)).join(',');
    const color = colors.get(key) || { score: 0, count: 0, red: 0, green: 0, blue: 0 };
    color.score += (255 - luminance) ** 2;
    color.count += 1;
    color.red += red;
    color.green += green;
    color.blue += blue;
    colors.set(key, color);
  }

  let dominant = null;
  colors.forEach((color) => {
    if (!dominant || color.score > dominant.score) dominant = color;
  });
  if (!dominant) return null;
  return `#${[dominant.red, dominant.green, dominant.blue]
    .map((channel) => Math.round(channel / dominant.count).toString(16).padStart(2, '0'))
    .join('')}`;
}

function applyWordMetrics(
  annotation,
  word,
  pageWrapper,
  layoutWidth,
  layoutHeight,
  langCode = state.ocrLanguage,
) {
  const text = annotation.querySelector('.annotation-text');
  if (!text) return;
  annotation.style.left = `${Math.max(0, Math.min(1, word.left / layoutWidth)) * 100}%`;
  annotation.style.top = `${Math.max(0, Math.min(1, word.top / layoutHeight)) * 100}%`;
  annotation.style.maxWidth = 'none';
  text.style.width = 'auto';
  text.style.minWidth = `${word.width}px`;
  text.style.maxWidth = 'none';
  text.style.height = `${word.height}px`;
  text.style.minHeight = `${word.height}px`;
  text.style.fontSize = `${word.fontSize}px`;
  text.style.lineHeight = `${word.height}px`;
  if (langCode && langCode !== 'eng') {
    applyLanguageToTextElement(text, langCode, annotation);
  } else {
    text.style.fontFamily = word.fontFamily || 'Arial, Helvetica, sans-serif';
  }
  text.style.fontWeight = word.fontWeight || '400';
  text.style.fontStyle = word.fontStyle || 'normal';
  text.style.color =
    getSampledTextColor(pageWrapper, word.left, word.top, word.width, word.height) || '#172033';
  text.setAttribute('data-placeholder', '');
  text.dataset.fontSizeAuto = 'true';
  if (state.activeAnnotation === annotation) setActiveAnnotation(annotation, { preserveSelection: true });
}

function finishEditWord(annotation, word, pageWrapper, layoutWidth, layoutHeight) {
  const text = annotation.querySelector('.annotation-text');
  const clean = String(word.text || '').trim();
  if (!text || !clean) return false;
  text.textContent = clean;
  text.dataset.userEdited = 'true';
  const page = Number(pageWrapper.dataset.pageNumber) || 1;
  const pad = Math.max(1, word.height * 0.06);
  placeRectCover({
    id: state.newId(),
    kind: 'whiteout',
    page,
    x: Math.max(0, ((word.left - pad) / layoutWidth) * 100),
    y: Math.max(0, ((word.top - pad) / layoutHeight) * 100),
    w: Math.min(100, ((word.width + pad * 2) / layoutWidth) * 100),
    h: Math.min(100, ((word.height + pad * 2) / layoutHeight) * 100),
    color: '#ffffff',
    strokeWidth: 0,
  });
  annotation.classList.add('is-editing');
  setActiveAnnotation(annotation);
  text.focus();
  const selection = window.getSelection();
  if (selection) {
    const range = document.createRange();
    range.selectNodeContents(text);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  notifyDocChanged('commit', 'edit text');
  return true;
}

async function applyDetectedWord(annotation, event, bounds, pageWrapper, { editMode = false } = {}) {
  const layoutWidth = pageWrapper.offsetWidth;
  const layoutHeight = pageWrapper.offsetHeight;
  const clickX = (event.clientX - bounds.left) * (layoutWidth / bounds.width);
  const clickY = (event.clientY - bounds.top) * (layoutHeight / bounds.height);
  const pdfWord = getPdfWordAtPoint(pageWrapper, clickX, clickY, layoutWidth, layoutHeight);
  if (pdfWord) {
    const text = annotation.querySelector('.annotation-text');
    if (!annotation.isConnected || !text || text.textContent.trim() || text.dataset.userEdited === 'true') {
      return false;
    }
    applyWordMetrics(annotation, pdfWord, pageWrapper, layoutWidth, layoutHeight);
    if (editMode) finishEditWord(annotation, pdfWord, pageWrapper, layoutWidth, layoutHeight);
    return true;
  }

  const region = createOcrRegion(event, bounds, pageWrapper);
  if (!region) return false;

  const ocrLanguage = state.ocrLanguage;
  const ocrGeneration = state.ocrWorkerGeneration;
  const worker = await initializeOcrWorker(ocrLanguage);
  if (!worker || !annotation.isConnected || ocrGeneration !== state.ocrWorkerGeneration) return false;

  const result = await worker.recognize(
    region.canvas,
    {},
    { blocks: true, text: true, tsv: true },
  );
  if (
    !annotation.isConnected ||
    ocrGeneration !== state.ocrWorkerGeneration ||
    ocrLanguage !== state.ocrLanguage
  ) {
    return false;
  }
  const textElement = annotation.querySelector('.annotation-text');
  if (textElement && (textElement.textContent.trim() || textElement.dataset.userEdited === 'true')) {
    return false;
  }

  const word = getClosestRecognizedWord(
    Array.isArray(result.data.words) ? result.data.words : [],
    region.clickX,
    region.clickY,
    region.maxDistance,
  );
  if (!word) return false;

  const wordLeft = (region.sourceLeft + word.bbox.x0 / OCR_UPSCALE) / region.sourceScaleX;
  const wordTop = (region.sourceTop + word.bbox.y0 / OCR_UPSCALE) / region.sourceScaleY;
  const wordWidth = (word.bbox.x1 - word.bbox.x0) / OCR_UPSCALE / region.sourceScaleX;
  const wordHeight = (word.bbox.y1 - word.bbox.y0) / OCR_UPSCALE / region.sourceScaleY;
  if (
    ![wordLeft, wordTop, wordWidth, wordHeight].every(Number.isFinite) ||
    wordWidth <= 0 ||
    wordHeight <= 0
  ) {
    return false;
  }

  const textMetricsCanvas = document.createElement('canvas');
  const textMetricsContext = textMetricsCanvas.getContext('2d');
  const engine = getTransliterationEngine();
  const fontFamily =
    (engine && engine.getLanguageDirectionAndFont(state.ocrLanguage)?.fontFamily) ||
    'Arial, Helvetica, sans-serif';
  let fontSize = wordHeight;
  if (textMetricsContext) {
    textMetricsContext.font = `100px ${fontFamily}`;
    const metrics = textMetricsContext.measureText(word.text);
    const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    const heightFit = glyphHeight > 0 ? (wordHeight * 100) / glyphHeight : wordHeight;
    const widthFit = metrics.width > 0 ? (wordWidth * 100) / metrics.width : wordHeight;
    fontSize = Math.min(heightFit, widthFit);
  }
  const metrics = {
    left: wordLeft,
    top: wordTop,
    width: wordWidth,
    height: wordHeight,
    fontSize,
    fontFamily,
    text: word.text,
  };
  applyWordMetrics(annotation, metrics, pageWrapper, layoutWidth, layoutHeight, state.ocrLanguage);
  if (editMode) finishEditWord(annotation, metrics, pageWrapper, layoutWidth, layoutHeight);
  return true;
}

// ---------------------------------------------------------------------------
// Event wiring
// ---------------------------------------------------------------------------

els.canvasContainer.addEventListener('click', (event) => {
  if (event.target.closest('.annotation, .doc-object')) return;
  const pageWrapper = event.target.closest('.pdf-page-wrapper');
  if (!pageWrapper || !els.canvasContainer.contains(pageWrapper)) return;

  const bounds = pageWrapper.getBoundingClientRect();
  const editMode = state.tool === 'edit';
  if (state.tool && state.tool !== 'text' && !editMode) {
    const layoutWidth = pageWrapper.offsetWidth;
    const layoutHeight = pageWrapper.offsetHeight;
    const layoutX = ((event.clientX - bounds.left) / bounds.width) * layoutWidth;
    const layoutY = ((event.clientY - bounds.top) / bounds.height) * layoutHeight;
    if (Number.isFinite(layoutX) && Number.isFinite(layoutY)) {
      placeShape(state.tool, pageWrapper, layoutX, layoutY);
      return;
    }
  }

  const activeText = state.activeAnnotation?.querySelector('.annotation-text');
  if (state.activeAnnotation && activeText && !activeText.textContent.trim()) {
    deleteAnnotation(state.activeAnnotation);
  }
  try {
    const position = getMappedClick(event, pageWrapper);
    const annotationLayer = pageWrapper.querySelector('.annotation-layer');
    if (!annotationLayer) return;
    const annotation = createAnnotation(position.x, position.y, '14px', annotationLayer);
    notifyDocChanged('commit', 'add text');
    applyDetectedWord(annotation, event, position.bounds, pageWrapper, { editMode })
      .then((matched) => {
        if (matched && annotation.isConnected && !editMode) notifyDocChanged('commit', 'word match');
      })
      .catch((error) =>
        console.error('Unable to identify the word at the document click.', error),
      );
  } catch (error) {
    console.error('Unable to map the document click to the annotation canvas.', error);
    setFileError('Could not place an annotation at that location. Please try again.');
  }
});

function getTextStyleTargets() {
  const selected = getSelection().filter((element) => element.classList.contains('annotation'));
  if (selected.length) return selected;
  return state.activeAnnotation && state.activeAnnotation.isConnected ? [state.activeAnnotation] : [];
}

function focusActiveText() {
  if (!state.activeAnnotation) return;
  const text = state.activeAnnotation.querySelector('.annotation-text');
  if (text) text.focus();
}

if (els.textBgColor) {
  els.textBgColor.addEventListener('input', (event) => {
    const targets = getTextStyleTargets();
    if (!targets.length) return;
    const color = event.target.value;
    setSwatch(els.textBgColor, color);
    targets.forEach((annotation) => {
      const text = annotation.querySelector('.annotation-text');
      if (text) text.style.backgroundColor = color;
    });
    notifyDocChanged('debounce', 'background');
  });
}

if (els.textBorderToggle) {
  els.textBorderToggle.addEventListener('click', () => {
    const targets = getTextStyleTargets();
    if (!targets.length) return;
    const reference =
      (state.activeAnnotation && state.activeAnnotation.querySelector('.annotation-text')) ||
      targets[0].querySelector('.annotation-text');
    const nextOn = !isTextBorderOn(reference);
    const borderColor = (els.textBorderColor && els.textBorderColor.value) || '#4f46e5';
    targets.forEach((annotation) => {
      const text = annotation.querySelector('.annotation-text');
      if (!text) return;
      if (nextOn) {
        text.style.border = `1.5px solid ${borderColor}`;
        if (!text.style.borderRadius) text.style.borderRadius = '4px';
      } else {
        text.style.border = 'none';
      }
    });
    els.textBorderToggle.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
    focusActiveText();
    notifyDocChanged('commit', 'border');
  });
}

if (els.textBorderColor) {
  els.textBorderColor.addEventListener('input', (event) => {
    const targets = getTextStyleTargets();
    if (!targets.length) return;
    const color = event.target.value;
    setSwatch(els.textBorderColor, color);
    targets.forEach((annotation) => {
      const text = annotation.querySelector('.annotation-text');
      if (!text) return;
      if (isTextBorderOn(text)) {
        text.style.borderColor = color;
      } else {
        text.style.border = `1.5px solid ${color}`;
        if (!text.style.borderRadius) text.style.borderRadius = '4px';
      }
    });
    if (els.textBorderToggle) els.textBorderToggle.setAttribute('aria-pressed', 'true');
    notifyDocChanged('debounce', 'border color');
  });
}

function applyTextDirection(direction) {
  const targets = getTextStyleTargets();
  if (!targets.length) return;
  targets.forEach((annotation) => {
    const text = annotation.querySelector('.annotation-text');
    if (!text) return;
    annotation.dir = direction;
    annotation.style.direction = direction;
    text.dir = direction;
    text.style.direction = direction;
    text.style.textAlign = direction === 'rtl' ? 'right' : 'left';
  });
  if (els.textDirLtr) els.textDirLtr.setAttribute('aria-pressed', direction === 'ltr' ? 'true' : 'false');
  if (els.textDirRtl) els.textDirRtl.setAttribute('aria-pressed', direction === 'rtl' ? 'true' : 'false');
  focusActiveText();
  notifyDocChanged('commit', 'direction');
}

if (els.textDirLtr) els.textDirLtr.addEventListener('click', () => applyTextDirection('ltr'));
if (els.textDirRtl) els.textDirRtl.addEventListener('click', () => applyTextDirection('rtl'));

window.addEventListener('resize', () => {
  if (!els.phoneticChip || els.phoneticChip.classList.contains('hidden')) return;
  if (state.activeAnnotation && state.activeAnnotation.isConnected) {
    positionPhoneticChip(state.activeAnnotation);
  }
});

els.fontName.addEventListener('change', (event) => {
  const targets = getTextStyleTargets();
  if (!targets.length) return;
  targets.forEach((annotation) => {
    annotation.querySelector('.annotation-text').style.fontFamily = event.target.value;
  });
  notifyDocChanged('commit', 'font');
});

els.fontSize.addEventListener('change', (event) => {
  const targets = getTextStyleTargets();
  if (!targets.length) return;
  targets.forEach((annotation) => {
    const text = annotation.querySelector('.annotation-text');
    text.style.fontSize = `${event.target.value}px`;
    text.dataset.fontSizeAuto = 'false';
    // Clear word-matched dimensions so the new size renders naturally.
    text.style.height = 'auto';
    text.style.minHeight = '27px';
    text.style.lineHeight = '1.2';
  });
  notifyDocChanged('commit', 'font size');
});

els.textColor.addEventListener('input', (event) => {
  const targets = getTextStyleTargets();
  if (!targets.length) return;
  targets.forEach((annotation) => {
    annotation.querySelector('.annotation-text').style.color = event.target.value;
  });
  notifyDocChanged('debounce', 'color');
});

els.boldText.addEventListener('click', () => {
  const targets = getTextStyleTargets();
  if (!targets.length) return;
  const activeText = state.activeAnnotation?.querySelector('.annotation-text');
  const reference = activeText || targets[0].querySelector('.annotation-text');
  const bold = reference.style.fontWeight !== '700';
  targets.forEach((annotation) => {
    annotation.querySelector('.annotation-text').style.fontWeight = bold ? '700' : '400';
  });
  els.boldText.setAttribute('aria-pressed', bold ? 'true' : 'false');
  if (state.activeAnnotation) state.activeAnnotation.querySelector('.annotation-text')?.focus();
  notifyDocChanged('commit', 'bold');
});

on('selection:changed', updateDeleteAvailability);
