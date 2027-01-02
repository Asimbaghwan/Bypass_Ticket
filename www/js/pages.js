import { on } from './bus.js';
import { getDocumentSource, getPageWrappers } from './document.js';
import { els } from './dom.js';
import {
  appendPagesFromFile,
  deletePage,
  duplicatePage,
  insertBlankPage,
  movePage,
  rotatePage,
} from './pageops.js';
import { closeSidePanels, onDrawerTabOpen } from './panels.js';
import { exportPageRange } from './export.js';
import { state } from './state.js';
import { showToast } from './toast.js';

let builtForSignature = '';
let scrollFrame = 0;

const PAGE_ACTIONS = [
  { action: 'up', label: 'Move page up', symbol: '↑' },
  { action: 'down', label: 'Move page down', symbol: '↓' },
  { action: 'rotate', label: 'Rotate page 90°', symbol: '↻' },
  { action: 'duplicate', label: 'Duplicate page', symbol: '⧉' },
  { action: 'delete', label: 'Delete page', symbol: '✕' },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getPageCount() {
  return getPageWrappers().length;
}

function getThumbSignature(wrappers) {
  return wrappers
    .map((wrapper) => `${wrapper.dataset.pageNumber || ''}:${wrapper.dataset.rotation || '0'}`)
    .join(',');
}

function updatePageControls(pageNumber) {
  const count = Math.max(1, getPageCount());
  const page = clamp(Math.round(pageNumber) || 1, 1, count);
  state.currentPageNumber = page;
  if (els.pageCount) els.pageCount.textContent = String(count);
  if (els.pageInput) {
    els.pageInput.max = String(count);
    if (document.activeElement !== els.pageInput) els.pageInput.value = String(page);
  }
  if (els.pagePrev) els.pagePrev.disabled = page <= 1;
  if (els.pageNext) els.pageNext.disabled = page >= count;
  document.querySelectorAll('.page-thumb').forEach((thumb) => {
    thumb.classList.toggle('is-active', Number(thumb.dataset.page) === page);
  });
  window.dispatchEvent(new CustomEvent('bypass:page-changed', { detail: { page, count } }));
}

function syncRangeInputs(count, force = false) {
  if (els.extractFrom) {
    els.extractFrom.max = String(count);
    const from = Number(els.extractFrom.value);
    if (force || !Number.isFinite(from) || from < 1 || from > count) els.extractFrom.value = '1';
  }
  if (els.extractTo) {
    els.extractTo.max = String(count);
    const to = Number(els.extractTo.value);
    if (force || !Number.isFinite(to) || to < 1 || to > count) els.extractTo.value = String(count);
  }
}

function drawThumbnail(wrapper, canvas) {
  const width = 124;
  const baseAspect = Number(wrapper.dataset.baseAspect) || wrapper.offsetWidth / Math.max(1, wrapper.offsetHeight) || 794 / 1123;
  const height = Math.max(40, Math.round(width / baseAspect));
  canvas.width = width * 2;
  canvas.height = height * 2;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const context = canvas.getContext('2d');
  if (!context) return;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  const source = getDocumentSource(wrapper);
  if (!source) return;
  try {
    context.drawImage(source.element, 0, 0, canvas.width, canvas.height);
  } catch (error) {
    console.warn('Unable to draw page thumbnail.', error);
  }
}

function buildThumbnails(force = false) {
  if (!els.pagesList) return;
  const wrappers = getPageWrappers();
  const signature = getThumbSignature(wrappers);
  if (!force && signature === builtForSignature && els.pagesList.childElementCount === wrappers.length) {
    return;
  }
  builtForSignature = signature;
  els.pagesList.replaceChildren();
  wrappers.forEach((wrapper, index) => {
    const pageNumber = index + 1;
    const item = document.createElement('div');
    item.className = 'page-item';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'page-thumb';
    button.dataset.page = String(pageNumber);
    button.setAttribute('aria-label', `Go to page ${pageNumber}`);
    const canvas = document.createElement('canvas');
    canvas.className = 'page-thumb-canvas';
    drawThumbnail(wrapper, canvas);
    const label = document.createElement('span');
    label.className = 'page-thumb-label';
    label.textContent = String(pageNumber);
    button.append(canvas, label);
    button.addEventListener('click', () => jumpToPage(pageNumber));

    const actions = document.createElement('div');
    actions.className = 'page-actions';
    PAGE_ACTIONS.forEach(({ action, label: actionLabel, symbol }) => {
      const actionButton = document.createElement('button');
      actionButton.type = 'button';
      actionButton.className = 'page-action-btn';
      actionButton.dataset.pageAction = action;
      actionButton.dataset.index = String(index);
      actionButton.title = actionLabel;
      actionButton.setAttribute('aria-label', `${actionLabel} (page ${pageNumber})`);
      actionButton.textContent = symbol;
      actions.appendChild(actionButton);
    });

    item.append(button, actions);
    els.pagesList.appendChild(item);
  });
  syncRangeInputs(wrappers.length);
}

export function jumpToPage(pageNumber) {
  const wrappers = getPageWrappers();
  if (!wrappers.length) return;
  const page = clamp(Math.round(pageNumber) || 1, 1, wrappers.length);
  const wrapper = wrappers[page - 1];
  const rect = wrapper.getBoundingClientRect();
  const offset = 96;
  const top = Math.max(0, window.scrollY + rect.top - offset);
  window.scrollTo({ top, behavior: 'smooth' });
  if (els.pageScroll) {
    const scroller = els.pageScroll;
    const wrapperRect = wrapper.getBoundingClientRect();
    const scrollerRect = scroller.getBoundingClientRect();
    const delta = wrapperRect.left + wrapperRect.width / 2 - (scrollerRect.left + scrollerRect.width / 2);
    const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    scroller.scrollTo({
      left: Math.max(0, Math.min(maxScrollLeft, scroller.scrollLeft + delta)),
      behavior: 'smooth',
    });
  }
  updatePageControls(page);
}

function handleScroll() {
  if (!getPageCount()) return;
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = 0;
    const wrappers = getPageWrappers();
    if (!wrappers.length) return;
    const focusY = window.innerHeight * 0.42;
    let best = 1;
    let bestDistance = Infinity;
    wrappers.forEach((wrapper, index) => {
      const rect = wrapper.getBoundingClientRect();
      let distance = 0;
      if (focusY < rect.top) distance = rect.top - focusY;
      else if (focusY > rect.bottom) distance = focusY - rect.bottom;
      if (distance < bestDistance - 1) {
        bestDistance = distance;
        best = index + 1;
      }
    });
    if (best !== state.currentPageNumber) updatePageControls(best);
  });
}

