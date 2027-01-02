/**
 * Page management tools: reorder, rotate, duplicate, delete, insert blank pages
 * and merge additional PDFs/images into the current document.
 *
 * Page edits are applied to the live page wrappers in the DOM. Exports capture
 * the wrappers in their current order, so reordering/deleting/merging works for
 * every export format without touching the original file on disk. Rotation is
 * baked into the rendered page pixels so annotation coordinates, thumbnails,
 * OCR and exports all stay aligned.
 */
import { createAnnotationFromData, serializeTextAnnotation } from './annotations.js';
import { notifyDocChanged } from './bus.js';
import { PDF_PAGE_WIDTH } from './config.js';
import { getPageWrappers, renderFilePages } from './document.js';
import { els } from './dom.js';
import { resetHistory } from './history.js';
import { createShapeElement } from './objects.js';
import { showToast } from './toast.js';
import { refreshZoomLayout } from './zoom.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getWrapper(index) {
  return getPageWrappers()[index] || null;
}

function notifyPagesChanged(jumpTo = null, { persist = true } = {}) {
  refreshZoomLayout();
  window.dispatchEvent(new CustomEvent('bypass:pages-changed'));
  if (jumpTo) {
    window.dispatchEvent(new CustomEvent('bypass:jump-page', { detail: jumpTo }));
  }
  if (persist) notifyDocChanged('commit', 'page edit');
}

/** Keep dataset page numbers, labels and list order consistent after a page edit. */
export function renumberPages() {
  const wrappers = getPageWrappers();
  wrappers.forEach((wrapper, index) => {
    const pageNumber = index + 1;
    wrapper.dataset.pageNumber = String(pageNumber);
    wrapper.setAttribute('aria-label', `Document page ${pageNumber}`);
  });
  return wrappers.length;
}

function createWrapperFromSource(source, aspect) {
  const wrapper = document.createElement('div');
  wrapper.className = 'pdf-page-wrapper relative bg-white shadow-2xl mb-8 mx-auto';
  wrapper.style.width = `${PDF_PAGE_WIDTH}px`;
  wrapper.dataset.baseAspect = String(aspect);
  wrapper.style.aspectRatio = String(aspect);
  wrapper.dataset.rotation = '0';
  wrapper.dataset.rendered = 'true';
  const stage = document.createElement('div');
  stage.className = 'page-stage';
  const layer = document.createElement('div');
  layer.className = 'annotation-layer';
  stage.append(source, layer);
  wrapper.appendChild(stage);
  return wrapper;
}

function createBlankSource() {
  const canvas = document.createElement('canvas');
  canvas.width = 1588;
  canvas.height = 2246;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  canvas.setAttribute('aria-label', 'Blank page');
  return canvas;
}

/** Create a fresh blank A4 page wrapper (used by Insert blank page). */
export function createBlankWrapper() {
  return createWrapperFromSource(createBlankSource(), 794 / 1123);
}

function cloneSource(source) {
  if (!source) return createBlankSource();
  if (source.tagName === 'CANVAS') {
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d');
    if (context) context.drawImage(source, 0, 0);
    return canvas;
  }
  const image = document.createElement('img');
  image.src = source.currentSrc || source.src || '';
  image.alt = source.alt || '';
  return image;
}

function readSource(wrapper) {
  const stage = wrapper.querySelector('.page-stage');
  if (!stage) return wrapper.querySelector('canvas, img');
  return stage.querySelector(':scope > canvas, :scope > img');
}

/** Move a page one slot earlier (-1) or later (+1). */
export function movePage(index, delta) {
  const wrappers = getPageWrappers();
  const source = wrappers[index];
  const targetIndex = index + delta;
  if (!source || targetIndex < 0 || targetIndex >= wrappers.length) return false;
  const target = wrappers[targetIndex];
  if (delta < 0) {
    els.canvasContainer.insertBefore(source, target);
  } else {
    els.canvasContainer.insertBefore(source, target.nextSibling);
  }
  renumberPages();
  resetHistory();
  notifyPagesChanged(targetIndex + 1);
  return true;
}

