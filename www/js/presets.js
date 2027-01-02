import { insertTextAnnotation } from './annotations.js';
import { els } from './dom.js';
import { closeModal, openModal } from './modal.js';
import { insertStamp } from './objects.js';
import { getSelection } from './selection.js';
import { state } from './state.js';
import { showToast } from './toast.js';

const STORAGE_KEY = 'bypass-presets-v1';

function loadCustomPresets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((preset) => preset && preset.text && preset.kind)
      : [];
  } catch (error) {
    console.warn('Unable to read custom presets.', error);
    return [];
  }
}

function saveCustomPresets(presets) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch (error) {
    console.warn('Unable to persist custom presets.', error);
  }
}

function todayLabel() {
  try {
    return new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function builtInPresets() {
  return [
    { id: 'paid', label: 'PAID', kind: 'stamp', text: 'PAID', color: '#dc2626' },
    { id: 'approved', label: 'APPROVED', kind: 'stamp', text: 'APPROVED', color: '#16a34a' },
    { id: 'received', label: 'RECEIVED', kind: 'stamp', text: 'RECEIVED', color: '#2563eb' },
    { id: 'verified', label: 'VERIFIED', kind: 'stamp', text: 'VERIFIED', color: '#16a34a' },
    { id: 'confidential', label: 'CONFIDENTIAL', kind: 'stamp', text: 'CONFIDENTIAL', color: '#b91c1c' },
    { id: 'date', label: `Today — ${todayLabel()}`, kind: 'text', text: todayLabel(), color: '#172033' },
  ];
}

function applyPreset(preset) {
  let added = null;
  if (preset.kind === 'stamp') {
    added = insertStamp({ text: preset.text, color: preset.color || '#dc2626' });
  } else {
    added = insertTextAnnotation({
      pageNumber: state.currentPageNumber,
      leftPct: 36,
      topPct: 48,
      text: preset.text,
      fontSize: 18,
      fontWeight: '600',
      color: preset.color || '#172033',
      backgroundColor: '#ffffff',
      commit: true,
    });
  }
  if (!added) {
    showToast('Open a document first to add a preset.', { type: 'error' });
    return;
  }
  if (els.presetsModal) closeModal(els.presetsModal);
  showToast(`Added "${preset.text}" — drag to move, corner to resize.`, { type: 'success', duration: 2000 });
}

function renderPresets() {
  if (!els.presetsList) return;
  els.presetsList.replaceChildren();
  const customs = loadCustomPresets();

  const addButton = (preset, custom = false) => {
    const wrap = document.createElement('div');
    wrap.className = 'preset-item';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `preset-button${preset.kind === 'text' ? ' preset-button--text' : ''}`;
    button.style.setProperty('--preset-color', preset.color || '#dc2626');
    const swatch = document.createElement('span');
    swatch.className = 'preset-swatch';
    swatch.textContent = preset.label || preset.text;
    button.appendChild(swatch);
    button.title = `Add ${preset.text} to the current page`;
    button.addEventListener('click', () => applyPreset(preset));
    wrap.appendChild(button);
    if (custom) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'preset-remove';
      remove.setAttribute('aria-label', `Delete preset ${preset.text}`);
      remove.title = 'Delete custom preset';
      remove.textContent = '×';
      remove.addEventListener('click', (event) => {
        event.stopPropagation();
        const remaining = loadCustomPresets().filter((item) => item.id !== preset.id);
        saveCustomPresets(remaining);
        renderPresets();
      });
      wrap.appendChild(remove);
    }
    els.presetsList.appendChild(wrap);
  };

  const header = document.createElement('p');
  header.className = 'preset-section-title';
  header.textContent = 'One-tap stamps & form fillers';
  els.presetsList.appendChild(header);
  builtInPresets().forEach((preset) => addButton(preset));

  if (customs.length) {
    const customHeader = document.createElement('p');
    customHeader.className = 'preset-section-title';
    customHeader.textContent = 'Your presets';
    els.presetsList.appendChild(customHeader);
    customs.forEach((preset) => addButton(preset, true));
  }
}

function addCustomStampFromInput() {
  const text = (els.presetText?.value || '').trim();
  if (!text) {
    showToast('Type a stamp label first.', { type: 'error' });
    return;
  }
  const color = els.presetColor?.value || '#dc2626';
  const preset = {
    id: `custom-${Date.now()}`,
    label: text.toUpperCase(),
    kind: 'stamp',
    text: text.toUpperCase(),
    color,
  };
  const customs = loadCustomPresets();
  customs.push(preset);
  saveCustomPresets(customs);
  if (els.presetText) els.presetText.value = '';
  applyPreset(preset);
}

function saveSelectionAsPreset() {
  const selection = getSelection();
  const textAnnotation =
    selection.find((element) => element.classList.contains('annotation')) ||
    (state.activeAnnotation?.isConnected ? state.activeAnnotation : null);
  if (textAnnotation) {
    const text = (textAnnotation.querySelector('.annotation-text')?.textContent ?? '').trim();
    if (!text) {
      showToast('The selected text annotation is empty.', { type: 'error' });
      return;
    }
    const rgb = textAnnotation.querySelector('.annotation-text')?.style.color.match(/\d+/g);
    const color =
      rgb && rgb.length >= 3
        ? `#${rgb
            .slice(0, 3)
            .map((part) => Number(part).toString(16).padStart(2, '0'))
            .join('')}`
        : '#172033';
    const preset = {
      id: `custom-${Date.now()}`,
      label: text.slice(0, 20),
      kind: 'text',
      text,
      color,
    };
    const customs = loadCustomPresets();
    customs.push(preset);
    saveCustomPresets(customs);
    renderPresets();
    showToast(`Saved "${text.slice(0, 24)}" as a preset.`, { type: 'success' });
    return;
  }
  const stamp = selection.find((element) => element.classList.contains('doc-object--stamp'));
  if (stamp?._bypassModel) {
    const model = stamp._bypassModel;
    const preset = {
      id: `custom-${Date.now()}`,
      label: model.text,
      kind: 'stamp',
      text: model.text,
      color: model.color || '#dc2626',
    };
    const customs = loadCustomPresets();
    customs.push(preset);
    saveCustomPresets(customs);
    renderPresets();
    showToast(`Saved "${model.text}" as a preset.`, { type: 'success' });
    return;
  }
  showToast('Select a text annotation or stamp first, then save it as a preset.', {
    type: 'info',
    duration: 3000,
  });
}

function setupPresets() {
  if (els.presetsBtn) {
    els.presetsBtn.addEventListener('click', () => {
      if (!els.presetsModal) return;
      renderPresets();
      openModal(els.presetsModal);
    });
  }
  if (els.presetAddBtn) els.presetAddBtn.addEventListener('click', addCustomStampFromInput);
  if (els.presetText) {
    els.presetText.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addCustomStampFromInput();
      }
    });
  }
  if (els.presetSaveSelected) els.presetSaveSelected.addEventListener('click', saveSelectionAsPreset);
}

setupPresets();
