const {
  app,
  BrowserWindow,
  ipcMain,
  globalShortcut,
  powerSaveBlocker,
  nativeImage,
  utilityProcess,
  screen
} = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

const { setupTray, updateTrayPlaybackState, setIsQuitting, getIsQuitting } = require('./tray.cjs');
const { initDiscord, setActivity, clearActivity } = require('./discord.cjs');
const desktopUpdater = require('./updater.cjs');

// File-backed crash resilience & logging
const mainLogFile = path.join(app.getPath('userData'), 'main.log');
function logMain(msg) {
  try {
    fs.appendFileSync(mainLogFile, `[${new Date().toISOString()}] ${msg}\n`);
  } catch (_) {}
}

process.on('uncaughtException', (err) => {
  logMain(`[Dropify Main UncaughtException]: ${err.stack || err}`);
  console.error('[Dropify Main UncaughtException]:', err);
});
process.on('unhandledRejection', (reason) => {
  logMain(`[Dropify Main UnhandledRejection]: ${reason?.stack || reason}`);
  console.error('[Dropify Main UnhandledRejection]:', reason);
});

logMain(`[Dropify Startup] App initializing (v${app.getVersion()}). isPackaged: ${app.isPackaged}`);

// Chromium switches before app is ready for uninterrupted audiophile background playback
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Force Single Instance Lock
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  logMain('[Dropify Startup] Single instance lock NOT acquired! Another instance is running. Exiting immediately.');
  app.quit();
  process.exit(0);
} else {
  logMain('[Dropify Startup] Single instance lock acquired successfully.');
  app.on('second-instance', () => {
    logMain('[Dropify Lifecycle] second-instance event received! Bringing mainWindow to front.');
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.moveTop();
      mainWindow.setAlwaysOnTop(true);
      mainWindow.focus();
      setTimeout(() => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setAlwaysOnTop(false);
        }
      }, 350);
    } else {
      logMain('[Dropify Lifecycle] mainWindow was null/destroyed. Recreating mainWindow...');
      createMainWindow();
      navigateAllWindowsToBackend();
    }
  });
}

let mainWindow = null;
let dynamicIslandWindow = null;
let isIslandEnabled = true;
let hasNavigatedToBackend = false;
function navigateAllWindowsToBackend() {
  hasNavigatedToBackend = true;
  logMain(`[Dropify Backend] Navigating windows to ${SERVER_URL} (actualBackendPort: ${actualBackendPort})`);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.loadURL(SERVER_URL);
    mainWindow.show();
    mainWindow.focus();
  }
  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    dynamicIslandWindow.loadURL(`${SERVER_URL}/?mode=island`);
    if (isIslandEnabled) {
      dynamicIslandWindow.showInactive();
    }
  }
}
let powerBlockerId = null;
let currentPlaybackState = { isPlaying: false, currentSong: null, currentTime: 0, duration: 0 };
const BACKEND_PORT = 5001;
let actualBackendPort = BACKEND_PORT;
let SERVER_URL = `http://127.0.0.1:${BACKEND_PORT}`;

// Helper: Terminate any stale process clinging to the backend port
function cleanupStalePort(port) {
  if (process.platform !== 'win32') return;
  try {
    const { execSync } = require('child_process');
    const out = execSync(`netstat -ano -p tcp | findstr :${port}`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    const lines = out.trim().split('\n');
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && pid !== String(process.pid) && pid !== '0') {
        console.log(`[Dropify Electron] Terminating stale process PID ${pid} holding port ${port}`);
        try { execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' }); } catch (_) {}
      }
    }
  } catch (_) {}
}

// Helper: Check if server is reachable and serving valid HTML
function isServerReady(port, host = '127.0.0.1', timeoutMs = 1200) {
  return new Promise((resolve) => {
    const tryHost = (targetHost, onFail) => {
      const req = http.get({ host: targetHost, port, path: '/', timeout: timeoutMs }, (res) => {
        if (res.statusCode === 200) {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (chunk) => { body += chunk; });
          res.on('end', () => {
            if (body.includes('<div id="root">') || body.includes('<!doctype html>')) {
              resolve(true);
            } else {
              resolve(false);
            }
          });
        } else {
          res.resume();
          onFail();
        }
      });
      req.on('error', onFail);
      req.on('timeout', () => {
        req.destroy();
        onFail();
      });
    };

    tryHost(host, () => {
      if (host !== 'localhost') {
        tryHost('localhost', () => resolve(false));
      } else {
        resolve(false);
      }
    });
  });
}

