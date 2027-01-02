import {
  DEMO_MODE_KEY,
  GOOGLE_WEB_CLIENT_ID,
  IOS_GOOGLE_CLIENT_ID,
  PROFILE_KEY,
  capacitor,
  isAndroidApp,
  isIOSApp,
  isNativeApp,
  isPlaceholderClientId,
} from './config.js';
import { els } from './dom.js';
import { state } from './state.js';

/** Decode the payload of a Google ID token (JWT) without external libraries. */
function decodeJwtPayload(token) {
  const parts = String(token).split('.');
  if (parts.length < 2) throw new Error('Malformed ID token.');
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    localStorage.removeItem(DEMO_MODE_KEY);
  } catch (error) {
    console.warn('Unable to persist the signed-in profile.', error);
  }
}

function clearSavedProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(DEMO_MODE_KEY);
  } catch (error) {
    console.warn('Unable to clear the saved profile.', error);
  }
}

export function showEditor(profile) {
  const isDemo = Boolean(profile && profile.demo);
  els.userAvatar.replaceChildren();
  if (profile && profile.picture) {
    const image = document.createElement('img');
    image.src = profile.picture;
    image.alt = '';
    image.className = 'h-full w-full object-cover';
    els.userAvatar.appendChild(image);
  } else {
    els.userAvatar.textContent = isDemo
      ? 'D'
      : profile && profile.name
        ? profile.name.trim().charAt(0).toUpperCase()
        : 'B';
  }
  if (els.signOut) els.signOut.textContent = isDemo ? 'Exit demo' : 'Sign out';

  els.loginScreen.classList.add('hidden');
  els.editorScreen.classList.remove('hidden');
  requestAnimationFrame(() => els.editorScreen.classList.remove('opacity-0'));
  document.title = 'Untitled document — Bypass Studio';
}

export function startDemoSession() {
  try {
    localStorage.setItem(DEMO_MODE_KEY, '1');
    localStorage.removeItem(PROFILE_KEY);
  } catch (error) {
    console.warn('Unable to persist demo mode.', error);
  }
  showEditor({ name: 'Demo', demo: true });
}

export function restoreSession() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const profile = JSON.parse(raw);
      if (profile && (profile.name || profile.email || profile.picture)) {
        showEditor(profile);
        return;
      }
    }
    if (localStorage.getItem(DEMO_MODE_KEY) === '1') {
      showEditor({ name: 'Demo', demo: true });
    }
  } catch (error) {
    console.warn('Unable to restore the saved session.', error);
  }
}

function handleCredentialResponse(response) {
  if (!response || !response.credential) {
    els.authMessage.textContent = 'Google sign-in did not return a credential. Please try again.';
    return;
  }

  // The JWT is decoded only to display a profile in this frontend app.
  // Production apps that need real access control must verify the token on a backend.
  try {
    const payload = decodeJwtPayload(response.credential);
    const profile = {
      name: payload.name || '',
      email: payload.email || '',
      picture: payload.picture || '',
    };
    saveProfile(profile);
    showEditor(profile);
  } catch (error) {
    console.error('Unable to read the Google profile from the returned credential.', error);
    els.authMessage.textContent = 'Could not read the Google profile. Please try again.';
  }
}

let googleSignInReady = false;
let googleSignInRequest = null;
let googleIdentityScriptPromise = null;

function setGoogleTriggerBusy(busy) {
  const trigger = els.googleSignInTrigger;
  if (!trigger) return;
  trigger.disabled = busy;
  const label = trigger.querySelector('span');
  if (label) label.textContent = busy ? 'Loading Google sign-in…' : 'Continue with Google';
}

function showGoogleTrigger(visible) {
  if (els.googleSignInTrigger) {
    els.googleSignInTrigger.style.display = visible ? '' : 'none';
  }
}

function showGoogleHelp(message) {
  if (!els.googleHelp) return;
  if (!message) {
    els.googleHelp.textContent = '';
    els.googleHelp.classList.add('hidden');
    return;
  }
  els.googleHelp.textContent = message;
  els.googleHelp.classList.remove('hidden');
}

