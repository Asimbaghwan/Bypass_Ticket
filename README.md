# Bypass Ticket — Bypass Document Studio

**Annotate PDFs and images in your browser — with smart word-matched text — and export a clean A4 PDF.**

🔗 **Live website:** **https://asimbaghwan.github.io/Bypass_Ticket/**
📦 **Repository:** https://github.com/Asimbaghwan/Bypass_Ticket
👤 **Author:** [Md Asim Baghwan](https://github.com/Asimbaghwan)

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
or keyboard shortcuts. When you're done, export the annotated document as an **A4 PDF**. Everything
happens inside your browser — your files never leave your device.

Access requires **Sign in with Google** (web via Google Identity Services, Android via the Capacitor
Google Auth plugin). After the OAuth app is published to production, any Google account can sign in.

---

## Why Bypass Ticket? (Advantages)

- **🔐 Privacy-first by design** — No backend server. Uploaded documents, annotations, OCR, and PDF export
  all run locally in the browser; files are never uploaded anywhere and disappear when you sign out or close the tab.
- **🎯 Smart annotations** — Click a word and the annotation automatically matches the detected word's
  position, font size, font family, and sampled text colour, so edits blend into the original document.
- **📄 Works with PDFs and images** — Multi-page PDFs are rendered with pdf.js; PNG/JPG images use OCR
  (Tesseract.js) to detect words in the clicked region.
- **✍️ Complete annotation toolbar** — Change font (Arial, DM Sans, Georgia, Times New Roman, Courier New),
  font size, colour, bold, drag to reposition, or delete annotations.
- **📤 One-click A4 PDF export** — Exports all pages and annotations as a clean, print-ready A4 PDF
  (html2pdf.js / jsPDF), visually separated from the original content.
- **⚡ Zero-install web app** — Static site hosted free on GitHub Pages; open the link and sign in with Google.
- **📱 Android app included** — The same codebase is packaged as a native Android app with Capacitor 6 and
  native Google Sign-In (debug APK builds via Gradle).
- **🧩 Clean, modular codebase** — Small ES modules with clear responsibilities (`auth`, `document`,
  `annotations`, `export`, …), compiled Tailwind CSS (no CDN warning), a zero-dependency Node dev server,
  and ready-to-use VS Code tasks and launch configs.
- **🔄 Session restore** — Your signed-in profile is remembered locally (`localStorage`) and restored on
  reload; signing out clears the profile, loaded document, annotations, and OCR worker.

---

## How it works

1. **Sign in** — Google Identity Services (web) returns a Google ID token (JWT). The app decodes the basic
   profile (name, email, picture) for display and stores it in `localStorage` under `bypass-profile-v1`.
   On Android, the Capacitor Google Auth plugin performs native sign-in and returns the same ID token.
2. **Upload** — Pick a PDF or image. PDFs are rendered page-by-page with **pdf.js** (text layout is kept for
   word matching); images are displayed directly.
3. **Annotate** — Clicking the document places an editable annotation:
   - **PDF:** the embedded text layout is queried to find the nearest word; its bounding box, font size,
     and font family are copied.
   - **Image:** the clicked region is cropped and upscaled, then **Tesseract.js OCR** recognises words;
     the closest word is snapped to and its metrics are estimated from the glyph bounding box.
   - The original text colour is sampled from the source and applied to the annotation.
4. **Edit** — Use the toolbar to change font, size, colour, bold, drag to move, or delete. Changing the
   font size clears any fixed word-matched dimensions so large text is not clipped.
5. **Export** — The annotated pages are captured and exported as an A4 PDF with **html2pdf.js / jsPDF**.
6. **Sign out** — Clears the saved profile, resets the workspace, removes annotations, and stops the OCR worker.

### Architecture

```
www/ (static site served by GitHub Pages / Node dev server / Capacitor)
 ├─ index.html          login + workspace markup
 ├─ privacy.html        Privacy Policy (required for OAuth production)
 ├─ terms.html          Terms of Service (required for OAuth production)
 ├─ css/styles.css      compiled Tailwind + custom CSS
 └─ js/
    ├─ main.js          app entry point, session + sign-out wiring
    ├─ config.js        Google Web client ID + constants + native detection
    ├─ dom.js           cached DOM element references
    ├─ state.js         shared mutable state + PDF text layouts
    ├─ auth.js          Google sign-in (web + native), JWT decode, session restore
    ├─ document.js      upload, PDF/image rendering, OCR worker lifecycle
    ├─ zoom.js          zoom layout, pinch/touch, wheel + keyboard zoom controls
    ├─ annotations.js   click-to-annotate, OCR/PDF word matching, toolbar actions
    └─ export.js        A4 PDF export
```

---

## Features

- Google Sign-In on web and Android (no demo mode — sign-in with Google is required)
- PDF (multi-page), PNG and JPG support
- Click-to-annotate with automatic word detection and font/colour matching
- Tesseract.js OCR for images; native PDF text layout for PDFs
- Annotation styling: font family, font size, colour, bold, delete, drag-to-move
- Paper zoom: toolbar buttons (50%–300%), pinch-to-zoom on touch anchored where you pinch, Ctrl + scroll around the cursor, and Ctrl +/−/0 shortcuts
- A4 export always renders pages at true unscaled size, regardless of the current zoom level
- Session persistence via `localStorage`; complete reset on sign-out
- A4 PDF export with all pages and annotations
- Responsive dark landing page + light studio workspace
- Privacy Policy and Terms of Service pages
- Static hosting on GitHub Pages with automatic deployment via GitHub Actions
- Android app built with Capacitor 6

---

## Tech stack

| Layer | Technology |
|---|---|
| UI | HTML5, Tailwind CSS 3 (locally compiled), vanilla JavaScript ES modules |
| PDF rendering | pdf.js 3.11 |
| Image OCR | Tesseract.js 5 |
| PDF export | html2pdf.js 0.10 / jsPDF |
| Auth | Google Identity Services (web), `@codetrix-studio/capacitor-google-auth` (Android) |
| Android | Capacitor 6, Gradle |
| Dev tooling | Node.js static server (`scripts/serve.mjs`), Tailwind CLI, VS Code tasks/launch |
| Hosting | GitHub Pages (GitHub Actions workflow) |

---

## Project structure

```
Bypass_Ticket/
├── .github/workflows/deploy-pages.yml   # Deploy www/ to GitHub Pages on push to main
├── .vscode/                             # Tasks, launch configs, settings, extensions
├── android/                             # Capacitor Android project
├── scripts/serve.mjs                    # Zero-dependency static dev server (port 5173)
├── src/styles.css                       # Tailwind source + custom app styles
├── www/                                 # Web root (deployed to GitHub Pages)
│   ├── index.html                       # Login + workspace markup
│   ├── privacy.html                     # Privacy Policy
│   ├── terms.html                       # Terms of Service
│   ├── favicon.svg
│   ├── css/styles.css                   # Compiled Tailwind + custom CSS
│   └── js/                              # Modular application code (see Architecture)
├── capacitor.config.json
├── package.json
├── tailwind.config.js
└── README.md
```

---

## Quick start (local development)

**Requirements:** Node.js 18+ and an internet connection (the app loads pdf.js, Tesseract.js,
html2pdf.js, Google Fonts, and Google Sign-In from CDNs at runtime).

```bash
git clone https://github.com/Asimbaghwan/Bypass_Ticket.git
cd Bypass_Ticket
npm install
npm start            # serves www at http://localhost:5173
```

Open **http://localhost:5173/**. Use `npm start -- 5174` to run on another port.

> If you add new Tailwind classes in `www/**/*.{html,js}`, run `npm run build:css` (or keep
> `npm run watch:css` running). `www/css/styles.css` is pre-built and committed.

### VS Code

The `.vscode/` folder is committed:

- **Run and Debug → “Open app in Chrome”** (or **“Open app in Edge”**) starts the dev server and opens
  `http://localhost:5173`.
- **Terminal → Run Task**:
  - `Start dev server (localhost:5173)`
  - `Tailwind CSS: watch`
  - `Tailwind CSS: build (minified)`
  - `Capacitor: sync Android`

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
     - optionally `http://127.0.0.1:5173` / other dev ports
   - Click **Save**. Google can take **5 minutes to a few hours** to apply origin changes.
2. **Branding** (required before an External app can be published)
   - App name: `Bypass Ticket`
   - User support email + Developer contact: `asimbaghwan2804@gmail.com`
   - Application home page: `https://asimbaghwan.github.io/Bypass_Ticket/`
   - Privacy Policy link: `https://asimbaghwan.github.io/Bypass_Ticket/privacy.html`
   - Terms of Service link: `https://asimbaghwan.github.io/Bypass_Ticket/terms.html`
   - Authorized domain: `asimbaghwan.github.io` (add this **before** the links above)
   - Leave **App logo** empty (uploading a logo triggers the verification process).
3. **Audience**
   - User type: **External**
   - While status is **Testing**, only listed **Test users** can sign in.
   - Click **Publish app** → confirm to move to **In production** — then **any Google account** can sign in.
   - New users may see *“Google hasn't verified this app”* → **Advanced → Go to Bypass Ticket (unsafe) → Continue**.
     The app uses only basic scopes (`openid`, `email`, `profile`), so Google verification is not required for sign-in.
4. **Android native sign-in**
   - Keep the **Android**-type OAuth client (`Android client 1`) in the same project with package name
     `com.asimbaghwan.bypassticket` and the SHA-1 of the signing key.
   - Native sign-in uses the **Web client ID** as the server/audience client ID.

> **Troubleshooting:** If the browser console shows `[GSI_LOGGER]: The given origin is not allowed for the given
> client ID`, add the page's exact origin (for example `https://asimbaghwan.github.io` or
> `http://localhost:5173`) to the Web client's Authorized JavaScript origins and save. If Google reports **“Domain not found”** for
> `asimbaghwan.github.io` while saving Branding, verify the URL prefix
> `https://asimbaghwan.github.io/Bypass_Ticket/` in Google Search Console (HTML-file or HTML-tag method)
> and try again.

