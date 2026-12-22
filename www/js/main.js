import './export.js';
import { configureGoogleSignIn, restoreSession, signOut } from './auth.js';
import { resetAnnotations } from './annotations.js';
import { clearDocument, resetWorkspace, setOnDocumentCleared } from './document.js';
import { els } from './dom.js';

// Keep annotation state in sync when the document workspace is cleared.
setOnDocumentCleared(resetAnnotations);

els.signOut.addEventListener('click', async () => {
  resetWorkspace();
  await signOut();
});

// Restore a previously saved Google profile (if any) and wire up sign-in.
restoreSession();
configureGoogleSignIn();

window.addEventListener('beforeunload', () => {
  clearDocument();
});