function isLocalhostHost() {
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

function loadGoogleIdentityScript() {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    return Promise.resolve();
  }
  if (googleIdentityScriptPromise) return googleIdentityScriptPromise;

  googleIdentityScriptPromise = new Promise((resolve, reject) => {
    const googleIdentityScript = document.createElement('script');
    googleIdentityScript.src = 'https://accounts.google.com/gsi/client';
    googleIdentityScript.async = true;
    googleIdentityScript.defer = true;
    googleIdentityScript.dataset.googleIdentity = 'true';
    googleIdentityScript.onload = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        resolve();
      } else {
        googleIdentityScriptPromise = null;
        reject(new Error('Google Identity Services did not initialize.'));
      }
    };
    googleIdentityScript.onerror = () => {
      googleIdentityScriptPromise = null;
      googleIdentityScript.remove();
      reject(new Error('Failed to load Google Identity Services.'));
    };
    document.head.appendChild(googleIdentityScript);
  });
  return googleIdentityScriptPromise;
}

function initializeGoogleSignIn() {
  if (!window.google || !window.google.accounts || !window.google.accounts.id) {
    els.authMessage.textContent =
      'Google sign-in could not load. Check your connection and try again, or use demo mode.';
    return false;
  }

  if (isPlaceholderClientId(GOOGLE_WEB_CLIENT_ID)) {
    els.authMessage.textContent =
      'Add your Google Web client ID in js/config.js to enable Google sign-in.';
    return false;
  }

  try {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_WEB_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
      context: 'signin',
    });
    if (els.buttonDiv) {
      els.buttonDiv.classList.remove('hidden');
      els.buttonDiv.classList.add('flex');
      window.google.accounts.id.renderButton(els.buttonDiv, {
        type: 'standard',
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 300,
      });
    }
  } catch (error) {
    console.error('Unable to render Google sign-in.', error);
    if (els.buttonDiv) {
      els.buttonDiv.replaceChildren();
      els.buttonDiv.classList.add('hidden');
      els.buttonDiv.classList.remove('flex');
    }
    els.authMessage.textContent =
      'Google sign-in could not be displayed. Check your connection and try again, or use demo mode.';
    return false;
  }

  showGoogleTrigger(false);
  googleSignInReady = true;
  return true;
}

