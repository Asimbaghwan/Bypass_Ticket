/** Cached references to the static elements in index.html. */
export const els = {
  // Login screen
  loginScreen: document.getElementById('loginScreen'),
  buttonDiv: document.getElementById('buttonDiv'),
  nativeGoogleButton: document.getElementById('nativeGoogleSignIn'),
  authMessage: document.getElementById('authMessage'),

  // Editor chrome
  editorScreen: document.getElementById('editorScreen'),
  userAvatar: document.getElementById('userAvatar'),
  signOut: document.getElementById('signOut'),
  backToUpload: document.getElementById('backToUpload'),
  exportPdf: document.getElementById('exportPdf'),

  // Upload + document workspace
  uploadZone: document.getElementById('uploadZone'),
  fileInput: document.getElementById('fileInput'),
  fileError: document.getElementById('fileError'),
  documentWorkspace: document.getElementById('documentWorkspace'),
  fileName: document.getElementById('fileName'),
  pageScroll: document.getElementById('pageScroll'),
  pageZoomViewport: document.getElementById('pageZoomViewport'),
  pdfExportPage: document.getElementById('pdf-export-page'),
  canvasContainer: document.getElementById('pdf-canvas-container'),
  zoomOut: document.getElementById('zoomOut'),
  zoomIn: document.getElementById('zoomIn'),
  zoomPercent: document.getElementById('zoomPercent'),

  // Annotation toolbar
  annotationToolbar: document.getElementById('annotationToolbar'),
  fontName: document.getElementById('fontName'),
  fontSize: document.getElementById('fontSize'),
  textColor: document.getElementById('textColor'),
  boldText: document.getElementById('boldText'),
  deleteAnnotation: document.getElementById('deleteAnnotation'),
};
