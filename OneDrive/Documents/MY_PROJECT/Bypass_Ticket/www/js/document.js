import { emit } from './bus.js';
import { PDF_PAGE_WIDTH } from './config.js';
import { els } from './dom.js';
import { pdfTextLayouts, state } from './state.js';
import { showToast } from './toast.js';
import { refreshZoomLayout, resetZoom } from './zoom.js';

const OCR_LANGUAGE_MAP = {
  // Map display names to Tesseract language codes
  eng: 'eng',
  hin: 'hin',
  spa: 'spa',
  fra: 'fra',
  deu: 'deu',
  por: 'por',
  ita: 'ita',
  rus: 'rus',
  ara: 'ara',
  ben: 'ben',
  tam: 'tam',
  tel: 'tel',
  urd: 'urd',
  chi_sim: 'chi_sim',
  chi_tra: 'chi_tra',
};
const BUNDLED_OCR_LANGUAGES = new Set(['eng', 'hin']);
let onDocumentCleared = null;

/** Register a callback that runs whenever the current document is cleared. */
export function setOnDocumentCleared(callback) {
  onDocumentCleared = callback;
}

export function setFileError(message) {
  els.fileError.textContent = message;
  els.fileError.classList.toggle('hidden', !message);
}

export function getPageWrappers() {
  return Array.from(els.canvasContainer.querySelectorAll('.pdf-page-wrapper'));
}

function stopOcrWorker() {
  state.ocrWorkerGeneration += 1;
  const previousOcrWorker = state.ocrWorker;
  state.ocrWorker = null;
  state.ocrWorkerPromise = null;
  state.ocrWorkerLanguage = null;
  if (previousOcrWorker) {
    previousOcrWorker.terminate().catch((error) => {
      console.error('Unable to stop the document OCR worker.', error);
    });
  }
}

export function clearDocument() {
  stopOcrWorker();
  if (state.imageObjectUrl) {
    URL.revokeObjectURL(state.imageObjectUrl);
    state.imageObjectUrl = null;
  }
  els.canvasContainer.replaceChildren();
  els.canvasContainer.classList.remove('exporting');
  state.currentFile = null;
  state.documentName = '';
  state.documentType = '';
  state.documentId = null;
  state.currentPageNumber = 1;
  if (typeof onDocumentCleared === 'function') onDocumentCleared();
  els.exportPdf.disabled = true;
  if (els.annotationToolbar) els.annotationToolbar.classList.add('hidden');
  els.backToUpload.classList.add('hidden');
  els.documentWorkspace.classList.add('hidden');
  if (els.exportMenu) els.exportMenu.classList.add('hidden');
  resetZoom();
  emit('doc:cleared');
}

export function resetWorkspace() {
  clearDocument();
  els.fileInput.value = '';
  setFileError('');
  els.uploadZone.classList.remove('hidden');
}

function showDocument(file) {
  els.uploadZone.classList.add('hidden');
  els.documentWorkspace.classList.remove('hidden');
  els.annotationToolbar.classList.remove('hidden');
  els.backToUpload.classList.remove('hidden');
  els.exportPdf.disabled = false;
  els.fileName.textContent = file.name;
  setFileError('');
  document.title = `${file.name} — Bypass Studio`;
  refreshZoomLayout();
}

function createPageWrapper(container, pageNumber, width, height, { isPdf = false } = {}) {
  const pageWrapper = document.createElement('div');
  pageWrapper.className = 'pdf-page-wrapper relative bg-white shadow-2xl mb-8 mx-auto';
  pageWrapper.style.width = `${PDF_PAGE_WIDTH}px`;
  pageWrapper.style.aspectRatio = `${width} / ${height}`;
  pageWrapper.dataset.pageNumber = pageNumber;
  pageWrapper.setAttribute('aria-label', `Document page ${pageNumber}`);

  const source = document.createElement(isPdf ? 'canvas' : 'img');
  if (!isPdf) {
    source.alt = `Uploaded document page ${pageNumber}`;
  } else {
    source.setAttribute('aria-label', `PDF page ${pageNumber}`);
  }

  const annotationLayer = document.createElement('div');
  annotationLayer.className = 'annotation-layer';
  pageWrapper.append(source, annotationLayer);
  container.appendChild(pageWrapper);
  return { pageWrapper, source, annotationLayer };
}

export function getDocumentSource(pageWrapper) {
  const canvas = pageWrapper.querySelector('canvas');
  if (canvas && canvas.width > 1 && canvas.height > 1) {
    return { element: canvas, width: canvas.width, height: canvas.height };
  }
  const image = pageWrapper.querySelector('img');
  if (image && image.naturalWidth > 1 && image.naturalHeight > 1) {
    return { element: image, width: image.naturalWidth, height: image.naturalHeight };
  }
  return null;
}