function handlePageAction(action, index) {
  switch (action) {
    case 'up':
      movePage(index, -1);
      break;
    case 'down':
      movePage(index, 1);
      break;
    case 'rotate':
      rotatePage(index);
      break;
    case 'duplicate':
      duplicatePage(index);
      break;
    case 'delete':
      deletePage(index);
      break;
    default:
      break;
  }
}

function syncForDocument() {
  builtForSignature = '';
  const count = getPageCount();
  if (els.pageNav) els.pageNav.classList.remove('hidden');
  buildThumbnails(true);
  updatePageControls(1);
  syncRangeInputs(count, true);
  if (count <= 1 && els.pagesPanelBtn) {
    els.pagesPanelBtn.setAttribute('aria-label', 'Page thumbnails');
  }
}

on('doc:loaded', () => {
  syncForDocument();
});
on('doc:cleared', () => {
  builtForSignature = '';
  if (els.pageNav) els.pageNav.classList.add('hidden');
  if (els.pagesList) els.pagesList.replaceChildren();
  if (els.pageInput) els.pageInput.value = '1';
  if (els.pageCount) els.pageCount.textContent = '1';
  state.currentPageNumber = 1;
  closeSidePanels();
});
on('objects:restored', () => buildThumbnails(true));

window.addEventListener('scroll', handleScroll, { passive: true });
window.addEventListener('resize', () => {
  window.clearTimeout(buildThumbnails._timer);
  buildThumbnails._timer = window.setTimeout(() => buildThumbnails(true), 250);
});

