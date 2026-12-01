import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Repeat,
  Repeat1,
  Shuffle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Pin,
  PinOff,
  Music2,
  Sparkles,
  Zap,
  Square
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { extractAmbientHarmony } from '../utils/ambientPalette';
import './DynamicIsland.css';

function formatTime(seconds) {
  if (!seconds || isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function DynamicIsland({ standalone = false }) {
  // Safe PlayerContext fallback (returns undefined if rendered outside PlayerProvider)
  const localPlayer = usePlayer();

  // Remote synchronized state for Electron standalone floating window
  const [remoteState, setRemoteState] = useState({
    isPlaying: false,
    currentSong: null,
    currentTime: 0,
    duration: 0,
    progress: 0,
    volume: 0.85,
    isLiked: false,
    audioQuality: 'HIGH',
    isShuffle: false,
    repeatMode: 'off'
  });

  // Local UI interaction states
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isManualExpanded, setIsManualExpanded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.85);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubProgress, setScrubProgress] = useState(0);
  const [ambientRgb, setAmbientRgb] = useState('224, 109, 59');

  // 120fps Smooth Progress RAF Engine
  const [displayTime, setDisplayTime] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  const lastSyncTimeRef = useRef(0);
  const lastSyncTimestampRef = useRef(performance.now());
  const rafHandleRef = useRef(null);

  const progressBarRef = useRef(null);

  // Apply transparent background to document immediately in standalone mode
  useEffect(() => {
    if (standalone && typeof document !== 'undefined') {
      document.documentElement.classList.add('island-mode');
      document.body.classList.add('island-mode');
      document.body.style.backgroundColor = 'transparent';
      document.documentElement.style.backgroundColor = 'transparent';
    }
  }, [standalone]);

  // Synchronize with Electron main process in standalone mode
  useEffect(() => {
    if (!standalone || typeof window === 'undefined' || !window.electronAPI) return;

    if (window.electronAPI.getCurrentPlaybackState) {
      window.electronAPI.getCurrentPlaybackState().then((state) => {
        if (state) setRemoteState((prev) => ({ ...prev, ...state }));
      }).catch(() => {});
    }

    if (window.electronAPI.onPlaybackStateSync) {
      const cleanup = window.electronAPI.onPlaybackStateSync((state) => {
        if (state) {
          setRemoteState((prev) => ({ ...prev, ...state }));
        }
      });
      return () => {
        if (typeof cleanup === 'function') cleanup();
      };
    }
  }, [standalone]);

  // Click-through management in standalone mode: allow mouse interaction over notch shell, pass through outside
  useEffect(() => {
    if (!standalone || typeof window === 'undefined' || !window.electronAPI?.setIslandIgnoreMouseEvents) return;

    let isCurrentlyIgnoring = true;
    const handleGlobalMouseMove = (e) => {
      const shell = document.querySelector('.dynamic-island-shell');
      if (!shell) return;
      const rect = shell.getBoundingClientRect();
      const pad = 4;
      const isInside = (
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad
      );
      if (isInside) {
        setIsHovered(true);
        if (isCurrentlyIgnoring) {
          isCurrentlyIgnoring = false;
          window.electronAPI.setIslandIgnoreMouseEvents(false);
        }
      } else {
        setIsHovered(false);
        if (!isCurrentlyIgnoring) {
          isCurrentlyIgnoring = true;
          window.electronAPI.setIslandIgnoreMouseEvents(true, true);
        }
      }
    };

    const handleWindowLeave = () => {
      setIsHovered(false);
      if (!isCurrentlyIgnoring) {
        isCurrentlyIgnoring = true;
        window.electronAPI.setIslandIgnoreMouseEvents(true, true);
      }
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseleave', handleWindowLeave);
    window.addEventListener('blur', handleWindowLeave);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseleave', handleWindowLeave);
      window.removeEventListener('blur', handleWindowLeave);
    };
  }, [standalone]);

  // Resolve unified player state
  const currentSong = standalone ? remoteState.currentSong : localPlayer?.currentSong;
  const isPlaying = standalone ? remoteState.isPlaying : !!localPlayer?.isPlaying;
  const rawCurrentTime = standalone ? (remoteState.currentTime || 0) : (localPlayer?.currentTime || 0);
  const duration = standalone ? (remoteState.duration || 0) : (localPlayer?.duration || 0);
  const rawProgress = standalone ? (remoteState.progress || 0) : (localPlayer?.progress || 0);
  const volume = standalone ? (remoteState.volume ?? 0.85) : (localPlayer?.volume ?? 0.85);
  const audioQuality = standalone ? (remoteState.audioQuality || 'HIGH') : (localPlayer?.audioQuality || 'HIGH');
  const isShuffle = standalone ? (remoteState.isShuffle ?? false) : (localPlayer?.isShuffle ?? false);
  const repeatMode = standalone ? (remoteState.repeatMode ?? 'off') : (localPlayer?.repeatMode ?? 'off');

  const isLiked = standalone
    ? !!remoteState.isLiked
    : !!(currentSong && localPlayer?.likedSongIds?.has(currentSong.id));

  const notchThumb = currentSong
    ? (currentSong.thumbnailHigh || currentSong.thumbnail || `https://i.ytimg.com/vi/${currentSong.id}/mqdefault.jpg`)
    : null;

  useEffect(() => {
    let cancelled = false;
    extractAmbientHarmony(notchThumb, currentSong?.id || 'island').then((h) => {
      if (!cancelled && h?.primary) setAmbientRgb(h.primary);
    });
    return () => { cancelled = true; };
  }, [notchThumb, currentSong?.id]);

  // Sync reference anchor when incoming time updates from audio engine
  useEffect(() => {
    lastSyncTimeRef.current = rawCurrentTime;
    lastSyncTimestampRef.current = performance.now();
  }, [rawCurrentTime, isPlaying]);

  // 120fps continuous interpolation loop (Reverse-engineered from Dynamic Edge GetSmoothSeekbarRatio)
  useEffect(() => {
    if (isScrubbing) {
      setDisplayProgress(scrubProgress);
      setDisplayTime((scrubProgress / 100) * duration);
      return;
    }

    let isRunning = true;

    const tick = () => {
      if (!isRunning) return;

      if (isPlaying && duration > 0) {
        const now = performance.now();
        const elapsed = (now - lastSyncTimestampRef.current) / 1000;
        const interpolatedTime = Math.min(duration, Math.max(0, lastSyncTimeRef.current + elapsed));
        const interpolatedProgress = (interpolatedTime / duration) * 100;

        setDisplayTime(interpolatedTime);
        setDisplayProgress(Math.max(0, Math.min(100, interpolatedProgress)));
      } else {
        setDisplayTime(rawCurrentTime);
        setDisplayProgress(duration > 0 ? (rawCurrentTime / duration) * 100 : (rawProgress || 0));
      }

      rafHandleRef.current = requestAnimationFrame(tick);
    };

    rafHandleRef.current = requestAnimationFrame(tick);

    return () => {
      isRunning = false;
      if (rafHandleRef.current) cancelAnimationFrame(rafHandleRef.current);
    };
  }, [isPlaying, duration, rawCurrentTime, rawProgress, isScrubbing, scrubProgress]);

  // Fluid Hover Physics: Expands when hovered, pinned, or manually toggled
  const isExpanded = (isHovered || isManualExpanded || isPinned) && Boolean(currentSong);

  // Notify Electron main process to dynamically resize floating window bounds
  // Liquid 120fps physics: OS window stays fixed transparent canvas so CSS GPU spring animates with zero lag
  useEffect(() => {
    // Window canvas is fixed (440x220) at screen top center
  }, [standalone, isExpanded, Boolean(currentSong)]);

  // Anodized Studio Palette: Braun Signal Amber #E06D3B
  const accentColor = '#E06D3B';

  // Dispatch player actions
  const handlePlayPause = useCallback((e) => {
    e?.stopPropagation?.();
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('play-pause');
      setRemoteState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
    } else if (localPlayer?.togglePlayPause) {
      localPlayer.togglePlayPause();
    }
  }, [standalone, localPlayer]);

  const handleNext = useCallback((e) => {
    e?.stopPropagation?.();
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('next');
    } else if (localPlayer?.playNext) {
      localPlayer.playNext(true);
    }
  }, [standalone, localPlayer]);

  const handlePrev = useCallback((e) => {
    e?.stopPropagation?.();
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('prev');
    } else if (localPlayer?.playPrevious) {
      localPlayer.playPrevious();
    }
  }, [standalone, localPlayer]);

  const handleStop = useCallback((e) => {
    e?.stopPropagation?.();
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('stop');
      setRemoteState((prev) => ({ ...prev, isPlaying: false, currentTime: 0, progress: 0 }));
    } else if (localPlayer) {
      localPlayer.seekTo?.(0);
      if (localPlayer.isPlaying) localPlayer.togglePlayPause?.();
    }
  }, [standalone, localPlayer]);

  const handleToggleLike = useCallback((e) => {
    e?.stopPropagation?.();
    if (!currentSong) return;
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('toggle-like');
      setRemoteState((prev) => ({ ...prev, isLiked: !prev.isLiked }));
    } else if (localPlayer?.toggleLike) {
      localPlayer.toggleLike(currentSong);
    }
  }, [standalone, currentSong, localPlayer]);

  const handleSeek = useCallback((newPercent) => {
    const clamped = Math.max(0, Math.min(100, newPercent));
    const targetSeconds = (clamped / 100) * duration;
    lastSyncTimeRef.current = targetSeconds;
    lastSyncTimestampRef.current = performance.now();
    setDisplayTime(targetSeconds);
    setDisplayProgress(clamped);

    if (standalone) {
      window.electronAPI?.sendMediaAction?.('seek', { percent: clamped, seconds: targetSeconds });
      setRemoteState((prev) => ({ ...prev, progress: clamped, currentTime: targetSeconds }));
    } else if (localPlayer?.seekTo) {
      localPlayer.seekTo(clamped);
    }
  }, [standalone, duration, localPlayer]);

  const handleProgressBarClick = useCallback((e) => {
    e.stopPropagation();
    if (!progressBarRef.current || duration <= 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newPercent = (clickX / rect.width) * 100;
    handleSeek(newPercent);
  }, [duration, handleSeek]);

  // Support interactive dragging on the scrubber track
  const handleScrubberMouseDown = useCallback((e) => {
    e.stopPropagation();
    if (!progressBarRef.current || duration <= 0) return;
    setIsScrubbing(true);

    const updateFromMouse = (moveEvent) => {
      if (!progressBarRef.current) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const clickX = Math.max(0, Math.min(rect.width, moveEvent.clientX - rect.left));
      const newPercent = (clickX / rect.width) * 100;
      setScrubProgress(newPercent);
    };

    updateFromMouse(e);

    const onMouseMove = (moveEvent) => {
      updateFromMouse(moveEvent);
    };

    const onMouseUp = (upEvent) => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      setIsScrubbing(false);
      if (progressBarRef.current) {
        const rect = progressBarRef.current.getBoundingClientRect();
        const clickX = Math.max(0, Math.min(rect.width, upEvent.clientX - rect.left));
        const finalPercent = (clickX / rect.width) * 100;
        handleSeek(finalPercent);
      }
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [duration, handleSeek]);

  const handleVolumeChange = useCallback((e) => {
    e.stopPropagation();
    const newVol = parseFloat(e.target.value);
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('set-volume', { volume: newVol });
      setRemoteState((prev) => ({ ...prev, volume: newVol }));
    } else if (localPlayer?.handleVolumeChange) {
      localPlayer.handleVolumeChange(newVol);
    }
    if (newVol > 0 && isMuted) setIsMuted(false);
  }, [standalone, localPlayer, isMuted]);

  const handleToggleMute = useCallback((e) => {
    e.stopPropagation();
    if (isMuted) {
      setIsMuted(false);
      const restoreVol = prevVolume > 0 ? prevVolume : 0.85;
      if (standalone) {
        window.electronAPI?.sendMediaAction?.('set-volume', { volume: restoreVol });
        setRemoteState((prev) => ({ ...prev, volume: restoreVol }));
      } else if (localPlayer?.handleVolumeChange) {
        localPlayer.handleVolumeChange(restoreVol);
      }
    } else {
      setIsMuted(true);
      setPrevVolume(volume);
      if (standalone) {
        window.electronAPI?.sendMediaAction?.('set-volume', { volume: 0 });
        setRemoteState((prev) => ({ ...prev, volume: 0 }));
      } else if (localPlayer?.handleVolumeChange) {
        localPlayer.handleVolumeChange(0);
      }
    }
  }, [isMuted, prevVolume, volume, standalone, localPlayer]);

  const handleToggleShuffle = useCallback((e) => {
    e.stopPropagation();
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('toggle-shuffle');
      setRemoteState((prev) => ({ ...prev, isShuffle: !prev.isShuffle }));
    } else if (localPlayer?.toggleShuffle) {
      localPlayer.toggleShuffle();
    }
  }, [standalone, localPlayer]);

  const handleToggleRepeat = useCallback((e) => {
    e.stopPropagation();
    const nextMode = repeatMode === 'off' ? 'all' : (repeatMode === 'all' ? 'one' : 'off');
    if (standalone) {
      window.electronAPI?.sendMediaAction?.('toggle-repeat', { mode: nextMode });
      setRemoteState((prev) => ({ ...prev, repeatMode: nextMode }));
    } else if (localPlayer?.toggleRepeat) {
      localPlayer.toggleRepeat(nextMode);
    }
  }, [standalone, repeatMode, localPlayer]);

  const handleOpenApp = useCallback((e) => {
    e?.stopPropagation?.();
    if (standalone && window.electronAPI?.showMainWindow) {
      window.electronAPI.showMainWindow();
    } else if (localPlayer?.setIsFullscreenPlayerOpen) {
      localPlayer.setIsFullscreenPlayerOpen(true);
    }
  }, [standalone, localPlayer]);

  const handleCollapse = useCallback((e) => {
    e.stopPropagation();
    setIsPinned(false);
    setIsManualExpanded(false);
  }, []);

  const handleTogglePin = useCallback((e) => {
    e.stopPropagation();
    setIsPinned((prev) => !prev);
  }, []);

  const thumbnailSrc = currentSong?.thumbnailHigh || currentSong?.thumbnail || `https://i.ytimg.com/vi/${currentSong?.id}/mqdefault.jpg`;
  const rootClass = standalone ? 'dynamic-island-standalone-root' : 'dynamic-island-inapp-root';

  return (
    <div
      className={rootClass}
      style={{
        '--island-accent': accentColor,
        '--island-accent-glow': accentColor.replace('hsl', 'hsla').replace(')', ', 0.45)')
      }}
    >
      <div
        className={`dynamic-island-shell ${
          !currentSong ? 'island-idle' : (isExpanded ? 'island-expanded' : 'island-compact')
        }`}
        style={{ '--island-ambient-rgb': ambientRgb }}
        onMouseEnter={() => {
          setIsHovered(true);
          window.electronAPI?.setIslandIgnoreMouseEvents?.(false);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          window.electronAPI?.setIslandIgnoreMouseEvents?.(true, true);
        }}
      >
        {currentSong && thumbnailSrc && (
          <>
            <div
              aria-hidden="true"
              className="island-blur-wallpaper"
              style={{ backgroundImage: `url(${thumbnailSrc})` }}
            />
            <div aria-hidden="true" className="island-blur-scrim" />
          </>
        )}
        {/* ================= STATE 1: IDLE MACBOOK NOTCH (NO SONG LOADED) ================= */}
        {!currentSong && (
          <div className="island-idle-content no-drag" onClick={handleOpenApp}>
            <span className="island-idle-dot" />
            <span className="island-idle-label">Dropify</span>
            <span className="island-idle-tag">Ready</span>
          </div>
        )}

        {/* ================= STATE 2: COMPACT MACBOOK NOTCH (0PX FLUSH TOP - DYNAMIC EDGE DOCK) ================= */}
        {currentSong && !isExpanded && (
          <div className="island-compact-inner no-drag" onClick={() => setIsManualExpanded(true)}>
            {/* Spinning Circular Vinyl / Album Artwork */}
            <div
              className={`island-art-circle-frame ${isPlaying ? 'spinning' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenApp(e);
              }}
              title="Click to open Dropify"
            >
              <img src={thumbnailSrc} alt={currentSong.title} className="island-art-circle-img" />
              <div className="island-art-circle-border" />
            </div>

            {/* Lightning Accent Spark */}
            <Zap size={10} className="island-lightning-badge" color="#E06D3B" fill="#E06D3B" />

            {/* Compact Track Meta (Title & Artist) */}
            <div
              className="island-track-meta"
              onClick={(e) => {
                e.stopPropagation();
                setIsManualExpanded(true);
              }}
              title={`${currentSong.title} — ${currentSong.artist}`}
            >
              <span className="island-track-title-text">{currentSong.title}</span>
              <span className="island-track-artist-text">{currentSong.artist}</span>
            </div>

            {/* 5-Bar Animated Coral Audio Equalizer */}
            <div className="island-eq-bars-group" title={isPlaying ? 'Audio Playing' : 'Paused'}>
              <span className={`island-eq-bar bar-1 ${isPlaying ? 'running' : 'stopped'}`} />
              <span className={`island-eq-bar bar-2 ${isPlaying ? 'running' : 'stopped'}`} />
              <span className={`island-eq-bar bar-3 ${isPlaying ? 'running' : 'stopped'}`} />
              <span className={`island-eq-bar bar-4 ${isPlaying ? 'running' : 'stopped'}`} />
              <span className={`island-eq-bar bar-5 ${isPlaying ? 'running' : 'stopped'}`} />
            </div>

            {/* Source Pill Badge */}
            <span className="island-source-pill">Dropify</span>

            {/* Tactile Media Controls Cluster (No Drag - Clicks Always Fire) */}
            <div className="island-compact-controls no-drag" onClick={(e) => e.stopPropagation()}>
              {/* Skip Back */}
              <button
                type="button"
                className="island-ctrl-btn no-drag"
                onClick={handlePrev}
                title="Previous Track"
                aria-label="Previous Track"
              >
                <SkipBack size={13} fill="currentColor" />
              </button>

              {/* Radiant Solid Play / Pause Hero Button */}
              <button
                type="button"
                className="island-hero-circle-btn compact no-drag"
                onClick={handlePlayPause}
                title={isPlaying ? 'Pause' : 'Play'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause size={12} fill="#0B0B0D" color="#0B0B0D" />
                ) : (
                  <Play size={12} fill="#0B0B0D" color="#0B0B0D" style={{ marginLeft: 1 }} />
                )}
              </button>

              {/* Skip Next */}
              <button
                type="button"
                className="island-ctrl-btn no-drag"
                onClick={handleNext}
                title="Next Track"
                aria-label="Next Track"
              >
                <SkipForward size={13} fill="currentColor" />
              </button>

              {/* Stop Button */}
              <button
                type="button"
                className="island-ctrl-btn no-drag"
                onClick={handleStop}
                title="Stop Playback"
                aria-label="Stop Playback"
              >
                <Square size={11} fill="currentColor" />
              </button>

              {/* Volume Mute Toggle */}
              <button
                type="button"
                className="island-ctrl-btn no-drag"
                onClick={handleToggleMute}
                title={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
                aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>

              {/* Pin Island Open */}
              <button
                type="button"
                className={`island-ctrl-btn no-drag ${isPinned ? 'active' : ''}`}
                onClick={handleTogglePin}
                title={isPinned ? 'Unpin Island' : 'Pin Island Open'}
                aria-label={isPinned ? 'Unpin Island' : 'Pin Island Open'}
              >
                {isPinned ? <PinOff size={13} /> : <Pin size={13} />}
              </button>

              {/* Expand Chevron */}
              <button
                type="button"
                className="island-ctrl-btn chevron"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsManualExpanded(true);
                }}
                title="Expand Island HUD"
                aria-label="Expand Island HUD"
              >
                <ChevronDown size={13} />
              </button>
            </div>

            {/* Bottom Seamless Neon Progress Track */}
            <div className="island-bottom-neon-track">
              <div
                className="island-bottom-neon-fill"
                style={{ width: `${Math.max(0, Math.min(100, displayProgress))}%` }}
              />
            </div>
          </div>
        )}

        {/* ================= STATE 3: FULL EXPANDED LIQUID HUD ================= */}
        {currentSong && isExpanded && (
          <div className="island-expanded-container no-drag">
            {/* 1. Header Bar: Branding & Actions */}
            <div className="island-top-bar">
              <div className="island-brand-tag">
                <Music2 className="island-brand-icon" size={13} />
                <span>DROPIFY LIQUID HUD</span>
              </div>

              <div className="island-window-actions">
                {/* Pin Island open */}
                <button
                  type="button"
                  className={`island-hud-icon-btn ${isPinned ? 'active' : ''}`}
                  onClick={handleTogglePin}
                  title={isPinned ? 'Unpin Island' : 'Pin Island Open'}
                >
                  {isPinned ? <PinOff size={13} /> : <Pin size={13} />}
                </button>

                {/* Open Full App Window */}
                <button
                  type="button"
                  className="island-hud-icon-btn"
                  onClick={handleOpenApp}
                  title="Open Dropify App"
                >
                  <ExternalLink size={13} />
                </button>

                {/* Collapse back to compact pill */}
                <button
                  type="button"
                  className="island-hud-icon-btn"
                  onClick={handleCollapse}
                  title="Collapse Notch"
                >
                  <ChevronUp size={14} />
                </button>
              </div>
            </div>

            {/* 2. Track Row: Spinning Side Disc Cover, Title, Artist & Like Button */}
            <div className="island-media-row">
              <div className={`island-artwork-container ${isPlaying ? 'spinning' : ''}`}>
                <img src={thumbnailSrc} alt={currentSong.title} className="island-artwork-img" />
                <div className="island-artwork-sheen" />
                <div className="island-artwork-spindle" />
              </div>

              <div className="island-media-details">
                <div className="island-track-title" title={currentSong.title}>
                  {currentSong.title}
                </div>
                <div className="island-track-artist" title={currentSong.artist}>
                  {currentSong.artist}
                </div>
                <div className="island-track-badge">
                  {currentSong.album || 'Dropify High-Fidelity Audio'}
                </div>
              </div>

              {/* Like / Heart Action */}
              <button
                type="button"
                className={`island-like-btn ${isLiked ? 'liked' : ''}`}
                onClick={handleToggleLike}
                title={isLiked ? 'Remove from Favorites' : 'Add to Favorites'}
              >
                <Heart size={18} fill={isLiked ? '#D94848' : 'none'} color={isLiked ? '#D94848' : 'rgba(255,255,255,0.7)'} />
              </button>
            </div>

            {/* 3. iOS 16 Wavy / Liquid Progress Scrubber */}
            <div className="island-scrub-row">
              <span className="island-time-text">{formatTime(displayTime)}</span>
              <div
                className={`island-progress-track ${isPlaying ? 'wavy-active' : 'wavy-paused'}`}
                ref={progressBarRef}
                onClick={handleProgressBarClick}
                onMouseDown={handleScrubberMouseDown}
              >
                <div
                  className="island-progress-fill"
                  style={{ width: `${Math.max(0, Math.min(100, displayProgress))}%` }}
                >
                  <span className="island-progress-knob" />
                </div>
              </div>
              <span className="island-time-text">
                {duration > 0 ? `-${formatTime(Math.max(0, duration - displayTime))}` : formatTime(duration)}
              </span>
            </div>

            {/* 4. Complete Transport & Volume Bar */}
            <div className="island-controls-row">
              {/* Left group: Shuffle & Skip Previous */}
              <div className="island-ctrl-group-left">
                <button
                  type="button"
                  className={`island-ctrl-btn ${isShuffle ? 'active' : ''}`}
                  onClick={handleToggleShuffle}
                  title={isShuffle ? 'Shuffle: Enabled' : 'Shuffle: Disabled'}
                >
                  <Shuffle size={14} />
                  {isShuffle && <span className="island-active-dot" />}
                </button>

                <button
                  type="button"
                  className="island-ctrl-btn"
                  onClick={handlePrev}
                  title="Previous Track"
                >
                  <SkipBack size={16} fill="currentColor" />
                </button>
              </div>

              {/* Center: Hero White Liquid Play/Pause Button */}
              <button
                type="button"
                className="island-expanded-play-btn"
                onClick={handlePlayPause}
                title={isPlaying ? 'Pause' : 'Play'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause size={18} fill="#0a0a0c" color="#0a0a0c" />
                ) : (
                  <Play size={18} fill="#0a0a0c" color="#0a0a0c" style={{ marginLeft: 2 }} />
                )}
              </button>

              {/* Right group: Skip Next, Repeat & Volume */}
              <div className="island-ctrl-group-right">
                <button
                  type="button"
                  className="island-ctrl-btn"
                  onClick={handleNext}
                  title="Next Track"
                >
                  <SkipForward size={16} fill="currentColor" />
                </button>

                <button
                  type="button"
                  className={`island-ctrl-btn ${repeatMode !== 'off' ? 'active' : ''}`}
                  onClick={handleToggleRepeat}
                  title={`Repeat Mode: ${repeatMode}`}
                >
                  {repeatMode === 'one' ? <Repeat1 size={14} /> : <Repeat size={14} />}
                  {repeatMode !== 'off' && <span className="island-active-dot" />}
                </button>

                {/* Tactile Volume Slider & Mute Toggle */}
                <div className="island-volume-container">
                  <button
                    type="button"
                    className="island-ctrl-btn island-volume-btn"
                    onClick={handleToggleMute}
                    title={isMuted || volume === 0 ? 'Unmute Audio' : 'Mute Audio'}
                  >
                    {isMuted || volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="island-volume-slider"
                    title={`Volume: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
