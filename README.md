# Bypass Document Studio — offline PDF & image annotator

**Annotate PDFs and images privately on your device — with OCR word-matching, signatures, redactions, invoice-field detection, batch export and clean PDF/image export.** Works in the browser/PWA and as a desktop, Android or iOS app. *(Project name: **Bypass Ticket**.)*

- **Live website / PWA:** https://asimbaghwan.github.io/Bypass_Ticket/
- **Demo (no account needed):** open the live site and click **Try demo — no sign-in**
- **Repository:** https://github.com/Asimbaghwan/Bypass_Ticket
- **Downloads:** https://github.com/Asimbaghwan/Bypass_Ticket/releases/latest
- **License:** [MIT](LICENSE)
- **Author:** [Md Asim Baghwan](https://github.com/Asimbaghwan)

[![Live site](https://img.shields.io/badge/live-asimbaghwan.github.io%2FBypass__Ticket-6d5dfc?style=for-the-badge&logo=githubpages&logoColor=white)](https://asimbaghwan.github.io/Bypass_Ticket/)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge)](LICENSE)
[![Web / PWA](https://img.shields.io/badge/web%20%2F%20PWA-HTML%20%2B%20CSS%20%2B%20JavaScript-f7df1e?style=for-the-badge&logo=pwa&logoColor=black)](https://asimbaghwan.github.io/Bypass_Ticket/)
[![Desktop](https://img.shields.io/badge/desktop-Electron-47848f?style=for-the-badge&logo=electron&logoColor=white)](#desktop-apps)
[![Android](https://img.shields.io/badge/android-Capacitor%206-3ddc84?style=for-the-badge&logo=android&logoColor=white)](#android-app)
[![iOS](https://img.shields.io/badge/iOS-Capacitor%206%20%2F%20PWA-000000?style=for-the-badge&logo=apple&logoColor=white)](#ios)

![Demo: click a word, annotation snaps to it, and export a PDF](docs/screenshots/demo.gif)

> **Try it in 30 seconds:** open the [live app](https://asimbaghwan.github.io/Bypass_Ticket/), click
> **Try demo — no sign-in**, upload a PDF or PNG/JPG, click a word on the page to snap an editable
> annotation to it, then choose **Export → PDF**. No Google account is required for demo mode.

### Screenshots

| Landing / demo entry | Redesigned editor — tool dock, contextual properties, live phonetic preview |
|---|---|
| ![Landing page with Try demo](docs/screenshots/landing.png) | ![Editor with floating tool dock, contextual properties bar, phonetic preview chip and selection mini-toolbar](docs/screenshots/editor.png) |

---

## About this project

**Bypass Document Studio** (repo: **Bypass Ticket**) is a client-side PDF/image annotation app built with
plain HTML, CSS, JavaScript and Tailwind CSS. The same codebase ships everywhere:

- **Web + PWA** on GitHub Pages — installable as a full-screen app with offline support.
- **Desktop apps** for **Windows, macOS and Linux**, packaged with Electron (unsigned builds).
- **Android app** packaged with Capacitor 6 (shareable APK).
- **iOS** — use the site as a PWA from Safari (**Share → Add to Home Screen**), or build the Capacitor 6
  iOS project on macOS / through CI (unsigned IPA scaffold).

Upload a **PDF, PNG, or JPG**, click anywhere on a page to add an editable text annotation, and the app
automatically snaps it to the word under your cursor — matching the original font size and colour. On
PDFs it uses the embedded text layout; on images it runs **Tesseract.js OCR** on the clicked region. Zoom
in and out with the toolbar, **pinch-to-zoom on touch** (anchored to the spot you touch), Ctrl + scroll,
or keyboard shortcuts. Draw or upload signatures, add shapes, stamps, highlights, whiteouts and
redactions, detect invoice fields automatically, batch-convert multiple files, save/resume projects, and
export as A4/Letter PDFs (portrait/landscape), PNG/JPG, print, or share. Core libraries, fonts and
English/Hindi OCR data are bundled locally so the editor keeps working offline after the first visit.
Everything happens on your device — your files never leave it.

**No account is required to try it.** Click **Try demo — no sign-in** on the landing screen to open the
full editor locally without Google. Google sign-in is optional (web via Google Identity Services,
Android/iOS via the Capacitor Google Auth plugin, desktop via Google Identity Services inside the
Electron shell). If Google shows **"Google hasn't verified this app"**, choose
**Advanced → Continue** or use demo mode. The app requests only basic `openid`, `email`, `profile` scopes
and has no backend; see [Google Sign-In setup](#google-sign-in-setup).

---

## What's new in v1.4.0 (persistent page edits, more languages, pack manager)

1. **Page edits are saved with your work** - rotating, deleting, reordering, duplicating,
   inserting blank pages and merging files are now persisted in local autosave and in `.bypass`
   project files. Original pages are stored compactly as a page index plus rotation; duplicated,
   blank and merged pages are embedded as images. Reopening a project rebuilds the page order,
   rotations, annotations and shapes exactly as you left them (`.bypass` payload version 2; older
   version 1 project files still open).
2. **Broader Hindi + Arabic translations** - the Hindi and Arabic interface now covers dynamic
   tool hints, toasts, banners, OCR pack progress/errors, offline and install notices, project and
   export messages, plus more of the editor, panel and modal text. Toasts and banners are translated
   live, including messages that are created or updated after the language is selected.
3. **OCR language pack manager** - a new **Packs** button next to the OCR language selector opens a
   searchable manager with 60+ Tesseract languages grouped by region, download progress, cached
   status, one-click **Use** / **Remove**, and a field for adding any other Tesseract language code.
   Downloaded packs live in the persistent `bypass-ocr-packs-v1` cache and keep working offline;
   English and Hindi remain bundled. The OCR dropdown is populated from the same catalog and shows
   `(offline)`, `(cached offline)` or `(downloads once)` for every language.
4. **Searchable PDFs for non-Latin scripts** - the invisible OCR text layer now embeds subsetted
   Unicode fonts (`@pdf-lib/fontkit`, MIT, plus bundled Noto Sans fonts under the SIL Open Font License 1.1) for Devanagari,
   Arabic, Bengali, Tamil, Telugu, Cyrillic, Greek and extended Latin words, while plain Latin text
   keeps using Helvetica. Unsupported scripts such as CJK are skipped and reported in the export
   summary instead of breaking the PDF.
5. **Service worker `bypass-v14`** - 75 precached entries include `ocrpacks.js`, the fontkit
   Unicode font engine, the six Noto Sans font files and the split Hindi/Arabic dictionary data
   module, so offline OCR, translation and searchable PDF export work after the first visit.
6. **Release polish** - printing offers explicit A4 and Letter page sizes in both the browser and
   the desktop app; OCR pack downloads keep their progress when the list re-renders and request
   persistent storage; autosave checks the full project size including embedded page images; the
   Hindi/Arabic dictionaries live in `www/js/i18n-data.js`; and the app validates IPC senders, locks
   the desktop window to the app origin and enforces a restrictive Content-Security-Policy.

## What's new in v1.3.0 (BentoPDF-inspired toolkit)

1. **Page tools** — a rebuilt Pages drawer with thumbnails and per-page actions: move up/down, rotate 90°
   (baked into page pixels so annotations, thumbnails, OCR and exports stay aligned), duplicate (with its
   annotations and shapes), delete, insert blank A4 page, merge additional PDFs/images, and export a page
   range. The export menu also adds a ZIP of every page.
2. **Combine files page** — a standalone `combine-pdf.html` that merges PDFs and JPG/PNG images in your
   chosen order entirely in the browser with pdf-lib (no upload, no login), plus SEO landing pages for
   redaction, signing, Hindi typing and invoice field extraction under `www/`.
3. **Searchable PDF export** — `Searchable PDF · OCR` embeds each page as an image and adds an invisible
   text layer using the on-device OCR engine; words under redaction/whiteout boxes are skipped.
4. **Edit text & fill PDF forms** — the new Edit Text tool (`E`) clicks a PDF or OCR word, covers it with a
   whiteout box and prefills the replacement text. AcroForm widget fields are detected with pdf.js and
   overlaid as clickable form boxes that flatten into the export.
5. **Export extras & clean metadata** — optional page numbers, text watermark and header/footer presets
   (CONFIDENTIAL, DRAFT, file name + date) are burned into every export; PDF metadata (author, subject,
   keywords, producer) is scrubbed on every PDF export.
6. **Hindi + Arabic interface, RTL support** — a language picker on the landing screen and in Help
   switches the interface between English, Hindi and Arabic (with right-to-left layout fixes).
7. **Offline OCR language packs** — bundled English and Hindi work offline; other languages download once
   and are kept in a persistent `bypass-ocr-packs-v1` cache by the service worker. The OCR language list
   shows `(offline)`, `(cached offline)` or `(downloads once)`.
8. **Service worker `bypass-v11`** — 66 precached entries now include the landing pages, page-tools/form/
   i18n modules and the bundled MIT-licensed pdf-lib and JSZip libraries.

## What's new in v1.2.0 (all free platforms)

1. **Install hub in the app** — an **Install app** button on the landing screen and an install icon in the
   editor top bar open a cross-platform guide with direct downloads for Windows, macOS, Linux and
   Android, an iPhone/iPad Add to Home Screen guide, and an offline explanation. The current platform is
   highlighted, and the guide hides itself inside native/desktop apps or when already installed.
2. **PWA install prompt** — captures `beforeinstallprompt`, shows a one-tap **Install app on this device**
   button when the browser offers it, listens for `appinstalled`, and detects standalone / iOS Safari /
   native shells. The service worker version is bumped to `bypass-v10` (55 precached entries). Only
   root/index navigations update the cached app shell, so opening Privacy/Terms offline still returns
   the right page and the app shell stays intact.
3. **Electron desktop apps** — Windows `.exe`, macOS `.dmg` (Apple Silicon + Intel) and Linux AppImage /
   `.deb`. The shell serves the bundled `www/` folder on `http://localhost:5173` (add this origin to the
   Google Web client as shown in [Google Sign-In setup](#google-sign-in-setup)), hides the `Electron/`
   user-agent token so Google sign-in works, keeps Google popups in a child window, opens other links in
   your browser, and uses Chromium's native print dialog for exports.
4. **iOS Capacitor scaffold + CI** — `ios/App` Xcode/CocoaPods project with URL-scheme placeholder,
   version 1.2.0, a `build-ios.yml` workflow that compiles an unsigned `.ipa`, and conditional native
   Google sign-in handling (shows setup guidance instead of crashing when the iOS client ID is still a
   placeholder).
5. **Desktop + iOS CI workflows** — `build-desktop.yml` builds installers on Windows/macOS/Linux runners
   and attaches them to the GitHub release; `build-ios.yml` builds the unsigned IPA on a macOS runner;
   `build-android.yml` builds a debug APK. No paid developer accounts or code-signing certificates are
   required.
6. **Cross-platform docs and version bump** — README, packages, Android (`versionCode 5`,
   `versionName "1.2.0"`), iOS and desktop metadata are aligned on **v1.2.0**.
7. **Open source + instant demo** — the project is MIT-licensed (`LICENSE`, `CONTRIBUTING.md`), and the
   landing screen offers **Try demo — no sign-in** so anyone can use the full editor without an OAuth
   account. Google Identity Services is loaded only after clicking **Continue with Google**, and
   Privacy/Terms use the same bundled fonts as the app so they work fully offline.
8. **Redesigned editing workspace** — a compact top app bar (editable filename, undo/redo with action
   names, export), a floating tool dock with shortcut tooltips (`V` Select, `T` Text, `S` Signature,
   `H` Highlight, `W` Whiteout), a contextual text/shape properties bar, a collapsible
   Pages/Objects/Smart fields/Projects/Batch drawer, a bottom OCR + zoom pill, a live phonetic preview
   chip with script direction, a Duplicate/Delete mini-toolbar above the selection, and non-blocking
   progress/result banners for OCR language packs, smart-field detection and PDF/image exports.

---

## What's included from v1.1.0 (10 studio enhancements)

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
   pages), Print, and native Share (falls back to download). Export always captures at true layout size,
   ignoring the current zoom, and removes selection outlines.
7. **Full offline support** — pdf.js, Tesseract.js (with English and Hindi language data), html2canvas,
   jsPDF and fonts are bundled under `www/vendor/`. A service worker precaches the app shell so it opens
   and works offline after the first visit; extra OCR languages load on demand from the Tesseract data CDN.
8. **Better OCR & annotation tools** — OCR language selector (English/Hindi bundled offline, more on
   demand), word-matched font size, custom font sizes, bold/colour/background/border, multi-select with
   Shift-click, an Objects side panel to jump to / delete any object, and an always-visible tool hint.
9. **Mobile-first UI improvements** — responsive layout with a horizontally scrollable bottom toolbar on
   phones (safe-area aware), larger touch targets, scrollable feature bar, bottom-sheet modals, dark mode
   (persisted), toasts, and an in-app Help modal (`?` key or Help button).
10. **Smart document features** — invoice field detection on PDF text or image OCR: Invoice No, Date,
    Total, Tax/GST, Email and Phone. Review detected values and insert them as boxed annotations; custom
    stamps can be saved from the current document for reuse across sessions.

---

## Why Bypass Ticket? (Advantages)

- **Privacy-first by design** — no backend server. Documents, annotations, OCR and exports all run on
  your device; files are never uploaded anywhere.
- **Word-smart annotations** — click a word and the annotation matches its position, font size, font
  family and sampled text colour, so edits blend into the original document.
- **Works with PDFs and images** — multi-page PDFs render with pdf.js; PNG/JPG images use OCR to detect
  words in the clicked region.
- **Complete annotation toolkit** — text, shapes, highlights, whiteouts, redactions, stamps, drawn/uploaded
  signatures, images, undo/redo, multi-select and copy/paste.
- **Flexible export** — A4/Letter portrait/landscape PDF, PNG/JPG current/all, Print, Share — always at
  true unscaled layout so annotations line up.
- **Resume anywhere** — IndexedDB autosave plus `.bypass` project files.
- **Offline-ready on every platform** — local libraries, fonts and OCR packs; PWA service worker;
  self-contained desktop and mobile apps.
- **Zoom that behaves** — 50%–300% with fit-width as 100%, touch pinch anchored at the touch point,
  Ctrl+wheel at the cursor, `Ctrl +` / `Ctrl -` / `Ctrl 0`, and exports that ignore zoom.
- **One codebase, five platforms** — web/PWA, Windows/macOS/Linux desktop, Android, and iOS (PWA or
  native scaffold), all built from the same ES modules in `www/`.
- **Clean modular codebase** — small ES modules, compiled Tailwind CSS, a zero-dependency Node dev
  server, VS Code tasks, and GitHub Actions for Pages, desktop, Android and iOS builds.

---

## How it works

1. **Start instantly** — click **Try demo — no sign-in** to open the full editor locally, or optionally
   use **Continue with Google**. Google Identity Services (web and Electron desktop) returns an ID token
   (JWT); the app decodes the basic profile (name, email, picture) for display and stores it in
   `localStorage` under `bypass-profile-v1`. On Android and iOS, the Capacitor Google Auth plugin performs
   native sign-in and returns the same ID token.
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
   while zoom/selection styling is temporarily neutralised, then assembled with jsPDF (PDF), downloaded
   as image files, or sent to the browser/desktop print dialog.
7. **Exit demo / sign out** — clears the saved profile or demo flag, resets the workspace, removes
   annotations, and stops OCR.

### Architecture

```
www/ (static site served by GitHub Pages / Node dev server / Electron / Capacitor)
 ├─ index.html              login + workspace markup (toolbars, panels, modals, install guide, export menu)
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
     ├─ config.js           Google client IDs, native/iOS detection, constants
     ├─ state.js            shared state, PDF text layouts, selection, tool settings
     ├─ dom.js              cached DOM element references
     ├─ bus.js              tiny event bus (doc:changed, doc:loaded, selection:changed, ...)
     ├─ auth.js             Google sign-in (web + native Android/iOS), JWT decode, session restore
     ├─ install.js          cross-platform install guide, beforeinstallprompt, appinstalled detection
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
     ├─ export.js           export menu: PDF A4/Letter, PNG/JPG, print (desktop IPC hook), share
     ├─ projects.js         IndexedDB autosave, recent projects, .bypass import/export
     ├─ batch.js            multi-file batch converter
     └─ ui.js               theme, help modal, offline badge, install setup, service worker registration

electron/ (Electron desktop shell, Windows / macOS / Linux)
 ├─ main.cjs               BrowserWindow, local static server, Google popup handling, print IPC, menu
 ├─ preload.cjs            contextBridge → window.bypassDesktop (isDesktop, platformLabel, printHtml)
 └─ static-server.cjs      tiny loopback static server for the bundled www/ folder

ios/App (Capacitor 6 Xcode/CocoaPods project)
 ├─ App/App.xcodeproj      Xcode project (MARKETING_VERSION 1.4.0, CURRENT_PROJECT_VERSION 6)
 ├─ App/App/Info.plist     URL scheme placeholder for native iOS Google sign-in
 └─ App/Podfile            Capacitor + GoogleAuth pods (installed by `npx cap sync ios` on macOS)

android/ (Capacitor 6 Android project)
.github/workflows/
 ├─ deploy-pages.yml       GitHub Pages deployment from main
 ├─ build-desktop.yml      Desktop installers on Windows/macOS/Linux + release attach
 ├─ build-android.yml      Debug APK build + release attach
 └─ build-ios.yml          Unsigned iOS IPA on macOS + release attach
build/                     electron-builder icons (icon.ico, icon.icns, icon.png, icons/)
docs/screenshots/          README GIF and screenshots
scripts/                   make-desktop-icons.ps1, serve.mjs, and local verification helpers
LICENSE                    MIT License
CONTRIBUTING.md            contribution guide, local dev, good first issues
```

---

## Quick start (local development)

**Requirements:** Node.js 18+. No internet connection is required at runtime (except optional Google
sign-in and non-bundled OCR languages).

```bash
git clone https://github.com/Asimbaghwan/Bypass_Ticket.git
cd Bypass_Ticket
npm install
npm run build:css    # optional: CSS is pre-built and committed
npm start            # serves www at http://localhost:5173
```

Open **http://localhost:5173/** and click **Try demo — no sign-in** (or use Google sign-in). Use
`npm start -- 5174` to run on another port.

> The service worker is skipped on `localhost` during development so code changes are never stale. To
> test offline mode locally, open `http://localhost:5173/?sw=1` once, then go offline and reload.
> Google Identity Services is **not** loaded on page load — only after clicking **Continue with Google** —
> so demo/offline sessions make no Google request. On `localhost`, if the Google button is blank or
> returns HTTP 403, add the exact origin (`http://localhost:5173`) to the Web client's Authorized
> JavaScript origins; see [Google Sign-In setup](#google-sign-in-setup).
> If you add new Tailwind classes in `www/**/*.{html,js}`, run `npm run build:css` (or keep
> `npm run watch:css` running).
>
> If you run `node node_modules/electron/install.js` manually, it downloads the Electron binary used by
> `npm run desktop`; `npm postinstall` is intentionally not required.

### Useful scripts

| Command | Purpose |
|---|---|
| `npm start` | Zero-dependency static dev server on port 5173 |
| `npm test` | Run `verify.mjs` checks (service-worker precache, DOM ids, README assets, workflows, JS syntax); exits non-zero on failure |
| `npm run test:smoke` | Headless Chrome/Edge smoke test (upload, OCR pack manager, A4/Letter print bridge, PDF export, i18n, autosave); set `CHROME_PATH` if the browser is not auto-detected |
| `npm run build:css` | Compile/minify `src/styles.css` → `www/css/styles.css` |
| `npm run watch:css` | Rebuild CSS on change |
| `npm run desktop` | Run the Electron desktop app against `www/` |
| `npm run desktop:build:win` | Build the Windows NSIS installer into `dist-desktop/` |
| `npm run desktop:build:mac` | Build macOS `.dmg` installers (x64 + arm64) |
| `npm run desktop:build:linux` | Build Linux AppImage + `.deb` |
| `npm run desktop:pack` | Unpacked Electron app for quick local checks (`--dir`) |
| `npm run android:sync` | Copy `www/` into the Capacitor Android project |
| `npm run android:open` | Open the Android project in Android Studio |
| `npm run ios:sync` | Copy `www/` into the Capacitor iOS project (runs `pod install` on macOS) |
| `npm run ios:open` | Open the iOS project in Xcode (macOS) |
| `cd android; ./gradlew assembleDebug` | Build the debug APK |

### Desktop icon generation

`build/icon.ico`, `build/icon.icns`, `build/icon.png` and `build/icons/*.png` are generated from
`www/icons/icon-512.png` by `scripts/make-desktop-icons.ps1` (PowerShell 5+ on Windows):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\make-desktop-icons.ps1
```

---

## Install on each platform

### Web / PWA (Chrome, Edge, Safari)

Open https://asimbaghwan.github.io/Bypass_Ticket/ and either:

- click **Install app** on the landing screen (or the install icon in the editor top bar), then use
  **Install app on this device** when the browser offers the native prompt;
- use the browser's own install control — Chrome/Edge address-bar install icon, or
  **Chrome menu → Cast, save and share → Install page as app**;
- on Safari for macOS: **File → Add to Dock**.

The installed PWA opens in its own window, shares saved projects and theme with the browser profile, and
works offline after the first visit. The service worker is skipped on `localhost` unless `?sw=1` or
`window.__bypassEnableSwLocal = true`; it is **not** registered inside native desktop/mobile shells.

### iPhone & iPad

The simplest free path: open the site in **Safari**, tap **Share → Add to Home Screen → Add**. It opens
full-screen, works offline, and supports optional Google sign-in on the website without needing an extra
OAuth client; demo mode works without an account. A native iOS build is also available as a scaffold
(below).

### Android

- **PWA:** open the site in Chrome and tap the browser's install prompt or **Install app**.
- **APK:** download the latest Android APK from
  [GitHub Releases](https://github.com/Asimbaghwan/Bypass_Ticket/releases/latest), allow
  "Install unknown apps" when prompted, then use **Try demo — no sign-in** or optionally sign in with
  Google.

Release installers are built in CI and attached to the release. If an asset is missing or you prefer to
build from source, use the local commands in [Quick start](#quick-start-local-development) and
[Deployment & CI](#deployment--ci).

### Desktop apps

Download the latest unsigned installer for your system from
[GitHub Releases](https://github.com/Asimbaghwan/Bypass_Ticket/releases/latest). CI builds these assets
from the tagged source in `.github/workflows/build-desktop.yml` and attaches them to the release; if an
asset is unavailable, run that workflow with the release tag or build locally with
`npm run desktop:build:<platform>`. Asset names include the release version:

| Platform | Asset |
|---|---|
| Windows x64 | `Bypass-Ticket-<version>-win-x64.exe` (NSIS installer) |
| macOS Apple Silicon | `Bypass-Ticket-<version>-mac-arm64.dmg` |
| macOS Intel | `Bypass-Ticket-<version>-mac-x64.dmg` |
| Linux x64 | `Bypass-Ticket-<version>-linux-x86_64.AppImage` / `Bypass-Ticket-<version>-linux-amd64.deb` |

**These desktop builds are unsigned (no paid certificates):**

- **Windows:** SmartScreen may warn "Windows protected your PC". Choose **More info → Run anyway**.
  The installer lets you pick the install folder and creates Start Menu and Desktop shortcuts.
- **macOS:** the `.app` is ad-hoc signed, not notarized. Open the `.dmg`, drag **Bypass Ticket** into
  Applications, then right-click the app and choose **Open** (or System Settings → Privacy & Security →
  Open Anyway). If macOS still blocks it, run
  `xattr -dr com.apple.quarantine "/Applications/Bypass Ticket.app"`.
- **Linux:** AppImage — `chmod +x Bypass-Ticket-*-linux-x86_64.AppImage && ./Bypass-Ticket-*-linux-x86_64.AppImage`;
  `.deb` — `sudo apt install ./Bypass-Ticket-*-linux-amd64.deb` (or `sudo dpkg -i` then
  `sudo apt -f install`).

#### How the desktop shell behaves

- Bundled `www/` is served on a loopback static server, preferring `http://localhost:5173`. For Google
  sign-in to work, `http://localhost:5173` must be listed in the Web client's Authorized JavaScript
  origins (see [Google Sign-In setup](#google-sign-in-setup)). If port 5173 is occupied by another Bypass
  dev server it is reused; otherwise nearby ports are tried. On a fallback port, Google sign-in requires
  adding that exact origin to the Web client's Authorized JavaScript origins.
- The `Electron/...` token is removed from the user agent so Google Identity Services renders and
  sign-in popups are not blocked. Google auth popups stay inside a child window; other web links open in
  your default browser.
- **Print** uses Chromium's native print dialog through a hidden print window (`webContents.print` with
  background printing and A4 page size), so multi-page exports do not depend on browser iframe printing.
- Exports and downloads trigger the native Save dialog. The window is single-instance and remembers
  nothing beyond the same local storage profile used by the web app.
- PDF rendering keeps running when the window is minimized/occluded (`backgroundThrottling: false` plus
  Chromium switches), so long exports finish reliably.

### iOS (native Capacitor scaffold)

`ios/App` is a Capacitor 6 Xcode/CocoaPods project with bundle ID `com.asimbaghwan.bypassticket`,
marketing version `1.4.0` and a URL-scheme placeholder in `Info.plist`. Building requires macOS with
Xcode and CocoaPods (the CocoaPods template was scaffolded; pods are installed by `npx cap sync ios` on
macOS):

```bash
npm ci
npx cap sync ios
npx cap open ios      # or: xcodebuild -workspace ios/App/App.xcworkspace -scheme App ...
```

The **Build iOS** workflow (`.github/workflows/build-ios.yml`) runs on `macos-26-intel`, syncs Capacitor,
compiles with `CODE_SIGNING_ALLOWED=NO` and publishes an unsigned
`Bypass-Ticket-<version>-ios-unsigned.ipa` artifact (attached to the release when dispatched with a tag).
An unsigned IPA cannot be installed on a stock iPhone by itself — to run on a device, re-sign it with a
free Apple ID / personal team via Xcode, Sideloadly or AltStore; or use the Safari **Add to Home Screen**
PWA route above.

**Native iOS Google sign-in** needs a free **iOS-type OAuth client** in the same Google Cloud project
(bundle ID `com.asimbaghwan.bypassticket`). Until it is created:

- `www/js/config.js` keeps `IOS_GOOGLE_CLIENT_ID` and `IOS_GOOGLE_URL_SCHEME` as placeholders;
- `ios/App/App/Info.plist` keeps `YOUR_REVERSED_IOS_CLIENT_ID` as the URL scheme;
- the app detects the placeholder and shows clear setup guidance instead of crashing.

To enable it, paste the client ID into `IOS_GOOGLE_CLIENT_ID` in `www/js/config.js` and the reversed
client ID (the part before `.apps.googleusercontent.com`, reversed) into both `IOS_GOOGLE_URL_SCHEME` and
`CFBundleURLSchemes` in `ios/App/App/Info.plist`, then `npx cap sync ios`.

---

## Google Sign-In setup

**Google sign-in is optional.** The landing screen always offers **Try demo — no sign-in**, which opens
the complete local editor with no Google account and no backend. Use Google sign-in only if you want
your name/avatar shown in the top bar. If Google displays **"Google hasn't verified this app"**, click
**Advanced → Go to Bypass Ticket (unsafe) → Continue**, or go back and choose demo mode. The app uses only
the basic `openid`, `email` and `profile` scopes, so Google verification is not required for signing in.

> If Google shows **"Google hasn't verified this app"**, choose **Advanced → Continue**. This is normal for open‑source projects — the app only requests basic `openid`, `email`, `profile` scopes and has no backend.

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
     - `http://localhost:5173` (local development **and Electron desktop app**)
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
5. **iOS native sign-in (optional)**
   - Create an **iOS**-type OAuth client for bundle ID `com.asimbaghwan.bypassticket` (free).
   - Paste its client ID + reversed client ID into `www/js/config.js` and `ios/App/App/Info.plist` as
     described above.

> **Troubleshooting (HTTP 403 / blank button on localhost):** if the console shows
> `[GSI_LOGGER]: The given origin is not allowed for the given client ID`, the `https://accounts.google.com/gsi/button`
> request returns **403**, or the Google button is blank, open **Google Cloud Console → APIs & Services →
> Credentials → OAuth 2.0 Client IDs → Bypass Ticket Web**, add the page's exact origin under
> **Authorized JavaScript origins** — for local dev that is `http://localhost:5173` (no trailing slash,
> no path) — and click **Save**. Wait 5 minutes to a few hours for propagation, then hard-refresh. The
> live site and demo mode are unaffected; demo mode needs no Google Cloud setup.

---

## Deployment & CI

### GitHub Pages

The live site is deployed automatically from the `main` branch by `.github/workflows/deploy-pages.yml`:

- Push to `main` → GitHub Actions installs dependencies, rebuilds `www/css/styles.css` from
  `src/styles.css`, runs `npm test`, uploads the `www/` folder as the Pages artifact, and deploys it.
  CSS changes in `src/styles.css` reach the live site without a manual build/commit.
- `.github/workflows/ci.yml` runs on every push/PR: `npm ci`, `npm run build:css`, checks that the
  committed `www/css/styles.css` matches the source, runs `npm test`, and runs the headless browser
  smoke test (`npm run test:smoke`) against the built `www/` folder.
- **Live URL:** https://asimbaghwan.github.io/Bypass_Ticket/
- All asset paths in `www/` are relative (`./css/...`, `./js/...`), so the site works under the
  `/Bypass_Ticket/` sub-path without configuration.

If a deploy run fails transiently, re-run it:

```bash
gh workflow run deploy-pages.yml --repo Asimbaghwan/Bypass_Ticket --ref main
```

### Desktop builds (`.github/workflows/build-desktop.yml`)

Runs on `windows-latest`, `macos-latest` and `ubuntu-latest`, runs `npm ci` + `npm run build:css` +
`electron-builder`, uploads artifacts (`desktop-win`, `desktop-mac`, `desktop-linux`), and a release job
attaches `.exe`, `.dmg`, `.AppImage` and `.deb` to the release.

- Triggered by pushing a tag `v*` or manually with an existing release tag:

```bash
gh workflow run build-desktop.yml --repo Asimbaghwan/Bypass_Ticket --ref main -f tag=v1.2.0
```

- `CSC_IDENTITY_AUTO_DISCOVERY=false` plus the `mac.identity: "-"` (ad-hoc) config keep every build
  unsigned; no Apple or Windows certificates are needed.

### Android builds (`.github/workflows/build-android.yml`)

Runs on `ubuntu-latest`: installs Node.js, Java 17 and npm dependencies, runs `npm run build:css`,
syncs Capacitor (`npx cap sync android`), builds the debug APK with Gradle, uploads it as an artifact
and attaches `Bypass-Ticket-v<version>.apk` to the release when given a tag:

```bash
gh workflow run build-android.yml --repo Asimbaghwan/Bypass_Ticket --ref main -f tag=v1.2.0
```

### iOS builds (`.github/workflows/build-ios.yml`)

Runs on `macos-26-intel`: ensures CocoaPods, `npm ci`, `npx cap sync ios`, builds with code signing
disabled, packages `Payload/App.app` into `Bypass-Ticket-<version>-ios-unsigned.ipa`, uploads the
artifact, and attaches it to the release when given a tag:

```bash
gh workflow run build-ios.yml --repo Asimbaghwan/Bypass_Ticket --ref main -f tag=v1.2.0
```

### Release assets (latest release)

CI builds every asset below and attaches it to the tagged GitHub Release (or the existing tag passed to
`workflow_dispatch`). The `releases/latest` page is therefore the supported download entry point.

| Asset | Built by |
|---|---|
| `Bypass-Ticket-v<version>.apk` | `build-android.yml` (Ubuntu runner) |
| `Bypass-Ticket-<version>-win-x64.exe` | `build-desktop.yml` (Windows runner) |
| `Bypass-Ticket-<version>-mac-arm64.dmg` / `-mac-x64.dmg` | `build-desktop.yml` (macOS runner) |
| `Bypass-Ticket-<version>-linux-x86_64.AppImage` / `Bypass-Ticket-<version>-linux-amd64.deb` | `build-desktop.yml` (Linux runner) |
| `Bypass-Ticket-<version>-ios-unsigned.ipa` | `build-ios.yml` (macOS runner) |

If a release asset is ever missing, run the matching workflow above with `-f tag=v<version>`, or build
locally from source (all commands are in this README). The in-app install guide links to the latest
GitHub Release page (`releases/latest`) rather than version-specific asset URLs, so users always see the
newest available build.

---

## Android app

### Download the APK

Download the latest debug build from
[GitHub Releases](https://github.com/Asimbaghwan/Bypass_Ticket/releases/latest).

Install it on any Android phone (allow "Install unknown apps" when prompted), then choose
**Try demo — no sign-in** or sign in with Google. Google sign-in is optional; native sign-in uses the
Capacitor Google Auth plugin through the bridge's `nativePromise()` API. The Android OAuth client must
exist in the same Google Cloud project with package `com.asimbaghwan.bypassticket` and the debug
keystore SHA-1 below.

```bash
npm run build:css        # rebuild compiled CSS after style/class changes
npm run android:sync     # copies www/ into android/app/src/main/assets/public
npm run android:open     # opens the project in Android Studio
# or build from the command line (requires JDK 17 for this Gradle version):
cd android
./gradlew assembleDebug
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Building requires an
Android SDK with `ANDROID_HOME` or `android/local.properties` configured and a compatible JDK (17).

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
| Searchable Unicode PDF | pdf-lib + `@pdf-lib/fontkit` (MIT) + bundled Noto Sans fonts (SIL OFL 1.1, `www/vendor/fonts/OFL.txt`) |
| Offline / install | Service worker, PWA manifest, `beforeinstallprompt` install flow |
| Auth | Google Identity Services (web + Electron), `@codetrix-studio/capacitor-google-auth` (Android/iOS) |
| Desktop | Electron 45, electron-builder 26 (NSIS, DMG, AppImage, deb) |
| Android | Capacitor 6, Gradle |
| iOS | Capacitor 6, CocoaPods, Xcode (unsigned CI build) |
| Dev tooling | Node.js static server, Tailwind CLI, VS Code tasks |
| Hosting / CI | GitHub Pages, GitHub Actions (CI tests, Pages, desktop, Android + iOS workflows) |

---

## Privacy & security notes

- Uploaded files, annotations and exports are processed entirely on your device and never sent to a
  server. The Electron desktop app runs a loopback-only static server (127.0.0.1) for the bundled files.
- Projects autosave only in the local IndexedDB on your device; delete them anytime in the Projects panel
  or clear site data.
- The signed-in profile (`bypass-profile-v1`) or demo flag (`bypass-demo-mode-v1`), theme
  (`bypass-theme`), interface language (`bypass-lang`), custom stamps (`bypass-presets-v1`) and
  downloaded custom OCR language codes (`bypass-ocr-custom-packs`) live in `localStorage`; exiting
  clears the profile/demo flag and workspace state.
- The Google ID token is decoded client-side only to display the signed-in profile. A production app
  with sensitive server-side data should verify the token on a backend.
- Core libraries, fonts and OCR data are served locally. Privacy/Terms use the same bundled fonts as
  the app. External requests are limited to Google Identity Services — loaded only after the user clicks
  **Continue with Google** — and optional non-bundled OCR languages.
- See [`www/privacy.html`](https://asimbaghwan.github.io/Bypass_Ticket/privacy.html) and
  [`www/terms.html`](https://asimbaghwan.github.io/Bypass_Ticket/terms.html) for the full policies.

---

## Notes & limitations

- Desktop installers and the iOS IPA are **unsigned**; Windows SmartScreen and macOS Gatekeeper warnings
  are expected and documented above. There are no paid certificates or developer accounts.
- Native iOS Google sign-in requires a free iOS OAuth client; without it the native iOS app shows setup
  guidance, while the iPhone/iPad PWA works with Safari sign-in out of the box.
- OCR accuracy depends on image quality; PDF word snapping depends on the PDF having selectable text.
  Scanned PDFs without a text layer are treated like images (up to the first 3 pages for smart fields).
- Projects larger than 60 MB — including embedded page images created by page edits — are not
  autosaved locally; use **Save copy (.bypass)** instead. Original pages stay lossless, but
  duplicated, blank and merged pages are stored as JPEG images, so text on those derived pages is
  not selectable after reopening and merged pages do not keep their original text layer. Page
  operations are not part of the undo/redo history.
- Batch processing supports up to 30 files at a time and runs on-device, so very large batches depend on
  available memory.
- The app is not intended for forging or altering official/legal documents; always review exported
  files before sharing.
- Google sign-in requires the configured OAuth origins to have propagated; on `localhost`, add
  `http://localhost:5173` to the Web client's Authorized JavaScript origins or the Google button/iframe
  returns HTTP 403. Demo mode works without Google, and signing in is never required to use the editor.

---

## License

[MIT](LICENSE) © 2026 Md Asim Baghwan. Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md)
and the [`good first issue`](https://github.com/Asimbaghwan/Bypass_Ticket/labels/good%20first%20issue)
label.

© 2026 Md Asim Baghwan · Built with HTML, Tailwind CSS, JavaScript, Electron, and Capacitor.
