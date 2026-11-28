const { app, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let tray = null;
let isQuitting = false;
let currentTrack = null;
let isPlaying = false;

function getIsQuitting() {
  return isQuitting;
}

function setIsQuitting(val) {
  isQuitting = val;
}

// Fallback 16x16 dark graphite studio square PNG (Base64) in case asset file is missing
const FALLBACK_ICON_DATAURL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAH0lEQVR42mNgGGjAiC4+auCoAaMGjBowasCoAaQDAwAA//8AAQwAAQ==';

function loadPngOrIco(filePath, resizeTo) {
  if (!fs.existsSync(filePath)) return null;
  // Read via buffer so Windows Shell_NotifyIconW never hits virtual ASAR path issues
  const buf = fs.readFileSync(filePath);
  const img = nativeImage.createFromBuffer(buf);
  if (img.isEmpty()) return null;
  return resizeTo ? img.resize(resizeTo) : img;
}

function getTrayIcon() {
  const assetPng = path.join(__dirname, 'assets', 'tray-icon.png');
  const assetIco = path.join(__dirname, 'assets', 'icon.ico');
  const iconPng = path.join(__dirname, 'assets', 'icon.png');

  try {
    const img32 = loadPngOrIco(assetPng, { width: 32, height: 32 });
    if (img32) return img32;
    const ico = loadPngOrIco(assetIco);
    if (ico) return ico;
    const fallback512 = loadPngOrIco(iconPng, { width: 32, height: 32 });
    if (fallback512) return fallback512;
  } catch (_) {}

  return nativeImage.createFromDataURL(FALLBACK_ICON_DATAURL);
}

function updateContextMenu(mainWindow) {
  if (!tray) return;

  const trackLabel = currentTrack && currentTrack.title
    ? `${currentTrack.title} — ${currentTrack.artist || 'Unknown Artist'}`
    : 'Dropify DSP • Idle';

  const contextMenu = Menu.buildFromTemplate([
    {
      label: trackLabel.length > 40 ? trackLabel.slice(0, 37) + '...' : trackLabel,
      enabled: false
    },
    { type: 'separator' },
    {
      label: isPlaying ? 'Pause' : 'Play',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('media-action', 'play-pause');
        }
      }
    },
    {
      label: 'Next Track',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('media-action', 'next-track');
        }
      }
    },
    {
      label: 'Previous Track',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('media-action', 'prev-track');
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Open Dropify',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: 'Check for Updates...',
      click: () => {
        const desktopUpdater = require('./updater.cjs');
        desktopUpdater.check(true);
      }
    },
    { type: 'separator' },
    {
      label: 'Quit Dropify',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
}

function setupTray(mainWindow) {
  try {
    const icon = getTrayIcon();
    tray = new Tray(icon);
    tray.setToolTip('Dropify - Audiophile Music Player');

    updateContextMenu(mainWindow);

    // Single click: toggle show/restore window
    tray.on('click', () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });

    tray.on('double-click', () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    });
  } catch (err) {
    console.warn('[Dropify Tray] Tray creation notice:', err.message);
    tray = null;
  }

  // Listen to window close event: intercept with event.preventDefault() to hide to tray/island unless explicitly quitting
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      return false;
    }
  });

  return tray;
}

function updateTrayPlaybackState(mainWindow, state = {}) {
  if (state.isPlaying !== undefined) {
    isPlaying = !!state.isPlaying;
  }
  if (state.currentSong !== undefined) {
    currentTrack = state.currentSong;
  }
  updateContextMenu(mainWindow);
}

module.exports = {
  setupTray,
  updateTrayPlaybackState,
  getIsQuitting,
  setIsQuitting
};
