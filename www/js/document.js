import { PDF_PAGE_WIDTH } from './config.js';
import { els } from './dom.js';
import { pdfTextLayouts, state } from './state.js';
import { refreshZoomLayout, resetZoom } from './zoom.js';

let onDocumentCleared = null;

/** Register a callback that runs whenever the current document is cleared. */
export function setOnDocumentCleared(callback) {
  onDocumentCleared = callback;
}

export function setFileError(message) {
  els.fileError.textContent = message;
  els.fileError.classList.toggle('hidden', !message);
}

function stopOcrWorker() {
  state.ocrWorkerGeneration += 1;
  const previousOcrWorker = state.ocrWorker;
  state.ocrWorker = null;
  state.ocrWorkerPromise = null;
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
  if (typeof onDocumentCleared === 'function') onDocumentCleared();
  els.exportPdf.disabled = true;
  els.annotationToolbar.classList.add('hidden');
  els.backToUpload.classList.add('hidden');
  els.documentWorkspace.classList.add('hidden');
  resetZoom();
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
  refreshZoomLayout();
}

function createPageWrapper(pageNumber, width, height, { isPdf = false } = {}) {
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
  els.canvasContainer.appendChild(pageWrapper);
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

export function initializeOcrWorker() {
  if (state.ocrWorkerPromise) return state.ocrWorkerPromise;
  if (!window.Tesseract || typeof window.Tesseract.createWorker !== 'function') {
    console.error('Tesseract.js did not load. Annotations will use the default font size.');
    return Promise.resolve(null);
  }

  const generation = state.ocrWorkerGeneration;
  const initialization = Promise.resolve()
    .then(() => window.Tesseract.createWorker('eng', 1))
    .then(async (worker) => {
      if (generation !== state.ocrWorkerGeneration) {
        await worker.terminate();
        return null;
      }
      state.ocrWorker = worker;
      return worker;
    })
    .catch((error) => {
      if (generation === state.ocrWorkerGeneration) state.ocrWorkerPromise = null;
      console.error('Unable to initialize the document OCR worker.', error);
      return null;
    });
  state.ocrWorkerPromise = initialization;
  return initialization;
}

export async function loadDocument(file) {
  if (!file) return;
  const extension = file.name.split('.').pop().toLowerCase();
  const isPdf = file.type === 'application/pdf' || extension === 'pdf';
  const isImage =
    file.type === 'image/png' ||
    file.type === 'image/jpeg' ||
    ['png', 'jpg', 'jpeg'].includes(extension);
  if (!isPdf && !isImage) {
    setFileError('Choose a PDF, PNG, or JPG file to begin.');
    return;
  }

  clearDocument();
  setFileError('Loading your document…');
  try {
    if (isPdf) {
      if (!window.pdfjsLib) {
        throw new Error('The PDF renderer did not load. Check your connection and try again.');
      }
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      els.canvasContainer.replaceChildren();
      try {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          const originalViewport = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({
            scale: PDF_PAGE_WIDTH / originalViewport.width,
          });
          const textContent = await page.getTextContent();
          const { pageWrapper, source: pageCanvas } = createPageWrapper(
            pageNumber,
            viewport.width,
            viewport.height,
            { isPdf: true },
          );
          pdfTextLayouts.set(pageWrapper, {
            items: textContent.items,
            styles: textContent.styles,
            pageHeight: originalViewport.height,
            scale: viewport.width / originalViewport.width,
          });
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
        }
      } finally {
        await pdf.destroy();
      }
    } else {
      state.imageObjectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = state.imageObjectUrl;
      await image.decode();
      const { pageWrapper, source: pageImage } = createPageWrapper(
        1,
        image.naturalWidth,
        image.naturalHeight,
      );
      pageImage.src = state.imageObjectUrl;
      pageWrapper.dataset.rendered = 'true';
    }
    showDocument(file);
    initializeOcrWorker();
  } catch (error) {
    console.error('Unable to load the selected document.', error);
    clearDocument();
    setFileError(error.message || 'This file could not be opened. Try another PDF, PNG, or JPG.');
    els.uploadZone.classList.remove('hidden');
  }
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
