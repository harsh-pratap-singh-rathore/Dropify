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
      version: '3.7.0',
      filename: 'dropify-v3.7.0.apk',
      sizeFormatted: '4.7 MB',
      sha256: 'DE3C5EA185409337222F4F7D9DD3DA554C062CCA1F071D7AAC1E184335E2A358',
      downloadUrl: '/downloads/dropify-v3.7.0.apk',
      minOs: 'Android 8.0 (Oreo) or higher'
    },
    windows: {
      version: '3.0.0-beta.1',
      channel: 'LIQUID GLASS BETA',
      installer: {
        filename: 'Dropify Setup 3.0.0-beta.1.exe',
        sizeFormatted: '405.1 MB',
        sha256: 'C4E8C80A2A49D14C519C67569FAB6E8DA0D5D62563D57DD34A6B3F927E928D5D',
        downloadUrl: 'https://github.com/harsh-pratap-singh-rathore/Dropify/releases/download/v3.0.0-beta.1/Dropify-Setup-3.0.0-beta.1.exe'
      },
      portable: {
        filename: 'Dropify-Portable-3.0.0-beta.1.exe',
        sizeFormatted: '266.9 MB',
        sha256: '1DC562905D343B54503D726E852AD1EE12D2CE2BEB35AD40FBBF053CB3969EFE',
        downloadUrl: 'https://github.com/harsh-pratap-singh-rathore/Dropify/releases/download/v3.0.0-beta.1/Dropify-Portable-3.0.0-beta.1.exe'
      },
      minOs: 'Windows 10 / 11 (64-bit)'
    }
  });

  // Fetch dynamic release metadata from /releases.json (preserved update engine)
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
          <div className="section-tag liquid-glass">Download Center</div>
          <h2 className="section-title font-editorial">Get Dropify on your devices.</h2>
          <p className="section-subtitle">
            All downloads are 100% free, signed, and ad-free. Verify cryptographic SHA-256 checksums anytime before installing.
          </p>
        </div>

        {/* Live Community Downloads Counter Card (Optical Liquid Glass) */}
        <div className="liquid-glass with-refraction download-stats-card">
          <div className="download-stats-header">
            <div className="stats-tag-badge liquid-glass">
              <span className="live-pulse-dot" />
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
                <span className={`stats-number-display font-editorial ${isIncrementing ? 'stats-number-bump' : ''}`}>
                  {formatCount(stats.total)}
                </span>
                <span className="stats-number-label">Downloads</span>
              </div>
              <p className="stats-counter-explanation">
                Live counter tracking real community downloads of the Dropify APK and Windows installer. Updates instantaneously when a download begins.
              </p>
            </div>

            <div className="stats-platform-breakdown">
              <div className="stats-mini-card liquid-glass">
                <div className="liquid-btn-droplet stats-mini-icon android" aria-hidden="true">
                  <Smartphone size={19} />
                </div>
                <div className="stats-mini-info">
                  <span className="stats-mini-num">{formatCount(stats.android)}</span>
                  <span className="stats-mini-name">Android APK</span>
                </div>
              </div>

              <div className="stats-mini-card liquid-glass">
                <div className="liquid-btn-droplet stats-mini-icon windows" aria-hidden="true">
                  <Monitor size={19} />
                </div>
                <div className="stats-mini-info">
                  <span className="stats-mini-num">{formatCount(stats.windows)}</span>
                  <span className="stats-mini-name">Windows PC</span>
                </div>
              </div>

              <div className="stats-mini-card liquid-glass">
                <div className="liquid-btn-droplet stats-mini-icon free" aria-hidden="true">
                  <Sparkles size={19} />
                </div>
                <div className="stats-mini-info">
                  <span className="stats-mini-num">100%</span>
                  <span className="stats-mini-name">Free & Ad-Free</span>
                </div>
              </div>
            </div>
          </div>

          {recentlyDownloaded && (
            <div className="download-success-toast liquid-glass">
              <span className="toast-emoji">ðŸŽ‰</span>
              <div className="toast-content">
                <strong>Download Initiated!</strong> Your file is downloading right now. You are listener <strong>#{stats.total}</strong> in the Dropify universe!
              </div>
            </div>
          )}
        </div>

        <div className="downloads-grid">
          {/* Card 1: Android v3.7.0 Release */}
          <div className="liquid-glass with-refraction download-portal-card">
            <div className="download-card-header">
              <div className="liquid-btn-droplet download-platform-icon android" aria-hidden="true">
                <Smartphone size={28} />
              </div>
              <span className="download-version-pill">v{releaseInfo.android.version} STABLE</span>
            </div>

            <h3 className="download-card-title font-editorial">Dropify for Android</h3>
            <p className="download-card-desc">
              v3.7.0 signed APK featuring Echo-speed Studio Max instant playback (opt-in Lossless FLAC in Settings), complete parallel search, Swipeable Artwork Card default, YouTube/Spotify link &amp; Share Sheet import, and full Liquid Glass UI.
            </p>

            <div className="download-specs-table">
              <div className="spec-row">
                <span className="spec-label">Package Format</span>
                <span className="spec-value">Universal Signed APK</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">File Size</span>
                <span className="spec-value">{releaseInfo.android.sizeFormatted}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Compatibility</span>
                <span className="spec-value">{releaseInfo.android.minOs}</span>
              </div>
            </div>

            <div className="download-live-chip android">
              <span>ðŸ”¥</span>
              <span><strong>{formatCount(stats.android)}</strong> Android users listening ad-free</span>
            </div>

            <div className="download-cta-group">
              <a
                href={releaseInfo.android.downloadUrl}
                download={releaseInfo.android.filename || 'dropify-v3.7.0.apk'}
                className="lg-btn lg-btn-crimson"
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
                type="button"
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
                <Info size={14} color="#FF5A5F" />
                <span>Installation Guidance (APK Sideloading)</span>
              </div>
              <ol className="guide-steps-list">
                <li>Download the signed APK file directly to your phone.</li>
                <li>Tap the file in your browser downloads or Files app.</li>
                <li>If prompted, enable <em>&ldquo;Allow from this source&rdquo;</em> in Settings.</li>
                <li>Tap <em>Install</em> and enjoy ad-free music immediately.</li>
              </ol>
            </div>
          </div>

          {/* Card 2: Windows PC Release */}
          <div className="liquid-glass with-refraction download-portal-card">
            <div className="download-card-header">
              <div className="liquid-btn-droplet download-platform-icon windows" aria-hidden="true">
                <Monitor size={28} />
              </div>
              <span className="download-version-pill">v{releaseInfo.windows.version} â€¢ STUDIO</span>
            </div>

            <h3 className="download-card-title font-editorial">Dropify for Windows PC</h3>
            <p className="download-card-desc">
              Desktop-native 3-pane Anodized Studio with collapsible Queue/Lyrics inspector, 10-band DSP EQ, Dynamic Island HUD, and Windows Taskbar Thumbar controls.
            </p>

            <div className="download-specs-table">
              <div className="spec-row">
                <span className="spec-label">Installer Options</span>
                <span className="spec-value">NSIS Setup (.exe) & Portable</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Setup Size</span>
                <span className="spec-value">{releaseInfo.windows.installer.sizeFormatted}</span>
              </div>
              <div className="spec-row">
                <span className="spec-label">Requirements</span>
                <span className="spec-value">{releaseInfo.windows.minOs}</span>
              </div>
            </div>

            <div className="download-live-chip windows">
              <span>âš¡</span>
              <span><strong>{formatCount(stats.windows)}</strong> Windows PC downloads so far</span>
            </div>

            <div className="download-cta-group">
              <a
                href={releaseInfo.windows.installer.downloadUrl}
                className="lg-btn lg-btn-crimson"
                title="Download full Windows NSIS Setup installer"
                onClick={() => trackDownload('windows')}
              >
                <Download size={18} />
                <span>Download Setup Installer ({releaseInfo.windows.installer.sizeFormatted})</span>
              </a>

              <a
                href={releaseInfo.windows.portable.downloadUrl}
                className="lg-btn lg-btn-glass"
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
                type="button"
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
                <ShieldCheck size={14} color="#52A9FF" />
                <span>Windows SmartScreen Note</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Because Dropify is an open-source release without a paid EV signing certificate, SmartScreen may show a prompt. Click <strong>&ldquo;More info&rdquo;</strong> then <strong>&ldquo;Run anyway&rdquo;</strong> to launch.
              </p>
            </div>
          </div>
        </div>

        {/* Checksum Verification Trigger */}
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button
            type="button"
            onClick={onOpenChecksumModal}
            className="lg-btn lg-btn-sm lg-btn-glass"
          >
            <ShieldCheck size={16} />
            <span>View All Cryptographic SHA-256 Checksums</span>
          </button>
        </div>
      </div>
    </section>
  );
}
