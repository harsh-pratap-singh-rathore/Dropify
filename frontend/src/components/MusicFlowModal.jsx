import React, { useState, useEffect } from 'react';
import {
  X,
  CaretUp,
  CaretDown,
  Play,
  Pause,
  Heart,
  Radio
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

export default function MusicFlowModal() {
  const { isMusicFlowOpen, setIsMusicFlowOpen, currentSong, isPlaying, togglePlayPause, playSong, toggleLike, likedSongIds, activeLyricIndex, lyricsData } = usePlayer();
  const [feed, setFeed] = useState([]);
  const [flowIndex, setFlowIndex] = useState(0);

  useEffect(() => {
    if (!isMusicFlowOpen) return;
    fetch(apiUrl('/api/taste/mix?count=25'))
      .then((res) => res.json())
      .then((data) => {
        if (data.tracks?.length > 0) {
          setFeed(data.tracks);
          setFlowIndex(0);
          playSong(data.tracks[0], data.tracks, 0, true);
        }
      })
      .catch(() => {});
  }, [isMusicFlowOpen]);

  if (!isMusicFlowOpen) return null;

  const track = feed[flowIndex] || currentSong;
  const isLiked = track ? likedSongIds.has(track.id) : false;
  const currentLine = lyricsData.lines?.[activeLyricIndex]?.text || '';
  const nextLine = lyricsData.lines?.[activeLyricIndex + 1]?.text || '';

  return (
    <div className="studio-fullscreen" style={{ zIndex: 3500 }}>
      <header className="fullscreen-header-bar">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 12px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-pill)', fontSize: '12.5px', fontWeight: 600 }}>
          <Radio size={14} color="var(--accent-signal)" />
          <span>Music Flow</span>
        </div>
        <button type="button" className="studio-icon-btn" onClick={() => setIsMusicFlowOpen(false)} aria-label="Close">
          <X size={18} />
        </button>
      </header>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px', padding: '24px' }}>
        <div style={{ maxWidth: '580px', textAlign: 'center', minHeight: '54px' }}>
          {currentLine ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)' }}>{currentLine}</div>
              {nextLine && <div style={{ fontSize: '15px', color: 'var(--text-muted)' }}>{nextLine}</div>}
            </div>
          ) : (
            <div style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>Continuous studio discovery radio</div>
          )}
        </div>

        <div className="studio-card" style={{ width: '280px', padding: '14px', cursor: 'pointer' }} onClick={togglePlayPause}>
          <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', overflow: 'hidden', borderRadius: '8px', marginBottom: '12px' }}>
            <img
              src={track?.thumbnailHigh || track?.thumbnail || ''}
              alt={track?.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {!isPlaying && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="console-play-btn" style={{ width: '48px', height: '48px' }}>
                  <Play size={20} weight="fill" style={{ marginLeft: '2px' }} />
                </div>
              </div>
            )}
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '15px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track?.title}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{track?.artist}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            type="button"
            className="studio-icon-btn"
            disabled={flowIndex === 0}
            onClick={() => {
              const prev = flowIndex - 1;
              setFlowIndex(prev);
              playSong(feed[prev], feed, prev, true);
            }}
          >
            <CaretUp size={20} />
          </button>

          <button type="button" className="console-play-btn" onClick={togglePlayPause}>
            {isPlaying ? <Pause size={16} weight="fill" /> : <Play size={16} weight="fill" style={{ marginLeft: '2px' }} />}
          </button>

          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => track && toggleLike(track)}
          >
            <Heart size={20} weight={isLiked ? 'fill' : 'regular'} color={isLiked ? 'var(--accent-like)' : 'currentColor'} />
          </button>

          <button
            type="button"
            className="studio-icon-btn"
            disabled={flowIndex >= feed.length - 1}
            onClick={() => {
              const next = flowIndex + 1;
              setFlowIndex(next);
              playSong(feed[next], feed, next, true);
            }}
          >
            <CaretDown size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
