import {
  canvasToBlob,
  captureElementToCanvas,
  createPdfFromCanvases,
  downloadBlob,
  pdfToBlob,
  sanitizeFilename,
} from './capture.js';
import { disposeRenderedUrls, renderFilePages } from './document.js';
import { els } from './dom.js';
import { closeModal, openModal } from './modal.js';
import { state } from './state.js';
import { showToast } from './toast.js';

const ACCEPTED = ['.pdf', '.png', '.jpg', '.jpeg'];
let processing = false;

function isAccepted(file) {
  const name = (file.name || '').toLowerCase();
  if (file.type === 'application/pdf' || file.type === 'image/png' || file.type === 'image/jpeg') {
    return true;
  }
  return ACCEPTED.some((extension) => name.endsWith(extension));
}

function setBatchStatus(message, tone = '') {
  if (!els.batchStatus) return;
  els.batchStatus.textContent = message;
  els.batchStatus.dataset.tone = tone;
}

function renderBatchList() {
  if (!els.batchList) return;
  els.batchList.replaceChildren();
  state.batchFiles.forEach((file, index) => {
    const item = document.createElement('li');
    item.className = 'batch-item';
    const name = document.createElement('span');
    name.className = 'batch-item-name';
    name.textContent = file.name;
    const size = document.createElement('span');
    size.className = 'batch-item-size';
    size.textContent = `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'batch-remove';
    remove.setAttribute('aria-label', `Remove ${file.name}`);
    remove.textContent = '×';
    remove.disabled = processing;
    remove.addEventListener('click', () => {
      state.batchFiles.splice(index, 1);
      renderBatchList();
    });
    item.append(name, size, remove);
    els.batchList.appendChild(item);
  });
  if (els.batchCount) {
    els.batchCount.textContent = state.batchFiles.length
      ? `${state.batchFiles.length} file${state.batchFiles.length > 1 ? 's' : ''} selected`
      : 'No files selected yet';
  }
  if (els.batchStart) {
    els.batchStart.disabled = processing || state.batchFiles.length === 0;
    els.batchStart.textContent = processing ? 'Processing…' : 'Process & download';
  }
}

function addBatchFiles(fileList) {
  const incoming = Array.from(fileList || []);
  let rejected = 0;
  incoming.forEach((file) => {
    if (!isAccepted(file)) {
      rejected += 1;
      return;
    }
    const duplicate = state.batchFiles.some(
      (existing) => existing.name === file.name && existing.size === file.size,
    );
    if (!duplicate) state.batchFiles.push(file);
  });
  if (rejected) showToast(`${rejected} unsupported file${rejected > 1 ? 's were' : ' was'} skipped.`, { type: 'info' });
  if (state.batchFiles.length > 30) {
    state.batchFiles = state.batchFiles.slice(0, 30);
    showToast('Batch is limited to 30 files at a time.', { type: 'info' });
  }
  renderBatchList();
}

async function processBatch() {
  if (processing) return;
  const files = state.batchFiles.slice();
  if (!files.length) return;
  if (!window.html2canvas || !window.jspdf?.jsPDF) {
    setBatchStatus('Export libraries did not load. Reload and try again.', 'error');
    return;
  }
  const formatKey = els.batchFormat?.value || 'pdf-a4-p';
  const isPdfOutput = formatKey.startsWith('pdf');
  const combine = isPdfOutput && els.batchCombine ? els.batchCombine.checked : false;
  const configs = {
    'pdf-a4-p': { format: 'a4', orientation: 'portrait', suffix: '' },
    'pdf-a4-l': { format: 'a4', orientation: 'landscape', suffix: '-landscape' },
    'pdf-letter-p': { format: 'letter', orientation: 'portrait', suffix: '-letter' },
    'pdf-letter-l': { format: 'letter', orientation: 'landscape', suffix: '-letter-landscape' },
  };

  processing = true;
  renderBatchList();
  if (els.batchResults) els.batchResults.replaceChildren();
  const combinedCanvases = [];
  const outputs = [];
  let failures = 0;

  // Off-screen render host: laid out at the true 794px page width so captures
  // are crisp and annotations are not transformed by zoom.
  const host = document.createElement('div');
  host.className = 'batch-render-host';
  host.setAttribute('aria-hidden', 'true');
  document.body.appendChild(host);

  try {
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const base = sanitizeFilename(file.name, `document-${index + 1}`);
      setBatchStatus(`Processing ${index + 1} of ${files.length}: ${file.name}`);
      host.replaceChildren();
      try {
        // eslint-disable-next-line no-await-in-loop
        const { pageCount } = await renderFilePages(file, host, {
          registerLayouts: false,
          trackObjectUrl: false,
        });
        const wrappers = Array.from(host.querySelectorAll('.pdf-page-wrapper'));
        const canvases = [];
        for (const wrapper of wrappers) {
          // eslint-disable-next-line no-await-in-loop
          const canvas = await captureElementToCanvas(wrapper, { scale: 1.6 });
          canvases.push(canvas);
          // eslint-disable-next-line no-await-in-loop
          await new Promise((resolve) => window.setTimeout(resolve, 10));
        }
        if (!canvases.length) throw new Error('No pages rendered.');

        if (isPdfOutput) {
          if (combine) {
            combinedCanvases.push(...canvases);
            outputs.push({
              name: `${base}.pdf`,
              detail: `${pageCount} page${pageCount > 1 ? 's' : ''} · combined`,
              status: 'combined',
            });
          } else {
            const config = configs[formatKey] || configs['pdf-a4-p'];
            // eslint-disable-next-line no-await-in-loop
            const pdf = createPdfFromCanvases(canvases, config);
            // eslint-disable-next-line no-await-in-loop
            const blob = pdfToBlob(pdf);
            const filename = `${base}${config.suffix}.pdf`;
            downloadBlob(blob, filename);
            outputs.push({ name: filename, detail: `${pageCount} page${pageCount > 1 ? 's' : ''} · PDF`, status: 'done' });
            // eslint-disable-next-line no-await-in-loop
            await new Promise((resolve) => window.setTimeout(resolve, 350));
          }
        } else {
          const type = formatKey === 'png' ? 'png' : 'jpg';
          const mime = type === 'png' ? 'image/png' : 'image/jpeg';
          for (let pageIndex = 0; pageIndex < canvases.length; pageIndex += 1) {
            // eslint-disable-next-line no-await-in-loop
            const blob = await canvasToBlob(canvases[pageIndex], mime, 0.95);
            const filename = `${base}${canvases.length > 1 ? `-page-${pageIndex + 1}` : ''}.${type}`;
            downloadBlob(blob, filename);
            outputs.push({
              name: filename,
              detail: `${type.toUpperCase()} · page ${pageIndex + 1}`,
              status: 'done',
            });
            // eslint-disable-next-line no-await-in-loop
            await new Promise((resolve) => window.setTimeout(resolve, 300));
          }
        }
      } catch (error) {
        failures += 1;
        console.error(`Batch processing failed for ${file.name}.`, error);
        outputs.push({
          name: file.name,
          detail: error.message || 'Could not process this file.',
          status: 'error',
        });
      } finally {
        disposeRenderedUrls(host);
        host.replaceChildren();
      }
      renderBatchResults(outputs);
      // Give the browser a breath between files to release memory.
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => window.setTimeout(resolve, 120));
    }

    if (combine && combinedCanvases.length) {
      setBatchStatus('Building combined PDF…');
      const config = configs[formatKey] || configs['pdf-a4-p'];
      const pdf = createPdfFromCanvases(combinedCanvases, config);
      const blob = pdfToBlob(pdf);
      const filename = `Bypass-batch-${files.length}-files${config.suffix}.pdf`;
      downloadBlob(blob, filename);
      outputs.push({
        name: filename,
        detail: `Combined PDF · ${combinedCanvases.length} page${combinedCanvases.length > 1 ? 's' : ''}`,
        status: 'done',
      });
      renderBatchResults(outputs);
    }

    if (failures) {
      setBatchStatus(`Finished with ${failures} failed file${failures > 1 ? 's' : ''}.`, 'error');
      showToast(`Batch finished — ${failures} file${failures > 1 ? 's' : ''} failed.`, {
        type: 'error',
        duration: 3200,
      });
    } else {
      setBatchStatus(`Done — ${outputs.length} output${outputs.length > 1 ? 's' : ''} downloaded.`, 'ok');
      showToast('Batch complete — check your downloads.', { type: 'success' });
    }
  } catch (error) {
    console.error('Batch processing failed.', error);
    setBatchStatus('Batch processing failed. Try fewer files.', 'error');
    showToast('Batch processing failed.', { type: 'error' });
  } finally {
    host.remove();
    processing = false;
    renderBatchList();
  }
}

function renderBatchResults(outputs) {
  if (!els.batchResults) return;
  els.batchResults.replaceChildren();
  outputs.forEach((output) => {
    const item = document.createElement('li');
    item.className = `batch-result batch-result--${output.status || 'pending'}`;
    const name = document.createElement('span');
    name.className = 'batch-result-name';
    name.textContent = output.name;
    const detail = document.createElement('span');
    detail.className = 'batch-result-detail';
    detail.textContent = output.detail;
    item.append(name, detail);
    els.batchResults.appendChild(item);
  });
}

function resetBatch() {
  if (processing) return;
  state.batchFiles = [];
  if (els.batchInput) els.batchInput.value = '';
  if (els.batchResults) els.batchResults.replaceChildren();
  setBatchStatus('Pick PDFs or images, choose an output format, then process.');
  renderBatchList();
}

function setupBatch() {
  if (els.batchBtn) {
    els.batchBtn.addEventListener('click', () => {
      if (!els.batchModal) return;
      openModal(els.batchModal);
      renderBatchList();
    });
  }
  if (els.batchPickBtn && els.batchInput) {
    els.batchPickBtn.addEventListener('click', () => els.batchInput.click());
    els.batchInput.addEventListener('change', (event) => {
      addBatchFiles(event.target.files);
      event.target.value = '';
    });
  }
  if (els.batchDrop) {
    ['dragenter', 'dragover'].forEach((eventName) => {
      els.batchDrop.addEventListener(eventName, (event) => {
        event.preventDefault();
        els.batchDrop.classList.add('is-dragging');
      });
    });
    ['dragleave', 'drop'].forEach((eventName) => {
      els.batchDrop.addEventListener(eventName, (event) => {
        event.preventDefault();
        els.batchDrop.classList.remove('is-dragging');
      });
    });
    els.batchDrop.addEventListener('drop', (event) => addBatchFiles(event.dataTransfer.files));
    els.batchDrop.addEventListener('click', () => els.batchInput?.click());
    els.batchDrop.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        els.batchInput?.click();
      }
    });
  }
  if (els.batchStart) els.batchStart.addEventListener('click', () => processBatch());
  if (els.batchClear) els.batchClear.addEventListener('click', resetBatch);
  if (els.batchFormat) {
    els.batchFormat.addEventListener('change', () => {
      if (!els.batchCombine) return;
      const isPdf = els.batchFormat.value.startsWith('pdf');
      els.batchCombine.disabled = !isPdf;
      els.batchCombine.closest('.batch-combine-row')?.classList.toggle('is-disabled', !isPdf);
    });
  }
}

if (els.batchModal) {
  // Reset transient status when reopening after a completed run.
  els.batchModal.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-modal]')) {
      if (!processing && els.batchStatus?.dataset.tone === 'ok') {
        /* keep results visible until the user closes and reopens */
      }
    }
  });
}
if (els.batchCloseReset) {
  els.batchCloseReset.addEventListener('click', () => {
    if (!processing) closeModal(els.batchModal);
  });
}

setupBatch();
renderBatchList();
