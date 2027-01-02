import './contextbar.js';
import './export.js';
import './forms.js';
import './i18n.js';
import {
  configureGoogleSignIn,
  restoreSession,
  signOut,
  startDemoSession,
} from './auth.js';
import { resetAnnotations } from './annotations.js';
import './batch.js';
import { on } from './bus.js';
import { resetWorkspace, setOnDocumentCleared } from './document.js';
import { els } from './dom.js';
import './history.js';
import './minibar.js';
import { ensureOcrOption } from './ocrpacks.js';
import { setTool } from './objects.js';
import './pages.js';
import { closeSidePanels, openDrawerTab } from './panels.js';
import './presets.js';
import './projects.js';
import './signature.js';
import './smart.js';
import { setupUi } from './ui.js';

// Keep annotation state in sync when the document workspace is cleared.
setOnDocumentCleared(resetAnnotations);

// Demo mode deep link: ?demo=1 opens the editor without Google sign-in.
if (location.search?.includes('demo=1')) {
  startDemoSession();
}

setupUi();

els.signOut.addEventListener('click', async () => {
  resetWorkspace();
  await signOut();
});

if (els.demoLoginBtn) {
  els.demoLoginBtn.addEventListener('click', startDemoSession);
}

// Load Google Identity Services only when the user asks to sign in.
if (els.googleSignInTrigger) {
  els.googleSignInTrigger.addEventListener('click', () => {
    configureGoogleSignIn();
  });
}

// Deep links from the SEO tool pages: ?tool=edit&panel=pages&ocr=hin
const deepParams = new URLSearchParams(location.search);
const deepTool = deepParams.get('tool');
const deepPanel = deepParams.get('panel');
const deepOcr = deepParams.get('ocr');

// Keep the toolbar and workspace chrome in sync with document lifecycle.
on('doc:loaded', () => {
  if (els.editorScreen) els.editorScreen.classList.add('has-document');
  if (deepTool) {
    window.setTimeout(() => {
      document.querySelectorAll('.modal-overlay:not(.hidden)').forEach((modal) => {
        const close = modal.querySelector('[data-close-modal]');
        if (close) close.click();
      });
      setTool(deepTool);
    }, 120);
  }
  if (deepOcr && els.ocrLanguage) {
    ensureOcrOption(deepOcr)
      .catch(() => false)
      .then(() => {
        if (!els.ocrLanguage) return;
        els.ocrLanguage.value = deepOcr;
        if (els.ocrLanguage.value === deepOcr) {
          els.ocrLanguage.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
  }
  if (deepPanel) {
    window.setTimeout(() => openDrawerTab(deepPanel), 260);
  }
});
on('doc:cleared', () => {
  if (els.editorScreen) els.editorScreen.classList.remove('has-document', 'drawer-open');
  closeSidePanels();
});

// Restore a previously saved profile or demo session without loading Google.
restoreSession();
