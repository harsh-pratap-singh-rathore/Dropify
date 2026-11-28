import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Heart, Shuffle, ListMusic, Disc, Check, FileText, Radio } from 'lucide-react';
import screenshotTurntable from '../assets/brand/screenshot_turntable.jpg';
import screenshotHome from '../assets/brand/screenshot_home.jpg';
import screenshotLyrics from '../assets/brand/screenshot_lyrics.jpg';

export default function RemappedHomeShowcase() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeTrackIdx, setActiveTrackIdx] = useState(1);
  const [previewMode, setPreviewMode] = useState('dial'); // 'dial' | 'lyrics'
  const [likedIds, setLikedIds] = useState({ 1: true });
  const [selectedArtist, setSelectedArtist] = useState('Djo');

  const tracks = [
    { rank: '01', title: 'Mat Jao', artist: 'AUR', duration: '3:48', art: screenshotHome },
    { rank: '02', title: 'End of Beginning', artist: 'Djo', duration: '2:40', art: screenshotTurntable },
    { rank: '03', title: 'Barsaat', artist: 'Banjaare & Roni', duration: '3:26', art: screenshotLyrics },
    { rank: '04', title: 'Tu hai kahan', artist: 'AUR', duration: '4:12', art: screenshotHome }
  ];

  const artists = [
    { name: 'AUR', role: 'Your Rotation', accent: '#22C55E', verified: true },
    { name: 'Djo', role: 'DECIDE • 2022', accent: '#52A9FF', verified: true },
    { name: 'Banjaare & Roni', role: 'Your Rotation', accent: '#F59E0B', verified: true },
    { name: 'Alka Yagnik', role: 'Top in India', accent: '#FF5A5F', verified: true }
  ];

  const activeTrack = tracks[activeTrackIdx];

  const handlePrev = () => {
    setActiveTrackIdx((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleNext = () => {
    setActiveTrackIdx((prev) => (prev + 1) % tracks.length);
  };

  const toggleLike = (idx) => {
    setLikedIds((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section className="landing-section remapped-home-section" id="remapped-home">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Interactive Optical Sandbox</div>
          <h2 className="section-title font-editorial">Feel the Liquid Glass lens live.</h2>
          <p className="section-subtitle">
            Interact directly with the real optical refraction capsules and isolated droplet controls from Dropify v3.1—right inside your browser.
          </p>
        </div>

        {/* Tier 1 Optical Container with Refraction */}
        <div className="remapped-stage-container liquid-glass with-refraction">
          <div className="remapped-header-bar">
            <div className="remapped-badge-row">
              <span className="live-pulse-dot" />
              <span className="remapped-badge-title">ATELIER AUDIO • OPTICAL SANDBOX V3.1.0</span>
            </div>
            <div className="remapped-version-pill">
              <span>SVG Lens Displacement • scale=48 • blur=2px • 33px Meniscus</span>
            </div>
          </div>

          <div className="remapped-columns-grid">
            {/* Left Column: Atelier Quick Bento + Spotlight Artists + Heavy Rotation */}
            <div className="remapped-col-left">
              <div className="bento-col-header">
                <div className="bento-col-tag">ATELIER HOME WORKSPACE</div>
                <h3 className="bento-col-title font-editorial">Spotlight Artists & Heavy Rotation</h3>
                <p className="bento-col-desc">
                  Tap any Heavy Rotation track below to switch the live Liquid Glass player on the right:
                </p>
              </div>

              {/* 2x2 Quick Actions matching Screenshot 3 */}
              <div className="bento-stations-grid">
                <button
                  type="button"
                  className="bento-station-card liquid-glass"
                  onClick={() => setActiveTrackIdx((activeTrackIdx + 2) % tracks.length)}
                >
                  <div className="bento-icon-box bento-icon-slate">
                    <Shuffle size={17} />
                  </div>
                  <div className="bento-station-info">
                    <span className="bento-station-name font-editorial">Instant Shuffle</span>
                    <span className="bento-station-meta">Surprise Radio</span>
                  </div>
                </button>

                <button
                  type="button"
                  className="bento-station-card liquid-glass"
                  onClick={() => setPreviewMode((m) => (m === 'dial' ? 'lyrics' : 'dial'))}
                >
                  <div className="bento-icon-box bento-icon-green">
                    <ListMusic size={17} />
                  </div>
                  <div className="bento-station-info">
                    <span className="bento-station-name font-editorial">My Playlists</span>
                    <span className="bento-station-meta">Offline Safe</span>
                  </div>
                </button>
              </div>

              {/* Spotlight Artists Row */}
              <div className="spotlight-artists-container">
                <div className="spotlight-artists-header">
                  <span className="spotlight-title font-editorial">Spotlight Artists</span>
                  <span className="spotlight-sub">CURATED</span>
                </div>

                <div className="spotlight-artists-scroll">
                  {artists.map((art) => (
                    <button
                      type="button"
                      key={art.name}
                      className={`spotlight-artist-pill liquid-glass ${selectedArtist === art.name ? 'active' : ''}`}
                      onClick={() => setSelectedArtist(art.name)}
                    >
                      <span className="artist-dot-ring" style={{ background: art.accent }} />
                      <span className="artist-pill-name">{art.name}</span>
                      {art.verified && <Check size={12} color="#22C55E" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Heavy Rotation Top List */}
              <div className="heavy-rotation-card liquid-glass">
                <div className="shelf-header">
                  <span className="shelf-title font-editorial">Heavy Rotation</span>
                  <span className="shelf-metric">TOP 4</span>
                </div>

                <div className="shelf-track-list">
                  {tracks.map((t, idx) => {
                    const isCurrent = idx === activeTrackIdx;
                    return (
                      <div
                        key={t.rank}
                        className={`shelf-track-row ${isCurrent ? 'active' : ''}`}
                        onClick={() => {
                          setActiveTrackIdx(idx);
                          setIsPlaying(true);
                        }}
                      >
                        <span className="shelf-rank-num">{t.rank}</span>
                        <div className="shelf-track-info">
                          <span className="shelf-track-title font-editorial">{t.title}</span>
                          <span className="shelf-track-artist">{t.artist}</span>
                        </div>
                        <button
                          type="button"
                          className="shelf-like-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLike(idx);
                          }}
                          aria-label={`Favorite ${t.title}`}
                        >
                          <Heart
                            size={14}
                            color={likedIds[idx] ? '#FF5A5F' : 'currentColor'}
                            fill={likedIds[idx] ? '#FF5A5F' : 'none'}
                          />
                        </button>
                        <span className="shelf-track-time">{t.duration}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Live Refractive Liquid Glass Player Specimen */}
            <div className="remapped-col-right">
              <div className="optical-player-stage">
                {/* Ambient blurred cover wall inside player demo so liquid lenses refract live visuals */}
                <div
                  className="optical-player-bg"
                  style={{ backgroundImage: `url(${activeTrack.art})` }}
                  aria-hidden="true"
                />
                <div className="optical-player-scrim" aria-hidden="true" />

                {/* Top Segmented Liquid Capsule */}
                <div className="optical-player-top">
                  <div className="optical-mode-capsule liquid-glass">
                    <button
                      type="button"
                      className={`optical-mode-pill ${previewMode === 'dial' ? 'active' : ''}`}
                      onClick={() => setPreviewMode('dial')}
                    >
                      <Disc size={13} />
                      <span>Dial</span>
                    </button>
                    <button
                      type="button"
                      className={`optical-mode-pill ${previewMode === 'lyrics' ? 'active' : ''}`}
                      onClick={() => setPreviewMode('lyrics')}
                    >
                      <FileText size={13} />
                      <span>Lyrics</span>
                    </button>
                  </div>

                  <div className="optical-live-pill liquid-glass">
                    <span className="live-pulse-dot" />
                    <span>ATELIER AUDIO • LIVE</span>
                  </div>
                </div>

                {/* Center Stage: 360° Dial OR Box-Free Synced Lyrics */}
                {previewMode === 'dial' ? (
                  <div className="optical-dial-stage">
                    <div className={`optical-dial-ring ${isPlaying ? 'spinning' : ''}`}>
                      <img src={activeTrack.art} alt={activeTrack.title} className="optical-dial-art" />
                      <div className="optical-dial-center-pin" />
                    </div>
                  </div>
                ) : (
                  <div className="optical-lyrics-stage">
                    <div className="optical-lyric-provider">● LRCLIB (SYNCED)</div>
                    <p className="optical-lyric-active font-editorial">
                      Just one more tear to cry, one teardrop from my eye
                    </p>
                    <p className="optical-lyric-dim">You better save it for</p>
                    <p className="optical-lyric-dim">
                      The middle of the night when things aren&apos;t black and white
                    </p>
                    <p className="optical-lyric-dim">Enter, Troubadour — &ldquo;Remember 24?&rdquo;</p>
                  </div>
                )}

                {/* Bottom Liquid Glass Console with Isolated Droplet Buttons */}
                <div className="optical-player-bottom liquid-glass with-refraction">
                  <div className="optical-track-meta">
                    <div>
                      <h4 className="optical-track-title font-editorial">{activeTrack.title}</h4>
                      <p className="optical-track-artist">{activeTrack.artist}</p>
                    </div>
                    <button
                      type="button"
                      className="liquid-btn-droplet optical-mini-droplet"
                      onClick={() => toggleLike(activeTrackIdx)}
                      aria-label="Toggle favorite"
                    >
                      <Heart
                        size={15}
                        color={likedIds[activeTrackIdx] ? '#FF5A5F' : 'currentColor'}
                        fill={likedIds[activeTrackIdx] ? '#FF5A5F' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="optical-seekbar-track">
                    <div className="optical-seekbar-fill" />
                  </div>
                  <div className="optical-seekbar-times">
                    <span>0:08</span>
                    <span>{activeTrack.duration}</span>
                  </div>

                  {/* Isolated Liquid Droplet Transport Row per /liquid-glass Spec */}
                  <div className="optical-transport-row">
                    <button
                      type="button"
                      className="liquid-btn-droplet prev-btn"
                      onClick={handlePrev}
                      aria-label="Previous track"
                    >
                      <SkipBack size={18} />
                    </button>
                    <button
                      type="button"
                      className="liquid-btn-droplet play-btn-hero"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                    </button>
                    <button
                      type="button"
                      className="liquid-btn-droplet next-btn"
                      onClick={handleNext}
                      aria-label="Next track"
                    >
                      <SkipForward size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
