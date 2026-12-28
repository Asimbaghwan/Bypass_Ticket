import { deleteAnnotation } from './annotations.js';
import { setFileError } from './document.js';
import { els } from './dom.js';
import { refreshZoomLayout } from './zoom.js';

els.exportPdf.addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const label = button.querySelector('.export-label');
  if (!els.canvasContainer.querySelector('.pdf-page-wrapper img, .pdf-page-wrapper canvas')) {
    setFileError('Upload a document before exporting.');
    return;
  }
  if (typeof window.html2pdf !== 'function') {
    setFileError('PDF export could not load. Check your connection and try again.');
    return;
  }

  button.disabled = true;
  label.textContent = 'Preparing PDF…';
  els.canvasContainer.querySelectorAll('.annotation').forEach((annotation) => {
    if (!annotation.querySelector('.annotation-text').textContent.trim()) {
      deleteAnnotation(annotation);
    }
  });
  const scrollState = {
    windowX: window.scrollX,
    windowY: window.scrollY,
    pageScrollLeft: els.pageScroll ? els.pageScroll.scrollLeft : 0,
  };
  els.canvasContainer.classList.add('exporting');
  if (els.pdfExportPage) els.pdfExportPage.classList.add('exporting');
  if (els.pageZoomViewport) els.pageZoomViewport.classList.add('exporting');
  // html2canvas offsets absolute annotations by the window's scroll position.
  // Capture from the top of the page, then restore the user's view afterwards.
  window.scrollTo(0, 0);
  if (els.pageScroll) els.pageScroll.scrollLeft = 0;
  try {
    await window
      .html2pdf()
      .set({
        margin: 0,
        filename: 'Bypass-Annotated-Document.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        // 1125px high (instead of 1123) absorbs the 1px rounding of A4-sized page
        // wrappers so stacked pages do not spill onto blank extra PDF pages.
        jsPDF: { unit: 'px', format: [794, 1125], orientation: 'portrait' },
        pagebreak: {
          mode: ['css', 'legacy'],
          before: '#pdf-canvas-container .pdf-page-wrapper:not(:first-child)',
        },
      })
      .from(els.pdfExportPage)
      .save();
    setFileError('');
  } catch (error) {
    console.error('PDF export failed.', error);
    setFileError('The PDF could not be exported. Please try again.');
  } finally {
    els.canvasContainer.classList.remove('exporting');
    if (els.pdfExportPage) els.pdfExportPage.classList.remove('exporting');
    if (els.pageZoomViewport) els.pageZoomViewport.classList.remove('exporting');
    refreshZoomLayout();
    if (els.pageScroll) els.pageScroll.scrollLeft = scrollState.pageScrollLeft;
    window.scrollTo(scrollState.windowX, scrollState.windowY);
    button.disabled = false;
    label.textContent = 'Export A4 PDF';
  }
});
