/** Shared canvas capture, PDF assembly and download helpers. */

export async function captureElementToCanvas(element, { scale = 2 } = {}) {
  if (!element) throw new Error('Nothing to capture.');
  if (typeof window.html2canvas !== 'function') {
    throw new Error('The page renderer is not loaded. Reload the app and try again.');
  }
  return window.html2canvas(element, {
    scale,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });
}

export function rotateCanvas90(canvas) {
  const rotated = document.createElement('canvas');
  rotated.width = canvas.height;
  rotated.height = canvas.width;
  const context = rotated.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, rotated.width, rotated.height);
  context.translate(rotated.width, 0);
  context.rotate(Math.PI / 2);
  context.drawImage(canvas, 0, 0);
  return rotated;
}

/**
 * Assemble captured page canvases into a PDF with true physical page sizes
 * (A4 = 210 × 297 mm, Letter = 215.9 × 279.4 mm). Pages are fitted while
 * preserving their aspect ratio.
 */
export function createPdfFromCanvases(canvases, { format = 'a4', orientation = 'portrait' } = {}) {
  if (!Array.isArray(canvases) || !canvases.length) {
    throw new Error('There are no pages to export.');
  }
  if (!window.jspdf || typeof window.jspdf.jsPDF !== 'function') {
    throw new Error('The PDF writer is not loaded. Reload the app and try again.');
  }
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: 'mm', format, orientation, compress: true });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const rotatePortrait = orientation === 'landscape';

  canvases.forEach((canvas, index) => {
    if (index > 0) {
      try {
        pdf.addPage(format, orientation);
      } catch {
        pdf.addPage();
      }
    }
    let image = canvas;
    if (rotatePortrait && canvas.height > canvas.width) {
      image = rotateCanvas90(canvas);
    }
    const ratio = Math.min(pageWidth / image.width, pageHeight / image.height);
    const renderWidth = image.width * ratio;
    const renderHeight = image.height * ratio;
    const x = (pageWidth - renderWidth) / 2;
    const y = (pageHeight - renderHeight) / 2;
    const dataUrl = image.toDataURL('image/jpeg', 0.95);
    pdf.addImage(dataUrl, 'JPEG', x, y, renderWidth, renderHeight, undefined, 'FAST');
  });
  return pdf;
}

export function pdfToBlob(pdf) {
  return pdf.output('blob');
}

export function canvasToBlob(canvas, type = 'image/png', quality = 0.95) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('The image could not be generated.'));
        },
        type,
        quality,
      );
    } catch (error) {
      reject(error);
    }
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 20000);
}

export function sanitizeFilename(name, fallback = 'document') {
  const base = String(name || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim();
  return base || fallback;
}
