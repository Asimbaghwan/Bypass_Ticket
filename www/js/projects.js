import { emit, notifyDocChanged, on } from './bus.js';
import { getDocumentSource, loadDocument } from './document.js';
import { els } from './dom.js';
import { resetHistory } from './history.js';
import { restoreAllObjects, serializeAllObjects } from './objects.js';
import { ensureOcrOption } from './ocrpacks.js';
import { restorePagePlan, serializePagePlan } from './pageops.js';
import { closeSidePanels, onDrawerTabOpen } from './panels.js';
import { state } from './state.js';
import { showToast } from './toast.js';

const DB_NAME = 'bypass-studio';
const DB_VERSION = 1;
const STORE = 'projects';
const MAX_RECENT = 12;
const MAX_AUTOSAVE_BYTES = 60 * 1024 * 1024;

let dbPromise = null;
let activeProjectId = null;
let autosaveTimer = 0;
let saving = false;
let pendingAutosave = false;
let persistRequested = false;

async function requestPersistentStorage() {
  if (persistRequested) return;
  persistRequested = true;
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
      await navigator.storage.persist();
    }
  } catch {
    /* storage persistence is best-effort */
  }
}

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open project storage.'));
    request.onblocked = () => reject(new Error('Project storage is blocked by another tab.'));
  }).catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

function dbRequest(mode, operation) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const store = tx.objectStore(STORE);
        let result;
        try {
          result = operation(store);
        } catch (error) {
          reject(error);
          return;
        }
        tx.oncomplete = () => resolve(result && 'result' in result ? result.result : result);
        tx.onerror = () => reject(tx.error || new Error('Project storage failed.'));
        tx.onabort = () => reject(tx.error || new Error('Project storage was aborted.'));
      }),
  );
}

function getAllProjects() {
  return dbRequest('readonly', (store) => store.getAll()).then((records) =>
    (Array.isArray(records) ? records : []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)),
  );
}

function getProject(id) {
  return dbRequest('readonly', (store) => store.get(id));
}

function putProject(record) {
  return dbRequest('readwrite', (store) => store.put(record));
}

function deleteProject(id) {
  return dbRequest('readwrite', (store) => store.delete(id));
}

function makeThumbnail() {
  try {
    const wrapper = els.canvasContainer.querySelector('.pdf-page-wrapper');
    if (!wrapper) return '';
    const source = getDocumentSource(wrapper);
    if (!source) return '';
    const width = 180;
    const height = Math.max(
      40,
      Math.round((width * (wrapper.offsetHeight || 1123)) / (wrapper.offsetWidth || 794)),
    );
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return '';
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(source.element, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.62);
  } catch (error) {
    console.warn('Unable to build project thumbnail.', error);
    return '';
  }
}

