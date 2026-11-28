import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  Sliders,
  AlignLeft,
  Heart,
  Dna,
  Gauge,
  Moon,
  ListMusic,
  Share2,
  Download,
  Settings,
  Check,
  Repeat,
  Repeat1,
  Shuffle,
  MoreHorizontal
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function PlayerBar() {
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
    setIsQueueOpen,
    playbackSpeed,
    setIsSpeedModalOpen,
    sleepTimer,
    setIsSleepTimerModalOpen,
    fetchDna,
    openShareModal,
    audioQuality,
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

  // Close more menu on click outside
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

  if (!currentSong) return null;

  const isLiked = likedSongIds.has(currentSong.id);
  const isDownloaded = downloadedSongs.some((s) => s.id === currentSong.id);
  const isDownloading = isDownloadingMap[currentSong.id];

  const handleSeekChange = (e) => {
    seekTo(parseFloat(e.target.value));
  };

  return (
    <div className="player-bar-wrapper">
      {/* Mobile Mini-Player Sheet (Active on Mobile Screens) */}
      <div className="mobile-mini-player" onClick={() => setIsFullscreenPlayerOpen(true)} role="button" aria-label="Open Fullscreen Player">
        <div className="mobile-mini-progress-bar" style={{ width: `${progress || 0}%` }} />
        <div className="mobile-mini-left">
          <img
            src={currentSong.thumbnail || `https://i.ytimg.com/vi/${currentSong.id}/mqdefault.jpg`}
            alt={currentSong.title}
            className="mobile-mini-thumb"
          />
          <div className="mobile-mini-info">
            <span className="mobile-mini-title">{currentSong.title}</span>
            <span className="mobile-mini-artist">{currentSong.artist}</span>
          </div>
        </div>

        <div className="mobile-mini-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className={`card-like-btn ${isLiked ? 'liked' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(currentSong);
            }}
            title={isLiked ? 'Unlike' : 'Like'}
          >
            <Heart size={18} fill={isLiked ? '#FF3366' : 'none'} color={isLiked ? '#FF3366' : 'rgba(255,255,255,0.7)'} />
          </button>

          <button
            className="btn-control-play mobile-play-btn"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={18} color="#ffffff" /> : <Play size={18} fill="#ffffff" color="#ffffff" style={{ marginLeft: '2px' }} />}
          </button>

          <button className="btn-control mobile-skip-btn" onClick={() => playNext(true)} aria-label="Next Track">
            <SkipForward size={18} />
          </button>
        </div>
      </div>

      {/* Oscar-Level Docked Desktop Player Bar */}
      <div className="player-bar desktop-docked-player">
        {/* Hairline Glowing Seekbar (Always Visible on Top of Bar) */}
        <div className="player-dock-progress-track" onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickPercent = ((e.clientX - rect.left) / rect.width) * 100;
          seekTo(clickPercent);
        }}>
          <div className="player-dock-progress-fill" style={{ width: `${progress || 0}%` }} />
        </div>

        {/* 1. Left Column: Track Identity (Cover, Title, Artist, Heart) */}
        <div className="player-left" onClick={() => setIsFullscreenPlayerOpen(true)} title="Expand Fullscreen Player (F)">
          <div className="player-thumb-wrapper">
            <img
              src={currentSong.thumbnailHigh || currentSong.thumbnail || `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg`}
              alt={currentSong.title}
              className="player-thumb"
            />
          </div>

          <div className="player-song-info">
            <div className="player-title-row">
              <span className="player-title" title={currentSong.title}>
                {currentSong.title}
              </span>
            </div>
            <div className="player-meta-sub">
              <span className="player-artist" title={currentSong.artist}>
                {currentSong.artist}
              </span>
            </div>
          </div>

          <button
            className={`card-like-btn ${isLiked ? 'liked' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(currentSong);
            }}
            title={isLiked ? 'Remove from Liked' : 'Add to Liked'}
            style={{ marginLeft: '10px' }}
          >
            <Heart size={18} fill={isLiked ? '#FF3366' : 'none'} color={isLiked ? '#FF3366' : 'rgba(255,255,255,0.65)'} />
          </button>
        </div>

        {/* 2. Center Column: Transport Controls & Scrubber */}
        <div className="controls-center">
          <div className="playback-buttons">
            <button
              className={`btn-control-subtle ${isShuffle ? 'active-accent' : ''}`}
              onClick={toggleShuffle}
              title={isShuffle ? 'Shuffle: Enabled' : 'Shuffle: Disabled'}
            >
              <Shuffle size={16} />
            </button>

            <button className="liquid-btn-droplet" style={{ width: '34px', height: '34px' }} onClick={playPrevious} title="Previous (Shift+Left)">
              <SkipBack size={15} />
            </button>

            <button
              className="liquid-btn-droplet play-btn-hero"
              onClick={togglePlayPause}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? (
                <Pause size={18} color="#ffffff" fill="#ffffff" />
              ) : (
                <Play size={18} fill="#ffffff" color="#ffffff" style={{ marginLeft: '2px' }} />
              )}
            </button>

            <button className="liquid-btn-droplet" style={{ width: '34px', height: '34px' }} onClick={() => playNext(true)} title="Next (Shift+Right)">
              <SkipForward size={15} />
            </button>

            <button
              className={`btn-control-subtle ${repeatMode !== 'off' ? 'active-accent' : ''}`}
              onClick={() => toggleRepeat()}
              title={`Repeat: ${repeatMode.toUpperCase()}`}
            >
              {repeatMode === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
            </button>
          </div>

          <div className="seek-bar-container">
            <span className="time-text">{formatSeconds(currentTime)}</span>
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
                onChange={handleSeekChange}
                className="seek-slider"
                title={`${formatSeconds(currentTime)} / ${formatSeconds(duration)}`}
              />
            </div>
            <span className="time-text">{formatSeconds(duration)}</span>
          </div>
        </div>

        {/* 3. Right Column: Essential Trio (Lyrics, Queue, Volume) + "•••" Popover Menu */}
        <div className="player-right">
          {/* Synchronized Lyrics */}
          <button
            className="btn-icon-subtle"
            onClick={() => setIsFullscreenPlayerOpen(true)}
            title="Lyrics & Visualizer (F)"
          >
            <AlignLeft size={18} />
          </button>

          {/* Queue Drawer */}
          <button
            className="btn-icon-subtle"
            onClick={() => setIsQueueOpen(true)}
            title={`Up Next Queue (${queue?.length || 0})`}
            style={{ position: 'relative' }}
          >
            <ListMusic size={18} />
            {queue?.length > 0 && (
              <span className="queue-counter-badge">{queue.length}</span>
            )}
          </button>

          {/* Volume Control */}
          <div className="volume-control">
            <button
              className="btn-icon-subtle"
              onClick={() => handleVolumeChange(volume === 0 ? 0.8 : 0)}
              title={volume === 0 ? 'Unmute' : 'Mute (M)'}
            >
              {volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <div className="volume-slider-wrapper">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="volume-slider"
                title={`Volume: ${Math.round(volume * 100)}%`}
              />
            </div>
          </div>

          {/* Fullscreen Expand */}
          <button
            className="btn-icon-subtle"
            onClick={() => setIsFullscreenPlayerOpen(true)}
            title="Expand Fullscreen Player (F)"
          >
            <Maximize2 size={17} />
          </button>

          {/* "•••" More Options Menu (Varispeed, EQ, Sleep Timer, DNA, Share, Download, Settings) */}
          <div className="player-more-wrapper" ref={moreMenuRef}>
            <button
              className={`btn-icon-subtle ${showMoreMenu ? 'active' : ''}`}
              onClick={() => setShowMoreMenu((prev) => !prev)}
              title="More Playback Tools"
            >
              <MoreHorizontal size={18} />
            </button>

            {showMoreMenu && (
              <div className="player-more-popover">
                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setIsSpeedModalOpen(true);
                  }}
                >
                  <Gauge size={16} />
                  <span>Playback Speed ({playbackSpeed}x)</span>
                </button>

                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setIsEqOpen(true);
                  }}
                >
                  <Sliders size={16} />
                  <span>10-Band Parametric EQ</span>
                </button>

                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setIsSleepTimerModalOpen(true);
                  }}
                >
                  <Moon size={16} />
                  <span>Sleep Timer {sleepTimer?.active ? `(${Math.ceil(sleepTimer.remainingSeconds / 60)}m)` : ''}</span>
                </button>

                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    fetchDna(currentSong);
                  }}
                >
                  <Dna size={16} color="#FF3366" />
                  <span>Song DNA & Meaning</span>
                </button>

                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    openShareModal(currentSong);
                  }}
                >
                  <Share2 size={16} />
                  <span>Universal Share</span>
                </button>

                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    downloadSong(currentSong);
                  }}
                  disabled={isDownloading}
                >
                  {isDownloaded ? <Check size={16} color="#10B981" /> : <Download size={16} />}
                  <span>{isDownloaded ? 'Downloaded Offline' : isDownloading ? 'Downloading...' : 'Download Offline'}</span>
                </button>

                <div className="popover-divider" />

                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setIsSettingsOpen(true);
                  }}
                >
                  <Settings size={16} />
                  <span>Engine Settings</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