// Helper: Wait for server to become healthy and serving the frontend
async function waitForServer(port, maxWaitMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    if (await isServerReady(actualBackendPort)) return true;
    if (actualBackendPort !== port && await isServerReady(port)) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

// PowerSaveBlocker helper
function setPowerSuspension(shouldPrevent) {
  try {
    if (shouldPrevent) {
      if (powerBlockerId === null || !powerSaveBlocker.isStarted(powerBlockerId)) {
        powerBlockerId = powerSaveBlocker.start('prevent-app-suspension');
      }
    } else {
      if (powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId)) {
        powerSaveBlocker.stop(powerBlockerId);
        powerBlockerId = null;
      }
    }
  } catch (err) {
    console.warn('[PowerSaveBlocker] Notice:', err.message);
  }
}

// Windows Taskbar Thumbar Buttons
function getThumbarIcon(name) {
  const assetPath = path.join(__dirname, 'assets', `${name}.svg`);
  if (fs.existsSync(assetPath)) {
    const img = nativeImage.createFromPath(assetPath);
    if (!img.isEmpty()) return img.resize({ width: 20, height: 20 });
  }
  return nativeImage.createEmpty();
}

function updateThumbarButtons(isPlaying) {
  if (process.platform !== 'win32' || !mainWindow || mainWindow.isDestroyed()) return;

  try {
    const prevIcon = getThumbarIcon('prev');
    const playPauseIcon = isPlaying ? getThumbarIcon('pause') : getThumbarIcon('play');
    const nextIcon = getThumbarIcon('next');

    mainWindow.setThumbarButtons([
      {
        tooltip: 'Previous Track',
        icon: prevIcon,
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('media-action', 'prev-track');
          }
        }
      },
      {
        tooltip: isPlaying ? 'Pause' : 'Play',
        icon: playPauseIcon,
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('media-action', 'play-pause');
          }
        }
      },
      {
        tooltip: 'Next Track',
        icon: nextIcon,
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('media-action', 'next-track');
          }
        }
      }
    ]);
  } catch (e) {
    console.warn('[Thumbar] Notice:', e.message);
  }
}

// Global Media Keys
function registerGlobalMediaShortcuts() {
  try {
    globalShortcut.register('MediaPlayPause', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('media-action', 'play-pause');
      }
    });

    globalShortcut.register('MediaNextTrack', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('media-action', 'next-track');
      }
    });

    globalShortcut.register('MediaPreviousTrack', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('media-action', 'prev-track');
      }
    });
  } catch (err) {
    console.warn('[Global Shortcuts] Media keys registration notice:', err.message);
  }
}

// Spawn backend via utilityProcess.fork()
async function startBackendProcess() {
  const isDev = !app.isPackaged;
  let backendPath;

  if (!isDev) {
    const unpacked = path.join(process.resourcesPath, 'app.asar.unpacked', 'backend', 'server.js');
    if (fs.existsSync(unpacked)) {
      backendPath = unpacked;
    } else {
      backendPath = path.join(__dirname, '../backend/server.js').replace('app.asar', 'app.asar.unpacked');
    }
  } else {
    backendPath = path.join(__dirname, '../backend/server.js');
  }

  // Determine user data directory for persistent data
  const dataDir = isDev
    ? path.join(__dirname, '../backend/data')
    : path.join(app.getPath('userData'), 'data');

  if (!fs.existsSync(dataDir)) {
    try {
      fs.mkdirSync(dataDir, { recursive: true });
    } catch (_) {}
  }

  // Determine frontend dist path for static serving
  let frontendDistDir;
  if (!isDev) {
    const unpackedFrontend = path.join(process.resourcesPath, 'app.asar.unpacked', 'frontend', 'dist');
    if (fs.existsSync(unpackedFrontend)) {
      frontendDistDir = unpackedFrontend;
    } else {
      frontendDistDir = path.join(__dirname, '../frontend/dist').replace('app.asar', 'app.asar.unpacked');
    }
  } else {
    frontendDistDir = path.join(__dirname, '../frontend/dist');
  }

  logMain(`[Dropify Backend] startBackendProcess entered. isDev: ${isDev}, backendPath: ${backendPath}`);
  logMain(`[Dropify Backend] backendPath exists: ${fs.existsSync(backendPath)}`);

  if (!fs.existsSync(backendPath)) {
    logMain(`[Dropify Backend] Backend entry not found at: ${backendPath}`);
    return;
  }

  try {
    process.env.PORT = String(BACKEND_PORT);
    process.env.DROPIFY_DESKTOP = 'true';
    process.env.DROPIFY_DATA_DIR = dataDir;
    process.env.FRONTEND_DIST = frontendDistDir;
    process.env.SERVE_STATIC = 'true';
    process.env.NODE_ENV = isDev ? 'development' : 'production';

    const serverModule = require(backendPath);
    if (typeof serverModule.startServer === 'function') {
      const srv = serverModule.startServer(BACKEND_PORT);
      if (srv && srv.address) {
        const addr = srv.address();
        if (addr && addr.port) {
          actualBackendPort = addr.port;
          SERVER_URL = `http://127.0.0.1:${actualBackendPort}`;
        }
      }
    }
    logMain(`[Dropify Backend] In-process server initialized. Listening on port ${actualBackendPort}`);
  } catch (err) {
    logMain(`[Dropify Backend Error]: ${err.stack || err}`);
  }

  logMain(`[Dropify Backend] waiting for server ready on port ${actualBackendPort}...`);
  await waitForServer(actualBackendPort, 6000);
  logMain(`[Dropify Backend] waitForServer completed. SERVER_URL: ${SERVER_URL}`);
  navigateAllWindowsToBackend();
}

