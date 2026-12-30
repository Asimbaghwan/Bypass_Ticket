# Contributing to Bypass Document Studio

Thanks for helping improve the offline PDF/image annotator. This project is MIT-licensed, and
contributions of all sizes are welcome — bug reports, docs fixes, UI polish, OCR improvements and
platform testing.

## Good first contributions

Look for issues labelled **`good first issue`** or **`help wanted`**. Smaller scoped labels include:

- `area: ui` — landing page, workspace, modals and mobile layout
- `area: ocr` — Tesseract language handling, word matching and transliteration
- `area: export` — PDF/image capture, print and share flows
- `platform: desktop` — Electron shell and installers
- `platform: android` — Capacitor Android project
- `platform: ios` — Capacitor iOS scaffold and Xcode/CocoaPods build
- `documentation` — README, guides and screenshots

If you want to work on an issue, comment on it first so we can avoid duplicate effort. For a new
idea, open an issue describing the user problem before sending a large pull request.

## Local development

Requirements: **Node.js 18+** and npm. No backend is required.

```bash
git clone https://github.com/Asimbaghwan/Bypass_Ticket.git
cd Bypass_Ticket
npm install
npm start
```

Open **http://localhost:5173/** and click **Try demo — no sign-in**. Demo mode uses the full local
editor without a Google account; Google sign-in is optional.

### Useful commands

| Command | Purpose |
|---|---|
| `npm start` | Serve `www/` on `http://localhost:5173` |
| `npm test` | Run verification checks (`verify.mjs`) and exit non-zero on failure |
| `npm run build:css` | Rebuild `www/css/styles.css` from `src/styles.css` |
| `npm run watch:css` | Rebuild CSS while editing |
| `npm run desktop` | Run the Electron desktop app locally |
| `npm run desktop:pack` | Build an unpacked desktop app for smoke testing |
| `npm run android:sync` | Copy `www/` into the Android project |
| `npm run ios:sync` | Sync the iOS project (macOS/CocoaPods required) |

The web app is plain HTML, CSS and ES modules in `www/`. It does not need a bundler. If you add
Tailwind classes, run `npm run build:css` and commit the regenerated `www/css/styles.css`. Do not
edit `www/vendor/` unless you are deliberately updating a vendored library.

## Before opening a pull request

1. Keep changes focused and avoid unrelated formatting churn.
2. Run the test script and syntax checks:
   ```bash
   npm test
   node --check www/js/main.js
   node --check www/sw.js
   ```
   `npm test` runs `verify.mjs` and exits non-zero if the service-worker precache, DOM ids, README assets,
   workflows or JS syntax are out of sync.
3. If you changed app-shell assets, update the service-worker cache version in `www/sw.js` and the
   matching note in `README.md`.
4. Smoke-test in the browser using demo mode. For visual or interaction changes, include a before/
   after screenshot or short recording in the pull request.
5. Describe what changed, why it helps users, and how you tested it.

## Reporting bugs

Please include:

- steps to reproduce;
- whether you used **demo mode**, Google sign-in, web/PWA, desktop or mobile;
- browser/OS (and app version if using a packaged build);
- expected vs actual behavior;
- a screenshot or console error when useful.

Do not attach private documents. Create a small synthetic sample instead.

## Code style

- Use clear vanilla JavaScript ES modules; follow the existing file and naming style.
- Keep user data on-device. Do not add analytics, tracking, or server uploads without prior discussion.
- Preserve existing accessibility labels, keyboard shortcuts and mobile behavior.
- Keep documentation links pointing to the live site
  (`https://asimbaghwan.github.io/Bypass_Ticket/`) or the latest GitHub Release page.

## License

By contributing, you agree that your contributions are licensed under the project's
[MIT License](LICENSE).
