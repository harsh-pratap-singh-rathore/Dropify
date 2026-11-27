import React, { useState, useEffect } from 'react';
import './WindowsTitleBarButtons.css';

/**
 * Windows 11 Fluent Caption Buttons (Minimize, Maximize/Restore, Close)
 * Pixel-accurate, high-contrast match for Windows 11 title bar controls.
 */
export default function WindowsTitleBarButtons({ style = {} }) {
  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (!isElectron || !window.electronAPI) return;

    window.electronAPI.isMaximized?.().then((max) => {
      setIsMaximized(!!max);
    }).catch(() => {});

    const unsubscribe = window.electronAPI.onWindowStateChange?.((state) => {
      if (state && typeof state.isMaximized === 'boolean') {
        setIsMaximized(state.isMaximized);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [isElectron]);

  if (!isElectron) {
    return null;
  }

  const handleMinimize = (e) => {
    e.stopPropagation();
    window.electronAPI?.minimize?.();
  };

  const handleMaximize = (e) => {
    e.stopPropagation();
    window.electronAPI?.maximize?.();
  };

  const handleClose = (e) => {
    e.stopPropagation();
    window.electronAPI?.close?.();
  };

  return (
    <div className="win11-caption-buttons no-drag" style={style}>
      {/* Minimize Button */}
      <button
        type="button"
        className="win11-caption-btn win11-btn-minimize"
        onClick={handleMinimize}
        title="Minimize"
        aria-label="Minimize"
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 5.5H10" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Maximize / Restore Button */}
      <button
        type="button"
        className="win11-caption-btn win11-btn-maximize"
        onClick={handleMaximize}
        title={isMaximized ? 'Restore Down' : 'Maximize'}
        aria-label={isMaximized ? 'Restore Down' : 'Maximize'}
      >
        {isMaximized ? (
          /* Dual overlapping squares (Windows 11 Restore) */
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3.5 1H10V7.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
            <rect x="1" y="3.5" width="6.5" height="6.5" stroke="#FFFFFF" strokeWidth="1.4" rx="1" fill="transparent" />
          </svg>
        ) : (
          /* Single square (Windows 11 Maximize) */
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1" y="1" width="9" height="9" stroke="#FFFFFF" strokeWidth="1.5" rx="1" fill="none" />
          </svg>
        )}
      </button>

      {/* Close Button */}
      <button
        type="button"
        className="win11-caption-btn win11-btn-close"
        onClick={handleClose}
        title="Close"
        aria-label="Close"
      >
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1.5 1.5L9.5 9.5M9.5 1.5L1.5 9.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
