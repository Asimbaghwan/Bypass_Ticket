'use strict';

const { app, BrowserWindow, Menu, ipcMain, nativeImage, session, shell } = require('electron');
const { mkdirSync, unlinkSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { startStaticServer } = require('./static-server.cjs');

const APP_ID = 'com.asimbaghwan.bypassticket';
const WEBSITE_URL = 'https://asimbaghwan.github.io/Bypass_Ticket/';
const RELEASES_URL = 'https://github.com/Asimbaghwan/Bypass_Ticket/releases/latest';
const DEV_URL = process.env.BYPASS_DESKTOP_URL || '';
const IS_DEV = !app.isPackaged;

let mainWindow = null;
let localServer = null;
let serverUrl = '';
let printWindow = null;

app.setName('Bypass Ticket');
if (process.platform === 'win32') app.setAppUserModelId(APP_ID);

// PDF rendering schedules work through requestAnimationFrame, which Chromium
// pauses for covered/minimized windows. Keep rendering and exports alive even
// when the window is occluded.
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows', 'true');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

// Only used by automated smoke tests; ignored during normal launches.
if (process.env.BYPASS_REMOTE_DEBUG_PORT) {
  app.commandLine.appendSwitch('remote-debugging-port', String(process.env.BYPASS_REMOTE_DEBUG_PORT));
}

function cleanUserAgent(agent) {
  // Google rejects sign-in from browsers that advertise Electron in the UA.
  return String(agent || '').replace(/\sElectron\/[^\s]+/g, '');
}
if (app.userAgentFallback) app.userAgentFallback = cleanUserAgent(app.userAgentFallback);

const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app
    .whenReady()
    .then(start)
    .catch((error) => {
      console.error('Unable to start Bypass Ticket:', error);
      app.quit();
    });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (localServer && localServer.owned) {
    localServer.close().catch(() => {});
  }
});

async function start() {
  const defaultSession = session.defaultSession;
  defaultSession.setUserAgent(cleanUserAgent(defaultSession.getUserAgent()));
  defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));

  if (DEV_URL) {
    serverUrl = DEV_URL;
  } else {
    const wwwRoot = join(app.getAppPath(), 'www');
    localServer = await startStaticServer({
      rootDir: wwwRoot,
      preferredPort: Number(process.env.BYPASS_DESKTOP_PORT || 5173),
    });
    serverUrl = localServer.url;
  }

  setupIpc();
  setupDownloads();
  setupMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return '';
  }
}

function isAppUrl(url) {
  return originOf(url) === originOf(serverUrl);
}

function isTrustedSender(event) {
  try {
    return isAppUrl(event.senderFrame && event.senderFrame.url);
  } catch {
    return false;
  }
}

function isGoogleAuthUrl(url) {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'accounts.google.com' ||
        parsed.hostname.endsWith('.accounts.google.com') ||
        parsed.hostname === 'accounts.youtube.com')
    );
  } catch {
    return false;
  }
}

function openExternal(url) {
  if (/^https?:\/\//i.test(String(url || ''))) {
    shell.openExternal(url).catch((error) => console.warn('Could not open external link.', error));
  }
}

function createWindow() {
  const iconPath = join(app.getAppPath(), 'www', 'icons', 'icon-512.png');
  let icon;
  try {
    icon = nativeImage.createFromPath(iconPath);
  } catch {
    icon = undefined;
  }

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 880,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: '#080b14',
    title: 'Bypass Ticket',
    icon,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      // Keep PDF rendering, autosave and exports running when the window is
      // minimized or covered by another window.
      backgroundThrottling: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const contents = mainWindow.webContents;

  contents.setWindowOpenHandler(({ url }) => {
    // Allow the Google Identity Services sign-in popup to stay in a child window.
    if (isGoogleAuthUrl(url) || url === 'about:blank') {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          autoHideMenuBar: true,
          width: 540,
          height: 700,
          backgroundColor: '#ffffff',
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        },
      };
    }
    if (isAppUrl(url)) return { action: 'allow' };
    openExternal(url);
    return { action: 'deny' };
  });

  contents.on('will-navigate', (event, url) => {
    // Google sign-in runs in its own popup window; the main workspace stays on the app origin.
    if (isAppUrl(url)) return;
    event.preventDefault();
    openExternal(url);
  });

  contents.on('will-attach-webview', (event) => event.preventDefault());

  mainWindow.loadURL(serverUrl).catch((error) => {
    console.error('Could not load the Bypass Ticket workspace:', error);
  });
}

