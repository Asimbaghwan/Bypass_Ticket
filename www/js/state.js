/** Shared mutable state used across modules. */
export const state = {
  activeAnnotation: null,
  imageObjectUrl: null,
  ocrWorker: null,
  ocrWorkerPromise: null,
  ocrWorkerGeneration: 0,
  nativeGoogleAuth: null,
};

/** Per-page PDF text layout (used to snap annotations to existing PDF words). */
export const pdfTextLayouts = new WeakMap();
