/** Shared mutable state used across modules. */
function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const state = {
  activeAnnotation: null,
  selectedObjects: new Set(),
  imageObjectUrl: null,
  ocrWorker: null,
  ocrWorkerPromise: null,
  ocrWorkerLanguage: null,
  ocrWorkerGeneration: 0,
  nativeGoogleAuth: null,
  zoom: 1,
  tool: 'text',
  shapeColor: '#dc2626',
  strokeWidth: 3,
  currentPageNumber: 1,
  documentId: null,
  currentFile: null,
  documentName: '',
  documentType: '',
  clipboard: null,
  isRestoring: false,
  ocrLanguage: 'eng',
  exportExtras: { pageNumbers: false, watermark: '', headerFooter: 'none' },
  pageSizePreset: 'a4-portrait',
  batchFiles: [],
  projectCreatedAt: null,
  signatureColor: '#172033',
  signatureWidth: 3,
  newId: createId,
};

/** Per-page PDF text layout (used to snap annotations to existing PDF words). */
export const pdfTextLayouts = new WeakMap();
