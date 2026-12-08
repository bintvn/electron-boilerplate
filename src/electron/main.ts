import { app, BrowserWindow, globalShortcut, ipcMain, Menu, session, Tray } from 'electron';
import path from 'path';

let win: BrowserWindow | null = null;
let tray: Tray | null = null;

const isDev = !app.isPackaged;

const trayIconPath = isDev
  ? path.join(process.cwd(), 'src/electron/tray.ico')
  : path.join(process.resourcesPath, 'tray.ico');

function openMainWindow(): void {
  if (!win || win.isDestroyed()) {
    win = createWindow();
  } else {
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  }
}

function createWindow(): BrowserWindow {
  const preload = isDev
    ? path.join(process.cwd(), 'dist/electron/preload.js')
    : path.join(__dirname, 'preload.js');

  const newWindow = new BrowserWindow({
    width: 400,
    height: 600,
    frame: false,
    resizable: false,
    maximizable: false,
    show: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  });

  newWindow.setMenu(null);

  if (isDev) {
    newWindow.loadURL('http://localhost:5173');
    newWindow.webContents.on('did-fail-load', () => {
      setTimeout(() => {
        if (!newWindow.isDestroyed()) {
          newWindow.reload();
        }
      }, 500);
    });
  } else {
    newWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  newWindow.on('focus', () => {
    if (isDev) {
      globalShortcut.register('CommandOrControl+Shift+I', () => {
        if (!newWindow.isDestroyed()) newWindow.webContents.openDevTools();
      });

      globalShortcut.register('CommandOrControl+R', () => {
        if (!newWindow.isDestroyed()) newWindow.webContents.reload();
      });
    }
  });

  newWindow.on('blur', () => {
    if (isDev) {
      globalShortcut.unregisterAll();
    }
  });

  newWindow.on('ready-to-show', () => {
    newWindow.show();

    // if (isDev) {
    //   newWindow.webContents.openDevTools({
    //     mode: 'detach',
    //     activate: true,
    //     title: 'Developer Tools',
    //   });
    // }
  });

  newWindow.on('closed', () => {
    if (isDev) {
      globalShortcut.unregisterAll();
    }
    if (win === newWindow) {
      win = null;
    }
  });

  return newWindow;
}

function createTray(): Tray {
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open',
      click: openMainWindow,
    },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);

  const newTray = new Tray(trayIconPath);

  newTray.setToolTip('Electron Boilerplate');
  newTray.setContextMenu(contextMenu);
  newTray.on('click', openMainWindow);

  return newTray;
}

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!app.isReady()) return;
    openMainWindow();
  });

  ipcMain.on('window:minimize', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
  });

  ipcMain.on('window:close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.destroy();
  });

  app.on('window-all-closed', () => {});

  app.on('before-quit', () => {
    tray?.destroy();
    tray = null;
  });

  app.whenReady().then(() => {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      const csp = isDev
        ? [
            "default-src 'self' http://localhost:5173",
            "script-src 'self' 'unsafe-inline' http://localhost:5173",
            "style-src 'self' 'unsafe-inline' http://localhost:5173",
            "img-src 'self' data: http://localhost:5173",
            "font-src 'self' data: http://localhost:5173",
            "connect-src 'self' http://localhost:5173 ws://localhost:5173",
          ].join('; ')
        : [
            "default-src 'self'",
            "script-src 'self'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data:",
            "font-src 'self' data:",
            "connect-src 'self'",
          ].join('; ');

      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [csp],
        },
      });
    });

    tray = createTray();
    win = createWindow();
  });
}
