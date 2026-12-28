import {
  OCR_REGION_HEIGHT,
  OCR_REGION_WIDTH,
  OCR_UPSCALE,
  PDF_PAGE_WIDTH,
} from './config.js';
import { els } from './dom.js';
import {
  getDocumentSource,
  initializeOcrWorker,
  setFileError,
} from './document.js';
import { pdfTextLayouts, state } from './state.js';

/** Reset annotation state when the document is cleared. */
export function resetAnnotations() {
  state.activeAnnotation = null;
  els.deleteAnnotation.disabled = true;
  els.boldText.setAttribute('aria-pressed', 'false');
}

function setActiveAnnotation(annotation) {
  state.activeAnnotation = annotation;
  els.deleteAnnotation.disabled = !annotation;
  if (!annotation) return;
  const text = annotation.querySelector('.annotation-text');

  const family = text.style.fontFamily.split(',')[0].replace(/['"]/g, '').trim() || 'Arial';
  els.fontName.value = Array.from(els.fontName.options).some(
    (option) => option.value === family,
  )
    ? family
    : 'Arial';

  els.fontSize.querySelectorAll('option[data-custom-size="true"]').forEach((option) => option.remove());
  const fontSize = text.style.fontSize.replace('px', '') || '16';
  if (!Array.from(els.fontSize.options).some((option) => option.value === fontSize)) {
    const customOption = new Option(`${fontSize} px`, fontSize);
    customOption.dataset.customSize = 'true';
    els.fontSize.add(customOption);
  }
  els.fontSize.value = fontSize;

  const rgb = text.style.color.match(/\d+/g);
  if (rgb && rgb.length >= 3) {
    els.textColor.value = `#${rgb
      .slice(0, 3)
      .map((part) => Number(part).toString(16).padStart(2, '0'))
      .join('')}`;
  }
  els.boldText.setAttribute('aria-pressed', text.style.fontWeight === '700' ? 'true' : 'false');
}

export function deleteAnnotation(annotation) {
  if (!annotation) return;
  annotation.remove();
  if (state.activeAnnotation === annotation) setActiveAnnotation(null);
}

function createAnnotation(x, y, fontSize = '14px', annotationLayer) {
  const annotation = document.createElement('div');
  annotation.className = 'annotation';
  annotation.style.left = `${Math.max(0, Math.min(1, x)) * 100}%`;
  annotation.style.top = `${Math.max(0, Math.min(1, y)) * 100}%`;

  const text = document.createElement('div');
  text.className = 'annotation-text';
  text.contentEditable = 'true';
  text.setAttribute('role', 'textbox');
  text.setAttribute('aria-label', 'Document annotation');
  text.setAttribute('data-placeholder', 'Type here…');
  text.spellcheck = true;
  text.style.display = 'inline-block';
  text.style.width = 'max-content';
  text.style.maxWidth = 'none';
  text.style.fontFamily = 'Arial, Helvetica, sans-serif';
  text.style.fontSize = fontSize;
  text.style.lineHeight = '1';
  text.dataset.fontSizeAuto = 'true';
  text.dataset.userEdited = 'false';
  text.style.color = '#172033';
  text.style.backgroundColor = '#ffffff';
  text.style.padding = '0';
  text.addEventListener('focus', () => {
    text.classList.add('is-editing');
    setActiveAnnotation(annotation);
  });
  text.addEventListener('blur', () => text.classList.remove('is-editing'));
  text.addEventListener('beforeinput', () => {
    text.dataset.userEdited = 'true';
  });
  text.addEventListener('paste', (event) => {
    event.preventDefault();
    const plainText = event.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, plainText);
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
    const pageWrapper = annotation.closest('.pdf-page-wrapper');
    const bounds = pageWrapper.getBoundingClientRect();
    const layoutWidth = pageWrapper.offsetWidth;
    const layoutHeight = pageWrapper.offsetHeight;
    const scaleX = layoutWidth / bounds.width;
    const scaleY = layoutHeight / bounds.height;
    const startX = event.clientX;
    const startY = event.clientY;
    const startLeft = annotation.offsetLeft;
    const startTop = annotation.offsetTop;
    dragButton.setPointerCapture(event.pointerId);
    function move(moveEvent) {
      const left = Math.max(
        0,
        Math.min(
          layoutWidth - annotation.offsetWidth,
          startLeft + (moveEvent.clientX - startX) * scaleX,
        ),
      );
      const top = Math.max(
        0,
        Math.min(
          layoutHeight - annotation.offsetHeight,
          startTop + (moveEvent.clientY - startY) * scaleY,
        ),
      );
      annotation.style.left = `${(left / layoutWidth) * 100}%`;
      annotation.style.top = `${(top / layoutHeight) * 100}%`;
    }
    function stop() {
      dragButton.removeEventListener('pointermove', move);
      dragButton.removeEventListener('pointerup', stop);
      dragButton.removeEventListener('pointercancel', stop);
    }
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
  removeButton.addEventListener('click', () => deleteAnnotation(annotation));
  controls.append(dragButton, removeButton);
  annotation.append(text, controls);
  annotationLayer.appendChild(annotation);
  setActiveAnnotation(annotation);
  text.focus();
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

function applyWordMetrics(annotation, word, pageWrapper, layoutWidth, layoutHeight) {
  const text = annotation.querySelector('.annotation-text');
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
  text.style.fontFamily = word.fontFamily || 'Arial, Helvetica, sans-serif';
  text.style.fontWeight = word.fontWeight || '400';
  text.style.fontStyle = word.fontStyle || 'normal';
  text.style.color =
    getSampledTextColor(pageWrapper, word.left, word.top, word.width, word.height) || '#172033';
  text.setAttribute('data-placeholder', '');
  text.dataset.fontSizeAuto = 'true';
  if (state.activeAnnotation === annotation) setActiveAnnotation(annotation);
}

async function applyDetectedWord(annotation, event, bounds, pageWrapper) {
  const layoutWidth = pageWrapper.offsetWidth;
  const layoutHeight = pageWrapper.offsetHeight;
  const clickX = (event.clientX - bounds.left) * (layoutWidth / bounds.width);
  const clickY = (event.clientY - bounds.top) * (layoutHeight / bounds.height);
  const pdfWord = getPdfWordAtPoint(pageWrapper, clickX, clickY, layoutWidth, layoutHeight);
  if (pdfWord) {
    applyWordMetrics(annotation, pdfWord, pageWrapper, layoutWidth, layoutHeight);
    return true;
  }

  const region = createOcrRegion(event, bounds, pageWrapper);
  if (!region) return false;

  const worker = await initializeOcrWorker();
  if (!worker || !annotation.isConnected) return false;

  const result = await worker.recognize(
    region.canvas,
    {},
    { blocks: true, text: true, tsv: true },
  );
  if (!annotation.isConnected) return false;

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
  const fontFamily = 'Arial, Helvetica, sans-serif';
  let fontSize = wordHeight;
  if (textMetricsContext) {
    textMetricsContext.font = `100px ${fontFamily}`;
    const metrics = textMetricsContext.measureText(word.text);
    const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    const heightFit = glyphHeight > 0 ? (wordHeight * 100) / glyphHeight : wordHeight;
    const widthFit = metrics.width > 0 ? (wordWidth * 100) / metrics.width : wordHeight;
    fontSize = Math.min(heightFit, widthFit);
  }
  applyWordMetrics(
    annotation,
    {
      left: wordLeft,
      top: wordTop,
      width: wordWidth,
      height: wordHeight,
      fontSize,
      fontFamily,
    },
    pageWrapper,
    layoutWidth,
    layoutHeight,
  );
  return true;
}

// ---------------------------------------------------------------------------
// Event wiring
// ---------------------------------------------------------------------------

els.canvasContainer.addEventListener('click', (event) => {
  if (event.target.closest('.annotation')) return;
  const pageWrapper = event.target.closest('.pdf-page-wrapper');
  if (!pageWrapper || !els.canvasContainer.contains(pageWrapper)) return;
  if (
    state.activeAnnotation &&
    !state.activeAnnotation.querySelector('.annotation-text').textContent.trim()
  ) {
    deleteAnnotation(state.activeAnnotation);
  }
  try {
    const position = getMappedClick(event, pageWrapper);
    const annotationLayer = pageWrapper.querySelector('.annotation-layer');
    const annotation = createAnnotation(position.x, position.y, '14px', annotationLayer);
    applyDetectedWord(annotation, event, position.bounds, pageWrapper).catch((error) =>
      console.error('Unable to identify the word at the document click.', error),
    );
  } catch (error) {
    console.error('Unable to map the document click to the annotation canvas.', error);
    setFileError('Could not place an annotation at that location. Please try again.');
  }
});

els.fontName.addEventListener('change', (event) => {
  if (state.activeAnnotation) {
    state.activeAnnotation.querySelector('.annotation-text').style.fontFamily = event.target.value;
  }
});

els.fontSize.addEventListener('change', (event) => {
  if (!state.activeAnnotation) return;
  const text = state.activeAnnotation.querySelector('.annotation-text');
  text.style.fontSize = `${event.target.value}px`;
  text.dataset.fontSizeAuto = 'false';
  // Clear word-matched dimensions so the new size renders naturally.
  text.style.height = 'auto';
  text.style.minHeight = '27px';
  text.style.lineHeight = '1.2';
});

els.textColor.addEventListener('input', (event) => {
  if (state.activeAnnotation) {
    state.activeAnnotation.querySelector('.annotation-text').style.color = event.target.value;
  }
});

els.boldText.addEventListener('click', () => {
  if (!state.activeAnnotation) return;
  const text = state.activeAnnotation.querySelector('.annotation-text');
  const bold = text.style.fontWeight !== '700';
  text.style.fontWeight = bold ? '700' : '400';
  els.boldText.setAttribute('aria-pressed', bold ? 'true' : 'false');
  text.focus();
});

els.deleteAnnotation.addEventListener('click', () => deleteAnnotation(state.activeAnnotation));
