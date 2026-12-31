import { dismissBanner, showBanner } from './banners.js';
import { emit } from './bus.js';
import { PDF_PAGE_WIDTH } from './config.js';
import { els } from './dom.js';
import { pdfTextLayouts, state } from './state.js';
import { showToast } from './toast.js';
import { refreshZoomLayout, resetZoom } from './zoom.js';

const BUNDLED_OCR_LANGUAGES = new Set(['eng', 'hin']);
const OCR_PACK_CACHE = 'bypass-ocr-packs-v1';
const OCR_PACK_BASE = 'https://tessdata.projectnaptha.com/4.0.0_fast';
const OCR_LANGUAGE_LABELS = {
  eng: 'English',
  hin: 'Hindi',
  spa: 'Spanish',
  fra: 'French',
  deu: 'German',
  por: 'Portuguese',
  ita: 'Italian',
  rus: 'Russian',
  ara: 'Arabic',
  ben: 'Bengali',
  tam: 'Tamil',
  tel: 'Telugu',
  urd: 'Urdu',
  chi_sim: 'Chinese (Simplified)',
};
const OCR_PACK_BANNER_ID = 'ocr-pack';
const NO_TEXT_BANNER_ID = 'no-embedded-text';
let onDocumentCleared = null;

function ocrLanguageLabel(language) {
  return OCR_LANGUAGE_LABELS[language] || String(language || 'English').toUpperCase();
}

/** True when the language is bundled or its downloaded pack is cached offline. */
export async function isOcrPackCached(language) {
  const lang = language || 'eng';
  if (BUNDLED_OCR_LANGUAGES.has(lang)) return true;
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(OCR_PACK_CACHE);
    const keys = await cache.keys();
    return keys.some((request) => request.url.includes(`/${lang}.traineddata`));
  } catch {
    return false;
  }
}

/** Update OCR <option> labels with offline availability / one-time download hints. */
export async function refreshOcrPackIndicators() {
  if (!els.ocrLanguage) return;
  const options = Array.from(els.ocrLanguage.options);
  await Promise.all(
    options.map(async (option) => {
      const lang = option.value;
      if (!lang) return;
      if (!option.dataset.baseLabel) {
        option.dataset.baseLabel = option.textContent
          .replace(/\s*\((?:offline|cached offline|downloads once|download needed)[^)]*\)\s*$/i, '')
          .trim();
      }
      const bundled = BUNDLED_OCR_LANGUAGES.has(lang);
      const cached = bundled || (await isOcrPackCached(lang));
      const suffix = bundled ? 'offline' : cached ? 'cached offline' : 'downloads once';
      option.textContent = `${option.dataset.baseLabel} (${suffix})`;
    }),
  );
}

function documentHasEmbeddedText() {
  return getPageWrappers().some((wrapper) => {
    const layout = pdfTextLayouts.get(wrapper);
    return Boolean(
      layout &&
        Array.isArray(layout.items) &&
        layout.items.some((item) => item && typeof item.str === 'string' && item.str.trim()),
    );
  });
}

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
  if (els.toolDock) els.toolDock.classList.add('hidden');
  if (els.viewBar) els.viewBar.classList.add('hidden');
  if (els.editorScreen) els.editorScreen.classList.remove('has-document');
  els.backToUpload.classList.add('hidden');
  els.documentWorkspace.classList.add('hidden');
  if (els.exportMenu) els.exportMenu.classList.add('hidden');
  dismissBanner(OCR_PACK_BANNER_ID);
  dismissBanner(NO_TEXT_BANNER_ID);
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
  if (els.toolDock) els.toolDock.classList.remove('hidden');
  if (els.viewBar) els.viewBar.classList.remove('hidden');
  if (els.editorScreen) els.editorScreen.classList.add('has-document');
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
  const stage = document.createElement('div');
  stage.className = 'page-stage';
  stage.append(source, annotationLayer);
  pageWrapper.dataset.baseAspect = String(width / height);
  pageWrapper.dataset.rotation = '0';
  pageWrapper.appendChild(stage);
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
  const isPdf = file.type === 'application/pdf' || extension === 'pdf';
  const isImage =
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
        const viewport = page.getViewport({
          scale: PDF_PAGE_WIDTH / originalViewport.width,
        });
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
        /* ignore */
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
    if (result.isPdf && !documentHasEmbeddedText()) {
      const label = ocrLanguageLabel(state.ocrLanguage);
      showBanner({
        id: NO_TEXT_BANNER_ID,
        tone: 'info',
        duration: 10000,
        message: 'No embedded text in this PDF — switched to OCR',
        detail: `Click a word to match its size and position${label ? ` using ${label} OCR` : ''}. Smart fields can scan pages for invoice data.`,
        actions: [
          {
            label: 'Open Smart fields',
            primary: true,
            onClick: () => {
              if (els.smartBtn) els.smartBtn.click();
            },
          },
        ],
      });
    }
    return true;
  } catch (error) {
    console.error('Unable to load the selected document.', error);
    clearDocument();
    setFileError(error.message || 'This file could not be opened. Try another PDF, PNG, or JPG.');
    els.uploadZone.classList.remove('hidden');
    return false;
  }
}

