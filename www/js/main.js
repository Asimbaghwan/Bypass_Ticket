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
import './objects.js';
import './pages.js';
import './presets.js';
import './projects.js';
import './signature.js';
import './smart.js';
import { setupUi } from './ui.js';

// Keep annotation state in sync when the document workspace is cleared.
setOnDocumentCleared(resetAnnotations);

setupUi();

els.signOut.addEventListener('click', async () => {
  resetWorkspace();
  await signOut();
});

if (els.demoLoginBtn) {
  els.demoLoginBtn.addEventListener('click', startDemoSession);
}

// Keep the toolbar and workspace chrome in sync with document lifecycle.
on('doc:loaded', () => {
  if (els.editorScreen) els.editorScreen.classList.add('has-document');
});
on('doc:cleared', () => {
  if (els.editorScreen) els.editorScreen.classList.remove('has-document');
});

// Restore a previously saved Google profile (if any) and wire up sign-in.
restoreSession();
configureGoogleSignIn();