---

## Deployment (GitHub Pages)

The live site is deployed automatically from the `main` branch by
`.github/workflows/deploy-pages.yml`:

- Push to `main` → GitHub Actions uploads the `www/` folder as the Pages artifact and deploys it.
- **Live URL:** https://asimbaghwan.github.io/Bypass_Ticket/
- All asset paths in `www/` are relative (`./css/...`, `./js/...`), so the site works under the
  `/Bypass_Ticket/` sub-path without configuration.

---

## Android app

### Download the APK

📲 **[Download Bypass-Ticket-v1.0.0.apk](https://github.com/Asimbaghwan/Bypass_Ticket/releases/download/v1.0.0/Bypass-Ticket-v1.0.0.apk)** — v1.0.1 debug build, ~4.3 MB.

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

## Privacy & security notes

- Uploaded files and annotations are processed entirely in the browser and are never sent to a server.
- The Google ID token is decoded client-side only to display the signed-in profile. This is fine for a
  personal/UI-focused app, but a production app with sensitive server-side data must verify the Google ID
  token on a backend before trusting it.
- The signed-in profile (`name`, `email`, `picture`) is stored in `localStorage` (`bypass-profile-v1`) and
  removed on sign-out.
- The app loads open-source libraries and Google services from public CDNs; an internet connection is
  required at runtime.
- See [`www/privacy.html`](https://asimbaghwan.github.io/Bypass_Ticket/privacy.html) and
  [`www/terms.html`](https://asimbaghwan.github.io/Bypass_Ticket/terms.html) for the full Privacy Policy and Terms of Service.

---

## Notes & limitations

- OCR accuracy depends on the image quality and the clicked region; PDF word snapping depends on the
  PDF containing selectable text.
- The app is not intended for forging or altering official/legal documents; always review exported PDFs
  before sharing.
- Google sign-in requires the configured OAuth origins to have propagated; Demo mode has been removed, so
  the app cannot be entered without a working Google sign-in.

---

© 2026 Md Asim Baghwan · Built with HTML, Tailwind CSS, JavaScript, and Capacitor.
