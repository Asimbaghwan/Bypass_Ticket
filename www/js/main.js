import './contextbar.js';
import './export.js';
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
import './objects.js';
import './pages.js';
import { closeSidePanels } from './panels.js';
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

// Keep the toolbar and workspace chrome in sync with document lifecycle.
on('doc:loaded', () => {
  if (els.editorScreen) els.editorScreen.classList.add('has-document');
});
on('doc:cleared', () => {
  if (els.editorScreen) els.editorScreen.classList.remove('has-document', 'drawer-open');
  closeSidePanels();
});

// Restore a previously saved profile or demo session without loading Google.
restoreSession();
