import { deleteAnnotation } from './annotations.js';
import { setFileError } from './document.js';
import { els } from './dom.js';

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
  els.canvasContainer.classList.add('exporting');
  try {
    await window
      .html2pdf()
      .set({
        margin: 0,
        filename: 'Bypass-Annotated-Document.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'px', format: [794, 1123], orientation: 'portrait' },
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
    button.disabled = false;
    label.textContent = 'Export A4 PDF';
  }
});
