import { notifyDocChanged, on } from './bus.js';
import {
  createAnnotationFromData,
  deleteAnnotation,
  insertTextAnnotation,
  serializeTextAnnotation,
  setActiveAnnotation,
} from './annotations.js';
import { els } from './dom.js';
import { anyModalOpen } from './modal.js';
import { closeSidePanels, onDrawerTabOpen } from './panels.js';
import {
  clearSelection,
  getSelection,
  isSelected,
  removeFromSelection,
  selectMany,
  selectOnly,
  toggleSelection,
} from './selection.js';
import { state } from './state.js';
import { showToast } from './toast.js';
import { setRectCoverHandler, setShapePlacementHandler } from './tools.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const SHAPE_DEFAULTS = {
  rect: { width: 170, height: 72, strokeWidth: 3 },
  ellipse: { width: 140, height: 92, strokeWidth: 3 },
  arrow: { width: 175, height: 64, strokeWidth: 3 },
  check: { width: 68, height: 68, strokeWidth: 5 },
  highlight: { width: 210, height: 34, opacity: 0.45 },
  whiteout: { width: 185, height: 44 },
  redact: { width: 185, height: 44 },
};

const SHAPE_LABELS = {
  rect: 'Rectangle',
  ellipse: 'Circle',
  arrow: 'Arrow',
  check: 'Check mark',
  highlight: 'Highlight',
  whiteout: 'Whiteout',
  redact: 'Redaction',
  stamp: 'Stamp',
  signature: 'Signature',
  image: 'Image',
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function hexToRgba(color, alpha) {
  const value = String(color || '').trim();
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    const [r, g, b] = value
      .slice(1)
      .split('')
      .map((part) => parseInt(part + part, 16));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    const r = parseInt(value.slice(1, 3), 16);
    const g = parseInt(value.slice(3, 5), 16);
    const b = parseInt(value.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return value || '#fde047';
}

function getPageWrappers() {
  return Array.from(document.querySelectorAll('#pdf-canvas-container .pdf-page-wrapper'));
}

function getPageWrapper(pageNumber) {
  const pages = getPageWrappers();
  if (!pages.length) return null;
  return pages[clamp(Number(pageNumber) || 1, 1, pages.length) - 1] || null;
}

function getPageNumber(pageWrapper) {
  const pages = getPageWrappers();
  const index = pages.indexOf(pageWrapper);
  return index >= 0 ? index + 1 : Number(pageWrapper?.dataset.pageNumber) || 1;
}

function createSvg(viewBox = '0 0 100 100') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.display = 'block';
  svg.style.overflow = 'visible';
  svg.style.pointerEvents = 'none';
  return svg;
}

function strokeToPath(points) {
  if (!Array.isArray(points) || !points.length) return '';
  if (points.length === 1) {
    return `M ${points[0][0]} ${points[0][1]} l 0.1 0`;
  }
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1];
    const current = points[i];
    const midX = (previous[0] + current[0]) / 2;
    const midY = (previous[1] + current[1]) / 2;
    d += ` Q ${previous[0]} ${previous[1]} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

function applyShapeStyle(element, model) {
  const kind = model.kind;
  element.style.left = `${clamp(model.x, 0, 100)}%`;
  element.style.top = `${clamp(model.y, 0, 100)}%`;
  element.style.width = `${clamp(model.w, 0, 100)}%`;
  element.style.height = `${clamp(model.h, 0, 100)}%`;
  element.style.opacity = '';
  element.style.transform = '';
  element.style.transformOrigin = '';
  element.style.border = '0';
  element.style.borderRadius = '0';
  element.style.background = 'transparent';
  element.style.display = 'block';

  if (kind === 'rect' || kind === 'ellipse') {
    element.style.border = `${model.strokeWidth || 3}px solid ${model.color || '#dc2626'}`;
    element.style.borderRadius = kind === 'ellipse' ? '50%' : '4px';
    element.style.boxSizing = 'border-box';
  } else if (kind === 'highlight') {
    element.style.background = hexToRgba(model.color || '#fde047', model.opacity ?? 0.45);
    element.style.borderRadius = '4px';
  } else if (kind === 'whiteout' || kind === 'redact') {
    element.style.background = model.color || (kind === 'redact' ? '#0f172a' : '#ffffff');
    element.style.borderRadius = '2px';
  } else if (kind === 'stamp') {
    element.style.color = model.color || '#dc2626';
    element.style.border = `${model.strokeWidth || 3}px solid ${model.color || '#dc2626'}`;
    element.style.borderRadius = '8px';
    element.style.background = 'rgba(255, 255, 255, 0.86)';
    element.style.display = 'flex';
    element.style.alignItems = 'center';
    element.style.justifyContent = 'center';
    element.style.boxSizing = 'border-box';
    element.style.fontFamily = model.fontFamily || 'Arial, Helvetica, sans-serif';
    element.style.fontWeight = '800';
    element.style.fontSize = `${model.fontSize || 24}px`;
    element.style.lineHeight = '1';
    element.style.letterSpacing = '0.08em';
    element.style.textTransform = 'uppercase';
    element.style.overflow = 'hidden';
    element.style.whiteSpace = 'nowrap';
    element.style.transform = `rotate(${model.rotation ?? -6}deg)`;
    element.style.transformOrigin = 'center';
  } else if (kind === 'signature') {
    element.style.background = 'transparent';
  } else if (kind === 'image') {
    element.style.background = 'transparent';
  }

  // Pages rotated after an object was placed carry a baked rotation on the
  // object so it stays aligned with the page content in every export.
  const pageRotation = Number(model.pageRotation) || 0;
  const pageScale = Number(model.pageScale) || 1;
  if (pageRotation || pageScale !== 1) {
    const baseTilt = kind === 'stamp' ? (model.rotation ?? -6) : 0;
    element.style.transform = `rotate(${pageRotation + baseTilt}deg) scale(${pageScale})`;
    element.style.transformOrigin = 'center';
  }

  // Give inline SVGs explicit pixel dimensions so html2canvas (which renders
  // serialized SVG images) captures them at the same size as the live DOM.
  const svg = element.querySelector('.shape-inner > svg');
  if (svg) {
    const pageWrapper = element.closest('.pdf-page-wrapper') || getPageWrapper(model.page);
    const layoutWidth = pageWrapper?.offsetWidth || 794;
    const layoutHeight = pageWrapper?.offsetHeight || 1123;
    const svgWidth = Math.max(1, Math.round(((model.w || 0) / 100) * layoutWidth));
    const svgHeight = Math.max(1, Math.round(((model.h || 0) / 100) * layoutHeight));
    svg.setAttribute('width', String(svgWidth));
    svg.setAttribute('height', String(svgHeight));
  }
}

function updateShapeInner(element, model) {
  const inner = element.querySelector('.shape-inner');
  if (!inner) return;
  if (model.kind === 'signature') {
    const svg = createSvg();
    const strokeColor = model.color || '#172033';
    const strokeWidth = model.strokeWidth || 3;
    (model.strokes || []).forEach((stroke) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', strokeToPath(stroke));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', strokeColor);
      path.setAttribute('stroke-width', String(strokeWidth));
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      path.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(path);
    });
    inner.replaceChildren(svg);
  } else if (model.kind === 'arrow' || model.kind === 'check') {
    const svg = createSvg();
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', model.kind === 'check' ? 'M14 54 L38 80 L86 18' : 'M4 50 H94 M94 50 L74 32 M94 50 L74 68');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', model.color || '#dc2626');
    path.setAttribute('stroke-width', String(model.strokeWidth || 3));
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(path);
    inner.replaceChildren(svg);
  } else if (model.kind === 'stamp') {
    const span = document.createElement('span');
    span.className = 'stamp-label';
    span.textContent = (model.text || 'STAMP').toUpperCase();
    inner.replaceChildren(span);
  } else if (model.kind === 'image') {
    const image = document.createElement('img');
    image.src = model.src || '';
    image.alt = model.alt || 'Signature image';
    image.draggable = false;
    image.style.width = '100%';
    image.style.height = '100%';
    image.style.objectFit = 'contain';
    image.style.pointerEvents = 'none';
    inner.replaceChildren(image);
  }
}

function serializeShapeElement(element, pageNumber) {
  const model = element._bypassModel;
  if (!model) return null;
  return JSON.parse(JSON.stringify({ ...model, page: pageNumber }));
}

function startShapeDrag(element, event) {
  event.preventDefault();
  event.stopPropagation();
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  if (event.shiftKey) {
    setActiveAnnotation(null, { preserveSelection: true });
    toggleSelection(element);
    return;
  }
  if (!isSelected(element)) {
    setActiveAnnotation(null);
    selectOnly(element);
  } else {
    setActiveAnnotation(null, { preserveSelection: true });
  }

  const selection = getSelection();
  const items = selection.includes(element) && selection.length > 1 ? selection : [element];
  const startX = event.clientX;
  const startY = event.clientY;
  const starts = items
    .map((item) => {
      const pageWrapper = item.closest('.pdf-page-wrapper');
      if (!pageWrapper) return null;
      const bounds = pageWrapper.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return null;
      const layoutWidth = pageWrapper.offsetWidth;
      const layoutHeight = pageWrapper.offsetHeight;
      return {
        item,
        layoutWidth,
        layoutHeight,
        scaleX: layoutWidth / bounds.width,
        scaleY: layoutHeight / bounds.height,
        leftPct: parseFloat(item.style.left) || 0,
        topPct: parseFloat(item.style.top) || 0,
        widthPct: (item.offsetWidth / layoutWidth) * 100,
        heightPct: (item.offsetHeight / layoutHeight) * 100,
      };
    })
    .filter(Boolean);
  if (!starts.length) return;

  let moved = false;
  function move(moveEvent) {
    const dxScreen = moveEvent.clientX - startX;
    const dyScreen = moveEvent.clientY - startY;
    if (Math.hypot(dxScreen, dyScreen) > 2) moved = true;
    starts.forEach((start) => {
      const maxLeft = Math.max(0, 100 - start.widthPct);
      const maxTop = Math.max(0, 100 - start.heightPct);
      const left = clamp(
        start.leftPct + (dxScreen * start.scaleX * 100) / start.layoutWidth,
        0,
        maxLeft,
      );
      const top = clamp(
        start.topPct + (dyScreen * start.scaleY * 100) / start.layoutHeight,
        0,
        maxTop,
      );
      start.item.style.left = `${left}%`;
      start.item.style.top = `${top}%`;
      if (start.item._bypassModel) {
        start.item._bypassModel.x = left;
        start.item._bypassModel.y = top;
      }
    });
  }
  function stop() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
    if (moved) notifyDocChanged('commit', 'move');
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
}

function startShapeResize(element, event) {
  event.preventDefault();
  event.stopPropagation();
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const model = element._bypassModel;
  const pageWrapper = element.closest('.pdf-page-wrapper');
  if (!model || !pageWrapper) return;
  if (!isSelected(element)) {
    setActiveAnnotation(null);
    selectOnly(element);
  }
  const bounds = pageWrapper.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return;
  const layoutWidth = pageWrapper.offsetWidth;
  const layoutHeight = pageWrapper.offsetHeight;
  const scaleX = layoutWidth / bounds.width;
  const scaleY = layoutHeight / bounds.height;
  const startX = event.clientX;
  const startY = event.clientY;
  const startXPx = (model.x / 100) * layoutWidth;
  const startYPx = (model.y / 100) * layoutHeight;
  const startWPx = (model.w / 100) * layoutWidth;
  const startHPx = (model.h / 100) * layoutHeight;
  const startFontSize = model.fontSize || 24;
  let resized = false;

  function move(moveEvent) {
    const dx = (moveEvent.clientX - startX) * scaleX;
    const dy = (moveEvent.clientY - startY) * scaleY;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) resized = true;
    const minW = 18;
    const minH = 18;
    const maxW = Math.max(minW, layoutWidth - startXPx);
    const maxH = Math.max(minH, layoutHeight - startYPx);
    const nextW = clamp(startWPx + dx, minW, maxW);
    const nextH = clamp(startHPx + dy, minH, maxH);
    model.w = (nextW / layoutWidth) * 100;
    model.h = (nextH / layoutHeight) * 100;
    if (model.kind === 'stamp') {
      model.fontSize = clamp(startFontSize * (nextH / startHPx), 8, 160);
    }
    applyShapeStyle(element, model);
  }
  function stop() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
    if (resized) notifyDocChanged('commit', 'resize');
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
}

export function createShapeElement(rawModel, { select = false } = {}) {
  const model = { ...rawModel };
  const pageWrapper = getPageWrapper(model.page);
  if (!pageWrapper) return null;
  const layer = pageWrapper.querySelector('.annotation-layer');
  if (!layer) return null;
  model.page = getPageNumber(pageWrapper);
  model.color =
    model.color ||
    (model.kind === 'highlight'
      ? '#fde047'
      : model.kind === 'check'
        ? '#16a34a'
        : model.kind === 'whiteout'
          ? '#ffffff'
          : model.kind === 'redact'
            ? '#0f172a'
            : model.kind === 'signature'
              ? '#172033'
              : state.shapeColor || '#dc2626');
  if (model.strokeWidth === undefined) {
    model.strokeWidth =
      model.kind === 'check'
        ? 5
        : model.kind === 'signature'
          ? 3
          : model.kind === 'stamp'
            ? 3
            : Number(state.strokeWidth) || 3;
  }

  const element = document.createElement('div');
  element.className = `doc-object doc-object--${model.kind}`;
  element.dataset.object = model.kind;
  element.tabIndex = 0;
  element._bypassModel = model;

  const inner = document.createElement('div');
  inner.className = 'shape-inner';
  inner.style.width = '100%';
  inner.style.height = '100%';
  inner.style.position = 'relative';
  inner.style.pointerEvents = 'none';
  element.appendChild(inner);
  updateShapeInner(element, model);
  applyShapeStyle(element, model);

  const controls = document.createElement('span');
  controls.className = 'annotation-controls object-controls';
  const dragButton = document.createElement('button');
  dragButton.className = 'annotation-control annotation-drag';
  dragButton.type = 'button';
  dragButton.textContent = '⋮⋮';
  dragButton.title = 'Drag to move';
  dragButton.setAttribute('aria-label', 'Drag to move object');
  dragButton.addEventListener('pointerdown', (event) => startShapeDrag(element, event));

  const removeButton = document.createElement('button');
  removeButton.className = 'annotation-control';
  removeButton.type = 'button';
  removeButton.textContent = '×';
  removeButton.title = 'Delete object';
  removeButton.setAttribute('aria-label', 'Delete object');
  removeButton.addEventListener('pointerdown', (event) => event.stopPropagation());
  removeButton.addEventListener('click', (event) => {
    event.stopPropagation();
    element.remove();
    removeFromSelection(element);
    if (state.activeAnnotation && !state.activeAnnotation.isConnected) setActiveAnnotation(null);
    notifyDocChanged('commit', 'delete');
  });
  controls.append(dragButton, removeButton);

  const resizeHandle = document.createElement('span');
  resizeHandle.className = 'object-resize';
  resizeHandle.setAttribute('role', 'button');
  resizeHandle.setAttribute('aria-label', 'Resize object');
  resizeHandle.title = 'Drag to resize';
  resizeHandle.textContent = '⤢';
  resizeHandle.addEventListener('pointerdown', (event) => startShapeResize(element, event));

  element.append(controls, resizeHandle);

  element.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.annotation-control, .object-resize')) return;
    startShapeDrag(element, event);
  });
  element.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setActiveAnnotation(null);
      selectOnly(element);
    }
  });

  layer.appendChild(element);
  if (select) {
    setActiveAnnotation(null);
    selectOnly(element);
  }
  return element;
}

export function createShape(rawModel, { commit = true, select = true } = {}) {
  const element = createShapeElement(rawModel, { select });
  if (!element) return null;
  if (commit) notifyDocChanged('commit', 'add shape');
  return element;
}

function getPageDims(pageWrapper) {
  return {
    width: pageWrapper.offsetWidth || 794,
    height: pageWrapper.offsetHeight || 1123,
  };
}

function placeShapeOnPage(tool, pageWrapper, layoutX, layoutY) {
  const defaults = SHAPE_DEFAULTS[tool];
  if (!defaults) return null;
  const { width: pageWidth, height: pageHeight } = getPageDims(pageWrapper);
  const widthPx = Math.min(defaults.width, pageWidth - 12);
  const heightPx = Math.min(defaults.height, pageHeight - 12);
  const xPx = clamp(layoutX - widthPx / 2, 0, Math.max(0, pageWidth - widthPx));
  const yPx = clamp(layoutY - heightPx / 2, 0, Math.max(0, pageHeight - heightPx));
  const color =
    tool === 'highlight'
      ? '#fde047'
      : tool === 'whiteout'
        ? '#ffffff'
        : tool === 'redact'
          ? '#0f172a'
          : tool === 'check'
            ? '#16a34a'
            : state.shapeColor || '#dc2626';
  const model = {
    id: state.newId(),
    kind: tool,
    page: getPageNumber(pageWrapper),
    x: (xPx / pageWidth) * 100,
    y: (yPx / pageHeight) * 100,
    w: (widthPx / pageWidth) * 100,
    h: (heightPx / pageHeight) * 100,
    color,
    strokeWidth: defaults.strokeWidth ?? (Number(state.strokeWidth) || 3),
    opacity: defaults.opacity,
  };
  return createShape(model);
}

export function insertSignatureShape({ strokes, aspect = 3 }) {
  const pageWrapper = getPageWrapper(state.currentPageNumber);
  if (!pageWrapper) return null;
  const { width: pageWidth, height: pageHeight } = getPageDims(pageWrapper);
  const widthPx = 200;
  const heightPx = clamp(widthPx / (aspect || 3), 42, 150);
  const wPct = (widthPx / pageWidth) * 100;
  const hPct = (heightPx / pageHeight) * 100;
  return createShape({
    id: state.newId(),
    kind: 'signature',
    page: getPageNumber(pageWrapper),
    x: clamp((100 - wPct) / 2, 0, 100 - wPct),
    y: clamp(52 - hPct / 2, 0, 100 - hPct),
    w: wPct,
    h: hPct,
    strokes,
    color: state.signatureColor || '#172033',
    strokeWidth: Number(state.signatureWidth) || 3,
  });
}

export function insertImageShape(dataUrl, { aspect = 2 } = {}) {
  const pageWrapper = getPageWrapper(state.currentPageNumber);
  if (!pageWrapper) return null;
  const { width: pageWidth, height: pageHeight } = getPageDims(pageWrapper);
  const widthPx = 220;
  const heightPx = clamp(widthPx / (aspect || 2), 44, 280);
  const wPct = (widthPx / pageWidth) * 100;
  const hPct = (heightPx / pageHeight) * 100;
  return createShape({
    id: state.newId(),
    kind: 'image',
    page: getPageNumber(pageWrapper),
    x: clamp((100 - wPct) / 2, 0, 100 - wPct),
    y: clamp(52 - hPct / 2, 0, 100 - hPct),
    w: wPct,
    h: hPct,
    src: dataUrl,
    alt: 'Signature',
  });
}

export function insertStamp({ text, color = '#dc2626', page = state.currentPageNumber, xPct = null, yPct = null }) {
  const label = String(text || '').trim();
  if (!label) return null;
  const pageWrapper = getPageWrapper(page);
  if (!pageWrapper) return null;
  const { width: pageWidth, height: pageHeight } = getPageDims(pageWrapper);
  const fontSize = 24;
  const widthPx = clamp(label.length * fontSize * 0.72 + 52, 128, 460);
  const heightPx = 60;
  const wPct = (widthPx / pageWidth) * 100;
  const hPct = (heightPx / pageHeight) * 100;
  const defaultX = (100 - wPct) / 2;
  const defaultY = 46;
  return createShape({
    id: state.newId(),
    kind: 'stamp',
    page: getPageNumber(pageWrapper),
    x: clamp(xPct ?? defaultX, 0, Math.max(0, 100 - wPct)),
    y: clamp(yPct ?? defaultY, 0, Math.max(0, 100 - hPct)),
    w: wPct,
    h: hPct,
    text: label.toUpperCase(),
    color,
    fontSize,
    strokeWidth: 3,
    rotation: -6,
  });
}

// ---------------------------------------------------------------------------
// Serialization / restore
// ---------------------------------------------------------------------------

export function serializeAllObjects() {
  const objects = [];
  getPageWrappers().forEach((pageWrapper, index) => {
    const pageNumber = index + 1;
    const layer = pageWrapper.querySelector('.annotation-layer');
    if (!layer) return;
    for (const child of Array.from(layer.children)) {
      if (child.classList.contains('doc-object')) {
        const data = serializeShapeElement(child, pageNumber);
        if (data) objects.push(data);
      } else if (child.classList.contains('annotation')) {
        const data = serializeTextAnnotation(child, pageNumber);
        if (data) objects.push(data);
      }
    }
  });
  return { version: 1, objects };
}

export function restoreAllObjects(snapshot) {
  const objects = Array.isArray(snapshot) ? snapshot : snapshot?.objects || [];
  clearSelection();
  setActiveAnnotation(null, { preserveSelection: true });
  getPageWrappers().forEach((pageWrapper) => {
    const layer = pageWrapper.querySelector('.annotation-layer');
    if (!layer) return;
    layer.querySelectorAll(':scope > .annotation, :scope > .doc-object').forEach((child) => child.remove());
  });
  let restored = 0;
  for (const data of objects) {
    if (!data || typeof data !== 'object') continue;
    const pageWrapper = getPageWrapper(data.page || 1);
    if (!pageWrapper) continue;
    try {
      if (data.kind === 'text') {
        createAnnotationFromData({ ...data }, pageWrapper, { focus: false });
        restored += 1;
      } else if (data.kind) {
        const element = createShapeElement({ ...data }, { select: false });
        if (element) restored += 1;
      }
    } catch (error) {
      console.error('Unable to restore a document object.', error);
    }
  }
  return restored;
}

// ---------------------------------------------------------------------------
// Selection, delete, copy / paste, duplicate
// ---------------------------------------------------------------------------

function getActionTargets() {
  const selection = getSelection();
  if (selection.length) return selection;
  if (state.activeAnnotation && state.activeAnnotation.isConnected) return [state.activeAnnotation];
  return [];
}

export function deleteSelectedObjects() {
  const targets = getActionTargets();
  if (!targets.length) return;
  targets.forEach((element) => {
    if (element.classList.contains('doc-object')) {
      element.remove();
      removeFromSelection(element);
    } else {
      deleteAnnotation(element);
    }
  });
  clearSelection();
  if (state.activeAnnotation && !state.activeAnnotation.isConnected) {
    setActiveAnnotation(null, { preserveSelection: true });
  }
  notifyDocChanged('commit', 'delete');
}

function copyTargets(targets) {
  const items = [];
  targets.forEach((element) => {
    const pageWrapper = element.closest('.pdf-page-wrapper');
    if (!pageWrapper) return;
    const page = getPageNumber(pageWrapper);
    if (element.classList.contains('doc-object')) {
      const data = serializeShapeElement(element, page);
      if (data) items.push(data);
    } else if (element.classList.contains('annotation')) {
      const data = serializeTextAnnotation(element, page);
      if (data) items.push(data);
    }
  });
  if (!items.length) return;
  state.clipboard = { items, copiedFrom: state.documentId || null };
  return items.length;
}

export function copySelectedObjects() {
  const targets = getActionTargets();
  if (!targets.length) {
    showToast('Select an annotation or shape to copy.', { type: 'info' });
    return 0;
  }
  const count = copyTargets(targets);
  if (count) showToast(`Copied ${count} object${count > 1 ? 's' : ''}.`);
  return count || 0;
}

export function pasteObjects(offsetPct = 1.6) {
  const items = state.clipboard?.items;
  if (!Array.isArray(items) || !items.length) {
    showToast('Nothing copied yet.', { type: 'info' });
    return 0;
  }
  const created = [];
  for (const item of items) {
    try {
      if (item.kind === 'text') {
        const pageNumber = clamp(state.currentPageNumber, 1, getPageWrappers().length || 1);
        const pageWrapper = getPageWrapper(pageNumber);
        if (!pageWrapper) continue;
        const left = clamp(parseFloat(item.left) || 0, 0, 98.5) + offsetPct;
        const top = clamp(parseFloat(item.top) || 0, 0, 98.5) + offsetPct;
        const element = createAnnotationFromData(
          {
            ...item,
            left: `${Math.min(left, 98)}%`,
            top: `${Math.min(top, 98)}%`,
          },
          pageWrapper,
          { focus: false },
        );
        created.push(element);
      } else {
        const pageNumber = clamp(state.currentPageNumber, 1, getPageWrappers().length || 1);
        const data = { ...item, page: pageNumber };
        data.x = clamp((item.x || 0) + offsetPct, 0, Math.max(0, 100 - (item.w || 0)));
        data.y = clamp((item.y || 0) + offsetPct, 0, Math.max(0, 100 - (item.h || 0)));
        const element = createShapeElement(data, { select: false });
        if (element) created.push(element);
      }
    } catch (error) {
      console.error('Unable to paste object.', error);
    }
  }
  if (!created.length) return 0;
  selectMany(created);
  if (created.length === 1 && created[0].classList.contains('annotation')) {
    setActiveAnnotation(created[0], { preserveSelection: true });
  } else {
    setActiveAnnotation(null, { preserveSelection: true });
  }
  notifyDocChanged('commit', 'paste');
  showToast(`Pasted ${created.length} object${created.length > 1 ? 's' : ''}.`);
  return created.length;
}

export function duplicateSelectedObjects() {
  const targets = getActionTargets();
  if (!targets.length) {
    showToast('Select an annotation or shape to duplicate.', { type: 'info' });
    return 0;
  }
  const items = [];
  targets.forEach((element) => {
    const pageWrapper = element.closest('.pdf-page-wrapper');
    if (!pageWrapper) return;
    const page = getPageNumber(pageWrapper);
    if (element.classList.contains('doc-object')) {
      const data = serializeShapeElement(element, page);
      if (data) items.push(data);
    } else if (element.classList.contains('annotation')) {
      const data = serializeTextAnnotation(element, page);
      if (data) items.push(data);
    }
  });
  const created = [];
  for (const item of items) {
    const pageWrapper = getPageWrapper(item.page || state.currentPageNumber);
    if (!pageWrapper) continue;
    try {
      if (item.kind === 'text') {
        const left = clamp((parseFloat(item.left) || 0) + 1.6, 0, 98.4);
        const top = clamp((parseFloat(item.top) || 0) + 1.6, 0, 98.4);
        created.push(
          createAnnotationFromData(
            { ...item, left: `${left}%`, top: `${top}%` },
            pageWrapper,
            { focus: false },
          ),
        );
      } else {
        const data = {
          ...item,
          x: clamp((item.x || 0) + 1.6, 0, Math.max(0, 100 - (item.w || 0))),
          y: clamp((item.y || 0) + 1.6, 0, Math.max(0, 100 - (item.h || 0))),
        };
        const element = createShapeElement(data, { select: false });
        if (element) created.push(element);
      }
    } catch (error) {
      console.error('Unable to duplicate object.', error);
    }
  }
  if (!created.length) return 0;
  selectMany(created);
  if (created.length === 1 && created[0].classList.contains('annotation')) {
    setActiveAnnotation(created[0], { preserveSelection: true });
  } else {
    setActiveAnnotation(null, { preserveSelection: true });
  }
  notifyDocChanged('commit', 'duplicate');
  showToast(`Duplicated ${created.length} object${created.length > 1 ? 's' : ''}.`);
  return created.length;
}

// ---------------------------------------------------------------------------
// Objects panel
// ---------------------------------------------------------------------------

let renderTimer = 0;

function scheduleRender() {
  window.clearTimeout(renderTimer);
  renderTimer = window.setTimeout(renderObjectsPanel, 120);
}

function getObjectDescription(element) {
  if (element.classList.contains('doc-object')) {
    const model = element._bypassModel || {};
    if (model.kind === 'stamp') return `Stamp: ${model.text || 'STAMP'}`;
    return SHAPE_LABELS[model.kind] || 'Object';
  }
  const text = (element.querySelector('.annotation-text')?.textContent ?? '').trim();
  return text ? `Text: ${text}` : 'Text: (empty)';
}

export function renderObjectsPanel() {
  if (!els.objectsList || !els.objectsEmpty) return;
  const entries = [];
  getPageWrappers().forEach((pageWrapper, index) => {
    const layer = pageWrapper.querySelector('.annotation-layer');
    if (!layer) return;
    for (const child of Array.from(layer.children)) {
      if (child.classList.contains('annotation') || child.classList.contains('doc-object')) {
        entries.push({ element: child, page: index + 1 });
      }
    }
  });
  els.objectsEmpty.classList.toggle('hidden', entries.length > 0);
  els.objectsList.replaceChildren();
  entries.forEach(({ element, page }) => {
    const item = document.createElement('div');
    item.className = 'object-item';
    item.dataset.page = String(page);
    if (isSelected(element) || state.activeAnnotation === element) item.classList.add('is-current');
    if (element.classList.contains('doc-object')) item.classList.add('object-item--shape');

    const main = document.createElement('button');
    main.type = 'button';
    main.className = 'object-item-main';
    main.title = 'Select and scroll to object';
    const badge = document.createElement('span');
    badge.className = 'object-item-badge';
    badge.textContent = `p${page}`;
    const label = document.createElement('span');
    label.className = 'object-item-label';
    label.textContent = getObjectDescription(element);
    main.append(badge, label);
    main.addEventListener('click', () => {
      if (element.closest('.pdf-page-wrapper')) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
      setActiveAnnotation(null, { preserveSelection: true });
      selectOnly(element);
      if (element.classList.contains('annotation')) {
        setActiveAnnotation(element, { preserveSelection: true });
        const text = element.querySelector('.annotation-text');
        if (text) text.focus({ preventScroll: true });
      }
      scheduleRender();
    });

    item.appendChild(main);

    if (element.classList.contains('annotation')) {
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'object-item-action';
      edit.title = 'Edit / rename text';
      edit.setAttribute('aria-label', 'Edit or rename text annotation');
      edit.textContent = '✎';
      edit.addEventListener('click', () => {
        setActiveAnnotation(element, { preserveSelection: true });
        selectOnly(element);
        const text = element.querySelector('.annotation-text');
        if (text) {
          text.focus({ preventScroll: true });
          const range = document.createRange();
          range.selectNodeContents(text);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }
        scheduleRender();
      });
      item.appendChild(edit);
    }

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'object-item-action object-item-delete';
    remove.title = 'Delete object';
    remove.setAttribute('aria-label', 'Delete object');
    remove.textContent = '×';
    remove.addEventListener('click', () => {
      if (element.classList.contains('doc-object')) {
        element.remove();
        removeFromSelection(element);
      } else {
        deleteAnnotation(element);
      }
      if (state.activeAnnotation && !state.activeAnnotation.isConnected) {
        setActiveAnnotation(null, { preserveSelection: true });
      }
      notifyDocChanged('commit', 'delete');
      scheduleRender();
    });
    item.appendChild(remove);
    els.objectsList.appendChild(item);
  });
}

// ---------------------------------------------------------------------------
// Tool state and event wiring
// ---------------------------------------------------------------------------

const SHAPE_TOOLS = new Set(['rect', 'ellipse', 'arrow', 'check']);

function setShapesMenu(open) {
  if (!els.shapesMenu || !els.shapesBtn) return;
  els.shapesMenu.classList.toggle('hidden', !open);
  els.shapesBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  els.shapesBtn.classList.toggle('is-open', open);
}

function closeShapesMenu() {
  setShapesMenu(false);
}

function updateToolButtons() {
  document.querySelectorAll('[data-tool]').forEach((button) => {
    const active = button.dataset.tool === state.tool;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  if (els.shapesBtn) {
    const shapeActive = SHAPE_TOOLS.has(state.tool);
    els.shapesBtn.classList.toggle('is-active', shapeActive);
  }
  if (els.toolHint) {
    if (state.tool === 'select') {
      els.toolHint.textContent = 'Click an annotation to select · Drag to move · Shift-click to multi-select';
    } else if (state.tool === 'text') {
      els.toolHint.textContent = 'Click the document to add text · Drag to move · Shift-click to multi-select';
    } else if (state.tool === 'edit') {
      els.toolHint.textContent = 'Click a word to cover it and type the replacement · Works on PDF text or OCR';
    } else {
      const label = SHAPE_LABELS[state.tool] || state.tool;
      els.toolHint.textContent = `${label} tool active — click the page to place it · Drag to move · Corner to resize`;
    }
  }
}

export function setTool(tool) {
  state.tool = tool || 'text';
  closeShapesMenu();
  updateToolButtons();
}

function isEditableTarget(target) {
  return Boolean(
    target &&
      target.closest &&
      target.closest('input, select, textarea, [contenteditable="true"]'),
  );
}

function setupToolbarWiring() {
  document.querySelectorAll('[data-tool]').forEach((button) => {
    button.addEventListener('click', () => setTool(button.dataset.tool));
  });

  if (els.shapesBtn) {
    els.shapesBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      setShapesMenu(els.shapesMenu ? els.shapesMenu.classList.contains('hidden') : false);
    });
  }
  document.addEventListener('click', (event) => {
    if (!els.shapesMenu || els.shapesMenu.classList.contains('hidden')) return;
    if (event.target.closest('#shapesMenu, #shapesBtn')) return;
    closeShapesMenu();
  });

  if (els.undoBtn) els.undoBtn.addEventListener('click', () => window.dispatchEvent(new CustomEvent('bypass:undo')));
  if (els.redoBtn) els.redoBtn.addEventListener('click', () => window.dispatchEvent(new CustomEvent('bypass:redo')));

  if (els.deleteAnnotation) els.deleteAnnotation.addEventListener('click', deleteSelectedObjects);
  if (els.duplicateBtn) els.duplicateBtn.addEventListener('click', duplicateSelectedObjects);
  if (els.copyBtn) els.copyBtn.addEventListener('click', copySelectedObjects);
  if (els.pasteBtn) els.pasteBtn.addEventListener('click', () => pasteObjects());

  if (els.shapeColor) {
    state.shapeColor = els.shapeColor.value || state.shapeColor;
    els.shapeColor.addEventListener('input', (event) => {
      state.shapeColor = event.target.value;
      const selectedShapes = getSelection().filter((element) => element.classList.contains('doc-object'));
      if (!selectedShapes.length) return;
      selectedShapes.forEach((element) => {
        const model = element._bypassModel;
        if (!model) return;
        model.color = event.target.value;
        if (model.kind === 'highlight') model.opacity = model.opacity ?? 0.45;
        applyShapeStyle(element, model);
        updateShapeInner(element, model);
      });
      notifyDocChanged('debounce', 'shape color');
    });
  }
  if (els.strokeWidth) {
    state.strokeWidth = Number(els.strokeWidth.value) || 3;
    els.strokeWidth.addEventListener('change', (event) => {
      const value = Number(event.target.value) || 3;
      state.strokeWidth = value;
      const selectedShapes = getSelection().filter((element) => element.classList.contains('doc-object'));
      selectedShapes.forEach((element) => {
        const model = element._bypassModel;
        if (!model || model.kind === 'whiteout' || model.kind === 'redact' || model.kind === 'highlight' || model.kind === 'image') return;
        model.strokeWidth = value;
        applyShapeStyle(element, model);
        updateShapeInner(element, model);
      });
      if (selectedShapes.length) notifyDocChanged('commit', 'stroke width');
    });
  }

  onDrawerTabOpen('objects', () => renderObjectsPanel());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (anyModalOpen()) return;
      if (els.shapesMenu && !els.shapesMenu.classList.contains('hidden')) {
        closeShapesMenu();
        return;
      }
      if (state.tool !== 'text') {
        setTool('text');
        return;
      }
      if (getSelection().length || state.activeAnnotation) {
        setActiveAnnotation(null);
        clearSelection();
      }
      closeSidePanels();
      return;
    }
    if (isEditableTarget(event.target) || anyModalOpen()) return;
    const modifier = event.ctrlKey || event.metaKey;
    if (!modifier && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'v') {
        event.preventDefault();
        setTool('select');
        return;
      }
      if (key === 't') {
        event.preventDefault();
        setTool('text');
        return;
      }
      if (key === 'e') {
        event.preventDefault();
        setTool('edit');
        return;
      }
      if (key === 's') {
        event.preventDefault();
        if (els.signatureBtn) els.signatureBtn.click();
        return;
      }
      if (key === 'h') {
        event.preventDefault();
        setTool('highlight');
        return;
      }
      if (key === 'w') {
        event.preventDefault();
        setTool('whiteout');
        return;
      }
    }
    if (!modifier && (event.key === 'Delete' || event.key === 'Backspace')) {
      if (getSelection().length) {
        event.preventDefault();
        deleteSelectedObjects();
      }
      return;
    }
    if (!modifier) return;
    if (event.key.toLowerCase() === 'c') {
      if (!getSelection().length && !state.activeAnnotation) return;
      if (String(window.getSelection() || '').length > 0) return;
      event.preventDefault();
      copySelectedObjects();
    } else if (event.key.toLowerCase() === 'v') {
      if (!state.clipboard) return;
      event.preventDefault();
      pasteObjects();
    } else if (event.key.toLowerCase() === 'd') {
      if (!getSelection().length && !state.activeAnnotation) return;
      event.preventDefault();
      duplicateSelectedObjects();
    }
  });
}

setShapePlacementHandler((tool, pageWrapper, layoutX, layoutY) => {
  const element = placeShapeOnPage(tool, pageWrapper, layoutX, layoutY);
  if (element) showToast(`${SHAPE_LABELS[tool] || 'Shape'} added — drag to move, corner to resize.`, { duration: 1800 });
  return element;
});

setRectCoverHandler((model) => createShape(model, { commit: false, select: false }));

on('doc:changed', scheduleRender);
on('doc:loaded', () => {
  scheduleRender();
  updateDeleteAvailabilitySafe();
});
on('doc:cleared', () => {
  clearSelection();
  setActiveAnnotation(null, { preserveSelection: true });
  setTool('text');
  scheduleRender();
});
on('selection:changed', scheduleRender);

function updateDeleteAvailabilitySafe() {
  if (els.deleteAnnotation) {
    els.deleteAnnotation.disabled = !state.activeAnnotation && getSelection().length === 0;
  }
}

setupToolbarWiring();
updateToolButtons();
updateDeleteAvailabilitySafe();
