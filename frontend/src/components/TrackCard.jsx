import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Heart,
  DotsThree,
  ListPlus,
  Dna,
  DownloadSimple,
  ShareNetwork,
  Check,
  Queue
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function TrackCard({ song, onPlay, queueContext = [] }) {
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    toggleLike,
    likedSongIds,
    addToQueue,
    playNextInQueue,
    fetchDna,
    openShareModal,
    downloadSong,
    downloadedSongs,
    isDownloadingMap
  } = usePlayer();

  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  const isCurrent = currentSong && currentSong.id === song.id;
  const isLiked = likedSongIds.has(song.id);
  const isDownloaded = downloadedSongs?.some((s) => s.id === song.id);
  const isDownloading = isDownloadingMap?.[song.id];

  useEffect(() => {
    if (!showMenu) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const handleClickPlay = (e) => {
    e.stopPropagation();
    if (isCurrent) {
      togglePlayPause();
    } else if (onPlay) {
      onPlay(song, queueContext);
    }
  };

  const handleMenuAction = (actionFn) => (e) => {
    e.stopPropagation();
    setShowMenu(false);
    actionFn(song);
  };

  const primaryThumb = song.thumbnail || (song.id ? `https://i.ytimg.com/vi/${song.id}/mqdefault.jpg` : '');

  return (
    <div
      className={`studio-track-card ${isCurrent ? 'is-current' : ''} ${isLiked ? 'is-liked' : ''}`}
      onClick={handleClickPlay}
    >
      <div className="studio-card-art-wrap">
        <img
          src={primaryThumb}
          alt={song.title}
          className="studio-card-art"
          loading="lazy"
          onError={(e) => {
            if (song.id && !e.target.dataset.triedHigh) {
              e.target.dataset.triedHigh = 'true';
              e.target.src = `https://i.ytimg.com/vi/${song.id}/hqdefault.jpg`;
            }
          }}
        />
        <button
          type="button"
          className="studio-card-play-fab"
          onClick={handleClickPlay}
          aria-label={isCurrent && isPlaying ? 'Pause' : 'Play'}
        >
          {isCurrent && isPlaying ? <Pause size={15} weight="fill" /> : <Play size={15} weight="fill" style={{ marginLeft: '1px' }} />}
        </button>
      </div>

      <div className="studio-card-info">
        <div className="studio-card-title" title={song.title}>{song.title}</div>
        <div className="studio-card-sub-row">
          <span className="studio-card-artist" title={song.artist}>{song.artist}</span>
          <div className="studio-card-hover-actions" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="studio-icon-btn"
              style={{ width: '24px', height: '24px' }}
              onClick={(e) => {
                e.stopPropagation();
                toggleLike(song);
              }}
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart
                size={14}
                weight={isLiked ? 'fill' : 'regular'}
                color={isLiked ? 'var(--accent-like)' : 'currentColor'}
              />
            </button>
            <button
              type="button"
              className="studio-icon-btn"
              style={{ width: '24px', height: '24px' }}
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu((p) => !p);
              }}
              title="Track Options"
            >
              <DotsThree size={16} weight="bold" />
            </button>
          </div>
        </div>
      </div>

      {showMenu && (
        <div
          ref={menuRef}
          className="console-popover"
          style={{ bottom: '42px', right: '8px', width: '190px' }}
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" className="console-popover-item" onClick={handleMenuAction(playNextInQueue)}>
            <Queue size={14} />
            <span>Play Next</span>
          </button>
          <button type="button" className="console-popover-item" onClick={handleMenuAction(addToQueue)}>
            <ListPlus size={14} />
            <span>Add to Queue</span>
          </button>
          <button type="button" className="console-popover-item" onClick={handleMenuAction(fetchDna)}>
            <Dna size={14} />
            <span>Song DNA</span>
          </button>
          <button type="button" className="console-popover-item" onClick={handleMenuAction(openShareModal)}>
            <ShareNetwork size={14} />
            <span>Share Link</span>
          </button>
          <button type="button" className="console-popover-item" onClick={handleMenuAction(downloadSong)}>
            {isDownloaded ? <Check size={14} color="var(--accent-ok)" /> : <DownloadSimple size={14} />}
            <span>{isDownloaded ? 'Saved Offline' : isDownloading ? 'Saving...' : 'Download Offline'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
