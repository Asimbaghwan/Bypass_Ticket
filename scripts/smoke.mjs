#!/usr/bin/env node
/**
 * Zero-dependency headless browser smoke test.
 *
 * Starts the local static server on a random port, launches a local
 * Chrome/Chromium/Edge in headless mode and exercises the main offline flows:
 * service-worker precache, document upload/render, OCR pack manager, A4/Letter
 * printing through the desktop bridge, PDF export, language switching and
 * IndexedDB autosave.
 *
 * Requires Node.js 22+ and a local Chromium-based browser. Set CHROME_PATH to
 * override automatic browser discovery.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wait = (ms) => new Promise((resolveWait) => setTimeout(resolveWait, ms));

function findBrowser() {
  const candidates = [];
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  if (process.platform === 'win32') {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    for (const base of roots) {
      candidates.push(join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'));
      candidates.push(join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
      candidates.push(join(base, 'Chromium', 'Application', 'chrome.exe'));
    }
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    );
  } else {
    candidates.push(
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
    );
  }
  return candidates.find((candidate) => candidate && existsSync(candidate)) || '';
}

function getFreePort() {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolvePort(port));
    });
  });
}

function startDevServer() {
  const child = spawn(process.execPath, [join(root, 'scripts', 'serve.mjs'), '0'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolveServer, reject) => {
    let output = '';
    const timer = setTimeout(() => reject(new Error(`Dev server did not start in time.\n${output}`)), 15000);
    const onOutput = (chunk) => {
      output += chunk;
      const match = /http:\/\/localhost:(\d+)\//.exec(output);
      if (match) {
        clearTimeout(timer);
        resolveServer({ child, base: `http://127.0.0.1:${match[1]}` });
      }
    };
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', onOutput);
    child.stderr.on('data', onOutput);
    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Dev server exited with code ${code}.\n${output}`));
    });
  });
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.ready = new Promise((resolveReady, rejectReady) => {
      this.ws.addEventListener('open', resolveReady, { once: true });
      this.ws.addEventListener('error', rejectReady, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
        else pending.resolve(message.result);
      } else if (message.method) {
        const handlers = this.handlers.get(message.method);
        if (handlers) handlers.forEach((handler) => handler(message.params));
      }
    });
    this.ws.addEventListener('close', () => {
      for (const pending of this.pending.values()) pending.reject(new Error('CDP connection closed.'));
      this.pending.clear();
    });
  }

  send(method, params = {}) {
    if (this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('CDP connection is not open.'));
    }
    const id = ++this.nextId;
    return new Promise((resolveSend, rejectSend) => {
      this.pending.set(id, { resolve: resolveSend, reject: rejectSend });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, handler) {
    if (!this.handlers.has(method)) this.handlers.set(method, new Set());
    this.handlers.get(method).add(handler);
  }

  once(method, timeout = 30000) {
    return new Promise((resolveOnce, rejectOnce) => {
      const timer = setTimeout(() => rejectOnce(new Error(`Timed out waiting for ${method}`)), timeout);
      const handler = (params) => {
        clearTimeout(timer);
        this.handlers.get(method).delete(handler);
        resolveOnce(params);
      };
      this.on(method, handler);
    });
  }

  async eval(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (result.exceptionDetails) {
      const detail = result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        JSON.stringify(result.exceptionDetails);
      throw new Error(`Page evaluation failed: ${detail}`);
    }
    return result.result?.value;
  }
}

async function poll(fn, timeout = 15000, interval = 250) {
  const started = Date.now();
  let lastError = null;
  while (Date.now() - started < timeout) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await wait(interval);
  }
  throw new Error(`Timed out after ${timeout} ms${lastError ? ` (${lastError.message})` : ''}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(`Smoke assertion failed: ${message}`);
  console.log(`  [ok] ${message}`);
}

function makeSamplePdf() {
  const stream = 'BT /F1 24 Tf 72 760 Td (Bypass smoke invoice 1042) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index <= objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

async function setFileInput(cdp, selector, files) {
  const { root: documentRoot } = await cdp.send('DOM.getDocument', { depth: -1, pierce: false });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: documentRoot.nodeId, selector });
  if (!nodeId) throw new Error(`File input not found: ${selector}`);
  await cdp.send('DOM.setFileInputFiles', { nodeId, files });
}

function waitForDownload(downloadDir, pattern, timeout = 30000) {
  return poll(() => {
    const matches = readdirSync(downloadDir)
      .filter((name) => pattern.test(name) && !name.endsWith('.crdownload'))
      .map((name) => join(downloadDir, name))
      .filter((path) => statSync(path).size > 200);
    return matches[0] || null;
  }, timeout, 300);
}

async function main() {
  if (typeof WebSocket === 'undefined' || typeof fetch === 'undefined') {
    throw new Error('Node.js 22 or newer is required for the headless smoke test.');
  }
  const browserPath = findBrowser();
  if (!browserPath) {
    throw new Error('No Chrome, Chromium or Edge browser found. Set CHROME_PATH to the browser executable.');
  }

  const tempRoot = mkdtempSync(join(tmpdir(), 'bypass-smoke-'));
  const profileDir = join(tempRoot, 'profile');
  const downloadDir = join(tempRoot, 'downloads');
  mkdirSync(profileDir, { recursive: true });
  mkdirSync(downloadDir, { recursive: true });
  const samplePath = join(tempRoot, 'smoke-invoice.pdf');
  writeFileSync(samplePath, makeSamplePdf());

  const swSource = readFileSync(join(root, 'www', 'sw.js'), 'utf8');
  const swVersion = /const\s+VERSION\s*=\s*['"]([^'"]+)['"]/.exec(swSource)?.[1];
  const precacheBlock = /const\s+PRECACHE\s*=\s*\[([\s\S]*?)\];/.exec(swSource)?.[1] || '';
  const precacheCount = [...precacheBlock.matchAll(/['"]([^'"]+)['"]/g)].length;

  let server = null;
  let browser = null;
  let cdp = null;
  try {
    server = await startDevServer();
    const debugPort = await getFreePort();
    const browserArgs = [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--mute-audio',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--window-size=1440,900',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profileDir}`,
      'about:blank',
    ];
    if (process.platform === 'linux') browserArgs.unshift('--disable-dev-shm-usage');
    browser = spawn(browserPath, browserArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
    let browserErrors = '';
    browser.stderr.setEncoding('utf8');
    browser.stderr.on('data', (chunk) => {
      browserErrors = `${browserErrors}${chunk}`.slice(-4000);
    });

    const target = await poll(async () => {
      const listResponse = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const targets = await listResponse.json();
      return targets.find((entry) => entry.type === 'page') || null;
    }, 20000, 250);

    cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.ready;
    const pageErrors = [];
    const consoleErrors = [];
    cdp.on('Runtime.exceptionThrown', (params) => {
      const detail = params.exceptionDetails.exception?.description || params.exceptionDetails.text || 'Unknown error';
      pageErrors.push(detail.split('\n').slice(0, 3).join(' | '));
    });
    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type !== 'error') return;
      const message = params.args.map((arg) => arg.value ?? arg.description ?? '').join(' ').trim();
      if (message) consoleErrors.push(message.slice(0, 400));
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('DOM.enable');
    await cdp.send('Browser.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: downloadDir,
      eventsEnabled: true,
    }).catch(() => {});

    const base = server.base;
    const loaded = cdp.once('Page.loadEventFired', 30000);
    await cdp.send('Page.navigate', { url: `${base}/?demo=1` });
    await loaded;
    await wait(1500);

    console.log('== Service worker precache ==');
    const swInfo = await poll(
      () => cdp.eval(`(async () => {
        const keys = await caches.keys();
        const key = keys.find((name) => /^bypass-v\\d+$/.test(name));
        if (!key) return null;
        const requests = await (await caches.open(key)).keys();
        return requests.length >= ${precacheCount} ? { key, count: requests.length } : null;
      })()`),
      30000,
      600,
    ).catch(() => cdp.eval(`(async () => {
      const keys = await caches.keys();
      const key = keys.find((name) => /^bypass-v\\d+$/.test(name)) || '';
      const count = key ? (await (await caches.open(key)).keys()).length : 0;
      return { key, count };
    })()`));
    console.log(`  cache=${swInfo.key} entries=${swInfo.count}`);
    assert(swInfo.key === swVersion, `service worker cache is ${swVersion}`);
    assert(swInfo.count === precacheCount, `service worker precached ${precacheCount} entries`);

    console.log('== Document upload and render ==');
    await poll(() => cdp.eval(`!!document.getElementById('fileInput')`), 10000, 200);
    await setFileInput(cdp, '#fileInput', [samplePath]);
    await poll(async () => {
      const state = await cdp.eval(`(() => {
        const wrappers = document.querySelectorAll('.pdf-page-wrapper');
        const first = wrappers[0]?.querySelector('.page-stage > canvas, .page-stage > img');
        return { wrappers: wrappers.length, loaded: first ? (first.tagName === 'CANVAS' ? true : (first.complete && first.naturalWidth > 0)) : false };
      })()`);
      return state.wrappers === 1 && state.loaded ? state : null;
    }, 25000, 300);
    assert(true, 'uploaded PDF rendered as a page');

    console.log('== OCR pack manager ==');
    await cdp.eval(`document.getElementById('ocrManagerBtn').click()`);
    const packInfo = await poll(() => cdp.eval(`(() => {
      const modal = document.getElementById('ocrPacksModal');
      if (!modal || !modal.classList.contains('is-open')) return null;
      return { rows: document.querySelectorAll('#ocrPackList .ocr-pack-row').length };
    })()`), 8000, 250);
    assert(packInfo.rows >= 60, `OCR pack manager lists ${packInfo.rows} packs`);
    await cdp.eval(`(() => {
      const input = document.getElementById('ocrPackSearch');
      input.value = 'tamil';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    const searched = await poll(() => cdp.eval(`(() => {
      const rows = Array.from(document.querySelectorAll('#ocrPackList .ocr-pack-row'));
      return rows.length === 1 ? rows[0].dataset.lang : null;
    })()`), 5000, 150);
    assert(searched === 'tam', 'OCR pack search filters to Tamil');
    await cdp.eval(`document.querySelector('#ocrPacksModal [data-close-modal]').click()`);

    console.log('== A4 / Letter print bridge ==');
    const printOptions = await cdp.eval(`Array.from(document.querySelectorAll('[data-export]')).map((el) => el.dataset.export)`);
    assert(printOptions.includes('print-a4') && printOptions.includes('print-letter'), 'export menu offers A4 and Letter printing');
    await cdp.eval(`(() => {
      window.__bypassPrintCalls = [];
      window.bypassDesktop = {
        isDesktop: true,
        printHtml: async (html, pageSize) => {
          window.__bypassPrintCalls.push({
            pageSize,
            hasLetterCss: html.includes('size:letter'),
            hasA4Css: html.includes('size:A4'),
          });
          return { ok: true };
        },
      };
    })()`);
    await cdp.eval(`document.querySelector('[data-export="print-letter"]').click()`);
    const letterCall = await poll(async () => {
      const calls = await cdp.eval('window.__bypassPrintCalls');
      return calls && calls.length >= 1 ? calls[0] : null;
    }, 30000, 250);
    assert(letterCall.pageSize === 'Letter' && letterCall.hasLetterCss, 'Letter print sends Letter pageSize and @page CSS');
    await poll(() => cdp.eval(`!document.getElementById('exportPdf').disabled`), 15000, 200);
    await cdp.eval(`document.querySelector('[data-export="print-a4"]').click()`);
    const a4Call = await poll(async () => {
      const calls = await cdp.eval('window.__bypassPrintCalls');
      return calls && calls.length >= 2 ? calls[1] : null;
    }, 30000, 250);
    assert(a4Call.pageSize === 'A4' && a4Call.hasA4Css, 'A4 print sends A4 pageSize and @page CSS');
    await poll(() => cdp.eval(`!document.getElementById('exportPdf').disabled`), 15000, 200);

    console.log('== PDF export download ==');
    await cdp.eval(`document.querySelector('[data-export="pdf-letter-p"]').click()`);
    const pdfPath = await waitForDownload(downloadDir, /\.pdf$/i, 30000);
    const pdfBytes = readFileSync(pdfPath);
    assert(pdfBytes.subarray(0, 5).toString('latin1') === '%PDF-', `downloaded PDF export (${pdfBytes.length} bytes)`);
    await poll(() => cdp.eval(`!document.getElementById('exportPdf').disabled`), 15000, 200);

    console.log('== Language switching ==');
    const hiLabel = await cdp.eval(`(() => {
      const select = document.getElementById('langSelect');
      select.value = 'hi';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return { lang: document.documentElement.lang, label: document.getElementById('ocrManagerBtn')?.textContent?.trim() || '' };
    })()`);
    assert(hiLabel.lang === 'hi' && /[\u0900-\u097F]/.test(hiLabel.label), 'Hindi language switches the interface');
    const arState = await cdp.eval(`(() => {
      const select = document.getElementById('langSelect');
      select.value = 'ar';
      select.dispatchEvent(new Event('change', { bubbles: true }));
      return { lang: document.documentElement.lang, dir: document.documentElement.dir };
    })()`);
    assert(arState.lang === 'ar' && arState.dir === 'rtl', 'Arabic language switches layout to RTL');
    await cdp.eval(`(() => {
      const select = document.getElementById('langSelect');
      select.value = 'en';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);

    console.log('== IndexedDB autosave ==');
    const saved = await poll(() => cdp.eval(`(async () => {
      const db = await new Promise((resolveDb, rejectDb) => {
        const request = indexedDB.open('bypass-studio', 1);
        request.onsuccess = () => resolveDb(request.result);
        request.onerror = () => rejectDb(request.error);
      });
      const records = await new Promise((resolveRecords, rejectRecords) => {
        const request = db.transaction('projects', 'readonly').objectStore('projects').getAll();
        request.onsuccess = () => resolveRecords(request.result || []);
        request.onerror = () => rejectRecords(request.error);
      });
      if (!records.length) return null;
      records.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return { count: records.length, pageCount: records[0].pageCount };
    })()`), 15000, 400);
    assert(saved.pageCount === 1, 'project autosaved to IndexedDB');

    assert(pageErrors.length === 0, `no uncaught page errors${pageErrors.length ? `: ${pageErrors.join('; ')}` : ''}`);
    assert(consoleErrors.length === 0, `no console errors${consoleErrors.length ? `: ${consoleErrors.join('; ')}` : ''}`);

    console.log('\nSmoke test passed.');
  } finally {
    try {
      await cdp?.send('Browser.close');
    } catch {
      /* already closed */
    }
    if (browser && browser.exitCode === null) browser.kill();
    if (server && server.child.exitCode === null) server.child.kill();
    await wait(300);
    try {
      rmSync(tempRoot, { recursive: true, force: true });
    } catch {
      /* profile cleanup is best-effort on Windows */
    }
  }
}

main().catch((error) => {
  console.error(`\nSmoke test failed: ${error && error.stack ? error.stack : error}`);
  process.exitCode = 1;
});