function formatDate(timestamp) {
  try {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function setAutosaveStatus(text, tone = '') {
  if (!els.autosaveStatus) return;
  els.autosaveStatus.textContent = text;
  els.autosaveStatus.dataset.tone = tone;
}

function hasDocument() {
  return Boolean(
    els.canvasContainer?.querySelector('.pdf-page-wrapper') &&
      !els.documentWorkspace?.classList.contains('hidden'),
  );
}

function buildRecord() {
  const file = state.currentFile;
  const pageCount = els.canvasContainer.querySelectorAll('.pdf-page-wrapper').length;
  return {
    id: activeProjectId || state.documentId || state.newId(),
    name: state.documentName || 'Untitled document',
    updatedAt: Date.now(),
    createdAt: state.projectCreatedAt || Date.now(),
    pageCount,
    ocrLanguage: state.ocrLanguage,
    thumbnail: makeThumbnail(),
    objects: serializeAllObjects(),
    pages: serializePagePlan(),
    file,
  };
}

export async function saveProject({ toast = false, silent = false } = {}) {
  if (!hasDocument() || !state.currentFile) return false;
  if (saving) {
    pendingAutosave = true;
    return false;
  }
  if (state.currentFile.size > MAX_AUTOSAVE_BYTES) {
    setAutosaveStatus('File too large for local autosave', 'warn');
    if (toast) {
      showToast('Files over 60 MB are not autosaved locally. Use Save copy (.bypass).', {
        type: 'info',
        duration: 3400,
      });
    }
    return false;
  }
  saving = true;
  try {
    if (!activeProjectId) {
      activeProjectId = state.documentId || state.newId();
      state.documentId = activeProjectId;
    }
    const record = buildRecord();
    record.id = activeProjectId;
    // Autosave includes the source file plus annotations, page images and thumbnail.
    const serializedBytes = new Blob([JSON.stringify(record)]).size + (record.file?.size || 0);
    if (serializedBytes > MAX_AUTOSAVE_BYTES) {
      setAutosaveStatus('Project too large for local autosave', 'warn');
      if (toast) {
        showToast('This project is over 60 MB after page edits. Use Save copy (.bypass).', {
          type: 'info',
          duration: 3400,
        });
      }
      return false;
    }
    await requestPersistentStorage();
    await putProject(record);
    // Trim older recents beyond the cap.
    try {
      const all = await getAllProjects();
      const extra = all.slice(MAX_RECENT);
      await Promise.all(extra.map((item) => deleteProject(item.id)));
    } catch {
      /* trimming is best-effort */
    }
    setAutosaveStatus(`Saved locally · ${formatDate(record.updatedAt)}`, 'ok');
    if (toast) showToast('Project saved on this device.', { type: 'success' });
    if (els.projectsModal && els.projectsModal.classList.contains('is-open')) {
      renderProjectsList().catch(() => {});
    }
    return true;
  } catch (error) {
    console.error('Unable to autosave project.', error);
    setAutosaveStatus('Autosave unavailable', 'warn');
    if (toast) showToast('Could not save the project on this device.', { type: 'error' });
    return false;
  } finally {
    saving = false;
    if (pendingAutosave) {
      pendingAutosave = false;
      scheduleAutosave(600);
    }
  }
}

function scheduleAutosave(delay = 900) {
  window.clearTimeout(autosaveTimer);
  if (!hasDocument()) return;
  autosaveTimer = window.setTimeout(() => {
    autosaveTimer = 0;
    saveProject().catch(() => {});
  }, delay);
}

async function openProjectRecord(record) {
  if (!record) return;
  closeSidePanels();
  try {
    if (!record.file) {
      showToast('This saved project has no source document stored.', { type: 'error' });
      return;
    }
    const file = record.file instanceof File
      ? record.file
      : new File([record.file], record.name || 'document', {
          type: record.file.type || '',
        });
    state.projectCreatedAt = record.createdAt || Date.now();
    if (record.ocrLanguage) {
      await ensureOcrOption(record.ocrLanguage).catch(() => false);
      if (els.ocrLanguage) els.ocrLanguage.value = record.ocrLanguage;
    }
    state.ocrLanguage = record.ocrLanguage || state.ocrLanguage || 'eng';
    setAutosaveStatus('Opening saved project…');
    const loaded = await loadDocument(file, { projectId: record.id, preserveName: true });
    if (!loaded) {
      setAutosaveStatus('Could not reopen project', 'warn');
      return;
    }
    if (record.name) {
      state.documentName = record.name;
      els.fileName.textContent = record.name;
      document.title = `${record.name} — Bypass Studio`;
    }
    if (record.pages) {
      await restorePagePlan(record.pages);
    }
    restoreAllObjects(record.objects || { objects: [] });
    resetHistory();
    emit('doc:changed', { mode: 'commit', label: 'open project' });
    emit('objects:restored');
    setAutosaveStatus(`Saved locally · ${formatDate(record.updatedAt)}`, 'ok');
    showToast(`Opened “${record.name || 'project'}”.`, { type: 'success', duration: 1800 });
  } catch (error) {
    console.error('Unable to open project.', error);
    showToast('That project could not be opened.', { type: 'error' });
  }
}

export async function renderProjectsList() {
  if (!els.projectsList) return;
  let records = [];
  try {
    records = await getAllProjects();
  } catch (error) {
    console.error('Unable to read saved projects.', error);
    els.projectsList.replaceChildren();
    if (els.projectsEmpty) {
      els.projectsEmpty.textContent = 'Local project storage is unavailable in this browser.';
      els.projectsEmpty.classList.remove('hidden');
    }
    return;
  }
  els.projectsList.replaceChildren();
  if (els.projectsEmpty) els.projectsEmpty.classList.toggle('hidden', records.length > 0);
  records.forEach((record) => {
    const row = document.createElement('div');
    row.className = 'project-row';
    row.dataset.projectId = record.id;

    const preview = document.createElement('div');
    preview.className = 'project-preview';
    if (record.thumbnail) {
      const image = document.createElement('img');
      image.src = record.thumbnail;
      image.alt = '';
      preview.appendChild(image);
    } else {
      preview.textContent = 'PDF';
    }

    const info = document.createElement('div');
    info.className = 'project-info';
    const name = document.createElement('p');
    name.className = 'project-name';
    name.textContent = record.name || 'Untitled document';
    if (record.name) name.setAttribute('data-i18n-skip', '');
    const meta = document.createElement('p');
    meta.className = 'project-meta';
    const objectCount = Array.isArray(record.objects?.objects) ? record.objects.objects.length : 0;
    meta.textContent = `${record.pageCount || 1} page${record.pageCount === 1 ? '' : 's'} · ${objectCount} edit${objectCount === 1 ? '' : 's'} · ${formatDate(record.updatedAt)}`;
    info.append(name, meta);

    const actions = document.createElement('div');
    actions.className = 'project-actions';
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'btn-primary btn-sm';
    open.textContent = 'Open';
    open.addEventListener('click', () => openProjectRecord(record));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn-ghost btn-sm';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete saved project ${record.name || ''}`);
    remove.addEventListener('click', async () => {
      try {
        await deleteProject(record.id);
        if (record.id === activeProjectId) activeProjectId = null;
        renderProjectsList();
        showToast('Saved project deleted.', { duration: 1600 });
      } catch (error) {
        console.error('Unable to delete project.', error);
        showToast('Could not delete that project.', { type: 'error' });
      }
    });
    actions.append(open, remove);

    row.append(preview, info, actions);
    els.projectsList.appendChild(row);
  });
}

// ---------------------------------------------------------------------------
// .bypass project files (export / import as a single JSON download)
// ---------------------------------------------------------------------------

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunk = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function safeName() {
  return (state.documentName || 'project')
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim() || 'project';
}

export async function exportProjectFile() {
  if (!hasDocument() || !state.currentFile) {
    showToast('Open a document first to save a project file.', { type: 'info' });
    return;
  }
  try {
    setAutosaveStatus('Packaging project…');
    const buffer = await state.currentFile.arrayBuffer();
    const payload = {
      app: 'Bypass Document Studio',
      version: 2,
      savedAt: new Date().toISOString(),
      name: state.documentName || 'Untitled document',
      mimeType: state.currentFile.type || 'application/octet-stream',
      ocrLanguage: state.ocrLanguage,
      fileBase64: arrayBufferToBase64(buffer),
      objects: serializeAllObjects(),
      pages: serializePagePlan(),
    };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeName()}.bypass`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 20000);
    setAutosaveStatus(`Saved locally · ${formatDate(Date.now())}`, 'ok');
    showToast('Project file (.bypass) downloaded.', { type: 'success' });
  } catch (error) {
    console.error('Unable to export project file.', error);
    setAutosaveStatus('Autosave unavailable', 'warn');
    showToast('Could not package the project file.', { type: 'error' });
  }
}

export async function importProjectFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const payload = JSON.parse(text);
    if (!payload || !payload.fileBase64) {
      throw new Error('This is not a valid .bypass project file.');
    }
    closeSidePanels();
    const bytes = base64ToUint8Array(payload.fileBase64);
    const name = payload.name || file.name.replace(/\.bypass$/i, '') || 'document';
    const documentFile = new File([bytes], name, {
      type: payload.mimeType || 'application/pdf',
    });
    activeProjectId = state.newId();
    state.projectCreatedAt = Date.now();
    if (payload.ocrLanguage) {
      await ensureOcrOption(payload.ocrLanguage).catch(() => false);
      if (els.ocrLanguage) els.ocrLanguage.value = payload.ocrLanguage;
    }
    state.ocrLanguage = payload.ocrLanguage || state.ocrLanguage || 'eng';
    setAutosaveStatus('Opening project file…');
    const loaded = await loadDocument(documentFile, { projectId: activeProjectId });
    if (!loaded) return;
    state.documentName = name;
    els.fileName.textContent = name;
    if (payload.pages) {
      await restorePagePlan(payload.pages);
    }
    restoreAllObjects(payload.objects || { objects: [] });
    resetHistory();
    emit('doc:changed', { mode: 'commit', label: 'import project' });
    emit('objects:restored');
    scheduleAutosave(500);
    showToast('Project file opened.', { type: 'success' });
  } catch (error) {
    console.error('Unable to open project file.', error);
    showToast(error.message || 'That project file could not be opened.', { type: 'error' });
  }
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------

function setupProjects() {
  onDrawerTabOpen('projects', () => {
    if (els.projectsEmpty) els.projectsEmpty.textContent = 'No saved projects yet. Upload a document and it will autosave here.';
    renderProjectsList();
  });
  if (els.saveProjectBtn) {
    els.saveProjectBtn.addEventListener('click', () => {
      saveProject({ toast: true }).catch(() => {});
    });
  }
  if (els.saveProjectFileBtn) els.saveProjectFileBtn.addEventListener('click', () => exportProjectFile());
  if (els.openProjectFileBtn && els.projectFileInput) {
    els.openProjectFileBtn.addEventListener('click', () => els.projectFileInput.click());
    els.projectFileInput.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      importProjectFile(file);
    });
  }
}

on('doc:loaded', (detail = {}) => {
  activeProjectId = detail.projectId || state.documentId || state.newId();
  state.documentId = activeProjectId;
  if (!state.projectCreatedAt) state.projectCreatedAt = Date.now();
  setAutosaveStatus('Saving locally…');
  scheduleAutosave(700);
});

on('doc:cleared', () => {
  window.clearTimeout(autosaveTimer);
  activeProjectId = null;
  state.projectCreatedAt = null;
  setAutosaveStatus('');
});

on('doc:changed', ({ mode } = {}) => {
  if (!hasDocument()) return;
  scheduleAutosave(mode === 'debounce' ? 1400 : 650);
});

window.addEventListener('beforeunload', () => {
  if (!hasDocument() || !state.currentFile) return;
  // Best-effort synchronous-ish save; IndexedDB may or may not finish, but
  // the debounced autosave has usually already written the latest state.
  saveProject().catch(() => {});
});

setupProjects();
