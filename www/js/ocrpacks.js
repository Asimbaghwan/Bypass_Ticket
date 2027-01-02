/**
 * OCR language pack catalog, persistent offline cache helpers and the
 * "Manage OCR language packs" dialog.
 *
 * Downloaded packs are stored in the dedicated `bypass-ocr-packs-v1` cache
 * (also used by the service worker) so they survive app-shell updates and
 * keep working offline.
 */
import { els } from './dom.js';
import { closeModal, openModal } from './modal.js';
import { showToast } from './toast.js';

export const OCR_PACK_CACHE = 'bypass-ocr-packs-v1';
export const OCR_PACK_BASE = 'https://tessdata.projectnaptha.com/4.0.0_fast';
export const BUNDLED_OCR_LANGUAGES = new Set(['eng', 'hin']);

export const OCR_PACKS = [
  { code: 'eng', name: 'English', group: 'Common' },
  { code: 'hin', name: 'Hindi', group: 'Common' },
  { code: 'spa', name: 'Spanish', group: 'Common' },
  { code: 'fra', name: 'French', group: 'Common' },
  { code: 'deu', name: 'German', group: 'Common' },
  { code: 'por', name: 'Portuguese', group: 'Common' },
  { code: 'ita', name: 'Italian', group: 'Common' },
  { code: 'nld', name: 'Dutch', group: 'Common' },
  { code: 'rus', name: 'Russian', group: 'Common' },
  { code: 'pol', name: 'Polish', group: 'Common' },
  { code: 'ukr', name: 'Ukrainian', group: 'Common' },
  { code: 'tur', name: 'Turkish', group: 'Common' },
  { code: 'vie', name: 'Vietnamese', group: 'Common' },
  { code: 'ind', name: 'Indonesian', group: 'Common' },
  { code: 'swe', name: 'Swedish', group: 'Common' },
  { code: 'ron', name: 'Romanian', group: 'Common' },
  { code: 'ces', name: 'Czech', group: 'Common' },
  { code: 'ell', name: 'Greek', group: 'Common' },
  { code: 'hun', name: 'Hungarian', group: 'Common' },
  { code: 'fin', name: 'Finnish', group: 'Common' },
  { code: 'dan', name: 'Danish', group: 'Common' },
  { code: 'nor', name: 'Norwegian', group: 'Common' },
  { code: 'ben', name: 'Bengali', group: 'South Asian' },
  { code: 'guj', name: 'Gujarati', group: 'South Asian' },
  { code: 'kan', name: 'Kannada', group: 'South Asian' },
  { code: 'mal', name: 'Malayalam', group: 'South Asian' },
  { code: 'mar', name: 'Marathi', group: 'South Asian' },
  { code: 'ori', name: 'Odia', group: 'South Asian' },
  { code: 'pan', name: 'Punjabi', group: 'South Asian' },
  { code: 'sin', name: 'Sinhala', group: 'South Asian' },
  { code: 'tam', name: 'Tamil', group: 'South Asian' },
  { code: 'tel', name: 'Telugu', group: 'South Asian' },
  { code: 'urd', name: 'Urdu', group: 'South Asian' },
  { code: 'ara', name: 'Arabic', group: 'Middle East & Asia' },
  { code: 'fas', name: 'Persian', group: 'Middle East & Asia' },
  { code: 'heb', name: 'Hebrew', group: 'Middle East & Asia' },
  { code: 'tha', name: 'Thai', group: 'Middle East & Asia' },
  { code: 'khm', name: 'Khmer', group: 'Middle East & Asia' },
  { code: 'lao', name: 'Lao', group: 'Middle East & Asia' },
  { code: 'mya', name: 'Burmese', group: 'Middle East & Asia' },
  { code: 'nep', name: 'Nepali', group: 'Middle East & Asia' },
  { code: 'jpn', name: 'Japanese', group: 'Middle East & Asia' },
  { code: 'kor', name: 'Korean', group: 'Middle East & Asia' },
  { code: 'chi_sim', name: 'Chinese (Simplified)', group: 'Middle East & Asia' },
  { code: 'chi_tra', name: 'Chinese (Traditional)', group: 'Middle East & Asia' },
  { code: 'afr', name: 'Afrikaans', group: 'More languages' },
  { code: 'amh', name: 'Amharic', group: 'More languages' },
  { code: 'bul', name: 'Bulgarian', group: 'More languages' },
  { code: 'cat', name: 'Catalan', group: 'More languages' },
  { code: 'hrv', name: 'Croatian', group: 'More languages' },
  { code: 'eus', name: 'Basque', group: 'More languages' },
  { code: 'glg', name: 'Galician', group: 'More languages' },
  { code: 'hye', name: 'Armenian', group: 'More languages' },
  { code: 'kat', name: 'Georgian', group: 'More languages' },
  { code: 'kaz', name: 'Kazakh', group: 'More languages' },
  { code: 'lav', name: 'Latvian', group: 'More languages' },
  { code: 'lit', name: 'Lithuanian', group: 'More languages' },
  { code: 'slk', name: 'Slovak', group: 'More languages' },
  { code: 'srp', name: 'Serbian', group: 'More languages' },
  { code: 'swa', name: 'Swahili', group: 'More languages' },
  { code: 'uzb', name: 'Uzbek', group: 'More languages' },
  { code: 'yor', name: 'Yoruba', group: 'More languages' },
];