const SPLASH_HTML = `data:text/html;charset=utf-8,${encodeURIComponent(`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Dropify</title>
<style>
body { background: #131417; color: #F3F1ED; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; user-select: none; }
.card { text-align: center; }
.logo { width: 56px; height: 56px; margin: 0 auto 16px; border-radius: 14px; background: #1A1B1F; border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45); }
.spinner { width: 24px; height: 24px; border: 2px solid rgba(255,255,255,0.1); border-top-color: #E06D3B; border-radius: 50%; animation: spin 0.8s infinite linear; margin: 18px auto 0; }
@keyframes spin { to { transform: rotate(360deg); } }
h2 { font-size: 20px; font-weight: 700; margin: 0; letter-spacing: -0.5px; color: #F3F1ED; }
p { font-size: 13px; color: rgba(243,241,237,0.52); margin: 6px 0 0; }
</style>
</head>
<body>
<div class="card">
  <div class="logo">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#E06D3B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
  </div>
  <h2>Dropify</h2>
  <p>Anodized Studio Engine</p>
  <div class="spinner"></div>
</div>
</body>
</html>`)}`;

function createMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    return mainWindow;
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    center: true,
    show: true,
    frame: false,
    transparent: false,
    backgroundColor: '#131417',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      backgroundThrottling: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Load backend if ready, or splash UI instantly
  if (hasNavigatedToBackend) {
    mainWindow.loadURL(SERVER_URL);
  } else {
    mainWindow.loadURL(SPLASH_HTML);
  }
  mainWindow.focus();

  // Track window state changes for UI
  mainWindow.on('maximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window-state-change', { isMaximized: true });
    }
  });

  mainWindow.on('unmaximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window-state-change', { isMaximized: false });
    }
  });

  // Setup System Tray
  setupTray(mainWindow);

  // Initialize taskbar thumbar and show window cleanly
  mainWindow.once('ready-to-show', () => {
    logMain('[Dropify Window] mainWindow ready-to-show fired');
    updateThumbarButtons(false);
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.once('dom-ready', () => {
    logMain('[Dropify Window] mainWindow dom-ready fired');
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  mainWindow.webContents.on('render-process-gone', (event, details) => {
    logMain(`[Dropify Render-Process-Gone]: reason=${details.reason}, exitCode=${details.exitCode}`);
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    if (errorCode === -3) return; // Ignore harmless ERR_ABORTED when navigation supersedes
    logMain(`[Dropify Window] Page load failed: code=${errorCode}, desc=${errorDescription}`);
    // If backend connection was refused because backend was still spinning up, retry navigation
    if (errorCode === -102 || errorCode === -105 || errorCode === -106 || errorCode === -118) {
      logMain(`[Dropify Window] Transient load error (${errorCode}). Scheduling retry in 1000ms...`);
      setTimeout(() => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          logMain(`[Dropify Window] Retrying navigation to: ${SERVER_URL}`);
          mainWindow.loadURL(SERVER_URL);
        }
      }, 1000);
    }
  });

  mainWindow.on('close', (event) => {
    logMain(`[Dropify Window] mainWindow close event triggered. isQuitting=${getIsQuitting()}`);
    setIsQuitting(true);
  });

  mainWindow.on('closed', () => {
    logMain('[Dropify Window] mainWindow closed');
    mainWindow = null;
  });

  return mainWindow;
}

// Create Floating Dynamic Island Window (Top Center of PC Screen)
async function createDynamicIslandWindow() {
  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    return dynamicIslandWindow;
  }

  try {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth } = primaryDisplay.bounds;
    const canvasWidth = 640;
    const canvasHeight = 240;
    const x = Math.round((screenWidth - canvasWidth) / 2 + primaryDisplay.bounds.x);
    const y = primaryDisplay.bounds.y; // Flush 0px at top border of screen (MacBook Notch style)

    dynamicIslandWindow = new BrowserWindow({
      width: canvasWidth,
      height: canvasHeight,
      x: x,
      y: y,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      movable: false,
      hasShadow: false,
      show: false,
      backgroundColor: '#00000000',
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        backgroundThrottling: false,
        contextIsolation: true,
        nodeIntegration: false
      }
    });

    dynamicIslandWindow.setAlwaysOnTop(true, 'screen-saver');
    dynamicIslandWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    dynamicIslandWindow.setIgnoreMouseEvents(true, { forward: true });

    const isDev = !app.isPackaged;
    let devViteActive = false;
    if (isDev) {
      devViteActive = await isServerReady(3000, 'localhost', 400);
    }
    const islandUrl = devViteActive ? 'http://localhost:3000/?mode=island' : `${SERVER_URL}/?mode=island`;

    dynamicIslandWindow.loadURL(islandUrl);

    dynamicIslandWindow.once('ready-to-show', () => {
      if (isIslandEnabled) {
        dynamicIslandWindow.showInactive();
      }
    });

    dynamicIslandWindow.webContents.once('dom-ready', () => {
      if (isIslandEnabled && dynamicIslandWindow && !dynamicIslandWindow.isDestroyed() && !dynamicIslandWindow.isVisible()) {
        dynamicIslandWindow.showInactive();
      }
    });

    setTimeout(() => {
      if (isIslandEnabled && dynamicIslandWindow && !dynamicIslandWindow.isDestroyed() && !dynamicIslandWindow.isVisible()) {
        dynamicIslandWindow.showInactive();
      }
    }, 2000);

    dynamicIslandWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.warn('[DynamicIsland] Page load retry:', errorCode, errorDescription);
      setTimeout(() => {
        if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
          dynamicIslandWindow.loadURL(islandUrl);
        }
      }, 1200);
    });

    dynamicIslandWindow.on('closed', () => {
      dynamicIslandWindow = null;
    });

    return dynamicIslandWindow;
  } catch (err) {
    console.error('[DynamicIsland] Failed to create window:', err);
    return null;
  }
}

