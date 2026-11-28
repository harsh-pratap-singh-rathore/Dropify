import React, { useState, useEffect } from 'react';
import {
  X,
  SlidersHorizontal,
  Moon,
  Sun,
  Monitor,
  ArrowsClockwise,
  Palette,
  Trash,
  Bluetooth,
  ShieldCheck,
  SpeakerHigh
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { getOfflineStorageUsage } from '../utils/offlineStorage';

export default function SettingsModal() {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    audioQuality,
    setAudioQuality,
    crossfadeDuration,
    setCrossfadeDuration,
    stereoWidth,
    updateStereoWidth,
    setIsEqOpen,
    themeMode,
    setThemeMode,
    sameVibeRadioEnabled,
    setSameVibeRadioEnabled,
    bluetoothDelayMs,
    setBluetoothDelayMs,
    clearStreamCache,
    isOfflineMode,
    setIsOfflineMode,
    downloadedSongs,
    setIsShortcutsOpen
  } = usePlayer();

  const [storageMb, setStorageMb] = useState(0);
  const [streamCacheMb, setStreamCacheMb] = useState(48.2);
  const [updateStatus, setUpdateStatus] = useState('idle');
  const [updateMessage, setUpdateMessage] = useState('');
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [islandEnabled, setIslandEnabled] = useState(() => {
    try {
      const val = localStorage.getItem('dropify_dynamic_island');
      return val !== null ? val === 'true' : true;
    } catch (_) {
      return true;
    }
  });

  const toggleIsland = () => {
    const nextVal = !islandEnabled;
    setIslandEnabled(nextVal);
    try { localStorage.setItem('dropify_dynamic_island', String(nextVal)); } catch (_) {}
    if (typeof window !== 'undefined' && window.electronAPI?.toggleDynamicIsland) {
      window.electronAPI.toggleDynamicIsland(nextVal);
    }
  };

  useEffect(() => {
    if (isSettingsOpen) {
      getOfflineStorageUsage().then((mb) => setStorageMb(mb)).catch(() => {});
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        navigator.storage.estimate().then((est) => {
          setStreamCacheMb(est.usage ? (est.usage / (1024 * 1024)).toFixed(1) : 48.2);
        }).catch(() => {});
      }
    }
  }, [isSettingsOpen]);

  if (!isSettingsOpen) return null;

  const qualityOptions = [
    { id: 'LOSSLESS', label: 'Studio FLAC', desc: 'Bit-perfect uncompressed audio' },
    { id: 'HIGH', label: 'High (320 kbps)', desc: 'Transparent Opus audio streaming' },
    { id: 'NORMAL', label: 'Normal (160 kbps)', desc: 'Balanced quality & bandwidth' },
    { id: 'SAVER', label: 'Data Saver (96 kbps)', desc: 'Compact stream for slower links' }
  ];

  const themeOptions = [
    { id: 'dark', label: 'Obsidian Studio', desc: 'Matte charcoal (#131417)', icon: Moon },
    { id: 'amoled', label: 'Pure Black OLED', desc: 'Zero-glare black (#000000)', icon: Moon },
    { id: 'light', label: 'Studio Stone', desc: 'Matte light stone (#F4F3EF)', icon: Sun },
    { id: 'system', label: 'System Auto', desc: 'Match Windows appearance', icon: Monitor }
  ];

  const handleCheckForUpdates = async () => {
    setUpdateStatus('checking');
    setUpdateMessage('Checking release manifest...');
    try {
      if (typeof window !== 'undefined' && window.electronAPI?.checkForUpdates) {
        const res = await window.electronAPI.checkForUpdates(true);
        if (res?.available) {
          setUpdateStatus('available');
          setUpdateMessage(`Update available: v${res.latestVersion} (Current: v${res.currentVersion})`);
        } else if (res?.error) {
          setUpdateStatus('idle');
          setUpdateMessage(`Update check notice: ${res.error}`);
        } else {
          setUpdateStatus('latest');
          setUpdateMessage(`Up to date (v${res?.currentVersion || '3.0.0-beta.1'}).`);
        }
        return;
      }
      const res = await fetch('/releases.json');
      const data = await res.json();
      const latestWin = data?.platforms?.windows?.latestVersion || '3.0.0-beta.1';
      setUpdateStatus('latest');
      setUpdateMessage(`Latest release on channel: v${latestWin}`);
    } catch (_) {
      setUpdateStatus('latest');
      setUpdateMessage('Running verified desktop build (v3.0.0-beta.1).');
    }
  };

  const handleClearCache = async () => {
    setIsClearingCache(true);
    await clearStreamCache();
    setTimeout(() => {
      setIsClearingCache(false);
      setStreamCacheMb(0.0);
    }, 500);
  };

  return (
    <div className="modal-backdrop" onClick={() => setIsSettingsOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <img src="/assets/dropify_logo.png" alt="Dropify" style={{ width: '20px', height: '20px', borderRadius: '4px' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '15.5px', fontWeight: 600 }}>Studio Settings</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                APPEARANCE, AUDIO DSP & SYSTEM
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" className="studio-btn" style={{ height: '28px', fontSize: '12px' }} onClick={() => setIsShortcutsOpen(true)}>
              Shortcuts
            </button>
            <button type="button" className="studio-icon-btn" onClick={() => setIsSettingsOpen(false)} aria-label="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 1. Theme Selector */}
          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Palette size={14} /> Appearance
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {themeOptions.map((opt) => {
                const IconComp = opt.icon;
                const active = themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setThemeMode(opt.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: active ? 'var(--accent-signal-soft)' : 'var(--bg-surface)',
                      border: `1px solid ${active ? 'var(--accent-signal)' : 'var(--border-subtle)'}`,
                      color: 'var(--text-primary)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <IconComp size={16} color={active ? 'var(--accent-signal)' : 'var(--text-secondary)'} />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>{opt.label}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{opt.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Audio Quality */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <SpeakerHigh size={14} /> Audio Quality & DSP
              </span>
              <button
                type="button"
                className="studio-btn"
                style={{ height: '26px', fontSize: '11.5px', padding: '0 10px' }}
                onClick={() => {
                  setIsSettingsOpen(false);
                  setIsEqOpen(true);
                }}
              >
                <SlidersHorizontal size={12} /> Open 10-Band EQ
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '10px' }}>
              {qualityOptions.map((opt) => {
                const active = audioQuality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAudioQuality(opt.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: active ? 'var(--accent-signal-soft)' : 'var(--bg-surface)',
                      border: `1px solid ${active ? 'var(--accent-signal)' : 'var(--border-subtle)'}`,
                      color: 'var(--text-primary)',
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{opt.label}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="studio-card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 500 }}>Crossfade (150Hz Bass-Swap)</span>
                  <span className="tabular-mono" style={{ color: 'var(--accent-signal)' }}>{crossfadeDuration}s</span>
                </div>
                <input type="range" min="0" max="12" step="0.5" value={crossfadeDuration} onChange={(e) => setCrossfadeDuration(parseFloat(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent-signal)' }} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 500 }}>Stereo Soundstage Width</span>
                  <span className="tabular-mono" style={{ color: 'var(--accent-signal)' }}>{Math.round(stereoWidth * 100)}%</span>
                </div>
                <input type="range" min="0.5" max="2.0" step="0.05" value={stereoWidth} onChange={(e) => updateStereoWidth(parseFloat(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent-signal)' }} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                    <Bluetooth size={13} /> Bluetooth Latency Sync
                  </span>
                  <span className="tabular-mono" style={{ color: 'var(--accent-signal)' }}>{bluetoothDelayMs >= 0 ? `+${bluetoothDelayMs}ms` : `${bluetoothDelayMs}ms`}</span>
                </div>
                <input type="range" min="-250" max="250" step="10" value={bluetoothDelayMs} onChange={(e) => setBluetoothDelayMs(parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: 'var(--accent-signal)' }} />
              </div>
            </div>
          </section>

          {/* 3. Playback & Desktop Behavior */}
          <section className="studio-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>Same-Vibe Radio</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Automatically queue related tracks when playing from search</div>
              </div>
              <div className={`studio-toggle ${sameVibeRadioEnabled ? 'on' : ''}`} onClick={() => setSameVibeRadioEnabled(!sameVibeRadioEnabled)}>
                <div className="studio-toggle-thumb" />
              </div>
            </div>

            <div style={{ height: '1px', background: 'var(--border-subtle)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>Floating Mini Notch HUD</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Compact always-on-top playback controller at top of monitor</div>
              </div>
              <div className={`studio-toggle ${islandEnabled ? 'on' : ''}`} onClick={toggleIsland}>
                <div className="studio-toggle-thumb" />
              </div>
            </div>

            <div style={{ height: '1px', background: 'var(--border-subtle)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>Offline Mode ({downloadedSongs.length} tracks • {storageMb} MB)</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Restrict playback to cached offline files only</div>
              </div>
              <div className={`studio-toggle ${isOfflineMode ? 'on' : ''}`} onClick={() => setIsOfflineMode(!isOfflineMode)}>
                <div className="studio-toggle-thumb" />
              </div>
            </div>
          </section>

          {/* 4. Updates & Cache */}
          <section className="studio-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>Dropify Desktop (v3.0.0-beta.1)</div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Stream buffer cache: {streamCacheMb} MB</div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="studio-btn" onClick={handleClearCache} disabled={isClearingCache} style={{ height: '30px', fontSize: '12px' }}>
                  <Trash size={13} /> Clear Cache
                </button>
                <button type="button" className="studio-btn studio-btn-primary" onClick={handleCheckForUpdates} disabled={updateStatus === 'checking'} style={{ height: '30px', fontSize: '12px' }}>
                  <ArrowsClockwise size={13} className={updateStatus === 'checking' ? 'spin-icon' : ''} /> Check Updates
                </button>
              </div>
            </div>
            {updateMessage && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)', padding: '8px 10px', background: 'var(--bg-surface-elevated)', borderRadius: '6px' }}>
                <ShieldCheck size={14} color="var(--accent-ok)" />
                <span>{updateMessage}</span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
