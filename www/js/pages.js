import { on } from './bus.js';
import { getDocumentSource, getPageWrappers } from './document.js';
import { els } from './dom.js';
import { closeSidePanels, toggleSidePanel } from './panels.js';
import { state } from './state.js';

let builtForSignature = '';
let scrollFrame = 0;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getPageCount() {
  return getPageWrappers().length;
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

function buildThumbnails() {
  if (!els.pagesList) return;
  const wrappers = getPageWrappers();
  const signature = wrappers.map((wrapper) => wrapper.dataset.pageNumber).join(',');
  if (signature === builtForSignature && els.pagesList.childElementCount === wrappers.length) {
    return;
  }
  builtForSignature = signature;
  els.pagesList.replaceChildren();
  wrappers.forEach((wrapper, index) => {
    const pageNumber = index + 1;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'page-thumb';
    button.dataset.page = String(pageNumber);
    button.setAttribute('aria-label', `Go to page ${pageNumber}`);
    const canvas = document.createElement('canvas');
    canvas.className = 'page-thumb-canvas';
    const width = 124;
    const layoutWidth = wrapper.offsetWidth || 794;
    const layoutHeight = wrapper.offsetHeight || 1123;
    const height = Math.max(40, Math.round((width * layoutHeight) / layoutWidth));
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      const source = getDocumentSource(wrapper);
      if (source) {
        try {
          context.drawImage(source.element, 0, 0, canvas.width, canvas.height);
        } catch (error) {
          console.warn('Unable to draw page thumbnail.', error);
        }
      }
    }
    const label = document.createElement('span');
    label.className = 'page-thumb-label';
    label.textContent = String(pageNumber);
    button.append(canvas, label);
    button.addEventListener('click', () => jumpToPage(pageNumber));
    els.pagesList.appendChild(button);
  });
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
    const viewportWidth = els.pageZoomViewport?.offsetWidth || wrapper.offsetWidth;
    const center = Math.max(0, (viewportWidth - els.pageScroll.clientWidth) / 2);
    els.pageScroll.scrollTo({ left: center, behavior: 'smooth' });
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

function syncForDocument() {
  builtForSignature = '';
  const count = getPageCount();
  if (els.pageNav) els.pageNav.classList.remove('hidden');
  buildThumbnails();
  updatePageControls(1);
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
on('objects:restored', () => buildThumbnails());

window.addEventListener('scroll', handleScroll, { passive: true });
window.addEventListener('resize', () => {
  window.clearTimeout(buildThumbnails._timer);
  buildThumbnails._timer = window.setTimeout(buildThumbnails, 250);
});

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
if (els.pagesPanelBtn) {
  els.pagesPanelBtn.addEventListener('click', () => {
    buildThumbnails();
    toggleSidePanel(els.pagesPanel);
    updatePageControls(state.currentPageNumber);
  });
}
if (els.pagesClose) els.pagesClose.addEventListener('click', closeSidePanels);
