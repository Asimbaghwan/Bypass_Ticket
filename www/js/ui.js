import { dismissBanner, showBanner } from './banners.js';
import { setupInstall } from './install.js';
import { isNativeApp } from './config.js';
import { els } from './dom.js';
import { closeModal, openModal, setupModals } from './modal.js';
import { setupPanels } from './panels.js';
import { setupTooltips } from './tooltips.js';

const THEME_KEY = 'bypass-theme';

function applyTheme(theme) {
  const isDark = theme === 'dark';
  if (els.editorScreen) els.editorScreen.classList.toggle('dark', isDark);
  document.body.classList.toggle('theme-dark', isDark);
  if (els.themeToggle) {
    els.themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    els.themeToggle.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    els.themeToggle.dataset.tip = isDark ? 'Light theme' : 'Dark theme';
    const label = els.themeToggle.querySelector('.theme-label');
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#0b1020' : '#080b14');
}

function persistTheme(theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}

function toggleTheme() {
  const isDark = els.editorScreen?.classList.contains('dark');
  persistTheme(isDark ? 'light' : 'dark');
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
    els.themeToggle.addEventListener('click', toggleTheme);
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
    // Toggle dark mode with Ctrl+Shift+T (avoids hijacking the browser new-tab shortcut).
    if (
      event.key.toLowerCase() === 't' &&
      (event.ctrlKey || event.metaKey) &&
      event.shiftKey &&
      !event.altKey
    ) {
      if (!els.editorScreen || els.editorScreen.classList.contains('hidden')) return;
      event.preventDefault();
      toggleTheme();
    }
  });
}

const OFFLINE_BANNER_ID = 'offline-mode';

function setupOfflineIndicator() {
  const update = () => {
    const offline = !navigator.onLine;
    if (els.offlineBadge) els.offlineBadge.classList.toggle('hidden', !offline);
    if (els.editorScreen) els.editorScreen.classList.toggle('is-offline', offline);
    if (offline) {
      showBanner({
        id: OFFLINE_BANNER_ID,
        tone: 'warn',
        sticky: true,
        message: 'Offline mode — editing and bundled OCR still work.',
        detail: 'English and Hindi OCR are on this device. Other OCR languages need a one-time download when you reconnect.',
        actions: [{ label: 'Got it' }],
      });
    } else {
      dismissBanner(OFFLINE_BANNER_ID);
    }
  };
  window.addEventListener('online', () => {
    update();
    showBanner({
      id: 'back-online',
      tone: 'success',
      message: 'Back online',
      detail: 'Your work is safe on this device. OCR language packs can download again.',
      duration: 3600,
    });
  });
  window.addEventListener('offline', update);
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
  setupTooltips();
  setupTheme();
  setupHelp();
  setupOfflineIndicator();
  setupInstall();
  registerServiceWorker();
}