export function disposeRenderedUrls(container) {
  if (!container || !Array.isArray(container._bypassObjectUrls)) return;
  container._bypassObjectUrls.forEach((url) => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  });
  container._bypassObjectUrls = [];
}

export async function renderFilePages(
  file,
  container,
  { registerLayouts = true, trackObjectUrl = false, onProgress = null } = {},
) {
  const extension = (file.name || '').split('.').pop().toLowerCase();
  isPdf = file.type === 'application/pdf' || extension === 'pdf';
  isImage =
    file.type === 'image/png' ||
    file.type === 'image/jpeg' ||
    ['png', 'jpg', 'jpeg'].includes(extension);
  if (!isPdf && !isImage) {
    throw new Error('Choose a PDF, PNG, or JPG file to begin.');
  }

  let pageCount = 0;
  if (isPdf) {
    if (!window.pdfjsLib) {
      throw new Error('The PDF renderer did not load. Reload the app and try again.');
    }
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      './vendor/pdfjs/pdf.worker.min.js',
      document.baseURI,
    ).href;
    const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    container.replaceChildren();
    try {
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const originalViewport = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: PDF_PAGE_WIDTH / originalViewport.width });
        const textContent = await page.getTextContent();
        const { pageWrapper, source: pageCanvas } = createPageWrapper(
          container,
          pageNumber,
          viewport.width,
          viewport.height,
          { isPdf: true },
        );
        if (registerLayouts) {
          pdfTextLayouts.set(pageWrapper, {
            items: textContent.items,
            styles: textContent.styles,
            pageHeight: originalViewport.height,
            scale: viewport.width / originalViewport.width,
          });
        }
        const resolution = 2;
        pageCanvas.width = Math.ceil(viewport.width * resolution);
        pageCanvas.height = Math.ceil(viewport.height * resolution);
        await page.render({
          canvasContext: pageCanvas.getContext('2d'),
          viewport,
          transform: [resolution, 0, 0, resolution, 0, 0],
        }).promise;
        page.cleanup();
        pageWrapper.dataset.rendered = 'true';
        pageCount = pageNumber;
        if (typeof onProgress === 'function') {
          try {
            onProgress({ page: pageNumber, total: pdf.numPages });
          } catch {
            /* ignore progress callback errors */
          }
        }
      }
    } finally {
      await pdf.destroy();
    }
  } else {
    const imageUrl = URL.createObjectURL(file);
    if (trackObjectUrl) {
      state.imageObjectUrl = imageUrl;
    } else {
      container._bypassObjectUrls = [...(container._bypassObjectUrls || []), imageUrl];
    }
    const image = new Image();
    image.src = imageUrl;
    await image.decode();
    const { pageWrapper, source: pageImage } = createPageWrapper(
      container,
      1,
      image.naturalWidth,
      image.naturalHeight,
      { isPdf: false },
    );
    pageImage.src = imageUrl;
    await pageImage.decode().catch(() => {});
    pageWrapper.dataset.rendered = 'true';
    pageCount = 1;
    if (typeof onProgress === 'function') {
      try {
        onProgress({ page: 1, total: 1 });
      } catch {
        /* ignore progress callback errors */
      }
    }
  }
  return { pageCount, isPdf };
}

export async function loadDocument(file, options = {}) {
  if (!file) return false;
  try {
    clearDocument();
    setFileError('Loading your document…');
    state.currentFile = file;
    state.documentName = file.name || 'document';
    state.documentType = file.type || '';
    state.documentId = options.projectId || state.newId();
    const result = await renderFilePages(file, els.canvasContainer, {
      registerLayouts: true,
      trackObjectUrl: true,
    });
    showDocument(file);
    initializeOcrWorker(state.ocrLanguage);
    emit('doc:loaded', {
      pageCount: result.pageCount,
      isPdf: result.isPdf,
      projectId: options.projectId || null,
    });
    return true;
  } catch (error) {
    console.error('Unable to load the selected document.', error);
    clearDocument();
    setFileError(error.message || 'This file could not be opened. Try another PDF, PNG, or JPG.');
    els.uploadZone.classList.remove('hidden');
    return false;
  }
}