const PACK_BY_CODE = new Map(OCR_PACKS.map((pack) => [pack.code, pack]));
const GROUPS = ['Common', 'South Asian', 'Middle East & Asia', 'More languages'];
const CUSTOM_KEY = 'bypass-ocr-custom-packs';
const CODE_PATTERN = /^[a-z][a-z0-9_]{1,20}$/;

let cachedPacks = new Set();
let activeDownloads = new Map();
const downloadProgress = new Map();
let persistRequested = false;

export function ocrLanguageLabel(language) {
  const code = String(language || 'eng');
  const known = PACK_BY_CODE.get(code);
  if (known) return known.name;
  return code.replace(/_/g, ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function getCustomCodes() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(CUSTOM_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((code) => typeof code === 'string' && CODE_PATTERN.test(code)) : [];
  } catch {
    return [];
  }
}

function rememberCustomCode(code) {
  if (PACK_BY_CODE.has(code)) return;
  try {
    const codes = new Set(getCustomCodes());
    codes.add(code);
    window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(Array.from(codes).slice(-30)));
  } catch {
    /* storage unavailable */
  }
}

function trackedUrl(code) {
  return `${OCR_PACK_BASE}/${code}.traineddata.gz`;
}

/** True when the language is bundled or its downloaded pack is cached offline. */
export async function isOcrPackCached(language) {
  const lang = language || 'eng';
  if (BUNDLED_OCR_LANGUAGES.has(lang)) return true;
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(OCR_PACK_CACHE);
    const keys = await cache.keys();
    return keys.some((request) => {
      try {
        return new URL(request.url).pathname.endsWith(`/${lang}.traineddata.gz`) ||
          new URL(request.url).pathname.endsWith(`/${lang}.traineddata`);
      } catch {
        return request.url.includes(`/${lang}.traineddata`);
      }
    });
  } catch {
    return false;
  }
}

/** Read the codes of every pack stored in the persistent OCR cache. */
export async function getCachedOcrPacks() {
  const codes = new Set(BUNDLED_OCR_LANGUAGES);
  if (typeof caches === 'undefined') return codes;
  try {
    const cache = await caches.open(OCR_PACK_CACHE);
    const keys = await cache.keys();
    keys.forEach((request) => {
      const match = /\/([a-z0-9_]+)\.traineddata(?:\.gz)?(?:$|\?)/i.exec(request.url);
      if (match) codes.add(match[1].toLowerCase());
    });
  } catch {
    /* cache may be unavailable in private mode */
  }
  return codes;
}

