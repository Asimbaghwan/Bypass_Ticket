/** Cached references to the static elements in index.html. */
const byId = (id) => document.getElementById(id);

export const els = {
  // Login screen
  loginScreen: byId('loginScreen'),
  buttonDiv: byId('buttonDiv'),
  googleSignInTrigger: byId('googleSignInTrigger'),
  googleHelp: byId('googleHelp'),
  nativeGoogleButton: byId('nativeGoogleSignIn'),
  demoLoginBtn: byId('demoLoginBtn'),
  authMessage: byId('authMessage'),

  // Editor chrome
  editorScreen: byId('editorScreen'),
  userAvatar: byId('userAvatar'),
  signOut: byId('signOut'),
  backToUpload: byId('backToUpload'),
  exportPdf: byId('exportPdf'),
  exportMenu: byId('exportMenu'),
  offlineBadge: byId('offlineBadge'),
  autosaveStatus: byId('autosaveStatus'),
  themeToggle: byId('themeToggle'),
  installLoginRow: byId('installLoginRow'),
  installLoginBtn: byId('installLoginBtn'),
  installNavBtn: byId('installNavBtn'),
  installModal: byId('installModal'),
  installStatus: byId('installStatus'),
  installAppBtn: byId('installAppBtn'),
  helpBtn: byId('helpBtn'),
  quickHelp: byId('quickHelp'),
  projectsBtn: byId('projectsBtn'),
  batchBtn: byId('batchBtn'),
  signatureBtn: byId('signatureBtn'),
  presetsBtn: byId('presetsBtn'),
  smartBtn: byId('smartBtn'),
  objectsPanelBtn: byId('objectsPanelBtn'),
  pagesPanelBtn: byId('pagesPanelBtn'),

  // Upload + document workspace
  uploadZone: byId('uploadZone'),
  fileInput: byId('fileInput'),
  fileError: byId('fileError'),
  documentWorkspace: byId('documentWorkspace'),
  fileName: byId('fileName'),
  pageScroll: byId('pageScroll'),
  pageZoomViewport: byId('pageZoomViewport'),
  pdfExportPage: byId('pdf-export-page'),
  canvasContainer: byId('pdf-canvas-container'),
  zoomOut: byId('zoomOut'),
  zoomIn: byId('zoomIn'),
  zoomPercent: byId('zoomPercent'),
  ocrLanguage: byId('ocrLanguage'),

  // Page navigation
  pageNav: byId('pageNav'),
  pagePrev: byId('pagePrev'),
  pageNext: byId('pageNext'),
  pageInput: byId('pageInput'),
  pageCount: byId('pageCount'),

  // Annotation toolbar
  annotationToolbar: byId('annotationToolbar'),
  toolHint: byId('toolHint'),
  fontName: byId('fontName'),
  fontSize: byId('fontSize'),
  textColor: byId('textColor'),
  boldText: byId('boldText'),
  shapeColor: byId('shapeColor'),
  strokeWidth: byId('strokeWidth'),
  undoBtn: byId('undoBtn'),
  redoBtn: byId('redoBtn'),
  copyBtn: byId('copyBtn'),
  pasteBtn: byId('pasteBtn'),
  duplicateBtn: byId('duplicateBtn'),
  deleteAnnotation: byId('deleteAnnotation'),

  // Side panels
  panelOverlay: byId('panelOverlay'),
  objectsPanel: byId('objectsPanel'),
  objectsList: byId('objectsList'),
  objectsEmpty: byId('objectsEmpty'),
  objectsClose: byId('objectsClose'),
  pagesPanel: byId('pagesPanel'),
  pagesList: byId('pagesList'),
  pagesClose: byId('pagesClose'),

  // Projects modal
  projectsModal: byId('projectsModal'),
  projectsList: byId('projectsList'),
  projectsEmpty: byId('projectsEmpty'),
  saveProjectBtn: byId('saveProjectBtn'),
  saveProjectFileBtn: byId('saveProjectFileBtn'),
  openProjectFileBtn: byId('openProjectFileBtn'),
  projectFileInput: byId('projectFileInput'),

  // Signature modal
  signatureModal: byId('signatureModal'),
  signatureCanvas: byId('signatureCanvas'),
  signatureColor: byId('signatureColor'),
  signatureWidth: byId('signatureWidth'),
  signatureClear: byId('signatureClear'),
  signatureAdd: byId('signatureAdd'),
  signatureFileInput: byId('signatureFileInput'),

  // Presets modal
  presetsModal: byId('presetsModal'),
  presetsList: byId('presetsList'),
  presetText: byId('presetText'),
  presetColor: byId('presetColor'),
  presetAddBtn: byId('presetAddBtn'),
  presetSaveSelected: byId('presetSaveSelected'),

  // Smart document modal
  smartModal: byId('smartModal'),
  smartStatus: byId('smartStatus'),
  smartBody: byId('smartBody'),
  smartScanBtn: byId('smartScanBtn'),
  smartInsertBtn: byId('smartInsertBtn'),

  // Batch modal
  batchModal: byId('batchModal'),
  batchDrop: byId('batchDrop'),
  batchPickBtn: byId('batchPickBtn'),
  batchInput: byId('batchInput'),
  batchList: byId('batchList'),
  batchCount: byId('batchCount'),
  batchFormat: byId('batchFormat'),
  batchCombine: byId('batchCombine'),
  batchStart: byId('batchStart'),
  batchClear: byId('batchClear'),
  batchStatus: byId('batchStatus'),
  batchResults: byId('batchResults'),

  // Help modal
  helpModal: byId('helpModal'),
};
