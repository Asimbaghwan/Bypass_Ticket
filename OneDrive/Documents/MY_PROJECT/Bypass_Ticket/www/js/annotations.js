import { emit } from './bus.js';
import { PDF_PAGE_WIDTH } from './config.js';
import { els } from './dom.js';
import { showToast } from './toast.js';
import { pdfTextLayouts, state } from './state.js';
import { refreshZoomLayout, resetZoom } from './zoom.js';

// Unicode-compatible font family supporting CJK, Arabic, Devanagari and Latin scripts
// Updated to include more Noto Sans variants for different scripts
const UNICODE_FONT_FAMILY = "Noto Sans CJK JP, Noto Sans Arabic, Noto Sans Devanagari, Noto Sans Bengali, Noto Sans Tamil, Noto Sans Telugu, Noto Sans SC, Arial, Helvetica, sans-serif";

function applyWordMetrics(annotation, word, pageWrapper, layoutWidth, layoutHeight, langCode) {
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
  // Apply language-specific font and direction
  applyLanguageStyle(text, langCode);
  text.style.fontWeight = word.fontWeight || '400';
  text.style.fontStyle = word.fontStyle || 'normal';
  text.style.color =
    getSampledTextColor(pageWrapper, word.left, word.top, word.width, word.height) || '#172033';
  text.setAttribute('data-placeholder', '');
  text.dataset.fontSizeAuto = 'true';
  if (state.activeAnnotation === annotation) setActiveAnnotation(annotation, { preserveSelection: true });
}

function applyDetectedWord(annotation, event, bounds, pageWrapper) {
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
    return true;
  }

  const region = createOcrRegion(event, bounds, pageWrapper);
  if (!region) return false;

  const worker = await initializeOcrWorker(state.ocrLanguage);
  if (!worker || !annotation.isConnected) return false;

  const result = await worker.recognize(
    region.canvas,
    {},
    { blocks: true, text: true, tsv: true },
  );
  if (!annotation.isConnected) return false;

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
  // Use the Unicode font family constant; pass langCode for proper font selection
  let fontSize = wordHeight;
  if (textMetricsContext) {
    textMetricsContext.font = `100px Arial`;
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
      // langCode will be picked up from state or default
    },
    pageWrapper,
    layoutWidth,
    layoutHeight,
    state?.ocrLanguage || 'eng'
  );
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
  if (state.tool && state.tool !== 'text') {
    const layoutWidth = pageWrapper.offsetWidth;
    const layoutHeight = pageWrapper.offsetHeight;
    const layoutX = ((event.clientX - bounds.left) / bounds.width) * layoutWidth;
    const layoutY = ((event.clientY - bounds.top) / bounds.height) * layoutHeight;
    if (Number.isFinite(layoutX) && Number.isFinite(layoutY)) {
      placeShape(state.tool, pageWrapper, layoutX, layoutY);
      return;
    }
  }

  if (
    state.activeAnnotation &&
    !state.activeAnnotation.querySelector('.annotation-text').textContent.trim()
  ) {
    deleteAnnotation(state.activeAnnotation);
  }
  try {
    const position = getMappedClick(event, pageWrapper);
    const annotationLayer = pageWrapper.querySelector('.annotation-layer');
    if (!annotationLayer) return;
    const annotation = createAnnotation(position.x, position.y, '14px', annotationLayer);
    notifyDocChanged('commit', 'add text');
    applyDetectedWord(annotation, event, position.bounds, pageWrapper)
      .then((matched) => {
        if (matched && annotation.isConnected) notifyDocChanged('commit', 'word match');
      })
      .catch((error) =>
        console.error('Unable to identify the word at the document click.', error),
);