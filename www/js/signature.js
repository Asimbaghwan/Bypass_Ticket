import { els } from './dom.js';
import { closeModal, openModal } from './modal.js';
import { insertImageShape, insertSignatureShape } from './objects.js';
import { state } from './state.js';
import { showToast } from './toast.js';

const LOGICAL_WIDTH = 560;
const LOGICAL_HEIGHT = 200;
const SCALE = 2;

let strokes = [];
let currentStroke = null;
let uploadedImage = null;
let drawing = false;

function getContext() {
  const canvas = els.signatureCanvas;
  if (!canvas) return null;
  if (canvas.width !== LOGICAL_WIDTH * SCALE) canvas.width = LOGICAL_WIDTH * SCALE;
  if (canvas.height !== LOGICAL_HEIGHT * SCALE) canvas.height = LOGICAL_HEIGHT * SCALE;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  return context;
}

function strokePath(context, points) {
  if (!points.length) return;
  context.beginPath();
  if (points.length === 1) {
    context.arc(points[0].x, points[0].y, context.lineWidth / 2, 0, Math.PI * 2);
    context.fillStyle = context.strokeStyle;
    context.fill();
    return;
  }
  context.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1];
    const current = points[i];
    const midX = (previous.x + current.x) / 2;
    const midY = (previous.y + current.y) / 2;
    context.quadraticCurveTo(previous.x, previous.y, midX, midY);
  }
  const last = points[points.length - 1];
  context.lineTo(last.x, last.y);
  context.stroke();
}

function redraw() {
  const canvas = els.signatureCanvas;
  const context = getContext();
  if (!canvas || !context) return;
  context.save();
  context.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  context.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  if (uploadedImage?.image) {
    const image = uploadedImage.image;
    const ratio = Math.min(LOGICAL_WIDTH / image.naturalWidth, LOGICAL_HEIGHT / image.naturalHeight);
    const drawWidth = image.naturalWidth * ratio;
    const drawHeight = image.naturalHeight * ratio;
    context.drawImage(
      image,
      (LOGICAL_WIDTH - drawWidth) / 2,
      (LOGICAL_HEIGHT - drawHeight) / 2,
      drawWidth,
      drawHeight,
    );
  }

  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = els.signatureColor?.value || state.signatureColor || '#172033';
  const lineWidth = Number(els.signatureWidth?.value) || 3;
  context.lineWidth = lineWidth;
  strokes.forEach((points) => strokePath(context, points));
  if (currentStroke) strokePath(context, currentStroke);
  context.restore();
}

function getPoint(event) {
  const canvas = els.signatureCanvas;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: ((event.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
  };
}

function resetDrawing() {
  strokes = [];
  currentStroke = null;
  uploadedImage = null;
  drawing = false;
  redraw();
}

function openSignaturePad() {
  if (!els.signatureModal) return;
  resetDrawing();
  if (els.signatureFileInput) els.signatureFileInput.value = '';
  openModal(els.signatureModal);
}

function addSignatureToDocument() {
  if (uploadedImage?.dataUrl) {
    state.signatureColor = els.signatureColor?.value || state.signatureColor;
    state.signatureWidth = Number(els.signatureWidth?.value) || 3;
    const element = insertImageShape(uploadedImage.dataUrl, { aspect: uploadedImage.aspect });
    if (element) {
      closeModal(els.signatureModal);
      showToast('Signature image added — drag to move, corner to resize.', { type: 'success' });
    } else {
      showToast('Open a document before adding a signature.', { type: 'error' });
    }
    return;
  }
  const points = strokes.flat();
  if (!points.length) {
    showToast('Draw a signature or upload an image first.', { type: 'error' });
    return;
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  points.forEach((point) => {
    if (point.x < minX) minX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.x > maxX) maxX = point.x;
    if (point.y > maxY) maxY = point.y;
  });
  const width = Math.max(10, maxX - minX);
  const height = Math.max(8, maxY - minY);
  const normalized = strokes
    .map((stroke) =>
      stroke.map((point) => [
        Math.max(0, Math.min(1, (point.x - minX) / width)),
        Math.max(0, Math.min(1, (point.y - minY) / height)),
      ]),
    )
    .filter((stroke) => stroke.length);
  state.signatureColor = els.signatureColor?.value || state.signatureColor || '#172033';
  state.signatureWidth = Number(els.signatureWidth?.value) || 3;
  const element = insertSignatureShape({ strokes: normalized, aspect: width / height });
  if (element) {
    closeModal(els.signatureModal);
    showToast('Signature added — drag to move, corner to resize.', { type: 'success' });
  } else {
    showToast('Open a document before adding a signature.', { type: 'error' });
  }
}

function setupSignature() {
  if (!els.signatureModal) return;
  if (els.signatureBtn) els.signatureBtn.addEventListener('click', openSignaturePad);
  const canvas = els.signatureCanvas;
  if (canvas) {
    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      if (uploadedImage) {
        uploadedImage = null;
        strokes = [];
        if (els.signatureFileInput) els.signatureFileInput.value = '';
      }
      const point = getPoint(event);
      if (!point) return;
      drawing = true;
      currentStroke = [point];
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      redraw();
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!drawing || !currentStroke) return;
      event.preventDefault();
      const point = getPoint(event);
      if (!point) return;
      currentStroke.push(point);
      redraw();
    });
    const finish = () => {
      if (!drawing) return;
      drawing = false;
      if (currentStroke && currentStroke.length) strokes.push(currentStroke);
      currentStroke = null;
      redraw();
    };
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);
  }
  if (els.signatureColor) els.signatureColor.addEventListener('input', redraw);
  if (els.signatureWidth) els.signatureWidth.addEventListener('input', redraw);
  if (els.signatureClear) els.signatureClear.addEventListener('click', resetDrawing);
  if (els.signatureAdd) els.signatureAdd.addEventListener('click', addSignatureToDocument);
  if (els.signatureFileInput) {
    els.signatureFileInput.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('Choose a PNG or JPG signature image.', { type: 'error' });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          strokes = [];
          currentStroke = null;
          uploadedImage = {
            dataUrl: String(reader.result),
            image,
            aspect: image.naturalWidth / Math.max(1, image.naturalHeight),
          };
          redraw();
          showToast('Signature image ready — click Add to document.', { duration: 1800 });
        };
        image.onerror = () => showToast('That image could not be read.', { type: 'error' });
        image.src = String(reader.result);
      };
      reader.onerror = () => showToast('That image could not be read.', { type: 'error' });
      reader.readAsDataURL(file);
    });
  }
}

setupSignature();
