import React, { useState } from 'react';
import { Download, Sparkles, Disc, FileText, LayoutGrid, ArrowRight, ShieldCheck, User, Video } from 'lucide-react';
import screenshotTurntable from '../assets/brand/screenshot_turntable.jpg';
import screenshotHome from '../assets/brand/screenshot_home.jpg';
import screenshotLyrics from '../assets/brand/screenshot_lyrics.jpg';

export default function HeroSection({ onLaunchWebPlayer, downloadTracker }) {
  const [activeScreen, setActiveScreen] = useState('bento'); // 'bento' | 'turntable' | 'artists' | 'lyrics'
  const { stats, formatCount } = downloadTracker || {
    stats: { total: 1 },
    formatCount: (n) => `${n}+`
  };

    const screens = {
    bento: {
      image: screenshotHome,
      title: "Atelier Swiping Hero Home",
      alt: "Dropify v3.0 Atelier Slate Home Screen with Swiping Hero Cards",
      badge1: "Swiping Hero Cards",
      badge2: "Liquid Glass 4-Tab Dock"
    },
    turntable: {
      image: screenshotTurntable,
      title: "360° Rotary Dial & Blurred Art",
      alt: "Dropify v3.0 Blurred Album Art Player and 360° Dial",
      badge1: "Blurred Art Wallpaper",
      badge2: "Luminous Seekbar Glow"
    },
    artists: {
      image: screenshotHome,
      title: "Dynamic Artists & Official Catalog",
      alt: "Dropify v3.0 Dynamic India & Global Artists",
      badge1: "Official Music Catalog",
      badge2: "Top India + Global"
    },
    lyrics: {
      image: screenshotLyrics,
      title: "Live Draggable Queue & Lyrics",
      alt: "Dropify v3.0 Draggable Queue and Synced Lyrics",
      badge1: "Drag-to-Reorder Queue",
      badge2: "Synced Lyrics + Radio"
    }
  };

  const current = screens[activeScreen];

  return (
    <section id="hero" className="landing-section hero-section">
      <div className="landing-container">
        <div className="hero-grid">
          {/* Left Column: Brand Copy & Actions */}
          <div className="hero-content">
            <div className="hero-pill-badge">
              <span className="hero-dot"></span>
              <span>DROPIFY V3.0 // ATELIER SLATE & LIQUID GLASS</span>
            </div>

            <h1 className="hero-heading">
              Your music. <br />
              <span className="hero-highlight">Atelier & pure.</span>
            </h1>

            <div className="hero-quote-card">
              <p className="hero-quote-text">
                “Smoked Titanium Slate meets refractive Liquid Glass. No ads, no paywalls, zero clutter—just official studio tracks, dynamic artists, and tactile 360° playback.”
              </p>
            </div>

            <p className="hero-description">
              Dropify v3.0 introduces a redesigned Home Screen with tall swiping Hero Cards, a refractive Liquid Glass Dock, Mini-Player &amp; Fullscreen Player over blurred album-art wallpaper, a luminous tip-glow seekbar, official YouTube Music catalog search, and a live drag-to-reorder queue.
            </p>

            <div className="hero-actions">
              <a href="#downloads" className="neo-btn neo-btn-primary">
                <Download size={18} />
                <span>Download Dropify (v3.0)</span>
              </a>

              {onLaunchWebPlayer && (
                <button
                  onClick={onLaunchWebPlayer}
                  className="neo-btn neo-btn-secondary"
                  title="Try Dropify directly in your web browser"
                >
                  <span>Launch Web Player</span>
                  <ArrowRight size={18} />
                </button>
              )}
            </div>

            {/* Live Community Downloads Counter Badge */}
            <div className="hero-downloads-badge">
              <span className="live-pulse-dot"></span>
              <span className="hero-downloads-count">{formatCount(stats.total)} Downloads</span>
              <span className="hero-downloads-sub">• Android & Windows users listening ad-free</span>
            </div>

            {/* Trust Markers */}
            <div className="hero-trust-row">
              <div className="trust-item">
                <ShieldCheck size={18} />
                <span>100% Free Forever</span>
              </div>
              <div className="trust-item">
                <Sparkles size={18} />
                <span>Zero Ads & Popups</span>
              </div>
              <div className="trust-item">
                <Disc size={18} />
                <span>Android & Windows</span>
              </div>
            </div>
          </div>

          {/* Right Column: Flagship Smartphone Showcase */}
          <div className="hero-visual-wrapper">
            <div className="smartphone-stage">
              {/* Dynamic Floating Badges */}
              <div className="floating-badge badge-float-1">
                <span>{current.badge1}</span>
              </div>

              <div className="floating-badge badge-float-2">
                <span>{current.badge2}</span>
              </div>

              {/* Realistic Flagship Smartphone Frame */}
              <div className="smartphone-frame">
                {/* Dynamic Camera Island Pill */}
                <div className="smartphone-camera-pill">
                  <span className="camera-lens-dot"></span>
                </div>

                {/* Smartphone Display Screen */}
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

            {/* Screen Selector Tabs */}
            <div className="screen-selector-tabs">
              <button
                className={`screen-tab-btn ${activeScreen === 'bento' ? 'active' : ''}`}
                onClick={() => setActiveScreen('bento')}
              >
                <LayoutGrid size={15} />
                <span className="tab-label-full">Remapped Home</span>
                <span className="tab-label-short">Home</span>
              </button>
              <button
                className={`screen-tab-btn ${activeScreen === 'turntable' ? 'active' : ''}`}
                onClick={() => setActiveScreen('turntable')}
              >
                <Disc size={15} />
                <span className="tab-label-full">Turntable & Video</span>
                <span className="tab-label-short">Vinyl</span>
              </button>
              <button
                className={`screen-tab-btn ${activeScreen === 'artists' ? 'active' : ''}`}
                onClick={() => setActiveScreen('artists')}
              >
                <User size={15} />
                <span className="tab-label-full">Artist Hub</span>
                <span className="tab-label-short">Artists</span>
              </button>
              <button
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