window.addEventListener('bypass:pages-changed', () => {
  builtForSignature = '';
  const count = getPageCount();
  buildThumbnails(true);
  updatePageControls(clamp(state.currentPageNumber, 1, Math.max(1, count)));
  syncRangeInputs(count);
});
window.addEventListener('bypass:jump-page', (event) => {
  if (event.detail) jumpToPage(Number(event.detail));
});

if (els.pagesList) {
  els.pagesList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-page-action]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    handlePageAction(button.dataset.pageAction, Number(button.dataset.index));
  });
}

if (els.pagePrev) {
  els.pagePrev.addEventListener('click', () => jumpToPage(state.currentPageNumber - 1));
}
if (els.pageNext) {
  els.pageNext.addEventListener('click', () => jumpToPage(state.currentPageNumber + 1));
}
if (els.pageInput) {
  const commitInput = () => {
    const value = Number(els.pageInput.value);
    if (Number.isFinite(value)) jumpToPage(value);
    else updatePageControls(state.currentPageNumber);
  };
  els.pageInput.addEventListener('change', commitInput);
  els.pageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitInput();
      els.pageInput.blur();
    }
  });
}

// ── Page tools: blank page, merge, extract range ──────────────────────────
if (els.addBlankPageBtn) {
  els.addBlankPageBtn.addEventListener('click', () => {
    if (!getPageCount()) return;
    insertBlankPage((state.currentPageNumber || 1) - 1);
  });
}

if (els.mergePdfBtn && els.mergeInput) {
  els.mergePdfBtn.addEventListener('click', () => els.mergeInput.click());
  els.mergeInput.addEventListener('change', async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    els.mergePdfBtn.disabled = true;
    try {
      for (const file of files) {
        // eslint-disable-next-line no-await-in-loop
        await appendPagesFromFile(file);
      }
    } catch (error) {
      console.error('Unable to merge the selected file.', error);
      showToast(error?.message || 'That file could not be merged.', { type: 'error', duration: 4000 });
    } finally {
      els.mergePdfBtn.disabled = false;
    }
  });
}

if (els.extractPagesBtn) {
  els.extractPagesBtn.addEventListener('click', () => {
    const count = getPageCount();
    if (!count) return;
    const from = clamp(Math.round(Number(els.extractFrom?.value) || 1), 1, count);
    const to = clamp(Math.round(Number(els.extractTo?.value) || count), 1, count);
    const start = Math.min(from, to);
    const end = Math.max(from, to);
    exportPageRange(start, end);
  });
}

// ── Export extras: page numbers + watermark ────────────────────────────────
function syncExtrasFromState() {
  const extras = state.exportExtras || { pageNumbers: false, watermark: '' };
  if (els.extraPageNumbers) els.extraPageNumbers.checked = Boolean(extras.pageNumbers);
  if (els.extraWatermarkText) els.extraWatermarkText.value = extras.watermark || '';
  if (els.extraHeaderFooter) els.extraHeaderFooter.value = extras.headerFooter || 'none';
}
if (els.extraPageNumbers) {
  els.extraPageNumbers.addEventListener('change', () => {
    state.exportExtras = { ...(state.exportExtras || {}), pageNumbers: els.extraPageNumbers.checked };
  });
}
if (els.extraWatermarkText) {
  els.extraWatermarkText.addEventListener('input', () => {
    state.exportExtras = { ...(state.exportExtras || {}), watermark: els.extraWatermarkText.value };
  });
}
if (els.extraHeaderFooter) {
  els.extraHeaderFooter.addEventListener('change', () => {
    state.exportExtras = { ...(state.exportExtras || {}), headerFooter: els.extraHeaderFooter.value };
  });
}
syncExtrasFromState();
on('doc:loaded', syncExtrasFromState);

onDrawerTabOpen('pages', () => {
  buildThumbnails(true);
  updatePageControls(state.currentPageNumber);
});
if (els.pagesClose) els.pagesClose.addEventListener('click', closeSidePanels);