function setupDownloads() {
  session.defaultSession.on('will-download', (_event, item) => {
    const defaultPath = join(app.getPath('downloads'), item.getFilename());
    item.setSaveDialogOptions({ title: 'Save exported file', defaultPath });
  });
}

function printHtml(html, pageSize = 'A4') {
  const paperSize = pageSize === 'Letter' ? 'Letter' : 'A4';
  return new Promise((resolve) => {
    if (!html || html.length > 96 * 1024 * 1024) {
      resolve({ ok: false, error: 'The print data was empty or too large.' });
      return;
    }

    const printDir = join(tmpdir(), 'bypass-ticket-print');
    const printFile = join(printDir, `print-${Date.now()}-${Math.random().toString(36).slice(2)}.html`);
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      try {
        if (printWindow && !printWindow.isDestroyed()) printWindow.destroy();
      } catch {
        /* ignore */
      }
      printWindow = null;
      try {
        unlinkSync(printFile);
      } catch {
        /* ignore */
      }
      resolve(result);
    };

    try {
      mkdirSync(printDir, { recursive: true });
      writeFileSync(printFile, html, 'utf8');
    } catch (error) {
      resolve({ ok: false, error: 'Could not prepare the print file.' });
      return;
    }

    printWindow = new BrowserWindow({
      show: false,
      width: 900,
      height: 1100,
      webPreferences: {
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
      },
    });

    printWindow.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        if (!printWindow || printWindow.isDestroyed()) {
          finish({ ok: false, error: 'The print window closed unexpectedly.' });
          return;
        }
        try {
          printWindow.webContents.print(
            {
              silent: false,
              printBackground: true,
              pageSize: paperSize,
              margins: { marginType: 'none' },
            },
            (success, failureReason) => {
              finish(success ? { ok: true } : { ok: false, error: failureReason || 'Printing was canceled.' });
            },
          );
        } catch (error) {
          finish({ ok: false, error: error.message });
        }
      }, 350);
    });

    printWindow.webContents.once('did-fail-load', (_event, _code, description) => {
      finish({ ok: false, error: description || 'The print page failed to load.' });
    });

    printWindow.loadFile(printFile).catch((error) => {
      finish({ ok: false, error: error.message });
    });
  });
}

function setupIpc() {
  ipcMain.handle('bypass:open-external', (event, url) => {
    if (!isTrustedSender(event)) return false;
    if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
      openExternal(url);
      return true;
    }
    return false;
  });

  ipcMain.handle('bypass:print-html', (event, html, pageSize) => {
    if (!isTrustedSender(event)) {
      return { ok: false, error: 'The print request did not come from the app window.' };
    }
    return printHtml(String(html || ''), pageSize === 'Letter' ? 'Letter' : 'A4');
  });
}

function setupMenu() {
  const isMac = process.platform === 'darwin';
  const template = [];

  if (isMac) {
    template.push({
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    });
  }

  template.push({
    label: 'File',
    submenu: [isMac ? { role: 'close' } : { role: 'quit' }],
  });

  if (isMac) {
    // macOS needs an Edit menu for standard text-field copy/paste shortcuts.
    template.push({
      label: 'Edit',
      submenu: [{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }],
    });
  }

  const viewItems = [
    {
      label: 'Reload',
      accelerator: 'CmdOrCtrl+R',
      click: () => {
        if (mainWindow) mainWindow.webContents.reload();
      },
    },
    { type: 'separator' },
    { role: 'togglefullscreen' },
  ];
  if (IS_DEV) {
    viewItems.push({
      label: 'Toggle Developer Tools',
      accelerator: isMac ? 'Alt+Command+I' : 'F12',
      click: () => {
        if (mainWindow) mainWindow.webContents.toggleDevTools();
      },
    });
  }
  template.push({ label: 'View', submenu: viewItems });

  template.push({
    label: 'Help',
    submenu: [
      { label: 'Bypass website', click: () => openExternal(WEBSITE_URL) },
      { label: 'Downloads & releases', click: () => openExternal(RELEASES_URL) },
      { label: 'Privacy Policy', click: () => openExternal(`${WEBSITE_URL}privacy.html`) },
      { label: 'Terms of Service', click: () => openExternal(`${WEBSITE_URL}terms.html`) },
    ],
  });

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}