function dispatchPacksChanged(code = '') {
  window.dispatchEvent(new CustomEvent('bypass:ocr-packs-changed', { detail: { code } }));
}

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

/** Choose the base label shown in the OCR dropdown before status suffixes. */
function baseOptionLabel(code) {
  return `OCR: ${ocrLanguageLabel(code)}`;
}

function optionLabel(code, cached) {
  const suffix = BUNDLED_OCR_LANGUAGES.has(code)
    ? 'offline'
    : cached
      ? 'cached offline'
      : 'downloads once';
  return `${baseOptionLabel(code)} (${suffix})`;
}

function getOrCreateGroup(select, groupName) {
  for (const child of Array.from(select.children)) {
    if (
      child.tagName === 'OPTGROUP' &&
      (child.dataset.ocrGroup === groupName || child.label === groupName)
    ) {
      return child;
    }
  }
  const group = document.createElement('optgroup');
  group.label = groupName;
  group.dataset.ocrGroup = groupName;
  select.appendChild(group);
  return group;
}

/** Add the catalog + any downloaded custom packs to the OCR <select>. */
export async function populateOcrLanguageSelect(select = els.ocrLanguage) {
  if (!select) return;
  cachedPacks = await getCachedOcrPacks();
  const current = select.value || 'eng';
  const custom = getCustomCodes().filter((code) => cachedPacks.has(code) && !PACK_BY_CODE.has(code));
  // Replace the static options with grouped catalog options.
  select.replaceChildren();
  GROUPS.forEach((groupName) => {
    const group = document.createElement('optgroup');
    group.label = groupName;
    group.dataset.ocrGroup = groupName;
    OCR_PACKS.filter((pack) => pack.group === groupName).forEach((pack) => {
      const option = document.createElement('option');
      option.value = pack.code;
      option.textContent = optionLabel(pack.code, cachedPacks.has(pack.code));
      option.dataset.baseLabel = baseOptionLabel(pack.code);
      group.appendChild(option);
    });
    if (group.childElementCount) select.appendChild(group);
  });
  if (custom.length) {
    const group = document.createElement('optgroup');
    group.label = 'Downloaded packs';
    group.dataset.ocrGroup = 'Downloaded packs';
    custom.forEach((code) => {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = optionLabel(code, true);
      option.dataset.baseLabel = baseOptionLabel(code);
      group.appendChild(option);
    });
    select.appendChild(group);
  }
  const available = Array.from(select.options).some((option) => option.value === current);
  select.value = available ? current : 'eng';
}

/** Ensure a language code (including a downloaded custom pack) has an option. */
export async function ensureOcrOption(code, select = els.ocrLanguage) {
  const lang = normalizeOcrCode(code);
  if (!select || !lang) return false;
  if (Array.from(select.options).some((option) => option.value === lang)) return true;
  const cached = await isOcrPackCached(lang);
  if (cached) rememberCustomCode(lang);
  const group = getOrCreateGroup(select, 'Downloaded packs');
  const option = document.createElement('option');
  option.value = lang;
  option.textContent = optionLabel(lang, cached);
  option.dataset.baseLabel = baseOptionLabel(lang);
  group.appendChild(option);
  return true;
}

/** Validate and normalize a user-entered Tesseract language code. */
export function normalizeOcrCode(raw) {
  const code = String(raw || '').trim().toLowerCase();
  return CODE_PATTERN.test(code) ? code : '';
}