function rotateObjectForPage(element, oldW, oldH, newW, newH, factor) {
  const x = ((parseFloat(element.style.left) || 0) / 100) * oldW;
  const y = ((parseFloat(element.style.top) || 0) / 100) * oldH;
  const w = element.offsetWidth;
  const h = element.offsetHeight;
  if (![x, y, w, h, factor].every(Number.isFinite)) return;
  const prevRotation = Number(element.dataset.pageRotation) || 0;
  const prevScale = Number(element.dataset.pageScale) || 1;
  const nextRotation = (prevRotation + 90) % 360;
  const nextScale = prevScale * factor;
  const cx = (oldH - (y + h / 2)) * (newW / oldH);
  const cy = (x + w / 2) * (newH / oldW);
  element.dataset.pageRotation = String(nextRotation);
  element.dataset.pageScale = String(nextScale);
  element.style.left = `${((cx - w / 2) / newW) * 100}%`;
  element.style.top = `${((cy - h / 2) / newH) * 100}%`;
  if (element.classList.contains('doc-object') && element._bypassModel) {
    const model = element._bypassModel;
    // Shapes are sized in page-relative percentages; keep their layout box at
    // the same pixel size so the CSS page-rotation transform stays exact.
    const widthPct = (w / newW) * 100;
    const heightPct = (h / newH) * 100;
    element.style.width = `${widthPct}%`;
    element.style.height = `${heightPct}%`;
    model.x = (parseFloat(element.style.left) || 0);
    model.y = (parseFloat(element.style.top) || 0);
    model.w = widthPct;
    model.h = heightPct;
    model.pageRotation = nextRotation;
    model.pageScale = nextScale;
    // applyShapeStyle composes pageRotation/pageScale with stamp tilt.
    if (model.kind === 'stamp') {
      element.style.transform = `rotate(${nextRotation + (model.rotation ?? -6)}deg) scale(${nextScale})`;
    } else {
      element.style.transform = `rotate(${nextRotation}deg) scale(${nextScale})`;
    }
    element.style.transformOrigin = 'center';
  } else {
    element.style.transform = `rotate(${nextRotation}deg) scale(${nextScale})`;
    element.style.transformOrigin = 'center';
  }
}

function rotatePageCore(wrapper, index) {
  if (!wrapper) return false;
  const source = readSource(wrapper);
  if (!source) return false;
  const sourceWidth = source.tagName === 'CANVAS' ? source.width : source.naturalWidth || source.width;
  const sourceHeight = source.tagName === 'CANVAS' ? source.height : source.naturalHeight || source.height;
  if (!sourceWidth || !sourceHeight) return false;

  const oldW = wrapper.offsetWidth || PDF_PAGE_WIDTH;
  const oldH = wrapper.offsetHeight || (PDF_PAGE_WIDTH * sourceHeight) / sourceWidth;
  const factor = oldW / oldH;
  const newW = oldW;
  const newH = oldW * factor;

  // Rotate the rendered page pixels into a new canvas so exports and clicks
  // work in the rotated coordinate space without CSS transforms on the page.
  const rotated = document.createElement('canvas');
  rotated.width = sourceHeight;
  rotated.height = sourceWidth;
  const context = rotated.getContext('2d');
  if (!context) return false;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, rotated.width, rotated.height);
  context.translate(rotated.width, 0);
  context.rotate(Math.PI / 2);
  context.drawImage(source, 0, 0, sourceWidth, sourceHeight);
  rotated.setAttribute(
    'aria-label',
    source.tagName === 'CANVAS' ? `PDF page ${index + 1}` : `Uploaded document page ${index + 1}`,
  );

  const layer = wrapper.querySelector('.annotation-layer');
  if (layer) {
    Array.from(layer.children).forEach((child) => {
      if (child.classList.contains('doc-object') || child.classList.contains('annotation')) {
        rotateObjectForPage(child, oldW, oldH, newW, newH, factor);
      }
    });
  }

  source.replaceWith(rotated);
  wrapper.dataset.baseAspect = String(sourceHeight / sourceWidth);
  wrapper.dataset.rotation = String(((Number(wrapper.dataset.rotation) || 0) + 90) % 360);
  wrapper.style.aspectRatio = `${newW} / ${newH}`;
  // Pixel cache for saved/duplicated pages must be rebuilt after rotation.
  wrapper._pageImageData = null;
  return true;
}

/** Rotate a page clockwise by 90 degrees (pixels + annotations rotate together). */
export function rotatePage(index) {
  const wrapper = getWrapper(index);
  if (!rotatePageCore(wrapper, index)) return;
  resetHistory();
  notifyPagesChanged(index + 1);
  showToast('Page rotated 90°', { duration: 1500 });
}

