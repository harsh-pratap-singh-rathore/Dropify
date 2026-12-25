import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Heart, Shuffle, ListMusic, Disc, Check, FileText, ArrowUpRight, Loader2 } from 'lucide-react';
import RotaryDial from '../components/RotaryDial';
import audioManager from '../audio/AudioManager';
import { apiUrl } from '../config';

const SANDBOX_TRACKS = [
  {
    rank: '01',
    id: 'ABHNd25mmuo',
    title: 'Mat Jao',
    artist: 'AUR',
    duration: 298,
    durationFormatted: '4:58',
    thumbnail: 'https://i.ytimg.com/vi/ABHNd25mmuo/maxresdefault.jpg',
    thumbnailHigh: 'https://i.ytimg.com/vi/ABHNd25mmuo/maxresdefault.jpg'
  },
  {
    rank: '02',
    id: 'Kf5pXDhx5Vc',
    title: 'End of Beginning',
    artist: 'Djo',
    duration: 160,
    durationFormatted: '2:40',
    thumbnail: 'https://i.ytimg.com/vi/Kf5pXDhx5Vc/maxresdefault.jpg',
    thumbnailHigh: 'https://i.ytimg.com/vi/Kf5pXDhx5Vc/maxresdefault.jpg'
  },
  {
    rank: '03',
    id: 'IaLk90h1-oo',
    title: 'Barsaat',
    artist: 'Banjaare & Roni',
    duration: 186,
    durationFormatted: '3:06',
    thumbnail: 'https://i.ytimg.com/vi/IaLk90h1-oo/maxresdefault.jpg',
    thumbnailHigh: 'https://i.ytimg.com/vi/IaLk90h1-oo/maxresdefault.jpg'
  },
  {
    rank: '04',
    id: 'Y5m3FAxatX4',
    title: 'Tu hai kahan',
    artist: 'AUR',
    duration: 264,
    durationFormatted: '4:24',
    thumbnail: 'https://i.ytimg.com/vi/Y5m3FAxatX4/maxresdefault.jpg',
    thumbnailHigh: 'https://i.ytimg.com/vi/Y5m3FAxatX4/maxresdefault.jpg'
  }
];

const SANDBOX_ARTISTS = [
  { name: 'AUR', trackIdx: 0, accent: '#22C55E', verified: true },
  { name: 'Djo', trackIdx: 1, accent: '#52A9FF', verified: true },
  { name: 'Banjaare & Roni', trackIdx: 2, accent: '#F59E0B', verified: true },
  { name: 'AUR â€¢ Acoustic', trackIdx: 3, accent: '#FF5A5F', verified: true }
];

