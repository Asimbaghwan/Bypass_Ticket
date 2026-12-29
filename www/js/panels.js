import { els } from './dom.js';

let overlay = null;

function ensureOverlay() {
  if (overlay && overlay.isConnected) return overlay;
  overlay = document.getElementById('panelOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'panelOverlay';
    overlay.className = 'panel-overlay';
    document.body.appendChild(overlay);
  }
  overlay.addEventListener('click', closeSidePanels);
  return overlay;
}

export function closeSidePanels() {
  document.querySelectorAll('.side-panel.is-open').forEach((panel) => panel.classList.remove('is-open'));
  const ov = ensureOverlay();
  ov.classList.remove('is-visible');
}

export function openSidePanel(panel) {
  if (!panel) return;
  const alreadyOpen = panel.classList.contains('is-open');
  closeSidePanels();
  if (alreadyOpen) return;
  panel.classList.add('is-open');
  ensureOverlay().classList.add('is-visible');
}

export function toggleSidePanel(panel) {
  if (!panel) return;
  if (panel.classList.contains('is-open')) closeSidePanels();
  else openSidePanel(panel);
}

export function setupPanels() {
  ensureOverlay();
  document.querySelectorAll('[data-close-panel]').forEach((button) => {
    button.addEventListener('click', closeSidePanels);
  });
  if (els.panelOverlay) els.panelOverlay.addEventListener('click', closeSidePanels);
}
