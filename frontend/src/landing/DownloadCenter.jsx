import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Download, Copy, Check, Info, ShieldCheck, Sparkles } from 'lucide-react';

export default function DownloadCenter({ onOpenChecksumModal, downloadTracker }) {
  const [copiedHash, setCopiedHash] = useState(null);
  const { stats, isIncrementing, recentlyDownloaded, trackDownload, formatCount } = downloadTracker || {
    stats: { total: 1, android: 1, windows: 0 },
    isIncrementing: false,
    recentlyDownloaded: false,
    trackDownload: () => {},
    formatCount: (n) => `${n}+`
  };
  const [releaseInfo, setReleaseInfo] = useState({
    android: {
      version: '3.0',
      filename: 'dropify-v3.0.apk',
      sizeFormatted: '20.3 MB',
      sha256: 'B2E3AD96A0E694B6B9F66D432A9087297E8BB00DB2F03377612307F9FC929EC0',
      downloadUrl: '/downloads/dropify-v3.0.apk',
      minOs: 'Android 8.0 (Oreo) or higher'
    },
    windows: {
      version: '3.0.0-beta.1',
      channel: 'LIQUID GLASS BETA',
      installer: {
        filename: 'Dropify Setup 3.0.0-beta.1.exe',
        sizeFormatted: '405.1 MB',
        sha256: '8D86741E14F851AB487E0CD20BF44EBC6881578CED6EF5BB17BB477F75182D33',
        downloadUrl: 'https://github.com/harsh-pratap-singh-rathore/Dropify/releases/download/v3.0.0-beta.1/Dropify-Setup-3.0.0-beta.1.exe'
      },
      portable: {
        filename: 'Dropify-Portable-3.0.0-beta.1.exe',
        sizeFormatted: '266.9 MB',
        sha256: '7192034CB7C349095CEBA6CA0EECA1B32DF257AD292A928F31395F94A7E399F6',
        downloadUrl: 'https://github.com/harsh-pratap-singh-rathore/Dropify/releases/download/v3.0.0-beta.1/Dropify-Portable-3.0.0-beta.1.exe'
      },
      minOs: 'Windows 10 / 11 (64-bit)'
    }
  });

  // Fetch dynamic release metadata from /releases.json with graceful fallback
  useEffect(() => {
    fetch('/releases.json')
      .then((res) => {
        if (!res.ok) throw new Error('Release manifest response not ok');
        return res.json();
      })
      .then((data) => {
        if (data && data.platforms) {
          setReleaseInfo((prev) => ({
            ...prev,
            android: data.platforms.android || prev.android,
            windows: data.platforms.windows || prev.windows
          }));
        }
      })
      .catch((err) => {
        console.info('[Dropify] Using verified built-in release configuration:', err.message);
      });
  }, []);

  const handleCopyHash = (hash, label) => {
    navigator.clipboard.writeText(hash).then(() => {
      setCopiedHash(label);
      setTimeout(() => setCopiedHash(null), 2500);
    });
  };

  return (
    <section id="downloads" className="landing-section">
      <div className="landing-container downloads-container">
        <div className="section-header">
          <div className="section-tag yellow">Download Center</div>
          <h2 className="section-title">Get Dropify on your devices.</h2>
          <p className="section-subtitle">
            All downloads are 100% free, signed, and ad-free. Verify SHA-256 checksums anytime for maximum integrity.
          </p>
        </div>

        {/* Live Community Downloads Counter Card */}
        <div className="neo-card download-stats-card">
          <div className="washi-tape yellow"></div>

          <div className="download-stats-header">
            <div className="stats-tag-badge">
              <span className="live-pulse-dot"></span>
              <span>LIVE COMMUNITY STATS</span>
            </div>
            <div className="stats-verified-pill">
              <ShieldCheck size={15} />
              <span>Real Verified Installs</span>
            </div>
          </div>

          <div className="download-stats-main">
            <div className="stats-counter-showcase">
              <div className="stats-big-number-row">
                <span className={`stats-number-display ${isIncrementing ? 'stats-number-bump' : ''}`}>
                  {formatCount(stats.total)}
                </span>
                <span className="stats-number-label">Downloads</span>
              </div>
              <p className="stats-counter-explanation">
                Live counter tracking real user downloads of Dropify APK and Windows setup. Increases in real-time when a download begins!
              </p>
            </div>

            <div className="stats-platform-breakdown">
              <div className="stats-mini-card">
                <div className="stats-mini-icon android">
                  <Smartphone size={22} />
                </div>
                <div className="stats-mini-info">
                  <span className="stats-mini-num">{formatCount(stats.android)}</span>
                  <span className="stats-mini-name">Android APK Downloads</span>
                </div>
              </div>

              <div className="stats-mini-card">
                <div className="stats-mini-icon windows">
                  <Monitor size={22} />
                </div>
                <div className="stats-mini-info">
                  <span className="stats-mini-num">{formatCount(stats.windows)}</span>
                  <span className="stats-mini-name">Windows PC Downloads</span>
                </div>
              </div>

              <div className="stats-mini-card">
                <div className="stats-mini-icon free">
                  <Sparkles size={22} />
                </div>
                <div className="stats-mini-info">
                  <span className="stats-mini-num">100%</span>
                  <span className="stats-mini-name">Free & Zero Commercials</span>
                </div>
              </div>
            </div>
          </div>

          {recentlyDownloaded && (
            <div className="download-success-toast">
              <span className="toast-emoji">🎉</span>
              <div className="toast-content">
                <strong>Download Initiated!</strong> Your file is downloading right now. You are listener <strong>#{stats.total}</strong> in the Dropify universe!
              </div>
            </div>
          )}
        </div>

        <div className="downloads-grid">
          {/* Card 1: Android Release */}
          <div className="neo-card download-portal-card">
            <div className="washi-tape pink"></div>
            
            <div className="download-card-header">
              <div className="download-platform-icon android">
                <Smartphone size={32} />
              </div>
              <span className="download-version-pill">v{releaseInfo.android.version} STABLE</span>
            </div>

            <h3 className="download-card-title">Dropify for Android</h3>
            <p className="download-card-desc">
              Standalone signed APK with background playback, lockscreen controls, notification Like/Unlike, and vinyl turntable.
            </p>

            <div className="download-specs-table">
              <div className="spec-row">
                <span className="spec-label">Package Format:</span>
                <span className="spec-value">Universal Signed APK</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">File Size:</span>
                <span className="spec-value">{releaseInfo.android.sizeFormatted}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Compatibility:</span>
                <span className="spec-value">{releaseInfo.android.minOs}</span>
              </div>
            </div>

            <div className="download-live-chip android">
              <span className="chip-fire">🔥</span>
              <span><strong>{formatCount(stats.android)}</strong> Android users listening ad-free</span>
            </div>

            <div className="download-cta-group">
              <a
                href={releaseInfo.android.downloadUrl}
                download={releaseInfo.android.filename || "dropify-v2.0.3.apk"}
                className="neo-btn neo-btn-primary"
                onClick={() => trackDownload('android')}
              >
                <Download size={18} />
                <span>Download APK ({releaseInfo.android.sizeFormatted})</span>
              </a>
            </div>

            {/* SHA-256 Checksum Box */}
            <div className="sha256-box">
              <span className="sha256-text" title={releaseInfo.android.sha256}>
                SHA-256: {releaseInfo.android.sha256.substring(0, 16)}...
              </span>
              <button
                className="copy-hash-btn"
                onClick={() => handleCopyHash(releaseInfo.android.sha256, 'android')}
                title="Copy full SHA-256 Checksum"
              >
                {copiedHash === 'android' ? (
                  <>
                    <Check size={12} color="#10B981" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Sideload Guidance */}
            <div className="install-guide-box">
              <div className="guide-summary-title">
                <Info size={14} color="#FF2D55" />
                <span>Installation Guidance (APK Sideloading)</span>
              </div>
              <ol className="guide-steps-list">
                <li>Download the APK file directly to your phone.</li>
                <li>Tap the downloaded file in your notification or Files app.</li>
                <li>If prompted, tap <em>Settings</em> and enable <em>"Allow from this source"</em>.</li>
                <li>Tap <em>Install</em> and enjoy ad-free music immediately.</li>
              </ol>
            </div>
          </div>

          {/* Card 2: Windows PC Release */}
          <div className="neo-card download-portal-card">
            <div className="washi-tape cyan"></div>

            <div className="download-card-header">
              <div className="download-platform-icon windows">
                <Monitor size={32} />
              </div>
              <span className="download-version-pill">v{releaseInfo.windows.version} • LIQUID GLASS BETA</span>
            </div>

            <h3 className="download-card-title">Dropify for Windows PC (v3.0 Beta)</h3>
            <p className="download-card-desc">
              Redesigned with the Atelier Slate &amp; Liquid Glass Beta theme: 360° Rotary Dial, Dynamic Island Notch, Platinum Mist light mode, 10-band DSP EQ, and drag-to-reorder queue.
            </p>

            <div className="download-specs-table">
              <div className="spec-row">
                <span className="spec-label">Installer Options:</span>
                <span className="spec-value">NSIS Setup (.exe) & Portable</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Setup Size:</span>
                <span className="spec-value">{releaseInfo.windows.installer.sizeFormatted}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Requirements:</span>
                <span className="spec-value">{releaseInfo.windows.minOs}</span>
              </div>
            </div>

            <div className="download-live-chip windows">
              <span className="chip-fire">⚡</span>
              <span><strong>{formatCount(stats.windows)}</strong> Windows PC downloads so far</span>
            </div>

            <div className="download-cta-group">
              <a
                href={releaseInfo.windows.installer.downloadUrl}
                className="neo-btn neo-btn-primary"
                title="Download full Windows NSIS Setup installer"
                onClick={() => trackDownload('windows')}
              >
                <Download size={18} />
                <span>Download Setup Installer ({releaseInfo.windows.installer.sizeFormatted})</span>
              </a>

              <a
                href={releaseInfo.windows.portable.downloadUrl}
                className="neo-btn neo-btn-secondary"
                title="Download portable zero-installation executable"
                onClick={() => trackDownload('windows')}
              >
                <Download size={16} />
                <span>Download Portable ({releaseInfo.windows.portable.sizeFormatted})</span>
              </a>
            </div>

            {/* SHA-256 Checksum Box */}
            <div className="sha256-box">
              <span className="sha256-text" title={releaseInfo.windows.installer.sha256}>
                SHA-256: {releaseInfo.windows.installer.sha256.substring(0, 16)}...
              </span>
              <button
                className="copy-hash-btn"
                onClick={() => handleCopyHash(releaseInfo.windows.installer.sha256, 'windows')}
                title="Copy full SHA-256 Checksum"
              >
                {copiedHash === 'windows' ? (
                  <>
                    <Check size={12} color="#10B981" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Windows SmartScreen Note */}
            <div className="install-guide-box">
              <div className="guide-summary-title">
                <ShieldCheck size={14} color="#0284C7" />
                <span>Windows SmartScreen Note</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Because Dropify is an open-source, community-distributed build without an expensive EV code signing certificate, Windows Defender SmartScreen may display an alert. Simply click <strong>"More info"</strong> then <strong>"Run anyway"</strong> to launch.
              </p>
            </div>
          </div>
        </div>

        {/* Checksum & Release Integrity Banner */}
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button
            onClick={onOpenChecksumModal}
            className="neo-btn neo-btn-sm neo-btn-yellow"
          >
            <ShieldCheck size={16} />
            <span>View All Cryptographic SHA-256 Checksums</span>
          </button>
        </div>
      </div>
    </section>
  );
}
