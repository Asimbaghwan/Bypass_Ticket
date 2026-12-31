/** Floating Duplicate / Delete mini-toolbar anchored above the current selection. */
import { on } from './bus.js';
import { els } from './dom.js';
import { deleteSelectedObjects, duplicateSelectedObjects } from './objects.js';
import { getSelection } from './selection.js';
import { state } from './state.js';

let raf = 0;
let running = false;
let last = 0;

function getTarget() {
  const selection = getSelection();
  if (selection.length) {
    const connected = selection.filter((element) => element && element.isConnected);
    if (connected.length) return connected[connected.length - 1];
  }
  if (state.activeAnnotation && state.activeAnnotation.isConnected) return state.activeAnnotation;
  return null;
}

function canShow() {
  if (!els.selectionMiniBar) return false;
  if (!els.documentWorkspace || els.documentWorkspace.classList.contains('hidden')) return false;
  if (els.canvasContainer && els.canvasContainer.classList.contains('exporting')) return false;
  if (els.pdfExportPage && els.pdfExportPage.classList.contains('exporting')) return false;
  return true;
}

function stopLoop() {
  running = false;
  if (raf) window.cancelAnimationFrame(raf);
  raf = 0;
}

function hideBar() {
  if (els.selectionMiniBar) els.selectionMiniBar.classList.add('hidden');
  stopLoop();
}

function update() {
  const bar = els.selectionMiniBar;
  if (!bar) return;
  const target = canShow() ? getTarget() : null;
  if (!target || !target.isConnected) {
    hideBar();
    return;
  }
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 && rect.height <= 0) {
    hideBar();
    return;
  }
  if (rect.bottom < -4 || rect.top > window.innerHeight + 4) {
    hideBar();
    return;
  }

  bar.classList.remove('hidden');
  const barRect = bar.getBoundingClientRect();
  const width = barRect.width || 176;
  const height = barRect.height || 34;
  const gap = 16;
  let placement = 'top';
  let top = rect.top - height - gap;
  if (top < 70) {
    top = rect.bottom + gap;
    placement = 'bottom';
  }
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(8, Math.min(window.innerWidth - width - 8, left));
  top = Math.max(8, Math.min(window.innerHeight - height - 8, top));
  bar.style.left = `${Math.round(left)}px`;
  bar.style.top = `${Math.round(top)}px`;
  bar.dataset.placement = placement;
  const count = getSelection().length || 1;
  bar.dataset.count = String(count);
}

function tick(now) {
  if (!running) return;
  raf = window.requestAnimationFrame(tick);
  if (now - last < 70) return;
  last = now;
  update();
}

function refresh() {
  update();
  if (!running && els.selectionMiniBar && !els.selectionMiniBar.classList.contains('hidden')) {
    running = true;
    last = 0;
    raf = window.requestAnimationFrame(tick);
  }
}

function setupMiniBar() {
  const bar = els.selectionMiniBar;
  if (!bar) return;
  // Keep focus inside an active text annotation when pressing the mini buttons.
  bar.addEventListener('pointerdown', (event) => event.preventDefault());
  if (els.miniDuplicate) {
    els.miniDuplicate.addEventListener('click', (event) => {
      event.preventDefault();
      duplicateSelectedObjects();
      refresh();
    });
  }
  if (els.miniDelete) {
    els.miniDelete.addEventListener('click', (event) => {
      event.preventDefault();
      deleteSelectedObjects();
      refresh();
    });
  }

  on('selection:changed', refresh);
  on('doc:loaded', refresh);
  on('doc:changed', refresh);
  on('doc:cleared', hideBar);
  on('objects:restored', refresh);
  if (els.canvasContainer) {
    els.canvasContainer.addEventListener('focusin', refresh);
    els.canvasContainer.addEventListener('focusout', () => window.setTimeout(refresh, 0));
    els.canvasContainer.addEventListener('transitionend', refresh);
  }
  window.addEventListener('resize', refresh);
  refresh();
}

setupMiniBar();
