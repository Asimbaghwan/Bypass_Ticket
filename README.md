# Bypass Ticket — Bypass Document Studio

A client-side document annotation app: upload a **PDF, PNG, or JPG**, click anywhere on the page to add editable text annotations (which snap to detected words, matching the original font size and colour), and export the result as an **A4 PDF**. It runs in the browser and is also packaged as an **Android app with Capacitor 6**.

## Features

- Google Sign-In (web via Google Identity Services, Android via `@codetrix-studio/capacitor-google-auth`) plus a local **Demo** mode
- Upload PDFs (all pages rendered with pdf.js) or PNG/JPG images
- Click-to-annotate with automatic word detection:
  - PDFs use the embedded text layout
  - Images use Tesseract.js OCR on the clicked region
- Annotation toolbar: font, size, colour, bold, delete, drag-to-move
- Export an A4 PDF with html2pdf.js / jsPDF
- Session is remembered locally (`localStorage`) and cleared on sign-out

## Project structure

```
Bypass_Ticket/
├── .vscode/                     # VS Code tasks, launch configs, settings, extensions
├── android/                     # Capacitor Android project (generated)
├── scripts/
│   └── serve.mjs                # Zero-dependency static dev server (port 5173)
├── src/
│   └── styles.css               # Tailwind source + custom app styles
├── www/                         # Web root (webDir for Capacitor)
│   ├── css/styles.css           # Compiled Tailwind + custom CSS (generated)
│   ├── js/
│   │   ├── annotations.js       # Click-to-annotate, OCR/PDF word matching, toolbar
│   │   ├── auth.js              # Google Sign-In (web + native), demo/session handling
│   │   ├── config.js            # Google client ID and app constants
│   │   ├── document.js          # Upload, PDF/image loading, OCR worker lifecycle
│   │   ├── dom.js               # Cached DOM element references
│   │   ├── export.js            # A4 PDF export
│   │   ├── main.js              # App entry point
│   │   └── state.js             # Shared state and PDF text layouts
│   ├── favicon.svg
│   └── index.html               # Markup only
├── capacitor.config.json
├── package.json
├── tailwind.config.js
└── README.md
```

## Requirements

- **Node.js 18+** (for the dev server and Tailwind build)
- Internet connection at runtime — the page loads pdf.js, html2pdf.js, Tesseract.js, and Google Fonts from CDNs, and Google Sign-In talks to Google.

## Quick start (web)

```bash
cd "C:\Users\Asim\OneDrive\Documents\MY PROJECT\Bypass_Ticket"
npm install          # only needed if node_modules is missing
npm start            # serves www at http://localhost:5173
```

Open **http://localhost:5173/**. Use `npm start -- 5174` to run on another port.

In VS Code:

- **Run and Debug → “Open app in Chrome”** (or Edge) starts the dev server automatically and opens `http://localhost:5173`.
- **Terminal → Run Task**:
  - `Start dev server (localhost:5173)`
  - `Tailwind CSS: watch` — rebuilds `www/css/styles.css` when HTML/JS/CSS changes
  - `Tailwind CSS: build (minified)` — one-off production build
  - `Capacitor: sync Android` — copies `www/` into the Android project

> If you add new Tailwind classes in `www/index.html` or `www/js/*.js`, run `npm run build:css` (or keep the watch task running). `www/css/styles.css` is pre-built and committed.

## Why “Sign in with Google” was not working

Testing the web app showed this console error from Google:

```
[GSI_LOGGER]: The given origin is not allowed for the given client ID.
Failed to load resource: 403 (accounts.google.com/gsi/button...)
```

The initial `GOOGLE_WEB_CLIENT_ID` in `www/js/config.js` was actually an **Android-type** OAuth client (`Android client 1`, package `com.asimbaghwan.bypassticket`). Android clients only have package name + SHA-1 fields — they have no “Authorized JavaScript origins” section and cannot be used for web sign-in, which produced the `no registered origin` / 403 errors.