function formatSeconds(sec) {
  if (!sec || !Number.isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function RemappedHomeShowcase({ onLaunchWebPlayer }) {
  const [activeTrackIdx, setActiveTrackIdx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [previewMode, setPreviewMode] = useState('dial'); // 'dial' | 'lyrics'
  const [likedIds, setLikedIds] = useState({ Kf5pXDhx5Vc: true });
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(SANDBOX_TRACKS[1].duration);
  const [progress, setProgress] = useState(0);
  const [lyricsData, setLyricsData] = useState({ lines: [], synced: false, provider: 'LRCLIB', plain: '' });
  const [lyricsLoading, setLyricsLoading] = useState(false);

  const lyricsBoxRef = useRef(null);
  const activeIdxRef = useRef(activeTrackIdx);
  activeIdxRef.current = activeTrackIdx;

  const activeTrack = SANDBOX_TRACKS[activeTrackIdx];

  // Compute active lyric line index from live playback time
  const activeLyricIndex = React.useMemo(() => {
    if (!lyricsData.lines?.length) return -1;
    let found = -1;
    for (let i = 0; i < lyricsData.lines.length; i++) {
      if (currentTime >= lyricsData.lines[i].time) {
        found = i;
      } else {
        break;
      }
    }
    return found;
  }, [currentTime, lyricsData.lines]);

  // Fetch genuine synced lyrics from backend whenever selected track changes
  useEffect(() => {
    let cancelled = false;
    setLyricsLoading(true);
    const params = new URLSearchParams({
      title: activeTrack.title,
      artist: activeTrack.artist,
      duration: String(activeTrack.duration)
    });
    fetch(apiUrl(`/api/lyrics/${activeTrack.id}?${params.toString()}`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && (data.lines?.length > 0 || data.plain)) {
          setLyricsData({
            lines: Array.isArray(data.lines) ? data.lines : [],
            synced: Boolean(data.synced),
            provider: data.provider || 'LRCLIB (SYNCED)',
            plain: data.plain || ''
          });
        } else {
          setLyricsData({ lines: [], synced: false, provider: 'DROPIFY LYRICS', plain: `${activeTrack.title} â€” ${activeTrack.artist}` });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLyricsData({ lines: [], synced: false, provider: 'DROPIFY LYRICS', plain: 'Press Play to stream track & sync lyrics.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLyricsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTrack.id, activeTrack.title, activeTrack.artist, activeTrack.duration]);

  // Auto-scroll active lyric line inside sandbox box
  useEffect(() => {
    if (previewMode !== 'lyrics' || activeLyricIndex < 0 || !lyricsBoxRef.current) return;
    const activeEl = lyricsBoxRef.current.querySelector(`.sandbox-lyric-${activeLyricIndex}`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIndex, previewMode]);

  const startPlayback = useCallback(async (idx) => {
    const track = SANDBOX_TRACKS[idx];
    if (!track) return;
    setActiveTrackIdx(idx);
    setCurrentTime(0);
    setProgress(0);
    setDuration(track.duration);
    setIsBuffering(true);
    setIsPlaying(true);

    audioManager.setCurrentSongMetadata(track);
    try {
      await audioManager.playTrack(apiUrl(`/api/stream/${track.id}?quality=high`), false, track.id);
    } catch (_) {
      setIsPlaying(false);
    } finally {
      setIsBuffering(false);
    }
  }, []);

  // Wire live audio progress & track-end listeners on singleton AudioManager
  useEffect(() => {
    audioManager.onTimeUpdateCallback = (data) => {
      const cur = typeof data?.currentTime === 'number' && Number.isFinite(data.currentTime) ? data.currentTime : 0;
      const dur = typeof data?.duration === 'number' && data.duration > 0 ? data.duration : SANDBOX_TRACKS[activeIdxRef.current].duration;
      const pct = dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0;
      setCurrentTime(cur);
      setDuration(dur);
      setProgress(pct);
      if (cur > 0.1) setIsBuffering(false);
    };

    audioManager.onEndedCallback = () => {
      const nextIdx = (activeIdxRef.current + 1) % SANDBOX_TRACKS.length;
      startPlayback(nextIdx);
    };

    return () => {
      audioManager.onTimeUpdateCallback = null;
      audioManager.onEndedCallback = null;
      try {
        audioManager.pause();
      } catch (_) {}
    };
  }, [startPlayback]);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      audioManager.pause();
      setIsPlaying(false);
      setIsBuffering(false);
      return;
    }

    // Resume if current track already loaded, otherwise stream fresh
    if (audioManager.currentTrackId === activeTrack.id && audioManager.currentStreamUrl) {
      setIsPlaying(true);
      await audioManager.resume();
    } else {
      await startPlayback(activeTrackIdx);
    }
  };

  const handlePrev = () => {
    const prevIdx = (activeTrackIdx - 1 + SANDBOX_TRACKS.length) % SANDBOX_TRACKS.length;
    startPlayback(prevIdx);
  };

  const handleNext = () => {
    const nextIdx = (activeTrackIdx + 1) % SANDBOX_TRACKS.length;
    startPlayback(nextIdx);
  };

  const handleSeek = useCallback((pct) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setProgress(clamped);
    const dur = duration || activeTrack.duration;
    setCurrentTime((clamped / 100) * dur);
    audioManager.seek(clamped);
  }, [duration, activeTrack.duration]);

  const handleInstantShuffle = () => {
    const candidates = SANDBOX_TRACKS.map((_, i) => i).filter((i) => i !== activeTrackIdx);
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    startPlayback(pick);
  };

  const toggleLike = (id) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="landing-section remapped-home-section" id="remapped-home">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Live Interactive Player</div>
          <h2 className="section-title font-editorial">Test the real Dropify engine live.</h2>
          <p className="section-subtitle">
            Stream 4 real curated tracks right inside this Smoked Titanium & Liquid Glass stageâ€”drag the 360Â° HD dial, read synced LRCLIB lyrics, or switch tracks below.
          </p>
        </div>

        <div className="remapped-stage-container liquid-glass">
          <div className="remapped-header-bar">
            <div className="remapped-badge-row">
              <span className="live-pulse-dot" />
              <span className="remapped-badge-title">DROPIFY REAL AUDIO TESTBENCH â€¢ V3.7.0</span>
            </div>
            <div className="remapped-version-pill">
              <span>{isBuffering ? 'Connecting Stream...' : isPlaying ? `Playing â€¢ ${activeTrack.title}` : '4 Verified Live Tracks Ready'}</span>
            </div>
          </div>

          <div className="remapped-columns-grid">
            {/* Left Column: Quick Bento + Curated Artists + 4-Song Heavy Rotation */}
            <div className="remapped-col-left">
              <div className="bento-col-header">
                <div className="bento-col-tag">ATELIER HOME WORKSPACE</div>
                <h3 className="bento-col-title font-editorial">Pick a track to stream live</h3>
                <p className="bento-col-desc">
                  Press any track below or hit Instant Shuffle to hear Dropifyâ€™s live audio & synced lyrics pipeline:
                </p>
              </div>

              <div className="bento-stations-grid">
                <button
                  type="button"
                  className="bento-station-card liquid-glass"
                  onClick={handleInstantShuffle}
                >
                  <div className="bento-icon-box bento-icon-slate">
                    <Shuffle size={17} />
                  </div>
                  <div className="bento-station-info">
                    <span className="bento-station-name font-editorial">Instant Shuffle</span>
                    <span className="bento-station-meta">Play Random Track</span>
                  </div>
                </button>

                {onLaunchWebPlayer ? (
                  <button
                    type="button"
                    className="bento-station-card liquid-glass"
                    onClick={() => {
                      try { audioManager.pause(); } catch (_) {}
                      onLaunchWebPlayer();
                    }}
                  >
                    <div className="bento-icon-box bento-icon-green">
                      <ArrowUpRight size={18} />
                    </div>
                    <div className="bento-station-info">
                      <span className="bento-station-name font-editorial">Full Web Player</span>
                      <span className="bento-station-meta">Open Library & EQ</span>
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="bento-station-card liquid-glass"
                    onClick={() => setPreviewMode((m) => (m === 'dial' ? 'lyrics' : 'dial'))}
                  >
                    <div className="bento-icon-box bento-icon-green">
                      <ListMusic size={17} />
                    </div>
                    <div className="bento-station-info">
                      <span className="bento-station-name font-editorial">Synced Lyrics</span>
                      <span className="bento-station-meta">LRCLIB Engine</span>
                    </div>
                  </button>
                )}
              </div>

              {/* Quick Artist Filter Row */}
              <div className="spotlight-artists-container">
                <div className="spotlight-artists-header">
                  <span className="spotlight-title font-editorial">Featured Artists</span>
                  <span className="spotlight-sub">LIVE QUEUE</span>
                </div>

                <div className="spotlight-artists-scroll">
                  {SANDBOX_ARTISTS.map((art) => (
                    <button
                      type="button"
                      key={art.name}
                      className={`spotlight-artist-pill liquid-glass ${activeTrackIdx === art.trackIdx ? 'active' : ''}`}
                      onClick={() => startPlayback(art.trackIdx)}
                    >
                      <span className="artist-dot-ring" style={{ background: art.accent }} />
                      <span className="artist-pill-name">{art.name}</span>
                      {art.verified && <Check size={12} color="#22C55E" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Real 4-Song Heavy Rotation Playlist */}
              <div className="heavy-rotation-card liquid-glass">
                <div className="shelf-header">
                  <span className="shelf-title font-editorial">Test Playlist (Real Streams)</span>
                  <span className="shelf-metric">4 TRACKS</span>
                </div>

                <div className="shelf-track-list">
                  {SANDBOX_TRACKS.map((t, idx) => {
                    const isCurrent = idx === activeTrackIdx;
                    const isLiked = Boolean(likedIds[t.id]);
                    return (
                      <div
                        key={t.id}
                        className={`shelf-track-row ${isCurrent ? 'active' : ''}`}
                        onClick={() => {
                          if (isCurrent) handleTogglePlay();
                          else startPlayback(idx);
                        }}
                      >
                        <span className="shelf-rank-num">{t.rank}</span>
                        <img
                          src={t.thumbnail}
                          alt={t.title}
                          className="sandbox-row-thumb"
                        />
                        <div className="shelf-track-info">
                          <span className="shelf-track-title font-editorial">{t.title}</span>
                          <span className="shelf-track-artist">{t.artist}</span>
                        </div>
                        <button
                          type="button"
                          className="shelf-like-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLike(t.id);
                          }}
                          aria-label={`Favorite ${t.title}`}
                        >
                          <Heart
                            size={15}
                            color={isLiked ? '#FF5A5F' : 'currentColor'}
                            fill={isLiked ? '#FF5A5F' : 'none'}
                          />
                        </button>
                        <span className="shelf-track-time">{t.durationFormatted}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Genuine Interactive 360Â° Dial & Synced Lyrics Player */}
            <div className="remapped-col-right">
              <div className="optical-player-stage">
                <div
                  className="optical-player-bg"
                  style={{ backgroundImage: `url(${activeTrack.thumbnailHigh})` }}
                  aria-hidden="true"
                />
                <div className="optical-player-scrim" aria-hidden="true" />

                {/* Top Segmented Liquid Capsule */}
                <div className="optical-player-top">
                  <div className="optical-mode-capsule liquid-glass with-refraction">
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

                  <div className="optical-live-pill liquid-glass with-refraction">
                    <span className="live-pulse-dot" />
                    <span>{isBuffering ? 'LOADING...' : isPlaying ? 'STREAMING LIVE' : 'READY TO PLAY'}</span>
                  </div>
                </div>

                {/* Center Stage: Genuine 360Â° Rotary Dial OR Live LRCLIB Synced Lyrics */}
                {previewMode === 'dial' ? (
                  <div className="optical-dial-stage">
                    <RotaryDial
                      progress={progress}
                      onSeek={handleSeek}
                      albumArt={activeTrack.thumbnailHigh}
                      title={activeTrack.title}
                      isPlaying={isPlaying}
                      size={236}
                    />
                  </div>
                ) : (
                  <div className="optical-lyrics-stage" ref={lyricsBoxRef}>
                    <div className="optical-lyric-provider">
                      â— {lyricsData.provider}
                    </div>
                    {lyricsLoading ? (
                      <p className="optical-lyric-dim">Loading synced lyrics...</p>
                    ) : lyricsData.lines.length > 0 ? (
                      lyricsData.lines.map((line, i) => {
                        const isLineActive = i === activeLyricIndex;
                        return (
                          <p
                            key={i}
                            className={`sandbox-lyric-${i} ${isLineActive ? 'optical-lyric-active font-editorial' : 'optical-lyric-dim'}`}
                            onClick={() => {
                              const dur = duration || activeTrack.duration;
                              if (dur > 0) handleSeek((line.time / dur) * 100);
                            }}
                          >
                            {line.text}
                          </p>
                        );
                      })
                    ) : (
                      <p className="optical-lyric-dim" style={{ whiteSpace: 'pre-line' }}>
                        {lyricsData.plain || 'Lyrics unavailable for this track.'}
                      </p>
                    )}
                  </div>
                )}

                {/* Bottom Player Dock (Smoked Glass + Isolated Droplet Transport Buttons) */}
                <div className="optical-player-bottom liquid-glass with-refraction">
                  <div className="optical-track-meta">
                    <div style={{ minWidth: 0 }}>
                      <h4 className="optical-track-title font-editorial">{activeTrack.title}</h4>
                      <p className="optical-track-artist">{activeTrack.artist}</p>
                    </div>
                    <button
                      type="button"
                      className="liquid-btn-droplet optical-mini-droplet"
                      onClick={() => toggleLike(activeTrack.id)}
                      aria-label="Toggle favorite"
                    >
                      <Heart
                        size={15}
                        color={likedIds[activeTrack.id] ? '#FF5A5F' : 'currentColor'}
                        fill={likedIds[activeTrack.id] ? '#FF5A5F' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Interactive Seekbar */}
                  <div
                    className="optical-seekbar-track"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      handleSeek(((e.clientX - rect.left) / rect.width) * 100);
                    }}
                    title="Click to seek"
                  >
                    <div className="optical-seekbar-rail">
                      <div className="optical-seekbar-fill" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <div className="optical-seekbar-times">
                    <span>{formatSeconds(currentTime)}</span>
                    <span>{formatSeconds(duration)}</span>
                  </div>

                  {/* Isolated Liquid Droplet Transport Buttons */}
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
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isBuffering ? (
                        <Loader2 size={24} className="spin-icon" />
                      ) : isPlaying ? (
                        <Pause size={24} fill="currentColor" />
                      ) : (
                        <Play size={24} fill="currentColor" style={{ marginLeft: '2px' }} />
                      )}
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