/** Delete a page (the document must keep at least one page). */
export function deletePage(index) {
  const wrappers = getPageWrappers();
  if (wrappers.length <= 1) {
    showToast('A document needs at least one page.', { type: 'error' });
    return false;
  }
  const wrapper = wrappers[index];
  if (!wrapper) return false;
  wrapper.remove();
  const count = renumberPages();
  resetHistory();
  notifyPagesChanged(Math.min(index + 1, count));
  showToast(`Page deleted · ${count} page${count === 1 ? '' : 's'} left`, { duration: 1800 });
  return true;
}

/** Duplicate a page, including its text annotations and shapes. */
export function duplicatePage(index) {
  const wrappers = getPageWrappers();
  const source = wrappers[index];
  if (!source) return false;
  const aspect =
    Number(source.dataset.baseAspect) ||
    (source.offsetWidth || 794) / Math.max(1, source.offsetHeight || 1123);
  const newWrapper = createWrapperFromSource(cloneSource(readSource(source)), aspect);
  source.insertAdjacentElement('afterend', newWrapper);
  renumberPages();
  const newPageNumber = index + 2;
  // Copy the source page's text annotations and shapes onto the new page.
  const sourceLayer = source.querySelector('.annotation-layer');
  const targetLayer = newWrapper.querySelector('.annotation-layer');
  if (sourceLayer && targetLayer) {
    for (const child of Array.from(sourceLayer.children)) {
      try {
        if (child.classList.contains('annotation')) {
          const data = serializeTextAnnotation(child, index + 1);
          if (data) createAnnotationFromData({ ...data, page: newPageNumber }, newWrapper, { focus: false });
        } else if (child.classList.contains('doc-object') && child._bypassModel) {
          const model = JSON.parse(JSON.stringify(child._bypassModel));
          model.page = newPageNumber;
          createShapeElement(model, { select: false });
        }
      } catch (error) {
        console.warn('Unable to copy an object to the duplicated page.', error);
      }
    }
  }
  resetHistory();
  notifyPagesChanged(newPageNumber);
  showToast(`Page duplicated · now ${wrappers.length + 1} pages`, { duration: 1800 });
  return true;
}

/** Insert a blank A4 page after the given index. */
export function insertBlankPage(afterIndex) {
  const wrappers = getPageWrappers();
  const anchor = wrappers[clamp(afterIndex, 0, Math.max(0, wrappers.length - 1))];
  const blank = createBlankWrapper();
  if (anchor) {
    anchor.insertAdjacentElement('afterend', blank);
  } else {
    els.canvasContainer.appendChild(blank);
  }
  const count = renumberPages();
  resetHistory();
  notifyPagesChanged(Math.min(count, afterIndex + 2));
  showToast(`Blank page added · now ${count} pages`, { duration: 1800 });
  return true;
}

/** Append pages from another PDF or image file to the end of the document. */
export async function appendPagesFromFile(file) {
  if (!file) return 0;
  const temp = document.createElement('div');
  const result = await renderFilePages(file, temp, { registerLayouts: true, trackObjectUrl: false });
  const added = Array.from(temp.children);
  if (!added.length) throw new Error('No pages were found in that file.');
  added.forEach((wrapper) => {
    if (!wrapper.dataset.baseAspect) {
      const aspect =
        Number(wrapper.style.aspectRatio) ||
        (wrapper.offsetWidth || 794) / Math.max(1, wrapper.offsetHeight || 1123);
      wrapper.dataset.baseAspect = String(aspect);
      wrapper.style.aspectRatio = String(aspect);
    }
    if (!wrapper.dataset.rotation) wrapper.dataset.rotation = '0';
    els.canvasContainer.appendChild(wrapper);
  });
  temp.replaceChildren();
  const total = renumberPages();
  const firstAdded = total - added.length + 1;
  resetHistory();
  notifyPagesChanged(firstAdded);
  const sourceLabel = file.name ? ` from ${file.name}` : '';
  showToast(`Added ${result.pageCount} page${result.pageCount === 1 ? '' : 's'}${sourceLabel}`, { duration: 2200 });
  return result.pageCount;
}

// ---------------------------------------------------------------------------
// Persist page edits (autosave + .bypass projects)
// ---------------------------------------------------------------------------