This was fixed by creating a proper **Web application** client (`Bypass Ticket Web`) in the same Google Cloud project (1005085884078) with `http://localhost:5173` registered as an **Authorized JavaScript origin**, and using its client ID in `www/js/config.js`:

`1005085884078-7l3vpd6tdbgl7ceckph10dfcqgm9hufg.apps.googleusercontent.com`

Keep the Android client too — the native Android plugin identifies the app via that client's package name and SHA-1, while using the Web client ID as the server/audience ID.

If you ever need to repeat or verify the setup in Google Cloud Console:

1. Open the OAuth client directly (sign in with the Google account that owns the project):
   [Edit OAuth client `Bypass Ticket Web`](https://console.cloud.google.com/apis/credentials/oauthclient/1005085884078-7l3vpd6tdbgl7ceckph10dfcqgm9hufg.apps.googleusercontent.com?project=1005085884078)
   — or go to **Google Auth Platform → Clients** (older UI: **APIs & Services → Credentials**) and open the **Web application** OAuth 2.0 Client ID that matches `www/js/config.js`:

   `1005085884078-7l3vpd6tdbgl7ceckph10dfcqgm9hufg.apps.googleusercontent.com`

   Note: the **Android**-type client (`Android client 1`, `1005085884078-5hg7jrfei8t4n3m0pc3245enffp1k1fu…`) only has package name and SHA-1 fields — it has no "Authorized JavaScript origins" section and must not be used as `GOOGLE_WEB_CLIENT_ID`.
2. Under **Authorized JavaScript origins**, add (no trailing slash, no path):
   - `http://localhost:5173`
   - `http://127.0.0.1:5173` (optional, if you use that address)
   - any other port you run the dev server on, e.g. `http://localhost:5174`
3. Click **Save**. Google notes that changes can take **5 minutes to a few hours** to take effect.
4. In **Google Auth Platform → Audience** (older UI: **APIs & Services → OAuth consent screen**), make sure the app is configured as **External** and add your Google account(s) under **Test users** while the publishing status is *Testing*.
5. Wait for the change to propagate, hard-refresh the app (`Ctrl+Shift+R`), then click **Continue with Google**.

The login screen also has a **“Google sign-in not working?”** help panel that shows the exact origin that must be authorized and links directly to the OAuth client edit page. The app shows clear messages when the client ID is missing or the GIS script fails to load. Until Google sign-in works, use **“Explore the studio” (Demo)**.

Other auth fixes in this refactor:

- ID-token payload decoding now handles base64url padding and UTF-8 correctly.
- Signed-in profiles are restored on reload, and `localStorage` is cleared on sign-out.
- Sign-out also clears the loaded document and stops the OCR worker.
- Native Android sign-in now uses the **Web client ID** as the server/audience client ID (what `GoogleSignIn.requestIdToken` and the plugin expect) instead of an unused Android placeholder. For Android you must still create an **Android OAuth 2.0 client** in the same Google Cloud project with package name `com.asimbaghwan.bypassticket` and the SHA-1 of the signing key you build with:

  ```powershell
  # Debug keystore fingerprint
  keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
  ```

  Paste the SHA-1 into the Android client, then run `npm run android:sync` and rebuild the app.

## Android build

```bash
npm run build:css        # rebuild compiled CSS if you changed styles/classes
npm run android:sync     # copies www/ into android/app/src/main/assets/public
npm run android:open     # opens the project in Android Studio
# or from the command line:
cd android
.\gradlew.bat assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Building requires Android Studio / Android SDK with `ANDROID_HOME` or `android/local.properties` configured.

## Notes

- Everything happens in the browser tab; uploaded files are never sent to a server.
- Google ID tokens are decoded client-side only for display in this demo. A production app must verify the token on a backend before trusting it.
- Annotation styling fixes: changing the font size of a word-matched annotation now clears the fixed word height/line-height so larger text is not clipped; font selection on existing annotations maps to the closest available option.
