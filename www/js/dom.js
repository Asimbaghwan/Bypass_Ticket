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
  ocrManagerBtn: byId('ocrManagerBtn'),

  // Page navigation
  pageNav: byId('pageNav'),
  pagePrev: byId('pagePrev'),
  pageNext: byId('pageNext'),
  pageInput: byId('pageInput'),
  pageCount: byId('pageCount'),

  // Floating view pill + tool dock
  viewBar: byId('viewBar'),
  zoomFit: byId('zoomFit'),
  toolDock: byId('toolDock'),
  annotationToolbar: byId('annotationToolbar'),
  toolHint: byId('toolHint'),

  // Contextual properties bar (visible only while something is selected)
  propertiesBar: byId('propertiesBar'),
  propTextGroup: byId('propTextGroup'),
  propShapeGroup: byId('propShapeGroup'),
  propsTitle: byId('propsTitle'),
  fontName: byId('fontName'),
  fontSize: byId('fontSize'),
  textColor: byId('textColor'),
  textBgColor: byId('textBgColor'),
  textBorderToggle: byId('textBorderToggle'),
  textBorderColor: byId('textBorderColor'),
  textDirLtr: byId('textDirLtr'),
  textDirRtl: byId('textDirRtl'),
  boldText: byId('boldText'),
  shapeColor: byId('shapeColor'),
  strokeWidth: byId('strokeWidth'),
  shapesBtn: byId('shapesBtn'),
  shapesMenu: byId('shapesMenu'),

  // Tool strip action buttons
  undoBtn: byId('undoBtn'),
  redoBtn: byId('redoBtn'),
  copyBtn: byId('copyBtn'),
  pasteBtn: byId('pasteBtn'),
  duplicateBtn: byId('duplicateBtn'),
  deleteAnnotation: byId('deleteAnnotation'),

  // Side drawer
  panelOverlay: byId('panelOverlay'),
  sideDrawer: byId('sideDrawer'),
  objectsPanel: byId('objectsPanel'),
  objectsList: byId('objectsList'),
  objectsEmpty: byId('objectsEmpty'),
  objectsClose: byId('objectsClose'),
  pagesPanel: byId('pagesPanel'),
  pagesList: byId('pagesList'),
  pagesClose: byId('pagesClose'),
  addBlankPageBtn: byId('addBlankPageBtn'),
  mergePdfBtn: byId('mergePdfBtn'),
  mergeInput: byId('mergeInput'),
  extractFrom: byId('extractFrom'),
  extractTo: byId('extractTo'),
  extractPagesBtn: byId('extractPagesBtn'),
  extraPageNumbers: byId('extraPageNumbers'),
  extraWatermarkText: byId('extraWatermarkText'),
  extraHeaderFooter: byId('extraHeaderFooter'),
  langSelect: byId('langSelect'),

  // Floating feedback helpers
  phoneticChip: byId('phoneticChip'),
  selectionMiniBar: byId('selectionMiniBar'),
  miniDuplicate: byId('miniDuplicate'),
  miniDelete: byId('miniDelete'),
  bannerStack: byId('bannerStack'),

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

  // OCR language pack manager
  ocrPacksModal: byId('ocrPacksModal'),
  ocrPackSearch: byId('ocrPackSearch'),
  ocrPackList: byId('ocrPackList'),
  ocrPackCustomInput: byId('ocrPackCustomInput'),
  ocrPackCustomAdd: byId('ocrPackCustomAdd'),
  ocrPackStorage: byId('ocrPackStorage'),
};
