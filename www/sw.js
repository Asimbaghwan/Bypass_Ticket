/* Bypass Document Studio - offline service worker.
   Precaches the app shell, PDF renderer, export libraries, Unicode fonts and
   the bundled OCR engine + English/Hindi language data. */
const VERSION = 'bypass-v14';
const OCR_CACHE = 'bypass-ocr-packs-v1';
const OCR_TESSDATA_ORIGIN = 'https://tessdata.projectnaptha.com';
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const SHELL_PATH = `${SCOPE_PATH}index.html`;
const PRECACHE = [
  './',
  './index.html',
  './privacy.html',
  './terms.html',
  './tools.html',
  './combine-pdf.html',
  './redact-pdf-offline.html',
  './sign-pdf-offline.html',
  './hindi-typing-on-pdf.html',
  './invoice-field-extractor.html',
  './favicon.svg',
  './manifest.webmanifest',
  './css/fonts.css',
  './css/styles.css',
  './js/annotations.js',
  './js/auth.js',
  './js/banners.js',
  './js/batch.js',
  './js/bus.js',
  './js/capture.js',
  './js/config.js',
  './js/contextbar.js',
  './js/document.js',
  './js/dom.js',
  './js/export.js',
  './js/forms.js',
  './js/history.js',
  './js/i18n-data.js',
  './js/i18n.js',
  './js/install.js',
  './js/main.js',
  './js/minibar.js',
  './js/modal.js',
  './js/objects.js',
  './js/ocrpacks.js',
  './js/pageops.js',
  './js/pages.js',
  './js/panels.js',
  './js/presets.js',
  './js/projects.js',
  './js/selection.js',
  './js/signature.js',
  './js/smart.js',
  './js/state.js',
  './js/tools.js',
  './js/toast.js',
  './js/tooltips.js',
  './js/transliterate.js',
  './js/ui.js',
  './js/zoom.js',
  './vendor/pdfjs/pdf.min.js',
  './vendor/pdfjs/pdf.worker.min.js',
  './vendor/html2canvas.min.js',
  './vendor/jspdf.umd.min.js',
  './vendor/pdf-lib.min.js',
  './vendor/fontkit.umd.min.js',
  './vendor/jszip.min.js',
  './vendor/tesseract/tesseract.min.js',
  './vendor/tesseract/worker.min.js',
  './vendor/tesseract/tesseract-core-simd.wasm.js',
  './vendor/tesseract/tesseract-core.wasm.js',
  './vendor/tesseract/tesseract-core-simd-lstm.wasm.js',
  './vendor/tesseract/tesseract-core-lstm.wasm.js',
  './vendor/tesseract/lang/eng.traineddata.gz',
  './vendor/tesseract/lang/hin.traineddata.gz',
  './vendor/fonts/dm-sans-latin.woff2',
  './vendor/fonts/manrope-latin.woff2',
  './vendor/fonts/NotoSans-Regular.ttf',
  './vendor/fonts/NotoSansArabic-Regular.ttf',
  './vendor/fonts/NotoSansBengali-Regular.ttf',
  './vendor/fonts/NotoSansDevanagari-Regular.ttf',
  './vendor/fonts/NotoSansTamil-Regular.ttf',
  './vendor/fonts/NotoSansTelugu-Regular.ttf',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch((error) => {
              console.warn('[sw] Could not precache', url, error);
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== VERSION && key !== OCR_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isCacheable(request, url) {
  if (request.method !== 'GET') return false;
  if (url.origin !== self.location.origin) return false;
  return true;
}

function isAppShellNavigation(url) {
  return url.pathname === SCOPE_PATH || url.pathname === SHELL_PATH;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // OCR language packs: persistent cache-first so a downloaded pack keeps
  // working offline even after the app shell cache is upgraded.
  if (url.origin === OCR_TESSDATA_ORIGIN && request.method === 'GET') {
    event.respondWith(
      caches.open(OCR_CACHE).then((cache) =>
        cache.match(request).then(
          (cached) =>
            cached ||
            fetch(request).then((response) => {
              if (response && response.ok) {
                cache.put(request, response.clone()).catch(() => {});
              }
              return response;
            }),
        ),
      ),
    );
    return;
  }
  if (!isCacheable(request, url)) return;
  // Never intercept range requests (PDF.js worker uses them for some fetches).
  if (request.headers.has('range')) return;

  // Navigations: network-first so updates appear, falling back to cached shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && isAppShellNavigation(url)) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('./index.html')),
        ),
    );
    return;
  }

  // Static assets: stale-while-revalidate so the app opens instantly offline.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