function sourceToDataUrl(source) {
  if (!source) return '';
  try {
    if (source.tagName === 'CANVAS') {
      return source.toDataURL('image/jpeg', 0.92);
    }
    if (source.tagName === 'IMG') {
      if (/^data:image\//i.test(source.src || '')) return source.src;
      const width = source.naturalWidth || source.width;
      const height = source.naturalHeight || source.height;
      if (!width || !height) return '';
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) return '';
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
      context.drawImage(source, 0, 0, width, height);
      return canvas.toDataURL('image/jpeg', 0.92);
    }
  } catch (error) {
    console.warn('Unable to snapshot a page for saving.', error);
  }
  return '';
}

/**
 * Describe the current page order/sources compactly. Pages that still come
 * straight from the original file are stored as an index + rotation; derived
 * pages (duplicates, blanks, merged files) are stored as embedded images.
 */
export function serializePagePlan() {
  const pages = getPageWrappers().map((wrapper) => {
    const originalIndex = wrapper._originalPageIndex;
    if (Number.isInteger(originalIndex) && originalIndex >= 0) {
      const rotation = ((Number(wrapper.dataset.rotation) || 0) % 360 + 360) % 360;
      return { type: 'original', originalPage: originalIndex, rotation };
    }
    if (!wrapper._pageImageData) {
      wrapper._pageImageData = sourceToDataUrl(readSource(wrapper));
    }
    const aspect =
      Number(wrapper.dataset.baseAspect) ||
      (wrapper.offsetWidth || 794) / Math.max(1, wrapper.offsetHeight || 1123);
    return { type: 'image', dataUrl: wrapper._pageImageData || '', aspect };
  });
  return { version: 1, pages };
}

function loadImageElement(dataUrl) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = dataUrl;
  });
}

async function createImageWrapperFromDataUrl(dataUrl, fallbackAspect) {
  const image = await loadImageElement(dataUrl);
  if (!image || !image.naturalWidth || !image.naturalHeight) return null;
  const aspect = image.naturalWidth / image.naturalHeight || Number(fallbackAspect) || 794 / 1123;
  image.alt = 'Restored document page';
  const wrapper = createWrapperFromSource(image, aspect);
  wrapper.dataset.rendered = 'true';
  return wrapper;
}

/**
 * Rebuild page order, rotations and derived pages from a saved plan after the
 * original file has been re-rendered. Safe to call before restoreAllObjects.
 */
export async function restorePagePlan(plan) {
  const entries = Array.isArray(plan?.pages) ? plan.pages : null;
  if (!entries || !entries.length) return false;
  const originals = getPageWrappers();
  if (!originals.length) return false;

  const ordered = [];
  const usedOriginals = new Set();
  const pendingRotations = new Map();
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    if (entry.type === 'original') {
      const index = Number(entry.originalPage);
      if (!Number.isInteger(index) || !originals[index] || usedOriginals.has(index)) continue;
      usedOriginals.add(index);
      const wrapper = originals[index];
      const rotation = (((Math.round((Number(entry.rotation) || 0) / 90) * 90) % 360) + 360) % 360;
      if (rotation) pendingRotations.set(wrapper, rotation);
      ordered.push(wrapper);
    } else if (entry.type === 'image' && typeof entry.dataUrl === 'string' && entry.dataUrl.startsWith('data:image/')) {
      // eslint-disable-next-line no-await-in-loop
      const wrapper = await createImageWrapperFromDataUrl(entry.dataUrl, entry.aspect);
      if (wrapper) ordered.push(wrapper);
    }
  }
  if (!ordered.length) return false;

  // Reorder the original wrappers and drop pages removed by the user.
  ordered.forEach((wrapper) => els.canvasContainer.appendChild(wrapper));
  originals.forEach((wrapper) => {
    if (!ordered.includes(wrapper)) wrapper.remove();
  });

  // Re-apply rotation to original pages (derived images already carry theirs).
  ordered.forEach((wrapper, index) => {
    const target = pendingRotations.get(wrapper) || 0;
    for (let turns = 0; turns < target / 90; turns += 1) {
      rotatePageCore(wrapper, index);
    }
  });

  renumberPages();
  resetHistory();
  notifyPagesChanged(null, { persist: false });
  return true;
}

/** Reset rotation previews before a document is cleared. */
export function resetPageOps() {
  renumberPages();
}