export function initializeOcrWorker(language = state.ocrLanguage, { announce = false } = {}) {
  const lang = language || 'eng';
  if (state.ocrWorkerPromise && state.ocrWorkerLanguage === lang) {
    return state.ocrWorkerPromise;
  }
  if (state.ocrWorkerLanguage && state.ocrWorkerLanguage !== lang) {
    stopOcrWorker();
  }
  state.ocrLanguage = lang;
  const bundled = BUNDLED_OCR_LANGUAGES.has(lang);
  if (!window.Tesseract || typeof window.Tesseract.createWorker !== 'function') {
    console.error('Tesseract.js did not load. OCR is unavailable; text will use default size.');
    return Promise.resolve(null);
  }

  const generation = state.ocrWorkerGeneration;
  const base = document.baseURI;
  const label = ocrLanguageLabel(lang);
  const options = {
    workerPath: new URL('./vendor/tesseract/worker.min.js', base).href,
    corePath: new URL('./vendor/tesseract/', base).href,
    langPath: bundled ? new URL('./vendor/tesseract/lang', base).href : OCR_PACK_BASE,
    workerBlobURL: false,
  };
  state.ocrWorkerLanguage = lang;
  const initialization = Promise.resolve()
    .then(async () => {
      const cached = bundled || (await isOcrPackCached(lang));
      if (!bundled || announce) {
        showBanner({
          id: OCR_PACK_BANNER_ID,
          tone: 'progress',
          sticky: true,
          dismissible: false,
          message: bundled
            ? `Loading bundled OCR pack: ${label}…`
            : cached
              ? `Loading cached OCR language pack: ${label}…`
              : `Downloading OCR language pack: ${label}…`,
          detail: bundled
            ? 'Stored on this device and ready offline.'
            : cached
              ? 'Saved on this device — works offline from now on.'
              : 'One-time download · cached for offline use once it finishes.',
          progress: bundled || cached ? undefined : null,
        });
      }
      if (!window.Tesseract || typeof window.Tesseract.createWorker !== 'function') {
        throw new Error('Tesseract.js did not load.');
      }
      return window.Tesseract.createWorker(lang, 1, options);
    })
    .then(async (worker) => {
      if (generation !== state.ocrWorkerGeneration) {
        await worker.terminate();
        return null;
      }
      state.ocrWorker = worker;
      if (state.ocrWorkerLanguage === lang) dismissBanner(OCR_PACK_BANNER_ID);
      refreshOcrPackIndicators().catch(() => {});
      return worker;
    })
    .catch((error) => {
      if (generation === state.ocrWorkerGeneration) {
        state.ocrWorkerPromise = null;
        state.ocrWorkerLanguage = null;
      }
      dismissBanner(OCR_PACK_BANNER_ID);
      console.error('Unable to initialize the document OCR worker.', error);
      showBanner({
        id: 'ocr-pack-error',
        tone: 'error',
        duration: 9000,
        message: `OCR language pack${label ? ` for ${label}` : ''} could not load`,
        detail: 'Check your connection or pick English/Hindi, which are bundled for offline use.',
        actions: [
          {
            label: 'Use English',
            primary: true,
            onClick: () => {
              if (!els.ocrLanguage) return;
              els.ocrLanguage.value = 'eng';
              els.ocrLanguage.dispatchEvent(new Event('change', { bubbles: true }));
            },
          },
        ],
      });
      return null;
    });
  state.ocrWorkerPromise = initialization;
  return initialization;
}

function syncTransliterationLanguage(language) {
  const engine = typeof window !== 'undefined' ? window.BypassTransliteration : null;
  if (!engine || !els.canvasContainer) return;
  els.canvasContainer.querySelectorAll('.annotation').forEach((annotation) => {
    const text = annotation.querySelector('.annotation-text');
    if (!text) return;
    engine.applyLanguageStyle(annotation, language);
    engine.applyLanguageStyle(text, language);
    engine.initTransliteration(text, language);
  });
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
    const language = event.target.value || 'eng';
    stopOcrWorker();
    state.ocrLanguage = language;
    syncTransliterationLanguage(language);
    state.ocrWorkerPromise = null;
    const worker = await initializeOcrWorker(language, { announce: true });
    if (worker) {
      const rawLabel = event.target.options[event.target.selectedIndex]?.textContent || language;
      const label = rawLabel.replace(/^OCR:\s*/i, '').replace(/\s*\(.*\)\s*$/, '').trim() || language;
      showToast(`OCR language set to ${label}.`, { duration: 1800 });
    }
    refreshOcrPackIndicators().catch(() => {});
  });
}

refreshOcrPackIndicators().catch(() => {});
