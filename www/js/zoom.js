import { PDF_PAGE_WIDTH } from './config.js';
import { els } from './dom.js';
import { state } from './state.js';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
const EPSILON = 0.001;

function clampZoom(zoom) {
  const rounded = Math.round(zoom * 100) / 100;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, rounded));
}

/** Zoom level is relative to fit-width: 1 = page fits the available width. */
function getFitScale() {
  if (!els.pageScroll || els.pageScroll.clientWidth <= 0) return 1;
  const styles = window.getComputedStyle(els.pageScroll);
  const horizontalPadding =
    (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
  const availableWidth = els.pageScroll.clientWidth - horizontalPadding;
  if (!Number.isFinite(availableWidth) || availableWidth <= 0) return 1;
  return Math.min(1, availableWidth / PDF_PAGE_WIDTH);
}

function updateZoomControls() {
  if (els.zoomPercent) {
    els.zoomPercent.textContent = `${Math.round(state.zoom * 100)}%`;
  }
  if (els.zoomOut) els.zoomOut.disabled = state.zoom <= MIN_ZOOM + EPSILON;
  if (els.zoomIn) els.zoomIn.disabled = state.zoom >= MAX_ZOOM - EPSILON;
  if (els.zoomFit) {
    const atFit = Math.abs(state.zoom - 1) <= EPSILON;
    els.zoomFit.classList.toggle('is-active', atFit);
    els.zoomFit.setAttribute('aria-pressed', atFit ? 'true' : 'false');
  }
}

function isZoomAllowed() {
  const workspaceHidden =
    !els.documentWorkspace || els.documentWorkspace.classList.contains('hidden');
  if (workspaceHidden) return false;
  if (els.canvasContainer && els.canvasContainer.classList.contains('exporting')) return false;
  return true;
}

/**
 * Resize the zoom viewport and scale the A4 page to fit the current zoom.
 * `centerRatio`/`previousWidth` keep the horizontal scroll anchored while zooming
 * from the toolbar/keyboard. `focal` keeps the page point under the user's
 * fingers/cursor fixed on screen while zooming (pinch / Ctrl+wheel).
 */
export function refreshZoomLayout({ centerRatio = null, previousWidth = null, focal = null } = {}) {
  if (!els.pageZoomViewport || !els.pdfExportPage) return;
  const workspaceHidden =
    !els.documentWorkspace || els.documentWorkspace.classList.contains('hidden');
  if (workspaceHidden || !els.pageScroll || els.pageScroll.clientWidth <= 0) {
    updateZoomControls();
    return;
  }

  const fitScale = getFitScale();
  const visualScale = fitScale * state.zoom;
  const viewportWidth = PDF_PAGE_WIDTH * visualScale;
  const viewportHeight = els.pdfExportPage.offsetHeight * visualScale;
  const roundedWidth = Math.round(viewportWidth);
  const roundedHeight = Math.round(viewportHeight);

  els.pageZoomViewport.style.setProperty('--doc-visual-scale', String(visualScale));
  els.pageZoomViewport.style.width = `${roundedWidth}px`;
  els.pageZoomViewport.style.height = `${roundedHeight}px`;

  if (focal) {
    const scroller = els.pageScroll;
    const maxScrollLeft = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const targetLeft =
      focal.scrollLeft + focal.viewportLeft - focal.clientX + focal.xRatio * roundedWidth;
    scroller.scrollLeft = Math.max(0, Math.min(maxScrollLeft, targetLeft));

    if (Number.isFinite(focal.yRatio) && Number.isFinite(focal.clientY)) {
      const targetTop = window.scrollY + focal.viewportTop - focal.clientY + focal.yRatio * roundedHeight;
      window.scrollTo(window.scrollX, Math.max(0, targetTop));
    }
  } else if (centerRatio !== null && previousWidth && previousWidth > 0) {
    const targetLeft = centerRatio * viewportWidth - els.pageScroll.clientWidth / 2;
    els.pageScroll.scrollLeft = Math.max(0, targetLeft);
  }
  updateZoomControls();
}

export function setZoom(nextZoom, focalPoint = null) {
  const clamped = clampZoom(nextZoom);
  if (Math.abs(clamped - state.zoom) < EPSILON) return;

  const scroller = els.pageScroll;
  const viewport = els.pageZoomViewport;
  let centerRatio = null;
  let previousWidth = null;
  let focal = null;

  if (scroller && viewport && viewport.offsetWidth > 0) {
    const rect = viewport.getBoundingClientRect();
    previousWidth = viewport.offsetWidth;
    if (
      focalPoint &&
      Number.isFinite(focalPoint.clientX) &&
      rect.width > 0 &&
      rect.height > 0
    ) {
      focal = {
        clientX: focalPoint.clientX,
        clientY: focalPoint.clientY,
        xRatio: (focalPoint.clientX - rect.left) / rect.width,
        yRatio: (focalPoint.clientY - rect.top) / rect.height,
        viewportLeft: rect.left,
        viewportTop: rect.top,
        scrollLeft: scroller.scrollLeft,
      };
    } else {
      centerRatio = (scroller.scrollLeft + scroller.clientWidth / 2) / previousWidth;
    }
  }

  state.zoom = clamped;
  refreshZoomLayout({ centerRatio, previousWidth, focal });
}

export function zoomIn() {
  setZoom(state.zoom + ZOOM_STEP);
}

export function zoomOut() {
  setZoom(state.zoom - ZOOM_STEP);
}

export function resetZoom() {
  state.zoom = 1;
  if (els.pageZoomViewport) {
    els.pageZoomViewport.style.width = '';
    els.pageZoomViewport.style.height = '';
    els.pageZoomViewport.style.setProperty('--doc-visual-scale', '1');
  }
  if (els.pageScroll) els.pageScroll.scrollLeft = 0;
  updateZoomControls();
}

/** Return to 100% (fit-width) and recenter the page horizontally. */
export function resetZoomToFit() {
  state.zoom = 1;
  refreshZoomLayout();
  if (els.pageScroll) els.pageScroll.scrollLeft = 0;
}

function isEditableTarget(target) {
  return Boolean(
    target &&
      target.closest &&
      target.closest('input, select, textarea, [contenteditable="true"]'),
  );
}

if (els.zoomIn) els.zoomIn.addEventListener('click', zoomIn);
if (els.zoomOut) els.zoomOut.addEventListener('click', zoomOut);
if (els.zoomPercent) els.zoomPercent.addEventListener('click', resetZoomToFit);
if (els.zoomFit) els.zoomFit.addEventListener('click', resetZoomToFit);

if (els.pageScroll) {
  els.pageScroll.addEventListener(
    'wheel',
    (event) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (!isZoomAllowed()) return;
      event.preventDefault();
      setZoom(state.zoom + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP), {
        clientX: event.clientX,
        clientY: event.clientY,
      });
    },
    { passive: false },
  );

  // Touch pinch zoom: two fingers spread/pinch to zoom in/out around their
  // midpoint, so the part of the page being touched stays under the fingers.
  let pinch = null;

  function getTouchPair(touches) {
    if (!touches || touches.length !== 2) return null;
    return [touches[0], touches[1]];
  }

  function getPinchMetrics(pair) {
    return {
      distance: Math.hypot(
        pair[1].clientX - pair[0].clientX,
        pair[1].clientY - pair[0].clientY,
      ),
      midX: (pair[0].clientX + pair[1].clientX) / 2,
      midY: (pair[0].clientY + pair[1].clientY) / 2,
    };
  }

  els.pageScroll.addEventListener(
    'touchstart',
    (event) => {
      if (!isZoomAllowed() || event.touches.length !== 2) return;
      const pair = getTouchPair(event.touches);
      const metrics = getPinchMetrics(pair);
      if (metrics.distance < 1) return;
      pinch = { lastDistance: metrics.distance };
      if (event.cancelable) event.preventDefault();
    },
    { passive: false },
  );

  els.pageScroll.addEventListener(
    'touchmove',
    (event) => {
      if (!pinch) return;
      if (event.touches.length !== 2) {
        pinch = null;
        return;
      }
      if (event.cancelable) event.preventDefault();
      const pair = getTouchPair(event.touches);
      const metrics = getPinchMetrics(pair);
      if (metrics.distance < 1 || pinch.lastDistance < 1) return;
      const factor = metrics.distance / pinch.lastDistance;
      pinch.lastDistance = metrics.distance;
      if (!Number.isFinite(factor) || factor <= 0) return;
      setZoom(state.zoom * factor, { clientX: metrics.midX, clientY: metrics.midY });
    },
    { passive: false },
  );

  const endPinch = (event) => {
    if (!event.touches || event.touches.length < 2) pinch = null;
  };
  els.pageScroll.addEventListener('touchend', endPinch);
  els.pageScroll.addEventListener('touchcancel', endPinch);
}

document.addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey)) return;
  if (!isZoomAllowed()) return;
  if (isEditableTarget(event.target)) return;

  if (event.key === '+' || event.key === '=') {
    event.preventDefault();
    zoomIn();
  } else if (event.key === '-' || event.key === '_') {
    event.preventDefault();
    zoomOut();
  } else if (event.key === '0') {
    event.preventDefault();
    resetZoomToFit();
  }
});

let resizeFrame = 0;
window.addEventListener('resize', () => {
  if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
  resizeFrame = window.requestAnimationFrame(() => {
    resizeFrame = 0;
    if (!els.pageScroll || els.pageScroll.clientWidth <= 0) return;
    const viewport = els.pageZoomViewport;
    if (!viewport || viewport.offsetWidth <= 0) return;
    const previousWidth = viewport.offsetWidth;
    const centerRatio =
      (els.pageScroll.scrollLeft + els.pageScroll.clientWidth / 2) / previousWidth;
    refreshZoomLayout({ centerRatio, previousWidth });
  });
});

updateZoomControls();
