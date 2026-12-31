import { deleteAnnotation } from './annotations.js';
import { dismissBanner, showBanner, updateBannerProgress } from './banners.js';
import { notifyDocChanged } from './bus.js';
import {
  canvasToBlob,
  captureElementToCanvas,
  createPdfFromCanvases,
  downloadBlob,
  pdfToBlob,
  sanitizeFilename,
} from './capture.js';
import { setFileError } from './document.js';
import { els } from './dom.js';
import { state } from './state.js';
import { showToast } from './toast.js';
import { refreshZoomLayout } from './zoom.js';

const DEFAULT_LABEL = 'Export';

const PDF_OPTIONS = {
  'pdf-a4-p': { format: 'a4', orientation: 'portrait', suffix: '' },
  'pdf-a4-l': { format: 'a4', orientation: 'landscape', suffix: '-landscape' },
  'pdf-letter-p': { format: 'letter', orientation: 'portrait', suffix: '-letter' },
  'pdf-letter-l': { format: 'letter', orientation: 'landscape', suffix: '-letter-landscape' },
};

function getPageWrappers() {
  return Array.from(els.canvasContainer.querySelectorAll('.pdf-page-wrapper'));
}

function setMenuOpen(open) {
  if (!els.exportMenu || !els.exportPdf) return;
  els.exportMenu.classList.toggle('hidden', !open);
  els.exportPdf.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function beginCapture() {
  const scrollState = {
    windowX: window.scrollX,
    windowY: window.scrollY,
    pageScrollLeft: els.pageScroll ? els.pageScroll.scrollLeft : 0,
  };
  els.canvasContainer.classList.add('exporting');
  if (els.pdfExportPage) els.pdfExportPage.classList.add('exporting');
  if (els.pageZoomViewport) els.pageZoomViewport.classList.add('exporting');
  if (els.pageScroll) els.pageScroll.classList.add('exporting');
  // html2canvas offsets absolute annotations by the window's scroll position.
  // Capture from the top of the page, then restore the user's view afterwards.
  window.scrollTo(0, 0);
  if (els.pageScroll) els.pageScroll.scrollLeft = 0;
  return scrollState;
}

function endCapture(scrollState) {
  els.canvasContainer.classList.remove('exporting');
  if (els.pdfExportPage) els.pdfExportPage.classList.remove('exporting');
  if (els.pageZoomViewport) els.pageZoomViewport.classList.remove('exporting');
  if (els.pageScroll) els.pageScroll.classList.remove('exporting');
  refreshZoomLayout();
  if (els.pageScroll) els.pageScroll.scrollLeft = scrollState.pageScrollLeft;
  window.scrollTo(scrollState.windowX, scrollState.windowY);
}

async function capturePages(wrappers, onProgress = null) {
  const canvases = [];
  for (let index = 0; index < wrappers.length; index += 1) {
    const wrapper = wrappers[index];
    // eslint-disable-next-line no-await-in-loop
    const canvas = await captureElementToCanvas(wrapper, { scale: 2 });
    canvases.push(canvas);
    if (typeof onProgress === 'function') onProgress(index + 1, wrappers.length);
    // Yield to the event loop between pages so large documents stay responsive.
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => window.setTimeout(resolve, 20));
  }
  return canvases;
}

function baseFileName() {
  return sanitizeFilename(els.fileName.textContent || 'Bypass-Annotated-Document', 'Bypass-Annotated-Document');
}

async function sharePdf(blob, filename) {
  let canShare = false;
  try {
    const file = new File([blob], filename, { type: 'application/pdf' });
    canShare =
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] });
    if (canShare) {
      try {
        await navigator.share({ files: [file], title: filename, text: 'Annotated document' });
        showToast('Shared.', { type: 'success' });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
        console.warn('Native share failed; downloading instead.', error);
      }
    }
  } catch (error) {
    console.warn('Native share check failed; downloading instead.', error);
  }
  downloadBlob(blob, filename);
  showToast(
    canShare
      ? 'Sharing failed — the PDF was downloaded instead.'
      : 'Sharing is not supported here — the PDF was downloaded instead.',
    { duration: 3200 },
  );
}