// Setup IPC Handlers
function setupIpcHandlers() {
  ipcMain.on('window-minimize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.minimize();
    }
  });

  ipcMain.on('window-maximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      } else {
        mainWindow.maximize();
      }
    }
  });

  ipcMain.on('window-close', () => {
    logMain('[Dropify Window] window-close IPC received. Quitting app...');
    setIsQuitting(true);
    app.quit();
  });

  ipcMain.handle('window-is-maximized', () => {
    return mainWindow && !mainWindow.isDestroyed() ? mainWindow.isMaximized() : false;
  });

  ipcMain.handle('get-server-url', () => {
    return SERVER_URL;
  });

  ipcMain.on('update-discord-rpc', (_, trackData) => {
    setActivity(trackData).catch(() => {});
  });

  // Dynamic Island IPC APIs
  ipcMain.handle('get-playback-state', () => {
    return currentPlaybackState;
  });

  ipcMain.on('island-media-action', (event, { action, data }) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('media-action', action, data);
    }
  });

  ipcMain.on('show-main-window', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    } else {
      createMainWindow();
      if (hasNavigatedToBackend) {
        mainWindow.loadURL(SERVER_URL);
      }
    }
  });

  ipcMain.on('toggle-dynamic-island', (event, enabled) => {
    isIslandEnabled = !!enabled;
    if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
      if (isIslandEnabled) {
        dynamicIslandWindow.showInactive();
      } else {
        dynamicIslandWindow.hide();
      }
    } else if (isIslandEnabled) {
      createDynamicIslandWindow();
    }
  });

  // Dynamic Island click-through management: Only capture clicks when hovering notch
  ipcMain.on('island-ignore-mouse-events', (event, { ignore, forward }) => {
    if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
      dynamicIslandWindow.setIgnoreMouseEvents(Boolean(ignore), { forward: Boolean(forward) });
    }
  });

  ipcMain.on('island-set-bounds', (event, { expanded, hasSong }) => {
    if (!dynamicIslandWindow || dynamicIslandWindow.isDestroyed()) return;

    try {
      const primaryDisplay = screen.getPrimaryDisplay();
      const { width: screenWidth } = primaryDisplay.workAreaSize;

      let targetWidth = 620;
      let targetHeight = 58;

      if (!hasSong) {
        targetWidth = 160;
        targetHeight = 44;
      } else if (expanded) {
        targetWidth = 480;
        targetHeight = 240;
      } else {
        targetWidth = 620;
        targetHeight = 58;
      }

      const x = Math.round((screenWidth - targetWidth) / 2 + primaryDisplay.workArea.x);
      const y = primaryDisplay.workArea.y;

      const currentBounds = dynamicIslandWindow.getBounds();
      if (
        currentBounds.width !== targetWidth ||
        currentBounds.height !== targetHeight ||
        currentBounds.x !== x ||
        currentBounds.y !== y
      ) {
        dynamicIslandWindow.setBounds({
          x,
          y,
          width: targetWidth,
          height: targetHeight
        });
      }
    } catch (err) {
      console.warn('[DynamicIsland] setBounds notice:', err.message);
    }
  });

  ipcMain.on('update-playback-state', (_, state = {}) => {
    currentPlaybackState = { ...currentPlaybackState, ...state };

    // Update tray menu
    updateTrayPlaybackState(mainWindow, currentPlaybackState);

    // Forward to Dynamic Island Window
    if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
      dynamicIslandWindow.webContents.send('playback-state-sync', currentPlaybackState);
      if (isIslandEnabled && !dynamicIslandWindow.isVisible()) {
        dynamicIslandWindow.showInactive();
      }
    }

    // Update Windows taskbar thumbar buttons
    updateThumbarButtons(!!currentPlaybackState.isPlaying);

    // Keep app awake during active playback
    setPowerSuspension(!!currentPlaybackState.isPlaying);

    // Sync Discord RPC
    if (currentPlaybackState.currentSong) {
      setActivity({
        title: currentPlaybackState.currentSong.title,
        artist: currentPlaybackState.currentSong.artist,
        album: currentPlaybackState.currentSong.album,
        duration: currentPlaybackState.duration,
        currentTime: currentPlaybackState.currentTime,
        isPlaying: !!currentPlaybackState.isPlaying,
        coverUrl: currentPlaybackState.currentSong.thumbnailHigh || currentPlaybackState.currentSong.thumbnail
      }).catch(() => {});
    } else if (!currentPlaybackState.isPlaying) {
      clearActivity().catch(() => {});
    }
  });
}