export function initializeOcrWorker(language = state.ocrLanguage) {
  const lang = language || 'eng';
  if (state.ocrWorkerPromise && state.ocrWorkerLanguage === lang) {
    return state.ocrWorkerPromise;
  }
  if (state.ocrWorkerLanguage && state.ocrWorkerLanguage !== lang) {
    stopOcrWorker();
  }
  state.ocrLanguage = lang;
  if (!window.Tesseract || typeof window.Tesseract.createWorker !== 'function') {
    console.error('Tesseract.js did not load. OCR is unavailable; text will use default size.');
    return Promise.resolve(null);
  }

  const generation = state.ocrWorkerGeneration;
  const base = document.baseURI;
  const bundled = BUNDLED_OCR_LANGUAGES.has(lang);
  const options = {
    workerPath: new URL('./vendor/tesseract/worker.min.js', base).href,
    corePath: new URL('./vendor/tesseract/', base).href,
    langPath: bundled
      ? new URL('./vendor/tesseract/lang', base).href
      : 'https://tessdata.projectnaptha.com/4.0.0_fast',
    workerBlobURL: false,
  };
  state.ocrWorkerLanguage = lang;
  const initialization = Promise.resolve()
    .then(() => window.Tesseract.createWorker(lang, 1, options))
    .then(async (worker) => {
      if (generation !== state.ocrWorkerGeneration) {
        await worker.terminate();
        return null;
      }
      state.ocrWorker = worker;
      return worker;
    })
    .catch((error) => {
      if (generation === state.ocrWorkerGeneration) {
        state.ocrWorkerPromise = null;
        state.ocrWorkerLanguage = null;
      }
      console.error('Unable to initialize the document OCR worker.', error);
      showToast('OCR language could not load. Check your connection or pick a bundled language.', {
        type: 'error',
      });
      return null;
    });
  state.ocrWorkerPromise = initialization;
  return initialization;
}

/**
 * Initialize transliteration for text annotation boxes based on the selected OCR language.
 * This function sets up real-time phonetic conversion so that when a user types
 * with a standard English keyboard, the input is automatically converted to the
 * selected language's native script.
 * @param {string} language - The Tesseract language code (eng, hi, ar, bn, ta, te, ur, ru, zh, es, fr, de, it, pt)
 */
function initTransliterationForLanguage(language) {
  // Find all annotation text elements and text input elements in the document
  const annotationTexts = els.canvasContainer?.querySelectorAll?.('.annotation-text') || [];
  const annotElements = els.canvasContainer?.querySelectorAll?.('.annotation') || [];
  
  // Apply language direction and font to all annotation elements
  annotElements.forEach((annEl) => {
    applyLanguageStyle(annEl, language);
  });
  
  // Initialize transliteration on annotation text elements
  annotationTexts.forEach((textEl) => {
    initTransliteration(textEl, language);
    applyLanguageStyle(textEl, language);
  });
  
  // Also initialize on any contenteditable elements in the workspace
  const contentEdibles = document.querySelectorAll('.annotation-text, .doc-object, .pdf-page-wrapper');
  contentEdibles.forEach((el) => {
    if (el.contentEditable) {
      initTransliteration(el, language);
      applyLanguageStyle(el, language);
    }
  });
  
  // Store the current language for reference
  state.ocrLanguage = language;
}

// ---------------------------------------------------------------------------
// Upload event wiring
// ---------------------------------------------------------------------------

els.uploadZone.addEventListener('click', () => els.fileInput.click());
els.uploadZone.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    els.fileInput.click();
  }
});
els.fileInput.addEventListener('change', (event) => {
  loadDocument(event.target.files[0]);
  event.target.value = '';
});
['dragenter', 'dragover'].forEach((eventName) => {
  els.uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.uploadZone.classList.add('is-dragging');
  });
});
['dragleave', 'drop'].forEach((eventName) => {
  els.uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    els.uploadZone.classList.remove('is-dragging');
  });
});
els.uploadZone.addEventListener('drop', (event) => loadDocument(event.dataTransfer.files[0]));
els.backToUpload.addEventListener('click', () => resetWorkspace());

if (els.ocrLanguage) {
  els.ocrLanguage.addEventListener('change', async (event) => {
    let language = event.target.value || 'eng';
    // Map the selected value to the Tesseract language code using OCR_LANGUAGE_MAP
    if (OCR_LANGUAGE_MAP[language]) {
      language = OCR_LANGUAGE_MAP[language];
    }
    stopOcrWorker();
    state.ocrLanguage = language;
    state.ocrWorkerPromise = null;
    const worker = await initializeOcrWorker(language);
    if (worker) {
      const rawLabel = event.target.options[event.target.selectedIndex]?.textContent || language;
      const label = rawLabel.replace(/^OCR:\s*/i, '').replace(/\s*\(.*\)\s*$/, '').trim() || language;
      showToast(`OCR language set to ${label}.`, { duration: 1800 });
    }
    // Initialize transliteration for text annotation boxes with the selected language
    initTransliterationForLanguage(language);
  });
}