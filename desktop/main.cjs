'use strict';

const { app, BrowserWindow, shell, session } = require('electron');
const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');

const FRONTEND_FILE = path.resolve(__dirname, '..', 'frontend', 'index.html');
const FRONTEND_URL = pathToFileURL(FRONTEND_FILE);
const EXTERNAL_PROTOCOLS = new Set(['https:', 'http:', 'mailto:', 'tel:', 'whatsapp:']);
const windows = new Set();

app.setName('TRADE CRM');
app.setPath('userData', path.join(app.getPath('appData'), 'TRADE-CRM-V2.1'));

function isAppPage(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'file:' && path.resolve(fileURLToPath(parsed)) === FRONTEND_FILE;
  } catch {
    return false;
  }
}

async function openExternal(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (!EXTERNAL_PROTOCOLS.has(url.protocol)) return;
    await shell.openExternal(url.href);
  } catch (error) {
    console.error('[TRADE CRM] External link could not be opened:', error.message);
  }
}

function createWindow(search = '') {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    title: 'TRADE CRM V2.1',
    backgroundColor: '#ece5fa',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true
    }
  });

  windows.add(win);
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => windows.delete(win));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAppPage(url)) {
      const params = new URL(url).search;
      createWindow(params);
    } else {
      void openExternal(url);
    }
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    // The CRM uses same-file query strings to navigate to its AI view.
    if (isAppPage(url)) return;
    event.preventDefault();
    void openExternal(url);
  });

  win.webContents.on('did-fail-load', (_event, code, reason, url, isMainFrame) => {
    if (isMainFrame) console.error('[TRADE CRM] Main page load failed:', code, reason, url);
  });

  win.loadURL(FRONTEND_URL.href + search).catch(error => {
    console.error('[TRADE CRM] Could not load frontend:', error);
    if (!win.isDestroyed()) win.show();
  });

  return win;
}

app.whenReady().then(() => {
  // No native integration or arbitrary renderer-requested permissions in v0.1.
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  createWindow();
  app.on('activate', () => {
    if (windows.size === 0) createWindow();
  });
}).catch(error => {
  console.error('[TRADE CRM] Startup failure:', error);
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