// App lifecycle
app.whenReady().then(async () => {
  logMain('[Dropify Lifecycle] app.whenReady started');
  setupIpcHandlers();
  registerGlobalMediaShortcuts();
  initDiscord().catch(() => {});

  // 1. Show UI Window IMMEDIATELY with dark glass splash screen
  logMain('[Dropify Lifecycle] creating mainWindow immediately...');
  createMainWindow();

  // 2. Create Floating Dynamic Island Notch Window (Top Center of PC Screen)
  logMain('[Dropify Lifecycle] creating dynamicIslandWindow...');
  createDynamicIslandWindow().catch((err) => {
    logMain(`[Dropify DynamicIsland Error]: ${err.message}`);
  });

  // 3. Initialize Desktop Auto-Updater
  desktopUpdater.init(mainWindow);

  // 4. Start backend utility process and navigate once online
  logMain('[Dropify Lifecycle] starting backend process asynchronously...');
  startBackendProcess().then(() => {
    logMain(`[Dropify Lifecycle] backend ready. Navigating windows to ${SERVER_URL}`);
    navigateAllWindowsToBackend();
  }).catch((err) => {
    logMain(`[Dropify Lifecycle] backend startup error: ${err.stack || err}`);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    } else if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  });
});

app.on('window-all-closed', () => {
  logMain('[Dropify Lifecycle] window-all-closed event fired');
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  logMain('[Dropify Lifecycle] will-quit event fired');
  setIsQuitting(true);
  globalShortcut.unregisterAll();
  setPowerSuspension(false);
  clearActivity().catch(() => {});

  if (dynamicIslandWindow && !dynamicIslandWindow.isDestroyed()) {
    try {
      dynamicIslandWindow.destroy();
    } catch (_) {}
    dynamicIslandWindow = null;
  }

  if (typeof backendProcess !== 'undefined' && backendProcess) {
    try {
      backendProcess.kill();
    } catch (_) {}
    backendProcess = null;
  }
});
