import { emit, on } from './bus.js';
import { els } from './dom.js';
import { anyModalOpen } from './modal.js';
import { restoreAllObjects, serializeAllObjects } from './objects.js';
import { state } from './state.js';
import { showToast } from './toast.js';

const MAX_HISTORY = 60;

const ACTION_NAMES = {
  'add text': 'Add Text',
  'text edit': 'Text Edit',
  move: 'Move',
  delete: 'Delete',
  insert: 'Insert',
  'word match': 'Match Word',
  font: 'Font Change',
  'font size': 'Font Size',
  color: 'Text Color',
  background: 'Background',
  border: 'Border',
  'border color': 'Border Color',
  direction: 'Text Direction',
  bold: 'Bold',
  'shape color': 'Shape Color',
  'stroke width': 'Stroke Width',
  'add shape': 'Add Shape',
  resize: 'Resize',
  paste: 'Paste',
  duplicate: 'Duplicate',
  cleanup: 'Clean Up',
  'smart fields': 'Insert Smart Fields',
  'import project': 'Import Project',
  edit: 'Edit',
};

function friendlyAction(label) {
  const key = String(label || '').trim().toLowerCase();
  if (!key) return '';
  if (ACTION_NAMES[key]) return ACTION_NAMES[key];
  return key.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

let past = [];
let future = [];
let pastLabels = [];
let futureLabels = [];
let current = null;
let currentLabel = '';
let debounceTimer = 0;
let debouncedLabel = 'edit';
let restoring = false;

function hasDocument() {
  return Boolean(els.canvasContainer && els.canvasContainer.querySelector('.pdf-page-wrapper'));
}

function takeSnapshot() {
  if (!hasDocument()) return null;
  try {
    return JSON.stringify(serializeAllObjects());
  } catch (error) {
    console.error('Unable to snapshot the document for history.', error);
    return null;
  }
}

function setTip(button, label) {
  if (!button) return;
  button.dataset.tip = label;
  button.setAttribute('aria-label', label);
}

function updateHistoryButtons() {
  const undoAction = friendlyAction(currentLabel);
  const redoAction = friendlyAction(futureLabels[futureLabels.length - 1] || '');
  if (els.undoBtn) {
    els.undoBtn.disabled = past.length === 0;
    setTip(els.undoBtn, past.length && undoAction ? `Undo ${undoAction}` : 'Undo');
  }
  if (els.redoBtn) {
    els.redoBtn.disabled = future.length === 0;
    setTip(els.redoBtn, future.length && redoAction ? `Redo ${redoAction}` : 'Redo');
  }
}

export function commitHistory(actionLabel = 'edit') {
  if (restoring || state.isRestoring) return;
  window.clearTimeout(debounceTimer);
  debounceTimer = 0;
  const snapshot = takeSnapshot();
  if (snapshot === null) {
    updateHistoryButtons();
    return;
  }
  if (current === null) {
    current = snapshot;
    currentLabel = '';
    updateHistoryButtons();
    return;
  }
  if (snapshot === current) {
    updateHistoryButtons();
    return;
  }
  past.push(current);
  pastLabels.push(currentLabel);
  if (past.length > MAX_HISTORY) {
    past.shift();
    pastLabels.shift();
  }
  current = snapshot;
  currentLabel = actionLabel || 'edit';
  future = [];
  futureLabels = [];
  updateHistoryButtons();
}

export function resetHistory() {
  window.clearTimeout(debounceTimer);
  debounceTimer = 0;
  past = [];
  future = [];
  pastLabels = [];
  futureLabels = [];
  currentLabel = '';
  current = takeSnapshot();
  updateHistoryButtons();
}

function applySnapshot(snapshot) {
  if (snapshot === null) return;
  restoring = true;
  try {
    restoreAllObjects(JSON.parse(snapshot));
    // Let panels and autosave refresh; the history listener ignores this event.
    emit('doc:changed', { mode: 'commit', label: 'history' });
  } catch (error) {
    console.error('Unable to restore history snapshot.', error);
    showToast('Could not restore that step.', { type: 'error' });
  } finally {
    restoring = false;
  }
  emit('objects:restored');
}

export function undo() {
  if (debounceTimer) {
    window.clearTimeout(debounceTimer);
    debounceTimer = 0;
    commitHistory(debouncedLabel);
  }
  if (!past.length) {
    showToast('Nothing to undo.', { duration: 1300 });
    return false;
  }
  const undoneName = friendlyAction(currentLabel);
  if (current !== null) {
    future.push(current);
    futureLabels.push(currentLabel);
  }
  current = past.pop();
  currentLabel = pastLabels.pop() || '';
  applySnapshot(current);
  updateHistoryButtons();
  showToast(undoneName ? `Undone: ${undoneName}` : 'Undone.', { duration: 1200 });
  return true;
}

export function redo() {
  if (debounceTimer) {
    window.clearTimeout(debounceTimer);
    debounceTimer = 0;
    commitHistory(debouncedLabel);
  }
  if (!future.length) {
    showToast('Nothing to redo.', { duration: 1300 });
    return false;
  }
  if (current !== null) {
    past.push(current);
    pastLabels.push(currentLabel);
  }
  current = future.pop();
  currentLabel = futureLabels.pop() || '';
  applySnapshot(current);
  updateHistoryButtons();
  const redoneName = friendlyAction(currentLabel);
  showToast(redoneName ? `Redone: ${redoneName}` : 'Redone.', { duration: 1200 });
  return true;
}

on('doc:changed', ({ mode = 'commit', label = '' } = {}) => {
  if (restoring || state.isRestoring) return;
  const action = label || 'edit';
  if (mode === 'debounce') {
    window.clearTimeout(debounceTimer);
    debouncedLabel = action;
    debounceTimer = window.setTimeout(() => {
      debounceTimer = 0;
      commitHistory(debouncedLabel);
    }, 550);
  } else if (mode === 'none') {
    // explicitly ignored (external restores emit doc:loaded instead)
  } else {
    commitHistory(action);
  }
});

on('doc:loaded', resetHistory);
on('doc:cleared', () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = 0;
  past = [];
  future = [];
  pastLabels = [];
  futureLabels = [];
  current = null;
  currentLabel = '';
  updateHistoryButtons();
});

window.addEventListener('bypass:undo', () => undo());
window.addEventListener('bypass:redo', () => redo());

document.addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey) || anyModalOpen()) return;
  const target = event.target;
  if (
    target &&
    target.closest &&
    target.closest('input, select, textarea, [contenteditable="true"]')
  ) {
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'z') {
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
  } else if (key === 'y') {
    event.preventDefault();
    redo();
  }
});

updateHistoryButtons();
