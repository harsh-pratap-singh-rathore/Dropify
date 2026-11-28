import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Sliders,
  AlignLeft,
  Disc,
  Sparkles,
  Search,
  Plus,
  Minus,
  Dna,
  Gauge,
  Moon,
  Share2,
  Download,
  Check,
  ListMusic,
  Copy,
  Languages,
  Loader2
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';
import AmbientGlowCanvas from './AmbientGlowCanvas';
import RotaryDial from './RotaryDial';

function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function FullscreenPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    progress,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    lyricsData,
    setLyricsData,
    activeLyricIndex,
    isLoadingLyrics,
    setIsLoadingLyrics,
    lyricsOffset,
    setLyricsOffset,
    isFullscreenPlayerOpen,
    setIsFullscreenPlayerOpen,
    setIsEqOpen,
    fetchDna,
    setIsSpeedModalOpen,
    sleepTimer,
    setIsSleepTimerModalOpen,
    openShareModal,
    downloadSong,
    downloadedSongs,
    isDownloadingMap,
    queue,
    setIsQueueOpen,
    rotaryDialEnabled,
    setRotaryDialEnabled,
    audioManager
  } = usePlayer();

  const [activeTab, setActiveTab] = useState('lyrics'); // 'lyrics' or 'visualizer'
  const [manualQuery, setManualQuery] = useState('');
  const [showManualSearch, setShowManualSearch] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);
  const [isRomanized, setIsRomanized] = useState(false);
  const canvasRef = useRef(null);
  const lyricsContainerRef = useRef(null);

  // Copy lyrics handler with feedback
  const handleCopyLyrics = () => {
    if (!lyricsData) return;
    let text = '';
    if (lyricsData.lines && lyricsData.lines.length > 0) {
      text = lyricsData.lines.map((l) => l.text).join('\n');
    } else if (lyricsData.plain) {
      text = lyricsData.plain;
    }
    if (text) {
      const copyPayload = `${currentSong?.title || 'Unknown'} - ${currentSong?.artist || 'Unknown'}\n\n${text}\n\nSynced by Dropify Audio Engine`;
      navigator.clipboard.writeText(copyPayload).then(() => {
        setCopiedLyrics(true);
        setTimeout(() => setCopiedLyrics(false), 2200);
      }).catch(() => {});
    }
  };

  // Automatically reset manual search query whenever track changes
  useEffect(() => {
    if (currentSong?.id) {
      setManualQuery('');
      setShowManualSearch(false);
    }
  }, [currentSong?.id]);

  // Auto-scroll active lyric line into view smoothly
  useEffect(() => {
    if (activeLyricIndex >= 0 && lyricsContainerRef.current) {
      const activeEl = lyricsContainerRef.current.querySelector(`.lyric-line-${activeLyricIndex}`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [activeLyricIndex]);

  // Manual Lyrics Search Handler
  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim() || !currentSong) return;

    setIsLoadingLyrics(true);
    fetch(apiUrl(`/api/lyrics/${currentSong.id}?title=${encodeURIComponent(manualQuery.trim())}&artist=&duration=${currentSong.duration || ''}`))
      .then((res) => res.json())
      .then((data) => {
        setLyricsData(data);
        setIsLoadingLyrics(false);
        setShowManualSearch(false);
      })
      .catch(() => {
        setIsLoadingLyrics(false);
      });
  };

  // Real-time Visualizer Canvas Loop with Charcoal Oscillogram
  useEffect(() => {
    if (!isFullscreenPlayerOpen || activeTab !== 'visualizer') return;

    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = 64;
    const dataArray = new Uint8Array(bufferLength);
    const peakArray = new Float32Array(bufferLength);
    let frameCount = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      frameCount++;

      try {
        if (audioManager && typeof audioManager.getFrequencyData === 'function') {
          audioManager.getFrequencyData(dataArray);
        }
      } catch (err) {
        // Graceful fallback during audio context initialization
      }

      let totalEnergy = 0;
      for (let i = 0; i < bufferLength; i++) {
        totalEnergy += dataArray[i];
      }
      const isSimulated = !isPlaying || totalEnergy < 20;

      const W = canvas.width;
      const H = canvas.height;

      // 1. Atelier Smoked Titanium Base Fill
      ctx.fillStyle = '#0B0B0D';
      ctx.fillRect(0, 0, W, H);

      // 2. Subtle Atelier Grid Lines
      ctx.strokeStyle = 'rgba(207, 212, 234, 0.05)';
      ctx.lineWidth = 1;
      for (let gy = 0; gy < H; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
      for (let gx = 0; gx < W; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }

      // 3. Central Baseline Axis
      ctx.strokeStyle = 'rgba(207, 212, 234, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, H - 10);
      ctx.lineTo(W, H - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      const barWidth = Math.max(4, W / bufferLength);
      const usableBars = Math.min(bufferLength, Math.floor(W / barWidth));

      for (let i = 0; i < usableBars; i++) {
        let barHeight;
        if (isSimulated) {
          // Ambient organic harmonic wave
          const curTime = (audioManager && typeof audioManager.getCurrentTime === 'function') ? audioManager.getCurrentTime() : 0;
          const t = (curTime * 3.5) + (frameCount * 0.035);
          const s1 = Math.sin(t + i * 0.22);
          const s2 = Math.cos(t * 0.65 + i * 0.12);
          const wave = (s1 * 0.45 + s2 * 0.35 + 0.8) / 1.6;
          const decay = Math.sin((i / usableBars) * Math.PI);
          barHeight = isPlaying
            ? Math.max(12, wave * (H * 0.75) * (0.4 + decay * 0.6))
            : 8 + Math.sin(frameCount * 0.05 + i * 0.3) * 5;
        } else {
          const raw = dataArray[i] / 255;
          barHeight = Math.max(6, raw * (H * 0.82));
        }

        // Peak decay physics
        if (barHeight > peakArray[i]) {
          peakArray[i] = barHeight;
        } else {
          peakArray[i] = Math.max(0, peakArray[i] - 1.8);
        }

        const rx = i * barWidth + 2;
        const ry = (H - 12) - barHeight;
        const rw = Math.max(2, barWidth - 4);
        const rh = Math.max(4, barHeight);

        // Atelier Silver Lavender & Ice Blue Spectrum Gradient
        const barGrad = ctx.createLinearGradient(0, ry, 0, ry + rh);
        barGrad.addColorStop(0, '#F2F4F8');   // Ice White Top
        barGrad.addColorStop(0.4, '#CFD4EA'); // Silver Lavender
        barGrad.addColorStop(0.85, '#52A9FF'); // Atelier Ice Blue
        barGrad.addColorStop(1, '#18191F');    // Smoked Slate Base

        ctx.fillStyle = barGrad;
        ctx.fillRect(rx, ry, rw, rh);

        // Specular Cap
        const peakY = (H - 12) - peakArray[i] - 3;
        if (peakY < ry) {
          ctx.fillStyle = '#CFD4EA';
          ctx.fillRect(rx, Math.max(4, peakY), rw, 2);
        }
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isFullscreenPlayerOpen, activeTab, audioManager, isPlaying]);

  if (!isFullscreenPlayerOpen || !currentSong) return null;

  const albumArt = currentSong.thumbnailHigh || currentSong.thumbnail || (currentSong.id ? `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg` : '');

  return (
    <div className={`fullscreen-overlay ${activeTab === 'ambient' ? 'ambient-glow-theme' : ''}`}>
      {/* Atelier 3.0 Blurred Album-Art Wallpaper */}
      {albumArt && (
        <div
          style={{
            position: 'absolute',
            inset: '-40px',
            backgroundImage: `url(${albumArt})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(54px) saturate(150%) brightness(0.45)',
            opacity: activeTab === 'ambient' ? 0.35 : 0.65,
            pointerEvents: 'none',
            zIndex: 0,
            transition: 'background-image 0.6s ease, opacity 0.5s ease'
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 40%, rgba(11,11,13,0.45) 0%, rgba(11,11,13,0.88) 100%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      {/* 6 Harmonic Orbital Ambient Glow Canvas (Echo Music AmbientGlowBackground) */}
      <AmbientGlowCanvas
        albumArt={albumArt}
        trackSeed={`${currentSong.id || ''}-${currentSong.title || ''}-${currentSong.artist || ''}`}
        isPlaying={isPlaying}
        audioManager={audioManager}
        style={{
          opacity: activeTab === 'ambient' ? 1.0 : 0.16,
          transition: 'opacity 0.6s ease'
        }}
      />

      {/* Header with Sketchbook Binder Tabs */}
      <div className="fullscreen-header">
        <button className="btn-icon" onClick={() => setIsFullscreenPlayerOpen(false)} aria-label="Close Journal">
          <ChevronDown size={22} />
        </button>

        <div className="fullscreen-tab-pills">
          <button
            className={`glass-pill ${activeTab === 'lyrics' ? 'active' : ''}`}
            onClick={() => setActiveTab('lyrics')}
          >
            <AlignLeft size={16} />
            <span>Songwriter Lyrics</span>
          </button>
          <button
            className={`glass-pill ${activeTab === 'visualizer' ? 'active' : ''}`}
            onClick={() => setActiveTab('visualizer')}
          >
            <Disc size={16} />
            <span>Charcoal Visualizer</span>
          </button>
          <button
            className={`glass-pill ${activeTab === 'ambient' ? 'active' : ''}`}
            onClick={() => setActiveTab('ambient')}
          >
            <Sparkles size={16} />
            <span>Ambient Glow</span>
          </button>
        </div>

        <div className="fullscreen-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className="btn-icon"
            onClick={() => fetchDna(currentSong)}
            title="Song DNA (Meaning, Genius & Wikipedia Backstory)"
          >
            <Dna size={18} />
          </button>
          <button
            className="btn-icon"
            onClick={() => setIsSpeedModalOpen(true)}
            title="Playback Speed & Analog Varispeed"
          >
            <Gauge size={18} />
          </button>
          <button
            className={`btn-icon ${sleepTimer?.active ? 'active-timer-btn' : ''}`}
            onClick={() => setIsSleepTimerModalOpen(true)}
            title={sleepTimer?.active ? `Sleep Timer: ${Math.ceil((sleepTimer.remainingSeconds || 0) / 60)}m left` : "Sleep Timer (Fade out & pause)"}
            style={sleepTimer?.active ? { color: '#ef4444', borderColor: '#ef4444' } : undefined}
          >
            <Moon size={18} />
          </button>
          <button
            className="btn-icon"
            onClick={() => openShareModal(currentSong)}
            title="Universal Song.link / Odesli Share"
          >
            <Share2 size={18} />
          </button>
          <button
            className="btn-icon"
            onClick={() => downloadSong(currentSong)}
            title={
              downloadedSongs.some((s) => s.id === currentSong?.id)
                ? 'Downloaded for Offline Playback'
                : isDownloadingMap[currentSong?.id]
                ? 'Downloading Audio Stream...'
                : 'Download for Offline Playback'
            }
          >
            {isDownloadingMap[currentSong?.id] ? (
              <Loader2 size={18} className="spin-slow" />
            ) : downloadedSongs.some((s) => s.id === currentSong?.id) ? (
              <Check size={18} color="#22c55e" />
            ) : (
              <Download size={18} />
            )}
          </button>
          <button
            className="btn-icon"
            onClick={() => setIsQueueOpen(true)}
            title="Up Next Queue"
            style={{ position: 'relative' }}
          >
            <ListMusic size={18} />
            {queue?.length > 0 && (
              <span className="queue-badge-counter">{queue.length}</span>
            )}
          </button>
          <button className="btn-icon" onClick={() => setIsEqOpen(true)} title="10-Band Parametric Equalizer">
            <Sliders size={18} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className={`fullscreen-body ${
        activeTab === 'lyrics'
          ? 'lyrics-mode-active'
          : activeTab === 'visualizer'
          ? 'visualizer-mode-active'
          : 'ambient-mode-active'
      }`}>
        {/* Mobile Left Boxy Artwork Card (Visible on mobile during lyrics mode) */}
        {activeTab === 'lyrics' && (
          <div className="fullscreen-mobile-artwork-col mobile-only">
            <div className="sketch-card mobile-boxy-card">
              <div className="washi-tape-top" />
              <div className="mobile-boxy-thumb-wrap">
                <img src={albumArt} alt={currentSong.title} className="mobile-boxy-thumb" />
              </div>
              <div className="mobile-boxy-meta">
                <h3 className="sketch-font-title mobile-boxy-title" title={currentSong.title}>
                  {currentSong.title}
                </h3>
                <p className="sketch-font-hand mobile-boxy-artist" title={currentSong.artist}>
                  {currentSong.artist}
                </p>
                <div className="mobile-boxy-badges">
                  <span className="gain-badge-compact">320k</span>
                  <span className="gain-badge-compact">DSP</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Left: Atelier 3.0 360° Rotary Dial OR Hero Studio Cover Presentation */}
        <div className={`fullscreen-artwork-col ${activeTab === 'lyrics' ? 'mobile-hidden' : ''}`} style={{ position: 'relative', zIndex: 2 }}>
          {rotaryDialEnabled ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <RotaryDial
                progress={progress}
                onSeek={seekTo}
                albumArt={albumArt}
                title={currentSong.title}
                isPlaying={isPlaying}
                size={290}
              />
              <button
                type="button"
                className="sketch-btn"
                onClick={() => setRotaryDialEnabled(false)}
                style={{ fontSize: '0.74rem', padding: '4px 12px', opacity: 0.8 }}
              >
                Switch to Square Cover
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <div className="fullscreen-hero-art-wrapper">
                {/* Ambient back reflection glow */}
                <div
                  className="fullscreen-art-back-glow"
                  style={{ backgroundImage: `url(${albumArt})` }}
                />
                <img
                  src={albumArt}
                  alt={currentSong.title}
                  className="fullscreen-hero-art-img"
                />
              </div>
              <button
                type="button"
                className="sketch-btn"
                onClick={() => setRotaryDialEnabled(true)}
                style={{ fontSize: '0.74rem', padding: '4px 12px', opacity: 0.8 }}
              >
                Switch to 360° Rotary Dial
              </button>
            </div>
          )}

          <div className="fullscreen-hero-meta">
            <h2 className="fullscreen-hero-title" title={currentSong.title}>
              {currentSong.title}
            </h2>
            <div className="fullscreen-hero-artist" title={currentSong.artist}>
              {currentSong.artist}
            </div>
          </div>
        </div>

        {/* Right: Songwriter Journal Lined Paper Lyrics OR Charcoal Visualizer */}
        <div className={`fullscreen-content-col ${activeTab === 'lyrics' ? 'lyrics-expanded' : ''}`}>
          {activeTab === 'lyrics' ? (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
              {/* Lyrics Provider & Timing Offset Controls */}
              <div className="lyrics-sync-bar">
                <div className="lyrics-sync-meta sketch-font-mono">
                  <Sparkles size={13} />
                  <span>{lyricsData.synced ? 'SYNC' : 'PLAIN'} • {lyricsData.provider || 'Lyrics Engine'}</span>
                </div>

                {lyricsData.synced && (
                  <div className="lyrics-nudge-group">
                    <button
                      className="sketch-btn nudge-btn"
                      onClick={() => setLyricsOffset((prev) => +(prev - 0.5).toFixed(1))}
                      title="Nudge back 0.5s"
                      aria-label="Nudge lyrics back 0.5s"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="nudge-val sketch-font-mono">
                      {lyricsOffset >= 0 ? `+${lyricsOffset}s` : `${lyricsOffset}s`}
                    </span>
                    <button
                      className="sketch-btn nudge-btn"
                      onClick={() => setLyricsOffset((prev) => +(prev + 0.5).toFixed(1))}
                      title="Nudge forward 0.5s"
                      aria-label="Nudge lyrics forward 0.5s"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      className="sketch-btn nudge-line-btn"
                      onClick={() => setLyricsOffset((prev) => +(prev - 2.5).toFixed(1))}
                      title="Shift back 1 line (-2.5s)"
                    >
                      -1L
                    </button>
                    <button
                      className="sketch-btn nudge-line-btn"
                      onClick={() => setLyricsOffset((prev) => +(prev + 2.5).toFixed(1))}
                      title="Shift forward 1 line (+2.5s)"
                    >
                      +1L
                    </button>
                  </div>
                )}

                <button
                  className="sketch-btn"
                  style={{ gap: '5px', padding: '4px 10px', fontSize: '0.8rem' }}
                  onClick={handleCopyLyrics}
                  title="Copy lyrics to clipboard"
                  type="button"
                >
                  {copiedLyrics ? <Check size={13} color="#22c55e" /> : <Copy size={13} />}
                  <span>{copiedLyrics ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  className={`sketch-btn ${isRomanized ? 'sketch-btn-primary' : ''}`}
                  style={{ gap: '5px', padding: '4px 10px', fontSize: '0.8rem' }}
                  onClick={() => setIsRomanized(!isRomanized)}
                  title="Romanize Lyrics (Echo Music Transliteration)"
                  type="button"
                >
                  <Languages size={13} />
                  <span>{isRomanized ? 'Latin' : 'Romanize'}</span>
                </button>

                <button
                  className="sketch-btn lyrics-search-trigger-btn"
                  onClick={() => setShowManualSearch(!showManualSearch)}
                  aria-label="Search Lyrics"
                >
                  <Search size={14} />
                  <span>Search</span>
                </button>
              </div>

              {/* Manual Search Form */}
              {showManualSearch && (
                <form onSubmit={handleManualSearch} style={{ display: 'flex', gap: '8px', padding: '12px 0' }}>
                  <input
                    type="text"
                    placeholder="Search lyric syllables for this track..."
                    value={manualQuery}
                    onChange={(e) => setManualQuery(e.target.value)}
                    style={{ flex: 1, padding: '6px 14px', background: 'var(--paper-card-subtle)', border: '1.5px solid var(--paper-border)', borderRadius: 'var(--sketch-radius-pill)', outline: 'none', fontFamily: 'var(--font-hand)', fontSize: '1.05rem' }}
                  />
                  <button type="submit" className="sketch-btn sketch-btn-primary" style={{ padding: '4px 14px' }}>
                    Match
                  </button>
                </form>
              )}

              {isLoadingLyrics ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', fontFamily: 'var(--font-hand)', fontSize: '1.3rem' }}>
                  <div className="animate-sketch-wobble" style={{ display: 'inline-block', padding: '8px 24px', background: 'var(--highlighter-yellow)', border: '2px solid var(--paper-border)', borderRadius: 'var(--sketch-radius-pill)' }}>
                    Penciling synchronized syllables into notebook...
                  </div>
                </div>
              ) : lyricsData.lines && lyricsData.lines.length > 0 ? (
                <div className="lyrics-scroll-container" ref={lyricsContainerRef}>
                  {lyricsData.lines.map((line, idx) => {
                    const isActive = idx === activeLyricIndex;
                    return (
                      <div
                        key={idx}
                        className={`lyric-line lyric-line-${idx} ${isActive ? 'active' : ''}`}
                        onClick={() => line.time !== undefined && duration > 0 && seekTo((Math.max(0, line.time - lyricsOffset) / duration) * 100)}
                        title="Click to jump to this line"
                      >
                        {isRomanized && line.romanized ? line.romanized : line.text}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="fullscreen-lyrics-empty">
                  <div className="lyrics-empty-glow-icon">
                    <AlignLeft size={36} color="rgba(255, 255, 255, 0.4)" />
                  </div>
                  <p className="lyrics-empty-text">
                    {lyricsData.plain || 'Immerse in the sound — Instrumental or unreleased lyrics.'}
                  </p>
                  <button
                    className="lyrics-subtle-search-btn"
                    onClick={() => {
                      const cleanHint = lyricsData?.cleanTitle || currentSong.title.replace(/[([|].*?[)\]]/g, '').trim();
                      setManualQuery(cleanHint);
                      setShowManualSearch(true);
                    }}
                  >
                    <Search size={14} />
                    <span>Search lyrics catalog</span>
                  </button>
                </div>
              )}
            </div>
          ) : activeTab === 'visualizer' ? (
            <div className="visualizer-canvas-container">
              <div style={{ alignSelf: 'flex-start', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                <Sparkles size={14} />
                <span>64-BAND CHARCOAL AUDIO OSCILLOGRAM</span>
              </div>
              <canvas ref={canvasRef} width={620} height={280} />
            </div>
          ) : (
            <div className="ambient-mode-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative' }}>
              <div className="sketch-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1.5px solid rgba(255, 255, 255, 0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
                    <Sparkles size={15} color="#ff3366" />
                    <span>6 HARMONIC ORBITAL AMBIENT GLOW</span>
                  </div>
                  <span className="gain-badge">Echo Music Aura</span>
                </div>

                <div className="lyrics-scroll-container" ref={lyricsContainerRef} style={{ padding: '24px 8px' }}>
                  {lyricsData.lines && lyricsData.lines.length > 0 ? (
                    lyricsData.lines.map((line, idx) => {
                      const isActive = idx === activeLyricIndex;
                      return (
                        <div
                          key={idx}
                          className={`lyric-line lyric-line-${idx} ${isActive ? 'active' : ''}`}
                          style={{
                            fontSize: isActive ? '1.55rem' : '1.2rem',
                            fontWeight: isActive ? 700 : 400,
                            color: isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.5)',
                            textShadow: isActive ? '0 0 16px rgba(255, 255, 255, 0.7)' : 'none',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer'
                          }}
                          onClick={() => line.time !== undefined && duration > 0 && seekTo((Math.max(0, line.time - lyricsOffset) / duration) * 100)}
                          title="Click to jump to this line"
                        >
                          {isRomanized && line.romanized ? line.romanized : line.text}
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ textAlign: 'center', margin: 'auto', padding: '30px' }}>
                      <p className="sketch-font-title" style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#ffffff' }}>
                        {currentSong.title}
                      </p>
                      <p className="sketch-font-hand" style={{ fontSize: '1.2rem', color: 'rgba(255, 255, 255, 0.75)' }}>
                        {currentSong.artist}
                      </p>
                      <p className="sketch-font-mono" style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.5)', marginTop: '16px' }}>
                        6 Harmonic Orbital Frequencies • Dynamic Album Palette
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls Deck */}
      <div className="fullscreen-bottom-deck">
        <div className="seek-bar-container" style={{ maxWidth: '800px' }}>
          <span className="time-text sketch-font-mono">{formatSeconds(currentTime)}</span>
          <div className="comet-seek-wrap">
            <div className="comet-seek-track">
              <div className="comet-seek-fill" style={{ width: `${Math.max(0, Math.min(100, progress || 0))}%` }}>
                <span className="comet-seek-tip" />
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={progress || 0}
              onChange={(e) => seekTo(parseFloat(e.target.value))}
              className="seek-slider"
            />
          </div>
          <span className="time-text sketch-font-mono">{formatSeconds(duration)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
          <button className="liquid-btn-droplet" style={{ width: '48px', height: '48px' }} onClick={playPrevious} aria-label="Previous">
            <SkipBack size={22} />
          </button>
          <button className="liquid-btn-droplet play-btn-hero" style={{ width: '64px', height: '64px' }} onClick={togglePlayPause} aria-label="Play/Pause">
            {isPlaying ? <Pause size={26} color="#ffffff" fill="#ffffff" /> : <Play size={26} fill="#ffffff" color="#ffffff" style={{ marginLeft: '3px' }} />}
          </button>
          <button className="liquid-btn-droplet" style={{ width: '48px', height: '48px' }} onClick={() => playNext(true)} aria-label="Next">
            <SkipForward size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
