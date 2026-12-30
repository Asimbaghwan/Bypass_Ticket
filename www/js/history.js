import { emit, on } from './bus.js';
import { els } from './dom.js';
import { anyModalOpen } from './modal.js';
import { restoreAllObjects, serializeAllObjects } from './objects.js';
import { state } from './state.js';
import { showToast } from './toast.js';

const MAX_HISTORY = 60;
let past = [];
let future = [];
let current = null;
let debounceTimer = 0;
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

function updateHistoryButtons() {
  if (els.undoBtn) els.undoBtn.disabled = past.length === 0;
  if (els.redoBtn) els.redoBtn.disabled = future.length === 0;
}

export function commitHistory() {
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
    updateHistoryButtons();
    return;
  }
  if (snapshot === current) {
    updateHistoryButtons();
    return;
  }
  past.push(current);
  if (past.length > MAX_HISTORY) past.shift();
  current = snapshot;
  future = [];
  updateHistoryButtons();
}

export function resetHistory() {
  window.clearTimeout(debounceTimer);
  debounceTimer = 0;
  past = [];
  future = [];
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
    commitHistory();
  }
  if (!past.length) {
    showToast('Nothing to undo.', { duration: 1300 });
    return false;
  }
  if (current !== null) future.push(current);
  current = past.pop();
  applySnapshot(current);
  updateHistoryButtons();
  showToast('Undone.', { duration: 1000 });
  return true;
}

export function redo() {
  if (debounceTimer) {
    window.clearTimeout(debounceTimer);
    debounceTimer = 0;
    commitHistory();
  }
  if (!future.length) {
    showToast('Nothing to redo.', { duration: 1300 });
    return false;
  }
  if (current !== null) past.push(current);
  current = future.pop();
  applySnapshot(current);
  updateHistoryButtons();
  showToast('Redone.', { duration: 1000 });
  return true;
}

on('doc:changed', ({ mode = 'commit' } = {}) => {
  if (restoring || state.isRestoring) return;
  if (mode === 'debounce') {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      debounceTimer = 0;
      commitHistory();
    }, 550);
  } else if (mode === 'none') {
    // explicitly ignored (external restores emit doc:loaded instead)
  } else {
    commitHistory();
  }
});

on('doc:loaded', resetHistory);
on('doc:cleared', () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = 0;
  past = [];
  future = [];
  current = null;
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
