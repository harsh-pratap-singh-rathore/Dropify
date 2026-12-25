import React, { useState } from 'react';
import { Smartphone, Monitor, Check, Download, Disc } from 'lucide-react';
import screenshotTurntable from '../assets/brand/screenshot_turntable.jpg';

export default function PlatformShowcase() {
  const [activePlatform, setActivePlatform] = useState('android'); // 'android' | 'windows'

  const eqBands = [
    { freq: '32Hz', height: '65%' },
    { freq: '64Hz', height: '78%' },
    { freq: '125Hz', height: '58%' },
    { freq: '250Hz', height: '45%' },
    { freq: '500Hz', height: '38%' },
    { freq: '1kHz', height: '52%' },
    { freq: '2kHz', height: '62%' },
    { freq: '4kHz', height: '74%' },
    { freq: '8kHz', height: '82%' },
    { freq: '16kHz', height: '68%' }
  ];

  return (
    <section id="platforms" className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Two Native Experiences</div>
          <h2 className="section-title font-editorial">Engineered specifically for your OS.</h2>
          <p className="section-subtitle">
            Native Android Kotlin with Jetpack Compose Liquid Glass, and an architectural 3-pane Electron workstation built for Windows PC.
          </p>
        </div>

        {/* Platform Switcher */}
        <div className="platform-tabs-nav">
          <button
            type="button"
            className={`platform-tab-button liquid-glass ${activePlatform === 'android' ? 'active' : ''}`}
            onClick={() => setActivePlatform('android')}
          >
            <Smartphone size={19} />
            <span>Android APK (v3.7.0)</span>
          </button>
          <button
            type="button"
            className={`platform-tab-button liquid-glass ${activePlatform === 'windows' ? 'active' : ''}`}
            onClick={() => setActivePlatform('windows')}
          >
            <Monitor size={19} />
            <span>Windows PC (v3.0 Beta)</span>
          </button>
        </div>

        {/* Tab 1: Android v3.7.0 */}
        {activePlatform === 'android' && (
          <div className="platform-card-wrapper liquid-glass with-refraction">
            <div className="platform-grid">
              <div className="platform-info-col">
                <div className="platform-badge-row">
                  <span className="platform-meta-tag platform-meta-accent-green">
                    ANDROID 8.0+ (API 26+)
                  </span>
                  <span className="platform-meta-tag platform-meta-tag-neutral">
                    UNIVERSAL APK â€¢ 4.7 MB
                  </span>
                </div>

                <h3 className="platform-title font-editorial">
                  Echo-speed start, Liquid Glass &amp; 120Hz fluidity.
                </h3>
                <p className="platform-desc">
                  Compiled natively with Jetpack Compose and AndroidX Media3 / ExoPlayer. Dropify v3.7.0 brings instant pre-warmed Studio Max playback (with optional Lossless FLAC in Settings), complete parallel search, Swipeable Artwork Card default, and YouTube + Spotify link import.
                </p>

                <ul className="platform-checklist">
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>Liquid Glass Dock, Library Dialogs &amp; Artwork Card / 360Â° Dial</span>
                  </li>
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>YouTube Playlist, Single Video &amp; Android Share Sheet Import</span>
                  </li>
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>Instant Studio Max Start + Opt-In Lossless &amp; Dolby Atmos</span>
                  </li>
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>Parallel 3-Source Search, Voice Match &amp; Verified Lyrics Sync</span>
                  </li>
                </ul>

                <a href="#downloads" className="lg-btn lg-btn-crimson">
                  <Download size={18} />
                  <span>Download Android APK (v3.7.0)</span>
                </a>
              </div>

              <div className="platform-visual-col">
                <div className="experience-phone-chassis platform-phone-chassis">
                  <div className="smartphone-camera-pill">
                    <span className="camera-lens-dot" />
                  </div>
                  <img src={screenshotTurntable} alt="Dropify v3.7.0 Android Player Screenshot" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Windows PC v3.0.0-beta.1 */}
        {activePlatform === 'windows' && (
          <div className="platform-card-wrapper liquid-glass with-refraction">
            <div className="platform-grid">
              <div className="platform-info-col">
                <div className="platform-badge-row">
                  <span className="platform-meta-tag platform-meta-accent-cyan">
                    WINDOWS 10 & 11 (X64)
                  </span>
                  <span className="platform-meta-tag platform-meta-tag-neutral">
                    ANODIZED STUDIO 3-PANE
                  </span>
                </div>

                <h3 className="platform-title font-editorial">
                  Architectural 3-pane desktop workstation.
                </h3>
                <p className="platform-desc">
                  Built cleanly for desktop workflows: persistent left navigation rail, docked collapsible Up Next & Lyrics side inspector, 46px unified window bar, Dynamic Island HUD, and Windows Taskbar Thumbar buttons.
                </p>

                <ul className="platform-checklist">
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>3-Pane Anodized Studio + Docked Queue/Lyrics Inspector</span>
                  </li>
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>10-Band Parametric DSP EQ & Analog Varispeed (0.25xâ€“2.5x)</span>
                  </li>
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>Liquid Dynamic Island HUD, Discord RPC & Global Media Keys</span>
                  </li>
                  <li className="platform-check-item">
                    <span className="liquid-btn-droplet check-pill"><Check size={13} /></span>
                    <span>Available as both NSIS Setup (.exe) & Portable Build</span>
                  </li>
                </ul>

                <a href="#downloads" className="lg-btn lg-btn-crimson">
                  <Download size={18} />
                  <span>Download for Windows (v3.0 Beta)</span>
                </a>
              </div>

              <div className="platform-visual-col">
                <div className="desktop-preview-frame liquid-glass">
                  <div className="desktop-window-header">
                    <div className="desktop-window-title">
                      <Disc size={14} color="#FF5A5F" />
                      <span>Dropify Anodized Studio â€” Windows x64</span>
                    </div>
                    <div className="desktop-window-controls">
                      <span className="window-dot min" />
                      <span className="window-dot max" />
                      <span className="window-dot close" />
                    </div>
                  </div>

                  <div className="desktop-window-body">
                    <div className="desktop-ui-header">
                      <div className="desktop-pill-title">
                        <span>10-Band Parametric DSP Equalizer</span>
                      </div>
                      <span className="desktop-status-chip">AUTO-EQ ACTIVE</span>
                    </div>

                    <div className="desktop-eq-bars" style={{ height: 110 }}>
                      {eqBands.map((b, i) => (
                        <div key={i} className="eq-bar-col">
                          <div className="eq-bar" style={{ height: b.height, width: '100%' }} />
                          <span className="eq-bar-label">{b.freq}</span>
                        </div>
                      ))}
                    </div>

                    <div className="desktop-media-bar liquid-glass">
                      <div>
                        <div className="font-editorial" style={{ fontWeight: 800, fontSize: '1rem' }}>
                          End of Beginning
                        </div>
                        <div style={{ fontSize: '0.8rem', opacity: 0.72 }}>
                          Djo â€¢ 320k Opus Stream â€¢ Atelier Audio
                        </div>
                      </div>
                      <span className="desktop-rpc-pill">DISCORD RPC</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