function buildPrintHtml(canvases) {
  const images = canvases
    .map((canvas) => `<img src="${canvas.toDataURL('image/jpeg', 0.95)}" alt="">`)
    .join('');
  return `<!DOCTYPE html><html><head><title>Print</title><style>@page{margin:0}html,body{margin:0;padding:0;background:#fff}img{display:block;width:100%;height:auto;page-break-after:always;break-after:page}img:last-child{page-break-after:auto}</style></head><body>${images}</body></html>`;
}

async function printCanvases(canvases) {
  const printHtml = buildPrintHtml(canvases);
  const desktop = window.bypassDesktop;

  // Electron shell: use Chromium's native print dialog through the preload bridge.
  if (desktop && typeof desktop.printHtml === 'function') {
    try {
      const result = await desktop.printHtml(printHtml);
      if (!result || !result.ok) {
        throw new Error((result && result.error) || 'Printing was canceled.');
      }
      return true;
    } catch (error) {
      console.error('Printing failed in the desktop app.', error);
      showToast('Printing could not start or was canceled.', { type: 'error' });
      return false;
    }
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    showToast('Printing is not available in this browser.', { type: 'error' });
    return false;
  }
  doc.open();
  doc.write(printHtml);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch (error) {
      console.error('Printing failed.', error);
      showToast('Printing could not start in this browser.', { type: 'error' });
    }
    window.setTimeout(() => iframe.remove(), 60000);
  }, 350);
  return true;
}

