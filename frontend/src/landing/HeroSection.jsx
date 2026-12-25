import React, { useState } from 'react';
import { Download, Sparkles, Disc, FileText, LayoutGrid, ArrowRight, ShieldCheck } from 'lucide-react';
import dropifyLogo from '../assets/brand/dropify_logo.png';
import dropifyIcon from '../assets/brand/dropify_icon.png';
import screenshotTurntable from '../assets/brand/screenshot_turntable.jpg';
import screenshotHome from '../assets/brand/screenshot_home.jpg';
import screenshotLyrics from '../assets/brand/screenshot_lyrics.jpg';

export default function HeroSection({ onLaunchWebPlayer, downloadTracker }) {
  const [activeScreen, setActiveScreen] = useState('dial'); // 'dial' | 'home' | 'lyrics'
  const { stats, formatCount } = downloadTracker || {
    stats: { total: 1 },
    formatCount: (n) => `${n}+`
  };

  const screens = {
    dial: {
      image: screenshotTurntable,
      title: 'Artwork Card & 360Â° Dial Player',
      alt: 'Dropify v3.7.0 Liquid Glass Artwork Card and 360Â° Dial Player Screen',
      badge1: 'Artwork Card + Swipe',
      badge2: 'Studio Max â€¢ Instant'
    },
    home: {
      image: screenshotHome,
      title: 'Quick Bento & Liquid Glass Dock',
      alt: 'Dropify v3.7.0 Home Screen with Spotlight Artists and Floating Mini-Player',
      badge1: 'Spotlight Artists',
      badge2: 'YT & Spotify Import'
    },
    lyrics: {
      image: screenshotLyrics,
      title: 'Box-Free Synced Lyrics',
      alt: 'Dropify v3.7.0 Box-Free LRCLIB Synced Lyrics Screen',
      badge1: 'LRCLIB â€¢ NetEase Sync',
      badge2: 'Blurred Art Stage'
    }
  };

  const current = screens[activeScreen];

  return (
    <section id="hero" className="landing-section hero-section">
      <div className="landing-container">
        <div className="hero-grid">
          {/* Left Column: New Emblem, Editorial Headline & Primary CTAs */}
          <div className="hero-content">
            <div className="hero-top-lockup">
              <div className="hero-emblem-capsule liquid-glass">
                <img src={dropifyIcon} alt="Dropify Classic Emblem" className="hero-emblem-glyph" />
              </div>
              <div className="hero-pill-badge liquid-glass">
                <span className="hero-dot" />
                <span>DROPIFY V3.7.0 // INSTANT PLAYBACK &amp; LIQUID GLASS</span>
              </div>
            </div>

            <h1 className="hero-heading font-editorial">
              Pure music through <br />
              <span className="hero-highlight">liquid glass.</span>
            </h1>

            <div className="hero-quote-card liquid-glass">
              <div className="hero-quote-brand-row">
                <img src={dropifyLogo} alt="Dropify App Icon" className="hero-mini-icon" />
                <span className="hero-quote-meta">DROPIFY V3.7.0 STABLE â€¢ ATELIER LIQUID GLASS</span>
              </div>
              <p className="hero-quote-text">
                â€œInstant Studio Max playback, complete 3-source parallel search, swipeable Artwork Card &amp; 360Â° dial controlâ€”plus direct YouTube playlist &amp; Share Sheet import.â€
              </p>
            </div>

            <p className="hero-description">
              Dropify v3.7.0 eliminates playback delays by defaulting to pre-warmed InnerTube Studio Max streams (keeping Experimental Lossless FLAC opt-in under Settings), opens on HD Artwork with a guided swipe gesture, merges all search results immediately, imports YouTube &amp; Spotify links up to 500 tracks, and polishes Library dialogs &amp; sheets in full Liquid Glass.
            </p>

            <div className="hero-actions">
              <a href="#downloads" className="lg-btn lg-btn-crimson">
                <Download size={18} />
                <span>Download Dropify (v3.7.0)</span>
              </a>

              {onLaunchWebPlayer && (
                <button
                  type="button"
                  onClick={onLaunchWebPlayer}
                  className="lg-btn lg-btn-glass"
                  title="Launch Dropify directly in your web browser"
                >
                  <span>Launch Web Player</span>
                  <ArrowRight size={18} />
                </button>
              )}
            </div>

            {/* Live Community Downloads Counter Pill */}
            <div className="hero-downloads-badge liquid-glass">
              <span className="live-pulse-dot" />
              <span className="hero-downloads-count">{formatCount(stats.total)} Downloads</span>
              <span className="hero-downloads-sub">â€¢ Android v3.7.0 & Windows v3.0 listeners</span>
            </div>

            {/* Trust Markers */}
            <div className="hero-trust-row">
              <div className="trust-item">
                <ShieldCheck size={17} />
                <span>100% Free Forever</span>
              </div>
              <div className="trust-item">
                <Sparkles size={17} />
                <span>Zero Ads & Popups</span>
              </div>
              <div className="trust-item">
                <Disc size={17} />
                <span>Android & Windows</span>
              </div>
            </div>
          </div>

          {/* Right Column: Latest v3.7.0 Live App Screenshots inside Optical Stage */}
          <div className="hero-visual-wrapper">
            <div className="smartphone-stage">
              {/* Tier 4 Floating Liquid Glass Badges */}
              <div className="floating-badge badge-float-1 liquid-glass">
                <span>{current.badge1}</span>
              </div>

              <div className="floating-badge badge-float-2 liquid-glass">
                <span>{current.badge2}</span>
              </div>

              {/* Realistic Smartphone Chassis */}
              <div className="smartphone-frame">
                <div className="smartphone-camera-pill">
                  <span className="camera-lens-dot" />
                </div>

                <div className="smartphone-screen">
                  <img
                    key={activeScreen}
                    src={current.image}
                    alt={current.alt}
                    loading="eager"
                  />
                </div>
              </div>
            </div>

            {/* Segmented Screen Switcher Matching App's Segmented Liquid Capsule */}
            <div className="screen-selector-tabs liquid-glass with-refraction">
              <button
                type="button"
                className={`screen-tab-btn ${activeScreen === 'dial' ? 'active' : ''}`}
                onClick={() => setActiveScreen('dial')}
              >
                <Disc size={15} />
                <span className="tab-label-full">360Â° Dial Player</span>
                <span className="tab-label-short">Dial</span>
              </button>
              <button
                type="button"
                className={`screen-tab-btn ${activeScreen === 'home' ? 'active' : ''}`}
                onClick={() => setActiveScreen('home')}
              >
                <LayoutGrid size={15} />
                <span className="tab-label-full">Atelier Home</span>
                <span className="tab-label-short">Home</span>
              </button>
              <button
                type="button"
                className={`screen-tab-btn ${activeScreen === 'lyrics' ? 'active' : ''}`}
                onClick={() => setActiveScreen('lyrics')}
              >
                <FileText size={15} />
                <span className="tab-label-full">Synced Lyrics</span>
                <span className="tab-label-short">Lyrics</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
