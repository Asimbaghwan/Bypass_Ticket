import { setupInstall } from './install.js';
import { isNativeApp } from './config.js';
import { els } from './dom.js';
import { closeModal, openModal, setupModals } from './modal.js';
import { setupPanels } from './panels.js';
import { showToast } from './toast.js';

const THEME_KEY = 'bypass-theme';

function applyTheme(theme) {
  const isDark = theme === 'dark';
  if (els.editorScreen) els.editorScreen.classList.toggle('dark', isDark);
  document.body.classList.toggle('theme-dark', isDark);
  if (els.themeToggle) {
    els.themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    els.themeToggle.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    const label = els.themeToggle.querySelector('.theme-label');
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#0b1020' : '#080b14');
}

function setupTheme() {
  let stored = 'light';
  try {
    stored = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    /* ignore */
  }
  applyTheme(stored);
  if (els.themeToggle) {
    els.themeToggle.addEventListener('click', () => {
      const next = els.editorScreen.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
    });
  }
}

function setupHelp() {
  const open = () => {
    if (els.helpModal) openModal(els.helpModal);
  };
  if (els.helpBtn) els.helpBtn.addEventListener('click', open);
  if (els.quickHelp) els.quickHelp.addEventListener('click', open);
  if (els.helpModal) {
    els.helpModal.addEventListener('click', (event) => {
      const action = event.target.closest('[data-help-action]');
      if (!action) return;
      closeModal(els.helpModal);
      if (action.dataset.helpAction === 'batch' && els.batchBtn) els.batchBtn.click();
      if (action.dataset.helpAction === 'projects' && els.projectsBtn) els.projectsBtn.click();
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const target = event.target;
      if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) {
        return;
      }
      if (els.helpModal) openModal(els.helpModal);
    }
    // Toggle dark mode with Ctrl+T (Mac: Cmd+T, Windows: Ctrl+T)
    if (event.key.toLowerCase() === 't' && (event.ctrlKey || event.metaKey) && !event.altKey) {
      event.preventDefault();
      const isDark = els.editorScreen.classList.contains('dark');
      applyTheme(isDark ? 'light' : 'dark');
    }
  });
}

function setupOfflineIndicator() {
  const update = () => {
    const offline = !navigator.onLine;
    if (els.offlineBadge) els.offlineBadge.classList.toggle('hidden', !offline);
    if (els.editorScreen) els.editorScreen.classList.toggle('is-offline', offline);
  };
  window.addEventListener('online', () => {
    update();
    showToast('Back online.', { type: 'success', duration: 1600 });
  });
  window.addEventListener('offline', () => {
    update();
    showToast('You are offline — the editor and bundled OCR still work.', {
      type: 'info',
      duration: 3200,
    });
  });
  update();
}

function registerServiceWorker() {
  if (isNativeApp) return;
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(window.location.protocol)) return;
  if (
    window.location.hostname === 'localhost' &&
    !window.__bypassEnableSwLocal &&
    !new URLSearchParams(window.location.search).has('sw')
  ) {
    // Local dev keeps the service worker off (unless ?sw is passed for offline testing).
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('Service worker registration failed.', error);
    });
  });
}

export function setupUi() {
  setupModals();
  setupPanels();
  setupTheme();
  setupHelp();
  setupOfflineIndicator();
  setupInstall();
  registerServiceWorker();
}