function configureNativeGoogleSignIn() {
  if (!isAndroidApp && !isIOSApp) {
    els.authMessage.textContent = 'Native Google sign-in is configured for Android and iOS only.';
    return;
  }

  if (isIOSApp && isPlaceholderClientId(IOS_GOOGLE_CLIENT_ID)) {
    els.authMessage.textContent =
      'Native iOS sign-in needs a free iOS OAuth client. Set IOS_GOOGLE_CLIENT_ID in js/config.js and its URL scheme in Info.plist, or open the site in Safari and choose Add to Home Screen.';
    return;
  }

  const nativeClientId = isIOSApp ? IOS_GOOGLE_CLIENT_ID : GOOGLE_WEB_CLIENT_ID;

  if (isPlaceholderClientId(nativeClientId)) {
    els.authMessage.textContent =
      'Add your Google Web client ID in js/config.js to enable native sign-in.';
    return;
  }

  // This project loads @capacitor/core from the native bridge without a bundler,
  // so window.Capacitor does not expose registerPlugin(). Call the registered
  // native plugin directly through the bridge's nativePromise() API instead.
  if (!capacitor || typeof capacitor.nativePromise !== 'function') {
    els.authMessage.textContent = 'Native Google sign-in is not supported on this device.';
    return;
  }

  showGoogleTrigger(false);
  state.nativeGoogleAuth = {
    initialize: (options) => capacitor.nativePromise('GoogleAuth', 'initialize', options),
    signIn: (options = {}) => capacitor.nativePromise('GoogleAuth', 'signIn', options),
    signOut: (options = {}) => capacitor.nativePromise('GoogleAuth', 'signOut', options),
  };
  const nativeGoogleButton = els.nativeGoogleButton;
  if (!nativeGoogleButton) {
    els.authMessage.textContent = 'Native Google sign-in is not available in this build.';
    showGoogleTrigger(true);
    return;
  }
  nativeGoogleButton.hidden = false;
  nativeGoogleButton.disabled = true;

  nativeGoogleButton.addEventListener('click', async () => {
    els.authMessage.textContent = '';
    nativeGoogleButton.disabled = true;
    try {
      const user = await state.nativeGoogleAuth.signIn();
      const idToken =
        (user && user.authentication && user.authentication.idToken) || (user && user.idToken);
      if (!idToken) {
        throw new Error('The native Google sign-in response did not contain an ID token.');
      }
      handleCredentialResponse({ credential: idToken });
    } catch (error) {
      console.error('Native Google sign-in failed.', error);
      els.authMessage.textContent = 'Google sign-in failed or was canceled. Please try again.';
    } finally {
      nativeGoogleButton.disabled = false;
    }
  });

  // @codetrix-studio/capacitor-google-auth expects the platform OAuth client ID:
  // Android uses the Web (server) client ID, iOS uses an iOS-type client ID.
  // The Android plugin parses `scopes` as a comma-separated string (not an array).
  state.nativeGoogleAuth
    .initialize({
      clientId: nativeClientId,
      scopes: 'profile,email',
    })
    .then(() => {
      nativeGoogleButton.disabled = false;
      googleSignInReady = true;
    })
    .catch((error) => {
      console.error('Unable to initialize native Google sign-in.', error);
      nativeGoogleButton.hidden = true;
      els.authMessage.textContent = `Native Google sign-in could not be initialized. Check the ${
        isIOSApp ? 'iOS' : 'Android'
      } OAuth configuration.`;
    });
}

export function configureGoogleSignIn() {
  els.authMessage.textContent = '';
  if (googleSignInReady) return Promise.resolve();
  if (googleSignInRequest) return googleSignInRequest;

  if (isNativeApp) {
    configureNativeGoogleSignIn();
    return Promise.resolve();
  }

  if (isPlaceholderClientId(GOOGLE_WEB_CLIENT_ID)) {
    els.authMessage.textContent =
      'Add your Google Web client ID in js/config.js to enable Google sign-in.';
    return Promise.resolve();
  }

  if (isLocalhostHost()) {
    showGoogleHelp(
      `Local dev (${window.location.origin}): if the Google button is blank or requests return 403, add ${window.location.origin} to Google Cloud Console → Credentials → Bypass Ticket Web → Authorized JavaScript origins, then wait a few minutes. Demo mode needs no Google setup.`,
    );
  }

  setGoogleTriggerBusy(true);
  googleSignInRequest = loadGoogleIdentityScript()
    .then(() => {
      initializeGoogleSignIn();
    })
    .catch((error) => {
      console.warn('Google sign-in could not load.', error);
      els.authMessage.textContent =
        'Google sign-in could not load. Check your connection and try again, or use demo mode.';
    })
    .finally(() => {
      setGoogleTriggerBusy(false);
      googleSignInRequest = null;
    });
  return googleSignInRequest;
}

export async function signOut() {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    window.google.accounts.id.disableAutoSelect();
  }
  if (state.nativeGoogleAuth && typeof state.nativeGoogleAuth.signOut === 'function') {
    try {
      await state.nativeGoogleAuth.signOut();
    } catch (error) {
      console.warn('Native Google sign-out failed.', error);
    }
  }
  clearSavedProfile();
  els.editorScreen.classList.add('opacity-0');
  window.setTimeout(() => {
    els.editorScreen.classList.add('hidden');
    els.loginScreen.classList.remove('hidden');
    if (els.signOut) els.signOut.textContent = 'Sign out';
    document.title = 'Bypass — Document Studio';
  }, 250);
}