async function downloadFileWithProgress(url, onProgress) {
  const response = await fetch(url, { mode: 'cors', cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Download failed (${response.status}).`);
  }
  const total = Number(response.headers.get('content-length')) || 0;
  if (!response.body || typeof response.body.getReader !== 'function' || !total) {
    const blob = await response.blob();
    if (onProgress) onProgress(1);
    return blob;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.length;
      if (onProgress) onProgress(Math.min(0.99, received / total));
    }
  }
  if (onProgress) onProgress(1);
  return new Blob(chunks, { type: 'application/octet-stream' });
}

/** Download a pack into the persistent cache (no-op when already cached). */
export async function downloadOcrPack(code, { onProgress = null } = {}) {
  const lang = normalizeOcrCode(code);
  if (!lang) throw new Error('Enter a valid language code (for example: nld or jpn).');
  if (BUNDLED_OCR_LANGUAGES.has(lang)) return { code: lang, cached: true, bundled: true };
  if (await isOcrPackCached(lang)) {
    cachedPacks.add(lang);
    rememberCustomCode(lang);
    dispatchPacksChanged(lang);
    return { code: lang, cached: true };
  }
  if (typeof caches === 'undefined') {
    throw new Error('Offline storage is not available in this browser.');
  }
  const url = trackedUrl(lang);
  const blob = await downloadFileWithProgress(url, onProgress);
  const cache = await caches.open(OCR_PACK_CACHE);
  await cache.put(
    new Request(url),
    new Response(blob, {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(blob.size),
      },
    }),
  );
  cachedPacks.add(lang);
  rememberCustomCode(lang);
  await requestPersistentStorage();
  dispatchPacksChanged(lang);
  return { code: lang, cached: true, size: blob.size };
}

/** Remove a downloaded pack from the persistent cache. Bundled packs stay. */
export async function removeOcrPack(code) {
  const lang = normalizeOcrCode(code);
  if (!lang || BUNDLED_OCR_LANGUAGES.has(lang)) return false;
  if (typeof caches === 'undefined') return false;
  const cache = await caches.open(OCR_PACK_CACHE);
  const keys = await cache.keys();
  let removed = 0;
  for (const request of keys) {
    if (request.url.includes(`/${lang}.traineddata`)) {
      // eslint-disable-next-line no-await-in-loop
      if (await cache.delete(request)) removed += 1;
    }
  }
  cachedPacks.delete(lang);
  if (removed) dispatchPacksChanged(lang);
  return removed > 0;
}

function formatMegabytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  return `${(bytes / (1024 * 1024)).toFixed(bytes > 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

function statusText(code, cached) {
  if (BUNDLED_OCR_LANGUAGES.has(code)) return 'Bundled · offline';
  if (cached) return 'Cached · offline';
  return 'Not downloaded';
}

async function updateStorageSummary() {
  if (!els.ocrPackStorage) return;
  let text = '';
  try {
    const cached = await getCachedOcrPacks();
    const downloaded = Array.from(cached).filter((code) => !BUNDLED_OCR_LANGUAGES.has(code));
    text = `${downloaded.length} downloaded pack${downloaded.length === 1 ? '' : 's'} cached offline`;
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const estimate = await navigator.storage.estimate();
      if (estimate && Number.isFinite(estimate.usage)) {
        text += ` · ${formatMegabytes(estimate.usage)} used on this device`;
      }
    }
  } catch {
    text = 'Offline storage status is unavailable.';
  }
  if (els.ocrPackStorage) els.ocrPackStorage.textContent = text;
}

/** Rebuild the OCR <select> status suffixes after the cache changes. */
export function refreshOcrPackIndicators() {
  return populateOcrLanguageSelect();
}

function makeButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

/** Remember download progress so re-rendering the list keeps the current percentage. */
function updatePackProgress(code, fraction) {
  const percent = Math.round(fraction * 100);
  downloadProgress.set(code, percent);
  const row = els.ocrPackList?.querySelector(`.ocr-pack-row[data-lang="${code}"]`);
  if (row) {
    const progress = row.querySelector('.ocr-pack-progress');
    const button = row.querySelector('.ocr-pack-actions .btn-primary');
    if (progress) progress.textContent = `${percent}%`;
    if (button) button.textContent = `Downloading… ${percent}%`;
  }
  return percent;
}

export async function renderOcrPacks() {
  if (!els.ocrPackList) return;
  cachedPacks = await getCachedOcrPacks();
  const query = (els.ocrPackSearch?.value || '').trim().toLowerCase();
  const customCodes = new Set(
    Array.from(cachedPacks).filter((code) => !PACK_BY_CODE.has(code)),
  );
  getCustomCodes().forEach((code) => {
    if (cachedPacks.has(code)) customCodes.add(code);
  });
  const packs = [
    ...OCR_PACKS,
    ...Array.from(customCodes).map((code) => ({ code, name: ocrLanguageLabel(code), group: 'Downloaded packs' })),
  ];
  const filtered = packs.filter((pack) => {
    if (!query) return true;
    return (
      pack.name.toLowerCase().includes(query) ||
      pack.code.toLowerCase().includes(query) ||
      pack.group.toLowerCase().includes(query)
    );
  });

  els.ocrPackList.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement('li');
    empty.className = 'ocr-pack-empty';
    empty.textContent = 'No language packs match that search. You can still add a Tesseract code above.';
    els.ocrPackList.appendChild(empty);
  }
  const active = els.ocrLanguage?.value || 'eng';
  filtered.forEach((pack) => {
    const cached = cachedPacks.has(pack.code);
    const bundled = BUNDLED_OCR_LANGUAGES.has(pack.code);
    const row = document.createElement('li');
    row.className = 'ocr-pack-row';
    row.dataset.lang = pack.code;

    const info = document.createElement('div');
    info.className = 'ocr-pack-info';
    const title = document.createElement('div');
    title.className = 'ocr-pack-title';
    const name = document.createElement('strong');
    name.textContent = pack.name;
    const code = document.createElement('code');
    code.textContent = pack.code;
    title.append(name, code);
    if (pack.code === active) {
      const activeBadge = document.createElement('span');
      activeBadge.className = 'ocr-pack-badge ocr-pack-badge--active';
      activeBadge.textContent = 'Active';
      title.appendChild(activeBadge);
    }
    const status = document.createElement('span');
    status.className = `ocr-pack-status${cached ? ' is-cached' : ''}${bundled ? ' is-bundled' : ''}`;
    status.textContent = statusText(pack.code, cached);
    info.append(title, status);

    const actions = document.createElement('div');
    actions.className = 'ocr-pack-actions';
    const progress = document.createElement('span');
    progress.className = 'ocr-pack-progress';
    if (bundled) {
      actions.appendChild(makeButton('Use', 'btn-soft btn-sm', () => selectOcrLanguage(pack.code)));
    } else if (cached) {
      actions.appendChild(makeButton('Use', 'btn-soft btn-sm', () => selectOcrLanguage(pack.code)));
      actions.appendChild(
        makeButton('Remove', 'btn-ghost btn-sm ocr-pack-remove', async () => {
          try {
            await removeOcrPack(pack.code);
            showToast(`Removed ${pack.name} OCR pack from this device.`, { duration: 2200 });
            await renderOcrPacks();
          } catch (error) {
            showToast(error?.message || 'Could not remove that OCR pack.', { type: 'error' });
          }
        }),
      );
    } else {
      const state = activeDownloads.get(pack.code);
      const percent = downloadProgress.get(pack.code);
      const label = state
        ? Number.isFinite(percent)
          ? `Downloading… ${percent}%`
          : 'Downloading…'
        : 'Download';
      const downloadBtn = makeButton(label, 'btn-primary btn-sm', async () => {
        if (activeDownloads.has(pack.code)) return;
        downloadProgress.set(pack.code, 0);
        const run = (async () => {
          try {
            updatePackProgress(pack.code, 0);
            await downloadOcrPack(pack.code, {
              onProgress: (fraction) => updatePackProgress(pack.code, fraction),
            });
            showToast(`${pack.name} OCR pack saved for offline use.`, { type: 'success', duration: 2600 });
          } catch (error) {
            console.error('OCR pack download failed.', error);
            showToast(error?.message || `Could not download the ${pack.name} OCR pack.`, {
              type: 'error',
              duration: 4200,
            });
          } finally {
            activeDownloads.delete(pack.code);
            downloadProgress.delete(pack.code);
          }
          await renderOcrPacks();
        })();
        activeDownloads.set(pack.code, run);
        await run;
      });
      if (state) downloadBtn.disabled = true;
      if (Number.isFinite(percent)) progress.textContent = `${percent}%`;
      actions.append(progress, downloadBtn);
    }
    row.append(info, actions);
    els.ocrPackList.appendChild(row);
  });
  updateStorageSummary().catch(() => {});
}

async function selectOcrLanguage(code) {
  if (!els.ocrLanguage) return;
  try {
    await ensureOcrOption(code);
  } catch (error) {
    console.error('Unable to select OCR language.', error);
    showToast('Could not switch to that OCR language. Try downloading it first.', { type: 'error' });
    return;
  }
  els.ocrLanguage.value = code;
  if (els.ocrLanguage.value !== code) {
    showToast('That OCR language is not available in the selector yet.', { type: 'error' });
    return;
  }
  els.ocrLanguage.dispatchEvent(new Event('change', { bubbles: true }));
  closeModal(els.ocrPacksModal);
}

async function downloadCustomPack() {
  const input = els.ocrPackCustomInput;
  if (!input) return;
  const raw = input.value;
  const code = normalizeOcrCode(raw);
  if (!code) {
    showToast('Use a Tesseract language code like nld, jpn or chi_sim.', { type: 'error' });
    input.focus();
    return;
  }
  if (activeDownloads.has(code)) return;
  if (els.ocrPackCustomAdd) els.ocrPackCustomAdd.disabled = true;
  downloadProgress.set(code, 0);
  const run = (async () => {
    try {
      const result = await downloadOcrPack(code, {
        onProgress: (fraction) => {
          const percent = updatePackProgress(code, fraction);
          if (els.ocrPackCustomAdd) {
            els.ocrPackCustomAdd.textContent = `Downloading… ${percent}%`;
          }
        },
      });
      input.value = '';
      showToast(
        result.bundled || result.cached
          ? `${ocrLanguageLabel(code)} is already available offline.`
          : `${ocrLanguageLabel(code)} OCR pack saved for offline use.`,
        { type: 'success', duration: 2600 },
      );
    } catch (error) {
      console.error('Custom OCR pack download failed.', error);
      showToast(error?.message || 'Could not download that OCR language pack.', {
        type: 'error',
        duration: 4200,
      });
    } finally {
      activeDownloads.delete(code);
      downloadProgress.delete(code);
      if (els.ocrPackCustomAdd) {
        els.ocrPackCustomAdd.disabled = false;
        els.ocrPackCustomAdd.textContent = 'Download pack';
      }
    }
    await renderOcrPacks();
  })();
  activeDownloads.set(code, run);
  await run;
}

export function openOcrPacksModal() {
  if (!els.ocrPacksModal) return;
  openModal(els.ocrPacksModal);
  renderOcrPacks().catch((error) => console.warn('Unable to list OCR packs.', error));
}

function setupOcrPackUi() {
  if (els.ocrManagerBtn) {
    els.ocrManagerBtn.addEventListener('click', openOcrPacksModal);
  }
  if (els.ocrPackSearch) {
    els.ocrPackSearch.addEventListener('input', () => {
      renderOcrPacks().catch(() => {});
    });
  }
  if (els.ocrPackCustomAdd) {
    els.ocrPackCustomAdd.addEventListener('click', () => {
      downloadCustomPack().catch(() => {});
    });
  }
  if (els.ocrPackCustomInput) {
    els.ocrPackCustomInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        downloadCustomPack().catch(() => {});
      }
    });
  }
  window.addEventListener('bypass:ocr-packs-changed', () => {
    refreshOcrPackIndicators().catch(() => {});
  });
}

// Keep the <select> populated even before the document opens.
populateOcrLanguageSelect().catch(() => {});
setupOcrPackUi();
