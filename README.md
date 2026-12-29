# Bypass Ticket — Bypass Document Studio

**Annotate PDFs and images in your browser — with smart word-matched text, shapes, signatures, redactions, invoice-field detection, batch export and offline support.**

- **Live website:** https://asimbaghwan.github.io/Bypass_Ticket/
- **Repository:** https://github.com/Asimbaghwan/Bypass_Ticket
- **Author:** [Md Asim Baghwan](https://github.com/Asimbaghwan)

[![Live site](https://img.shields.io/badge/live-asimbaghwan.github.io%2FBypass__Ticket-6d5dfc?style=for-the-badge&logo=githubpages&logoColor=white)](https://asimbaghwan.github.io/Bypass_Ticket/)
[![Web](https://img.shields.io/badge/web-HTML%20%2B%20CSS%20%2B%20JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](https://asimbaghwan.github.io/Bypass_Ticket/)
[![Android](https://img.shields.io/badge/android-Capacitor%206-3ddc84?style=for-the-badge&logo=android&logoColor=white)](#android-app)

---

## About this project

**Bypass Ticket — Bypass Document Studio** is a client-side document annotation app built with plain
HTML, CSS, JavaScript and Tailwind CSS, packaged as an Android app with Capacitor 6.

Upload a **PDF, PNG, or JPG**, click anywhere on a page to add an editable text annotation, and the app
automatically snaps it to the word under your cursor — matching the original font size and colour. On
PDFs it uses the embedded text layout; on images it runs **Tesseract.js OCR** on the clicked region. Zoom
in and out with the toolbar, **pinch-to-zoom on touch** (anchored to the spot you touch), Ctrl + scroll,
or keyboard shortcuts. Draw or upload signatures, add shapes, stamps, highlights, whiteouts and
redactions, detect invoice fields automatically, batch-convert multiple files, save/resume projects, and
export as A4/Letter PDFs (portrait/landscape), PNG/JPG, print, or share. Core libraries, fonts and
English/Hindi OCR data are bundled locally so the editor keeps working offline after the first visit.
Everything happens on your device — your files never leave it.

Access requires **Sign in with Google** (web via Google Identity Services, Android via the Capacitor
Google Auth plugin). After the OAuth app is published to production, any Google account can sign in.

---

## What's new in v1.1.0 (10 working enhancements)

1. **Undo / redo** — full snapshot history of every text annotation, shape, whiteout, redaction,
   highlight, stamp, signature and image (up to 60 steps, debounced text edits). Toolbar buttons plus
   `Ctrl+Z`, `Ctrl+Y` / `Ctrl+Shift+Z`.
2. **Signatures, stamps & shapes** — draw a signature on a touch/stylus pad or upload a signature
   image; apply built-in or custom text stamps; place rectangle, ellipse, arrow, check-mark, highlight,
   whiteout and redaction objects. Everything can be dragged, resized with the corner handle, duplicated,
   copied/pasted (`Ctrl+C/V/D`) and deleted.
3. **Whiteout & redaction** — opaque whiteout patches hide sensitive text, and dark redaction boxes
   fully cover content in the exported file. Both sit beneath text annotations and are selectable/movable.
4. **Page navigation** — page counter with previous/next buttons and jump-to-page input, plus a Pages
   side panel with live canvas thumbnails; scrolling updates the current page automatically.
5. **Save & resume projects** — automatic local autosave to IndexedDB (up to 12 recent projects with
   thumbnails), reopen or delete saved projects, and portable `.bypass` project files (document +
   annotations) that can be downloaded and opened on another device.
6. **Extra export options** — A4 or Letter, portrait or landscape, PDF, PNG or JPG (current page or all
   pages), browser Print, and native Share (falls back to download). Export always captures at true
   layout size, ignoring the current zoom, and removes selection outlines.
7. **Full offline support** — pdf.js, Tesseract.js (with English and Hindi language data), html2canvas,
   jsPDF and fonts are bundled under `www/vendor/`. A service worker precaches the app shell so it opens
   and works offline after the first visit; extra OCR languages load on demand from the Tesseract data CDN.
8. **Better OCR & annotation tools** — OCR language selector (English/Hindi bundled offline, more on
   demand), word-matched font size, custom font sizes, bold/colour/background/border, multi-select with
   Shift-click, a Objects side panel to jump to / delete any object, and an always-visible tool hint.
9. **Mobile-first UI improvements** — responsive layout with a horizontally scrollable bottom toolbar on
   phones (safe-area aware), larger touch targets, scrollable feature bar, bottom-sheet modals, dark mode
   (persisted), toasts, and an in-app Help modal (`?` key or Help button).
10. **Smart document features** — invoice field detection on PDF text or image OCR: Invoice No, Date,
    Total, Tax/GST, Email and Phone. Review detected values and insert them as boxed annotations; custom
    stamps can be saved from the current document for reuse across sessions.

---

## Why Bypass Ticket? (Advantages)

- **Privacy-first by design** — no backend server. Documents, annotations, OCR and exports all run in
  your browser; files are never uploaded anywhere.
- **Word-smart annotations** — click a word and the annotation matches its position, font size, font
  family and sampled text colour, so edits blend into the original document.
- **Works with PDFs and images** — multi-page PDFs render with pdf.js; PNG/JPG images use OCR to detect
  words in the clicked region.
- **Complete annotation toolkit** — text, shapes, highlights, whiteouts, redactions, stamps, drawn/uploaded
  signatures, images, undo/redo, multi-select and copy/paste.
- **Flexible export** — A4/Letter portrait/landscape PDF, PNG/JPG current/all, Print, Share — always at
  true unscaled layout so annotations line up.
- **Resume anywhere** — IndexedDB autosave plus `.bypass` project files.
- **Offline-ready** — local libraries, fonts and OCR packs; installable PWA manifest and service worker.
- **Android app included** — the same codebase packaged with Capacitor 6 and native Google Sign-In.
- **Clean modular codebase** — small ES modules, compiled Tailwind CSS, a zero-dependency Node dev
  server, VS Code tasks, and a GitHub Pages deploy workflow.

---

## How it works

1. **Sign in** — Google Identity Services (web) returns an ID token (JWT). The app decodes the basic
   profile (name, email, picture) for display and stores it in `localStorage` under `bypass-profile-v1`.
   On Android, the Capacitor Google Auth plugin performs native sign-in and returns the same ID token.
2. **Upload** — pick a PDF or image. PDFs render page-by-page with pdf.js (text layout kept for word
   matching); images display directly and are OCR-indexed.
3. **Annotate** — click to place text (word-snapped on PDF or OCR on images); choose shape/whiteout/redact
   tools to place objects; draw/upload signatures; apply stamps; or use **Smart fields** to detect and
   insert invoice fields.
4. **Edit** — drag objects, resize via the corner handle, Shift-click to multi-select, move/delete in
   bulk, copy/paste/duplicate, change colour/stroke, undo/redo at any time. Pages and Objects panels
   help you navigate large documents.
5. **Save** — projects autosave to IndexedDB; use **Save copy (.bypass)** for a portable project file.
6. **Export** — choose an output from the Export menu. Pages are captured with html2canvas at scale 2
   while zoom/selection styling is temporarily neutralised, then assembled with jsPDF (PDF) or
   downloaded as image files.
7. **Sign out** — clears the saved profile, resets the workspace, removes annotations, and stops OCR.

### Architecture

```
www/ (static site served by GitHub Pages / Node dev server / Capacitor)
 ├─ index.html              login + workspace markup (toolbars, panels, modals, export menu)
 ├─ privacy.html            Privacy Policy
 ├─ terms.html              Terms of Service
 ├─ manifest.webmanifest    PWA manifest
 ├─ sw.js                   service worker (precache app shell, vendor libs, fonts, OCR data)
 ├─ icons/                  app icons (192 / 512)
 ├─ css/
 │   ├─ styles.css          compiled Tailwind + custom CSS
 │   └─ fonts.css           local @font-face rules
 ├─ vendor/                 local pdfjs, html2canvas, jspdf, tesseract (+ core, worker, eng/hin data), fonts
 └─ js/
     ├─ main.js             entry point; wires modules and sign-out cleanup
     ├─ config.js           Google Web client ID + constants + native detection
     ├─ state.js            shared state, PDF text layouts, selection, tool settings
     ├─ dom.js              cached DOM element references
     ├─ bus.js              tiny event bus (doc:changed, doc:loaded, selection:changed, ...)
     ├─ auth.js             Google sign-in (web + native), JWT decode, session restore
     ├─ document.js         upload, PDF/image rendering, OCR worker lifecycle
     ├─ zoom.js             zoom layout, pinch/touch, wheel + keyboard zoom controls
     ├─ annotations.js      click-to-annotate, word matching, serialize/restore
     ├─ selection.js        multi-select helpers
     ├─ objects.js          shapes, signatures, stamps, images, drag/resize, clipboard, objects panel
     ├─ tools.js            shape tool placement bridge
     ├─ history.js          undo/redo snapshot manager
     ├─ pages.js            page navigation, scroll sync, thumbnail panel
     ├─ panels.js           side-panel open/close helpers
     ├─ modal.js            modal open/close helpers
     ├─ toast.js            toast notifications
     ├─ signature.js        signature pad + image upload
     ├─ presets.js          built-in + custom stamps
     ├─ smart.js            invoice field detection (PDF text / OCR)
     ├─ capture.js          html2canvas capture + jsPDF helpers
     ├─ export.js           export menu: PDF A4/Letter, PNG/JPG, print, share
     ├─ projects.js         IndexedDB autosave, recent projects, .bypass import/export
     ├─ batch.js            multi-file batch converter
     └─ ui.js               theme, help modal, offline badge, service worker registration
```

---

## Quick start (local development)

**Requirements:** Node.js 18+. No internet connection is required at runtime (except Google sign-in and
non-bundled OCR languages).

```bash
git clone https://github.com/Asimbaghwan/Bypass_Ticket.git
cd Bypass_Ticket
npm install
npm run build:css    # optional: CSS is pre-built and committed
npm start            # serves www at http://localhost:5173
```

Open **http://localhost:5173/**. Use `npm start -- 5174` to run on another port.

> The service worker is skipped on `localhost` during development so code changes are never stale. To
> test offline mode locally, open `http://localhost:5173/?sw=1` once, then go offline and reload.
> If you add new Tailwind classes in `www/**/*.{html,js}`, run `npm run build:css` (or keep
> `npm run watch:css` running).

### Useful scripts

| Command | Purpose |
|---|---|
| `npm start` | Zero-dependency static dev server on port 5173 |
| `npm run build:css` | Compile/minify `src/styles.css` → `www/css/styles.css` |
| `npm run watch:css` | Rebuild CSS on change |
| `npm run android:sync` | Copy `www/` into the Capacitor Android project |
| `npm run android:open` | Open the Android project in Android Studio |
| `cd android; ./gradlew assembleDebug` | Build the debug APK |

---

## Google Sign-In setup

The web client ID is configured in `www/js/config.js`:

```js
export const GOOGLE_WEB_CLIENT_ID =
  '1005085884078-7l3vpd6tdbgl7ceckph10dfcqgm9hufg.apps.googleusercontent.com';
```

It lives in Google Cloud project **1005085884078** (`Bypass Ticket`) as the **Web application** OAuth
client **Bypass Ticket Web**.

### Required Google Cloud configuration

1. **Clients → Bypass Ticket Web** (type: Web application)
   - **Authorized JavaScript origins** (no trailing slash, no path):
     - `http://localhost:5173` (local development)
     - `https://asimbaghwan.github.io` (GitHub Pages production site)
   - Click **Save**. Google can take **5 minutes to a few hours** to apply origin changes.
2. **Branding** (required before an External app can be published)
   - App name: `Bypass Ticket`
   - User support email + Developer contact: `asimbaghwan2804@gmail.com`
   - Application home page: `https://asimbaghwan.github.io/Bypass_Ticket/`
   - Privacy Policy link: `https://asimbaghwan.github.io/Bypass_Ticket/privacy.html`
   - Terms of Service link: `https://asimbaghwan.github.io/Bypass_Ticket/terms.html`
   - Authorized domain: `asimbaghwan.github.io` (add this before the links above)
   - Leave **App logo** empty (uploading a logo triggers the verification process).
3. **Audience**
   - User type: **External**
   - While status is **Testing**, only listed **Test users** can sign in.
   - Click **Publish app** → **In production** — then **any Google account** can sign in. New users may
     see "Google hasn't verified this app" → **Advanced → Go to Bypass Ticket (unsafe) → Continue**.
     The app uses only basic scopes (`openid`, `email`, `profile`), so Google verification is not
     required for sign-in.
4. **Android native sign-in**
   - Keep the **Android**-type OAuth client in the same project with package name
     `com.asimbaghwan.bypassticket` and the SHA-1 of the signing key.
   - Native sign-in uses the **Web client ID** as the server/audience client ID.

> **Troubleshooting:** if the browser console shows `[GSI_LOGGER]: The given origin is not allowed for
> the given client ID`, add the page's exact origin to the Web client's Authorized JavaScript origins.

---

## Deployment (GitHub Pages)

The live site is deployed automatically from the `main` branch by `.github/workflows/deploy-pages.yml`:

- Push to `main` → GitHub Actions uploads the `www/` folder as the Pages artifact and deploys it.
- **Live URL:** https://asimbaghwan.github.io/Bypass_Ticket/
- All asset paths in `www/` are relative (`./css/...`, `./js/...`), so the site works under the
  `/Bypass_Ticket/` sub-path without configuration.

If a deploy run fails transiently, re-run it:

```bash
gh workflow run deploy-pages.yml --repo Asimbaghwan/Bypass_Ticket --ref main
```

---

## Android app

### Download the APK

**v1.1.0 debug build:** see the latest release on
[GitHub Releases](https://github.com/Asimbaghwan/Bypass_Ticket/releases) — asset
`Bypass-Ticket-v1.1.0.apk`.

Install it on any Android phone (allow "Install unknown apps" when prompted) and sign in with Google.
Native sign-in uses the Capacitor Google Auth plugin through the bridge's `nativePromise()` API; the
Android OAuth client must exist in the same Google Cloud project with package
`com.asimbaghwan.bypassticket` and the debug keystore SHA-1 below.

```bash
npm run build:css        # rebuild compiled CSS after style/class changes
npm run android:sync     # copies www/ into android/app/src/main/assets/public
npm run android:open     # opens the project in Android Studio
# or build from the command line:
cd android
./gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Building requires an
Android SDK with `ANDROID_HOME` or `android/local.properties` configured.

Debug keystore SHA-1 (for the Android OAuth client):

```powershell
keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

---

## Tech stack

| Layer | Technology |
|---|---|
| UI | HTML5, Tailwind CSS 3 (locally compiled), vanilla JavaScript ES modules |
| PDF rendering | pdf.js 3.11 (bundled) |
| OCR | Tesseract.js 5 + bundled English/Hindi data (extra languages on demand) |
| Capture | html2canvas 1.4 (bundled) |
| PDF export | jsPDF 2.5 (bundled) |
| Offline | Service worker + PWA manifest |
| Auth | Google Identity Services (web), `@codetrix-studio/capacitor-google-auth` (Android) |
| Android | Capacitor 6, Gradle |
| Dev tooling | Node.js static server, Tailwind CLI, VS Code tasks |
| Hosting | GitHub Pages (GitHub Actions workflow) |

---

## Privacy & security notes

- Uploaded files, annotations and exports are processed entirely in the browser and never sent to a
  server.
- Projects autosave only in the browser's local IndexedDB on your device; delete them anytime in the
  Projects panel or clear site data.
- The signed-in profile (`bypass-profile-v1`), theme (`bypass-theme`) and custom stamps
  (`bypass-presets-v1`) live in `localStorage`; signing out clears the profile and workspace state.
- The Google ID token is decoded client-side only to display the signed-in profile. A production app
  with sensitive server-side data should verify the token on a backend.
- Core libraries, fonts and OCR data are served locally; external requests are limited to Google
  Identity Services (sign-in) and optional non-bundled OCR languages.
- See [`www/privacy.html`](https://asimbaghwan.github.io/Bypass_Ticket/privacy.html) and
  [`www/terms.html`](https://asimbaghwan.github.io/Bypass_Ticket/terms.html) for the full policies.

---

## Notes & limitations

- OCR accuracy depends on image quality; PDF word snapping depends on the PDF having selectable text.
  Scanned PDFs without a text layer are treated like images (up to the first 3 pages for smart fields).
- Projects larger than 60 MB are not autosaved locally; use **Save copy (.bypass)** instead.
- Batch processing supports up to 30 files at a time and runs on-device, so very large batches depend on
  available memory.
- The app is not intended for forging or altering official/legal documents; always review exported
  files before sharing.
- Google sign-in requires the configured OAuth origins to have propagated; there is no demo mode.

---

© 2026 Md Asim Baghwan · Built with HTML, Tailwind CSS, JavaScript, and Capacitor.
