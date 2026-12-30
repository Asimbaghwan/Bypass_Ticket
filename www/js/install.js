import { isNativeApp } from './config.js';
import { els } from './dom.js';
import { openModal } from './modal.js';
import { showToast } from './toast.js';

let deferredPrompt = null;
let installedByEvent = false;

function desktopBridge() {
  const bridge = window.bypassDesktop;
  if (!bridge || typeof bridge !== 'object') return null;
  return bridge.isDesktop ? bridge : null;
}

function isDesktopShell() {
  return Boolean(desktopBridge()) || /\bElectron\//.test(navigator.userAgent);
}

function isStandalone() {
  try {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
  } catch {
    /* ignore */
  }
  return window.navigator.standalone === true;
}

function isIOS() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function isAndroid() {
  return /Android/i.test(navigator.userAgent);
}

function currentPlatform() {
  if (isDesktopShell()) {
    const platform = String(desktopBridge()?.platform || '').toLowerCase();
    if (platform === 'darwin') return 'desktop';
    return 'desktop';
  }
  if (isIOS()) return 'ios';
  if (isAndroid()) return 'android';
  return 'desktop';
}

function setHidden(element, hidden) {
  if (!element) return;
  element.classList.toggle('hidden', hidden);
}

function updateInstallUi() {
  if (isNativeApp) {
    setHidden(els.installLoginRow, true);
    setHidden(els.installNavBtn, true);
    setHidden(els.installAppBtn, true);
    return;
  }

  const shell = isDesktopShell();
  const installed = installedByEvent || isStandalone();
  const platform = currentPlatform();
  const canPrompt = Boolean(deferredPrompt) && !shell && !installed;

  // Landing screen: the install entry is useful only in a regular browser tab.
  setHidden(els.installLoginRow, shell || installed);
  // Editor top bar: keep the install shortcut accessible in browser tabs only.
  setHidden(els.installNavBtn, shell || installed);

  const modal = els.installModal;
  if (!modal) return;

  modal.querySelectorAll('[data-install-platform]').forEach((card) => {
    card.classList.toggle('is-current', card.dataset.installPlatform === platform);
  });

  setHidden(els.installAppBtn, !canPrompt);

  if (els.installStatus) {
    let message = '';
    if (shell) {
      const label = desktopBridge()?.platformLabel;
      message = label
        ? `You're using the Bypass desktop app for ${label}. It runs fully on this device and works offline.`
        : 'You are using the Bypass desktop app. It runs fully on this device and works offline.';
    } else if (installed) {
      message = 'Bypass is already installed on this device.';
    } else if (canPrompt) {
      message = 'This browser can install Bypass as an app right now.';
    } else if (isIOS()) {
      message = 'On iPhone and iPad, tap Share → Add to Home Screen in Safari to install.';
    }
    els.installStatus.textContent = message;
    els.installStatus.classList.toggle('is-visible', Boolean(message));
  }
}

function openInstallModal() {
  updateInstallUi();
  openModal(els.installModal);
}

async function promptInstall() {
  if (!deferredPrompt) return;
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  els.installAppBtn.disabled = true;
  try {
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice && choice.outcome === 'accepted') {
      showToast('Bypass is being installed as an app.', { type: 'success', duration: 2600 });
    } else {
      showToast('Install dismissed — you can install anytime from the browser menu.', {
        duration: 3200,
      });
    }
  } catch (error) {
    console.warn('Unable to show the install prompt.', error);
    showToast('The install prompt could not open. Use your browser menu to install the app.', {
      type: 'error',
      duration: 3400,
    });
  } finally {
    if (els.installAppBtn) els.installAppBtn.disabled = false;
    updateInstallUi();
  }
}

export function setupInstall() {
  if (isNativeApp) {
    updateInstallUi();
    return;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    updateInstallUi();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedByEvent = true;
    updateInstallUi();
    showToast('Bypass is installed. Launch it from your Start menu, Dock or home screen.', {
      type: 'success',
      duration: 3400,
    });
  });

  [els.installLoginBtn, els.installNavBtn].forEach((button) => {
    if (button) button.addEventListener('click', openInstallModal);
  });
  if (els.installAppBtn) els.installAppBtn.addEventListener('click', promptInstall);

  window.addEventListener('pageshow', updateInstallUi);
  window.addEventListener('online', updateInstallUi);
  updateInstallUi();
}
