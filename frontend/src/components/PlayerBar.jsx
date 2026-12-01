import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  RepeatOnce,
  Heart,
  SpeakerHigh,
  SpeakerSlash,
  Queue,
  TextAlignLeft,
  SlidersHorizontal,
  ArrowsOutSimple,
  DotsThree,
  Gauge,
  Moon,
  Dna,
  ShareNetwork,
  DownloadSimple,
  Check,
  GearSix
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function PlayerBar({ inspectorOpen, inspectorMode, onToggleInspector }) {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    progress,
    volume,
    handleVolumeChange,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    setIsFullscreenPlayerOpen,
    setIsEqOpen,
    toggleLike,
    likedSongIds,
    queue,
    playbackSpeed,
    setIsSpeedModalOpen,
    sleepTimer,
    setIsSleepTimerModalOpen,
    fetchDna,
    openShareModal,
    setIsSettingsOpen,
    downloadSong,
    downloadedSongs,
    isDownloadingMap,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat
  } = usePlayer();

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    if (showMoreMenu) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showMoreMenu]);

  if (!currentSong) {
    return (
      <footer className="studio-console studio-console-empty">
        <div className="console-left">
          <div style={{ width: '44px', height: '44px', borderRadius: '6px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }} />
          <div>
            <div className="console-title" style={{ color: 'var(--text-muted)' }}>No track selected</div>
            <div className="console-artist">Pick any song to start playback</div>
          </div>
        </div>
        <div className="console-center">
          <div className="console-transport">
            <button className="studio-icon-btn" disabled><SkipBack size={17} /></button>
            <button className="console-play-btn" disabled style={{ opacity: 0.4 }}><Play size={16} weight="fill" /></button>
            <button className="studio-icon-btn" disabled><SkipForward size={17} /></button>
          </div>
        </div>
        <div className="console-right">
          <button className="studio-icon-btn" onClick={() => setIsSettingsOpen(true)} title="Settings">
            <GearSix size={17} />
          </button>
        </div>
      </footer>
    );
  }

  const isLiked = likedSongIds.has(currentSong.id);
  const isDownloaded = downloadedSongs.some((s) => s.id === currentSong.id);
  const isDownloading = isDownloadingMap[currentSong.id];
  const albumArt = currentSong.thumbnailHigh || currentSong.thumbnail || `https://i.ytimg.com/vi/${currentSong.id}/mqdefault.jpg`;

  return (
    <>
      {/* 1. MOBILE FLOATING MINI-PLAYER CAPSULE (Matching Screenshot 3) */}
      <div className="mobile-mini-player-capsule liquid-glass with-refraction" onClick={() => setIsFullscreenPlayerOpen(true)}>
        <div className="mini-player-thumb-wrap">
          <img src={albumArt} alt={currentSong.title} className="mini-player-thumb" />
          <div className="mini-player-halo" />
        </div>

        <div className="mini-player-meta">
          <span className="mini-player-title font-editorial">{currentSong.title}</span>
          <span className="mini-player-artist">{currentSong.artist}</span>
        </div>

        <div className="mini-player-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="mini-player-heart-btn"
            onClick={() => toggleLike(currentSong)}
            aria-label="Favorite"
          >
            <Heart
              size={18}
              weight={isLiked ? 'fill' : 'regular'}
              color={isLiked ? '#FF2D55' : 'currentColor'}
            />
          </button>

          <button
            type="button"
            className="mini-player-play-droplet liquid-btn-droplet"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={17} weight="fill" /> : <Play size={17} weight="fill" style={{ marginLeft: '1px' }} />}
          </button>

          <button
            type="button"
            className="mini-player-next-droplet liquid-btn-droplet"
            onClick={() => playNext(true)}
            aria-label="Next track"
          >
            <SkipForward size={17} weight="fill" />
          </button>
        </div>

        {/* Mini progress bar at the bottom */}
        <div className="mini-player-progress-bar">
          <div className="mini-player-progress-fill" style={{ width: `${Math.max(0, Math.min(100, progress || 0))}%` }} />
        </div>
      </div>

      {/* 2. DESKTOP FLOATING LIQUID GLASS REFRACTED DOCK (For screens >= 820px) */}
      <footer className="studio-console desktop-console">
        <svg aria-hidden="true" style={{ position: 'fixed', width: 0, height: 0, pointerEvents: 'none', visibility: 'hidden' }}>
          <defs>
            <filter id="dock-liquid-lens" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="11" result="noise" />
              <feGaussianBlur in="noise" stdDeviation="16" result="smoothMap" />
              <feDisplacementMap in="SourceGraphic" in2="smoothMap" scale="38" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <div aria-hidden="true" className="console-refraction-bg" />

        {/* Top Edge Scrubber Rail */}
        <div
          className="console-edge-seek-wrap"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pct = ((e.clientX - rect.left) / rect.width) * 100;
            seekTo(Math.max(0, Math.min(100, pct)));
          }}
          title="Click anywhere to seek"
        >
          <div className="console-edge-seek-rail">
            <div className="console-edge-seek-fill" style={{ width: `${Math.max(0, Math.min(100, progress || 0))}%` }} />
          </div>
        </div>

        {/* Left: Cover + Meta + Like */}
        <div className="console-left">
          <img
            src={albumArt}
            alt={currentSong.title}
            className="console-art"
            onClick={() => setIsFullscreenPlayerOpen(true)}
            title="Open Fullscreen Player"
          />
          <div className="console-meta" onClick={() => setIsFullscreenPlayerOpen(true)}>
            <div className="console-title font-editorial" title={currentSong.title}>{currentSong.title}</div>
            <div className="console-artist" title={currentSong.artist}>{currentSong.artist}</div>
          </div>
          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => toggleLike(currentSong)}
            title={isLiked ? 'Remove from Liked' : 'Save to Liked Songs'}
          >
            <Heart
              size={16}
              weight={isLiked ? 'fill' : 'regular'}
              color={isLiked ? '#FF2D55' : 'currentColor'}
            />
          </button>
        </div>

        {/* Center: Transport + Tabular Time */}
        <div className="console-center">
          <div className="console-transport">
            <button
              type="button"
              className={`liquid-btn-droplet ${isShuffle ? 'active' : ''}`}
              style={{ width: '30px', height: '30px', borderColor: isShuffle ? 'var(--accent-signal)' : undefined, color: isShuffle ? 'var(--accent-signal)' : undefined }}
              onClick={toggleShuffle}
              title="Shuffle"
            >
              <Shuffle size={14} weight={isShuffle ? 'bold' : 'regular'} />
            </button>

            <button
              type="button"
              className="liquid-btn-droplet"
              style={{ width: '34px', height: '34px' }}
              onClick={playPrevious}
              title="Previous (Shift+Left)"
            >
              <SkipBack size={16} weight="fill" />
            </button>

            <button
              type="button"
              className="console-play-btn"
              onClick={togglePlayPause}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? (
                <Pause size={16} weight="fill" />
              ) : (
                <Play size={16} weight="fill" style={{ marginLeft: '2px' }} />
              )}
            </button>

            <button
              type="button"
              className="liquid-btn-droplet"
              style={{ width: '34px', height: '34px' }}
              onClick={() => playNext(true)}
              title="Next (Shift+Right)"
            >
              <SkipForward size={16} weight="fill" />
            </button>

            <button
              type="button"
              className={`liquid-btn-droplet ${repeatMode !== 'off' ? 'active' : ''}`}
              style={{ width: '30px', height: '30px', borderColor: repeatMode !== 'off' ? 'var(--accent-signal)' : undefined, color: repeatMode !== 'off' ? 'var(--accent-signal)' : undefined }}
              onClick={() => toggleRepeat()}
              title={`Repeat: ${repeatMode}`}
            >
              {repeatMode === 'one' ? <RepeatOnce size={14} weight="bold" /> : <Repeat size={14} weight={repeatMode !== 'off' ? 'bold' : 'regular'} />}
            </button>
          </div>

          <div className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {formatSeconds(currentTime)} / {formatSeconds(duration)}
          </div>
        </div>

        {/* Right: Inspector Toggles, EQ, Volume, Fullscreen & Audio Tools */}
        <div className="console-right">
          <button
            type="button"
            className={`studio-icon-btn ${inspectorOpen && inspectorMode === 'lyrics' ? 'active' : ''}`}
            onClick={() => onToggleInspector('lyrics')}
            title="Lyrics Side Panel"
          >
            <TextAlignLeft size={17} />
          </button>

          <button
            type="button"
            className={`studio-icon-btn ${inspectorOpen && inspectorMode === 'queue' ? 'active' : ''}`}
            onClick={() => onToggleInspector('queue')}
            title="Up Next Queue"
          >
            <Queue size={17} />
            {queue?.length > 0 && <span className="console-queue-badge">{queue.length}</span>}
          </button>

          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => setIsEqOpen(true)}
            title="10-Band Parametric EQ"
          >
            <SlidersHorizontal size={17} />
          </button>

          <div className="console-volume-wrap">
            <button
              type="button"
              className="studio-icon-btn"
              onClick={() => handleVolumeChange(volume === 0 ? 0.8 : 0)}
              title={volume === 0 ? 'Unmute (M)' : 'Mute (M)'}
            >
              {volume === 0 ? <SpeakerSlash size={16} /> : <SpeakerHigh size={16} />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="console-volume-slider"
              title={`Volume: ${Math.round(volume * 100)}%`}
            />
          </div>

          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => setIsFullscreenPlayerOpen(true)}
            title="Fullscreen Now Playing (F)"
          >
            <ArrowsOutSimple size={16} />
          </button>

          <div ref={moreMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className={`studio-icon-btn ${showMoreMenu ? 'active' : ''}`}
              onClick={() => setShowMoreMenu((prev) => !prev)}
              title="More Audio Tools"
            >
              <DotsThree size={19} weight="bold" />
            </button>

            {showMoreMenu && (
              <div className="console-popover">
                <button type="button" className="console-popover-item" onClick={() => { setShowMoreMenu(false); setIsSpeedModalOpen(true); }}>
                  <Gauge size={15} />
                  <span>Playback Speed ({playbackSpeed}x)</span>
                </button>
                <button type="button" className="console-popover-item" onClick={() => { setShowMoreMenu(false); setIsSleepTimerModalOpen(true); }}>
                  <Moon size={15} />
                  <span>Sleep Timer {sleepTimer?.active ? `(${Math.ceil(sleepTimer.remainingSeconds / 60)}m)` : ''}</span>
                </button>
                <button type="button" className="console-popover-item" onClick={() => { setShowMoreMenu(false); fetchDna(currentSong); }}>
                  <Dna size={15} />
                  <span>Song DNA & Credits</span>
                </button>
                <button type="button" className="console-popover-item" onClick={() => { setShowMoreMenu(false); openShareModal(currentSong); }}>
                  <ShareNetwork size={15} />
                  <span>Universal Share</span>
                </button>
                <button type="button" className="console-popover-item" disabled={isDownloading} onClick={() => { setShowMoreMenu(false); downloadSong(currentSong); }}>
                  {isDownloaded ? <Check size={15} color="var(--accent-ok)" /> : <DownloadSimple size={15} />}
                  <span>{isDownloaded ? 'Saved Offline' : isDownloading ? 'Saving...' : 'Download Offline'}</span>
                </button>
                <div style={{ height: '1px', background: 'var(--border-subtle)', margin: '4px 0' }} />
                <button type="button" className="console-popover-item" onClick={() => { setShowMoreMenu(false); setIsSettingsOpen(true); }}>
                  <GearSix size={15} />
                  <span>Studio Settings</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
