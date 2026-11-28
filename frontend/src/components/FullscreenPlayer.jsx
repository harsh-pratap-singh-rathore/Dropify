import React, { useState, useEffect, useRef } from 'react';
import {
  CaretDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  RepeatOnce,
  Heart,
  SlidersHorizontal,
  TextAlignLeft,
  Waveform,
  Disc,
  VideoCamera,
  Image as ImageIcon,
  MagnifyingGlass,
  Plus,
  Minus,
  Dna,
  Gauge,
  Moon,
  ShareNetwork,
  DownloadSimple,
  Check,
  Queue,
  Copy,
  Translate
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';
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
    audioQuality,
    audioManager,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat,
    toggleLike,
    likedSongIds,
    isQueueOpen,
    setIsQueueOpen
  } = usePlayer();

  // 4 Modes matching Screenshots 1 & 2: 'art' | 'dial' | 'video' | 'lyrics'
  const [activeMode, setActiveMode] = useState('dial');
  const [manualQuery, setManualQuery] = useState('');
  const [showManualSearch, setShowManualSearch] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);
  const [isRomanized, setIsRomanized] = useState(false);
  const canvasRef = useRef(null);
  const lyricsContainerRef = useRef(null);

  useEffect(() => {
    if (currentSong?.id) {
      setManualQuery('');
      setShowManualSearch(false);
    }
  }, [currentSong?.id]);

  useEffect(() => {
    if (activeLyricIndex >= 0 && lyricsContainerRef.current) {
      const el = lyricsContainerRef.current.querySelector(`.lyric-line-${activeLyricIndex}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIndex]);

  // Spectrum Visualizer
  useEffect(() => {
    if (!isFullscreenPlayerOpen || activeMode !== 'video') return;
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = 56;
    const dataArray = new Uint8Array(bufferLength);
    const peakArray = new Float32Array(bufferLength);
    let frame = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      frame++;

      try {
        if (audioManager?.getFrequencyData) audioManager.getFrequencyData(dataArray);
      } catch (_) {}

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
      const isSimulated = !isPlaying || sum < 15;

      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = '#090A0F';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let y = 40; y < H; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      const barW = Math.max(5, Math.floor(W / bufferLength));
      for (let i = 0; i < bufferLength; i++) {
        let barH;
        if (isSimulated) {
          const wave = (Math.sin(frame * 0.04 + i * 0.25) + Math.cos(frame * 0.025 + i * 0.14) + 2) / 4;
          barH = isPlaying ? Math.max(8, wave * (H * 0.65)) : 4;
        } else {
          barH = Math.max(4, (dataArray[i] / 255) * (H * 0.8));
        }

        if (barH > peakArray[i]) peakArray[i] = barH;
        else peakArray[i] = Math.max(0, peakArray[i] - 1.5);

        const rx = i * barW + 2;
        const ry = H - 16 - barH;
        const rw = Math.max(2, barW - 4);

        ctx.fillStyle = '#FF2D55';
        ctx.fillRect(rx, ry, rw, barH);

        const peakY = H - 16 - peakArray[i] - 4;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx, Math.max(4, peakY), rw, 2);
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isFullscreenPlayerOpen, activeMode, audioManager, isPlaying]);

  if (!isFullscreenPlayerOpen || !currentSong) return null;

  const albumArt = currentSong.thumbnailHigh || currentSong.thumbnail || `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg`;
  const isDownloaded = downloadedSongs.some((s) => s.id === currentSong?.id);
  const isLiked = likedSongIds?.has(currentSong?.id);

  const handleCopyLyrics = () => {
    const text = lyricsData?.lines?.length > 0
      ? lyricsData.lines.map((l) => l.text).join('\n')
      : lyricsData?.plain || '';
    if (!text) return;
    navigator.clipboard.writeText(`${currentSong.title} — ${currentSong.artist}\n\n${text}`).then(() => {
      setCopiedLyrics(true);
      setTimeout(() => setCopiedLyrics(false), 2000);
    }).catch(() => {});
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    setIsLoadingLyrics(true);
    fetch(apiUrl(`/api/lyrics/${currentSong.id}?title=${encodeURIComponent(manualQuery.trim())}&artist=&duration=${currentSong.duration || ''}`))
      .then((res) => res.json())
      .then((data) => {
        setLyricsData(data);
        setIsLoadingLyrics(false);
        setShowManualSearch(false);
      })
      .catch(() => setIsLoadingLyrics(false));
  };

  return (
    <div className="studio-fullscreen liquid-fullscreen-root">
      <div className="fullscreen-backdrop-art" style={{ backgroundImage: `url(${albumArt})` }} />
      <div className="fullscreen-dark-scrim" />

      {/* Top Bar: Down Chevron | 4-Mode Segmented Capsule (Art, Dial, Video, Lyrics) | Menu */}
      <header className="fullscreen-header-bar">
        <button
          type="button"
          className="liquid-btn-droplet fs-header-btn"
          onClick={() => setIsFullscreenPlayerOpen(false)}
          title="Minimize Player (Esc)"
          aria-label="Minimize Player"
        >
          <CaretDown size={22} weight="bold" />
        </button>

        {/* Segmented Liquid Capsule matching Screenshot 1 & 2 */}
        <div className="fullscreen-mode-capsule liquid-glass">
          <button
            type="button"
            className={`mode-capsule-item ${activeMode === 'art' ? 'active' : ''}`}
            onClick={() => setActiveMode('art')}
          >
            <span>Art</span>
          </button>
          <button
            type="button"
            className={`mode-capsule-item ${activeMode === 'dial' ? 'active' : ''}`}
            onClick={() => setActiveMode('dial')}
          >
            <span>Dial</span>
          </button>
          <button
            type="button"
            className={`mode-capsule-item ${activeMode === 'video' ? 'active' : ''}`}
            onClick={() => setActiveMode('video')}
          >
            <span>Video</span>
          </button>
          <button
            type="button"
            className={`mode-capsule-item ${activeMode === 'lyrics' ? 'active' : ''}`}
            onClick={() => setActiveMode('lyrics')}
          >
            <span>Lyrics</span>
          </button>
        </div>

        {/* Right Action Droplets */}
        <div className="fs-header-actions">
          <button
            type="button"
            className="liquid-btn-droplet fs-header-btn"
            onClick={() => setIsEqOpen(true)}
            title="10-Band Graphic EQ"
          >
            <SlidersHorizontal size={17} />
          </button>
          <button
            type="button"
            className="liquid-btn-droplet fs-header-btn"
            onClick={() => openShareModal(currentSong)}
            title="Share Track"
          >
            <ShareNetwork size={17} />
          </button>
        </div>
      </header>

      {/* Center Dynamic Stage by Active Mode */}
      <div className="fullscreen-dynamic-stage">
        {/* MODE 1: 360° HD ROTARY DIAL (Screenshot 2) */}
        {activeMode === 'dial' && (
          <div className="stage-dial-view">
            <RotaryDial
              progress={progress}
              onSeek={seekTo}
              albumArt={albumArt}
              title={currentSong.title}
              isPlaying={isPlaying}
              size={300}
            />
            <div className="atelier-audio-live-pill liquid-glass">
              <span className="live-pulse-dot" />
              <span>ATELIER AUDIO • LIVE</span>
            </div>
          </div>
        )}

        {/* MODE 2: BOX-FREE SYNCED LYRICS (Screenshot 1) */}
        {activeMode === 'lyrics' && (
          <div className="stage-lyrics-view">
            <div className="lyrics-provider-row">
              <span className="lyrics-provider-tag">● LRCLIB (SYNCED)</span>
              <button
                type="button"
                className="lyrics-sync-btn"
                onClick={() => setShowManualSearch(!showManualSearch)}
              >
                SYNC
              </button>
            </div>

            {showManualSearch && (
              <form onSubmit={handleManualSearch} className="lyrics-match-form">
                <input
                  type="text"
                  className="studio-input"
                  placeholder="Match track lyrics..."
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                />
                <button type="submit" className="lg-btn lg-btn-sm lg-btn-crimson">Find</button>
              </form>
            )}

            {isLoadingLyrics ? (
              <div className="lyrics-loading-state">Syncing lyrics with studio clock...</div>
            ) : lyricsData.lines?.length > 0 ? (
              <div className="lyrics-lines-scroll-box" ref={lyricsContainerRef}>
                {lyricsData.lines.map((line, idx) => {
                  const isActive = idx === activeLyricIndex;
                  return (
                    <p
                      key={idx}
                      className={`boxfree-lyric-line lyric-line-${idx} ${isActive ? 'active-line font-editorial' : 'dim-line'}`}
                      onClick={() => line.time !== undefined && duration > 0 && seekTo((Math.max(0, line.time - lyricsOffset) / duration) * 100)}
                    >
                      {isRomanized && line.romanized ? line.romanized : line.text}
                    </p>
                  );
                })}
              </div>
            ) : (
              <div className="lyrics-plain-fallback">
                {lyricsData.plain || 'No synchronized lyrics found for this track.'}
              </div>
            )}
          </div>
        )}

        {/* MODE 3: ALBUM ARTSTAGE */}
        {activeMode === 'art' && (
          <div className="stage-art-view">
            <div className="fullscreen-art-disc-frame">
              <img src={albumArt} alt={currentSong.title} className="fullscreen-art-img" />
            </div>
          </div>
        )}

        {/* MODE 4: VIDEO / SPECTRUM */}
        {activeMode === 'video' && (
          <div className="stage-spectrum-view">
            <span className="spectrum-label-mono">56-BAND STUDIO SPECTRUM MONITOR</span>
            <canvas ref={canvasRef} width={640} height={260} className="spectrum-canvas" />
          </div>
        )}
      </div>

      {/* Bottom Track Meta & Transports (Matching Screenshots 1 & 2) */}
      <footer className="fullscreen-bottom-footer">
        {/* Track Title, Artist & Action Droplets */}
        <div className="fs-track-info-row">
          <div className="fs-meta-wrap">
            <h1 className="fs-track-title font-editorial">{currentSong.title}</h1>
            <div className="fs-track-artist">{currentSong.artist}</div>
          </div>

          <div className="fs-meta-actions">
            <button
              type="button"
              className="liquid-btn-droplet fs-meta-btn"
              onClick={() => setIsQueueOpen((p) => !p)}
              title="Queue Inspector"
            >
              <Queue size={18} />
            </button>

            <button
              type="button"
              className="liquid-btn-droplet fs-meta-btn"
              onClick={() => downloadSong(currentSong)}
              title="Save Offline"
            >
              {isDownloaded ? <Check size={18} color="#22C55E" /> : <DownloadSimple size={18} />}
            </button>

            <button
              type="button"
              className="liquid-btn-droplet fs-meta-btn"
              onClick={() => toggleLike(currentSong)}
              title="Favorite Track"
            >
              <Heart
                size={18}
                weight={isLiked ? 'fill' : 'regular'}
                color={isLiked ? '#FF2D55' : 'currentColor'}
              />
            </button>
          </div>
        </div>

        {/* Luminous Seekbar with Scrub Dot */}
        <div className="fs-seekbar-wrap">
          <div
            className="fs-seekbar-interactive"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              seekTo(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
            }}
          >
            <div className="fs-seekbar-bg">
              <div
                className="fs-seekbar-glow-fill"
                style={{ width: `${Math.max(0, Math.min(100, progress || 0))}%` }}
              >
                <span className="fs-seekbar-scrub-dot" />
              </div>
            </div>
          </div>

          <div className="fs-seekbar-times">
            <span>{formatSeconds(currentTime)}</span>
            <span>{formatSeconds(duration)}</span>
          </div>
        </div>

        {/* Transport Row with Heroic Play Droplet */}
        <div className="fs-transport-controls-row">
          <button
            type="button"
            className={`liquid-btn-droplet fs-transport-btn ${isShuffle ? 'active-accent' : ''}`}
            onClick={toggleShuffle}
            title="Shuffle"
          >
            <Shuffle size={19} weight={isShuffle ? 'bold' : 'regular'} />
          </button>

          <button
            type="button"
            className="liquid-btn-droplet fs-transport-btn"
            onClick={playPrevious}
            title="Previous Track"
          >
            <SkipBack size={22} weight="fill" />
          </button>

          {/* Heroic 64px Play/Pause Droplet */}
          <button
            type="button"
            className="liquid-btn-droplet play-btn-hero fs-hero-play"
            onClick={togglePlayPause}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={28} weight="fill" />
            ) : (
              <Play size={28} weight="fill" style={{ marginLeft: '3px' }} />
            )}
          </button>

          <button
            type="button"
            className="liquid-btn-droplet fs-transport-btn"
            onClick={() => playNext(true)}
            title="Next Track"
          >
            <SkipForward size={22} weight="fill" />
          </button>

          <button
            type="button"
            className={`liquid-btn-droplet fs-transport-btn ${repeatMode !== 'off' ? 'active-accent' : ''}`}
            onClick={toggleRepeat}
            title={`Repeat: ${repeatMode}`}
          >
            {repeatMode === 'one' ? <RepeatOnce size={19} weight="bold" /> : <Repeat size={19} weight={repeatMode !== 'off' ? 'bold' : 'regular'} />}
          </button>
        </div>
      </footer>
    </div>
  );
}