async function runExport(mode) {
  if (!els.canvasContainer.querySelector('.pdf-page-wrapper img, .pdf-page-wrapper canvas')) {
    setFileError('Upload a document before exporting.');
    return;
  }
  if (!window.html2canvas || !window.jspdf?.jsPDF) {
    setFileError('Export libraries could not load. Reload the app and try again.');
    return;
  }

  const button = els.exportPdf;
  const label = button.querySelector('.export-label');
  const allPages = getPageWrappers();
  if (!allPages.length) return;
  let busyLabel = 'Preparing…';
  if (mode.startsWith('pdf')) busyLabel = 'Preparing PDF…';
  else if (mode.startsWith('png') || mode.startsWith('jpg')) busyLabel = 'Preparing images…';
  else if (mode === 'print') busyLabel = 'Preparing print…';
  else if (mode === 'share-pdf') busyLabel = 'Preparing share…';

  button.disabled = true;
  setMenuOpen(false);
  if (label) label.textContent = busyLabel;
  setFileError('');

  let cleanedEmpty = false;
  els.canvasContainer.querySelectorAll('.annotation').forEach((annotation) => {
    if (!annotation.querySelector('.annotation-text')?.textContent.trim()) {
      deleteAnnotation(annotation);
      cleanedEmpty = true;
    }
  });
  if (cleanedEmpty) notifyDocChanged('commit', 'cleanup');

  const totalPages = allPages.length;
  const isPdfMode = mode.startsWith('pdf') || mode === 'share-pdf' || mode === 'print';
  const busyText = busyLabel.replace(/…$/, '');
  const progressId = 'export-progress';
  const reportProgress = (fraction, text) => {
    updateBannerProgress(progressId, Math.max(0, Math.min(1, fraction)), text);
  };
  showBanner({
    id: progressId,
    tone: 'progress',
    sticky: true,
    dismissible: false,
    message: busyText,
    detail: totalPages > 1 ? `Starting page 1 of ${totalPages}…` : 'Preparing your file on this device…',
    progress: 0,
  });

  let completion = null;
  const scrollState = beginCapture();
  try {
    const base = baseFileName();
    if (isPdfMode) {
      const canvases = await capturePages(allPages, (done, total) => {
        reportProgress((done / total) * 0.85, `${busyText} · page ${done} of ${total}`);
      });
      if (mode === 'print') {
        dismissBanner(progressId);
        const started = await printCanvases(canvases);
        if (started) showToast('Print dialog requested.', { duration: 1800 });
      } else {
        reportProgress(0.92, 'Assembling PDF pages…');
        const config = PDF_OPTIONS[mode] || PDF_OPTIONS['pdf-a4-p'];
        const pdf = createPdfFromCanvases(canvases, {
          format: config.format,
          orientation: config.orientation,
        });
        const blob = pdfToBlob(pdf);
        const filename = `${base}${config.suffix || ''}.pdf`;
        if (mode === 'share-pdf') {
          dismissBanner(progressId);
          await sharePdf(blob, filename);
        } else {
          reportProgress(1, 'Finishing PDF…');
          downloadBlob(blob, filename);
          const sizeLabel = config.format === 'letter' ? 'Letter' : 'A4';
          const orientationLabel = config.orientation === 'landscape' ? 'landscape' : 'portrait';
          dismissBanner(progressId);
          completion = {
            message: `Saved clean ${sizeLabel} PDF`,
            detail: `${canvases.length} page${canvases.length > 1 ? 's' : ''} · ${orientationLabel} · ${filename}`,
          };
        }
      }
    } else {
      const type = mode.startsWith('png') ? 'png' : 'jpg';
      const mime = type === 'png' ? 'image/png' : 'image/jpeg';
      const currentOnly = mode.endsWith('-current');
      let wrappers = allPages;
      if (currentOnly) {
        const index = Math.min(
          allPages.length - 1,
          Math.max(0, (state.currentPageNumber || 1) - 1),
        );
        wrappers = [allPages[index]];
      }
      const canvases = await capturePages(wrappers, (done, total) => {
        reportProgress((done / total) * 0.8, `${busyText} · page ${done} of ${total}`);
      });
      for (let i = 0; i < canvases.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        const blob = await canvasToBlob(canvases[i], mime, 0.95);
        const suffix = wrappers.length > 1 ? `-page-${(currentOnly ? allPages.indexOf(wrappers[0]) : i) + 1}` : '';
        downloadBlob(blob, `${base}${suffix}.${type}`);
        reportProgress(0.8 + ((i + 1) / canvases.length) * 0.2, `Saving ${type.toUpperCase()} · page ${i + 1} of ${canvases.length}`);
        if (i < canvases.length - 1) {
          // eslint-disable-next-line no-await-in-loop
          await new Promise((resolve) => window.setTimeout(resolve, 320));
        }
      }
      dismissBanner(progressId);
      completion = {
        message: `Saved ${canvases.length} clean ${type.toUpperCase()} image${canvases.length > 1 ? 's' : ''}`,
        detail: currentOnly ? 'Current page exported at high resolution.' : 'All pages exported at high resolution.',
      };
    }
  } catch (error) {
    console.error('Export failed.', error);
    dismissBanner(progressId);
    setFileError('The export could not be completed. Please try again.');
    showBanner({
      id: 'export-error',
      tone: 'error',
      duration: 8000,
      message: 'Export could not be completed',
      detail: 'Your document is still here. Try again — large documents may need a moment.',
      actions: [
        {
          label: 'Try again',
          primary: true,
          onClick: () => runExport(mode),
        },
      ],
    });
  } finally {
    endCapture(scrollState);
    button.disabled = false;
    if (label) label.textContent = DEFAULT_LABEL;
    if (completion) {
      showBanner({
        id: 'export-complete',
        tone: 'success',
        duration: 9000,
        message: completion.message,
        detail: completion.detail,
        actions: [
          {
            label: 'Export another',
            primary: true,
            onClick: () => {
              setMenuOpen(true);
              if (els.exportPdf) els.exportPdf.focus({ preventScroll: true });
            },
          },
          { label: 'Done' },
        ],
      });
    }
  }
}

if (els.exportPdf) {
  if (!els.exportPdf.querySelector('.export-label')) {
    els.exportPdf.textContent = DEFAULT_LABEL;
  }
  els.exportPdf.setAttribute('aria-haspopup', 'menu');
  els.exportPdf.setAttribute('aria-expanded', 'false');
  els.exportPdf.addEventListener('click', (event) => {
    event.stopPropagation();
    if (!els.exportMenu) {
      return;
    }
    const isHidden = els.exportMenu.classList.contains('hidden');
    const hasDocument = els.canvasContainer.querySelector('.pdf-page-wrapper');
    if (!hasDocument) {
      setFileError('Upload a document before exporting.');
      return;
    }
    setMenuOpen(isHidden);
  });
}

if (els.exportMenu) {
  els.exportMenu.addEventListener('click', (event) => {
    const option = event.target.closest('[data-export]');
    if (!option) return;
    event.preventDefault();
    event.stopPropagation();
    runExport(option.dataset.export);
  });
  document.addEventListener('click', (event) => {
    if (!els.exportMenu || els.exportMenu.classList.contains('hidden')) return;
    if (event.target.closest('#exportMenu, #exportPdf')) return;
    setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });
}
