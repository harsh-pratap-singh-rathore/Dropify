import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  DotsSixVertical,
  Play,
  Trash,
  BookmarkSimple,
  Radio,
  ArrowUp,
  ArrowDown,
  SpeakerHigh
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function RightInspector({ mode, setMode, onClose }) {
  const {
    queue,
    queueIndex,
    isPlaying,
    playSong,
    removeFromQueue,
    reorderQueue,
    clearQueue,
    saveQueueAsPlaylist,
    autoplayEnabled,
    setAutoplayEnabled,
    lyricsData,
    activeLyricIndex,
    duration,
    seekTo,
    lyricsOffset
  } = usePlayer();

  const [playlistName, setPlaylistName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const lyricsScrollRef = useRef(null);

  useEffect(() => {
    if (mode === 'lyrics' && activeLyricIndex >= 0 && lyricsScrollRef.current) {
      const el = lyricsScrollRef.current.querySelector(`.inspector-lyric-${activeLyricIndex}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIndex, mode]);

  const handleSavePlaylist = async (e) => {
    e.preventDefault();
    if (!playlistName.trim()) return;
    const ok = await saveQueueAsPlaylist(playlistName.trim());
    if (ok) {
      setSaveSuccess(true);
      setPlaylistName('');
      setTimeout(() => {
        setSaveSuccess(false);
        setShowSaveInput(false);
      }, 1800);
    }
  };

  return (
    <aside className="studio-right-panel">
      {/* Header Switcher */}
      <div className="right-panel-header">
        <div className="right-panel-tabs">
          <button
            type="button"
            className={`right-panel-tab ${mode === 'queue' ? 'active' : ''}`}
            onClick={() => setMode('queue')}
          >
            Up Next ({queue.length})
          </button>
          <button
            type="button"
            className={`right-panel-tab ${mode === 'lyrics' ? 'active' : ''}`}
            onClick={() => setMode('lyrics')}
          >
            Lyrics
          </button>
        </div>
        <button type="button" className="studio-icon-btn" onClick={onClose} title="Close panel">
          <X size={15} />
        </button>
      </div>

      {mode === 'queue' ? (
        <>
          {/* Queue Toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)', gap: '6px' }}>
            <button
              type="button"
              className="studio-btn"
              onClick={() => setAutoplayEnabled(!autoplayEnabled)}
              style={{
                height: '28px',
                padding: '0 10px',
                fontSize: '12px',
                borderColor: autoplayEnabled ? 'var(--accent-signal)' : undefined,
                color: autoplayEnabled ? 'var(--accent-signal)' : undefined
              }}
            >
              <Radio size={13} weight={autoplayEnabled ? 'fill' : 'regular'} />
              <span>Radio: {autoplayEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                className="studio-icon-btn"
                onClick={() => setShowSaveInput((p) => !p)}
                title="Save Queue as Playlist"
              >
                <BookmarkSimple size={15} />
              </button>
              <button
                type="button"
                className="studio-icon-btn"
                onClick={clearQueue}
                title="Clear Queue"
                style={{ color: 'var(--accent-like)' }}
              >
                <Trash size={15} />
              </button>
            </div>
          </div>

          {showSaveInput && (
            <form onSubmit={handleSavePlaylist} style={{ display: 'flex', gap: '6px', padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)' }}>
              <input
                type="text"
                className="studio-input"
                style={{ height: '30px', fontSize: '12px' }}
                placeholder="Playlist title..."
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                autoFocus
              />
              <button type="submit" className="studio-btn studio-btn-primary" style={{ height: '30px', padding: '0 12px', fontSize: '12px' }}>
                {saveSuccess ? 'Saved' : 'Save'}
              </button>
            </form>
          )}

          {/* Track Queue Rows */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {queue.length === 0 ? (
              <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                Queue is empty. Select any track to start playing.
              </div>
            ) : (
              queue.map((track, idx) => {
                const isCurrent = idx === queueIndex;
                const isDragTarget = dragOverIndex === idx && dragIndex !== idx;
                return (
                  <div
                    key={`${track.id}-${idx}`}
                    draggable
                    onDragStart={(e) => {
                      setDragIndex(idx);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverIndex !== idx) setDragOverIndex(idx);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragIndex !== null && dragIndex !== idx) reorderQueue(dragIndex, idx);
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '2px',
                      background: isCurrent ? 'var(--accent-signal-soft)' : 'transparent',
                      border: isDragTarget ? '1px dashed var(--accent-signal)' : '1px solid transparent',
                      opacity: dragIndex === idx ? 0.45 : 1,
                      cursor: 'grab'
                    }}
                  >
                    <DotsSixVertical size={14} color="var(--text-muted)" />
                    <img
                      src={track.thumbnail || `https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`}
                      alt={track.title}
                      style={{ width: '36px', height: '36px', borderRadius: '5px', objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div
                      style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                      onClick={() => playSong(track, queue, idx, true)}
                    >
                      <div style={{
                        fontSize: '12.5px',
                        fontWeight: isCurrent ? 600 : 500,
                        color: isCurrent ? 'var(--accent-signal)' : 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}>
                        {isCurrent && (isPlaying ? <SpeakerHigh size={12} weight="fill" /> : <Play size={11} weight="fill" />)}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {track.artist}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '2px' }}>
                      <button
                        type="button"
                        className="studio-icon-btn"
                        style={{ width: '24px', height: '24px' }}
                        disabled={idx === 0}
                        onClick={() => reorderQueue(idx, idx - 1)}
                        title="Move up"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        className="studio-icon-btn"
                        style={{ width: '24px', height: '24px' }}
                        disabled={idx === queue.length - 1}
                        onClick={() => reorderQueue(idx, idx + 1)}
                        title="Move down"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        className="studio-icon-btn"
                        style={{ width: '24px', height: '24px' }}
                        onClick={() => removeFromQueue(idx)}
                        title="Remove"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div ref={lyricsScrollRef} style={{ flex: 1, overflowY: 'auto', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {lyricsData?.lines?.length > 0 ? (
            lyricsData.lines.map((line, idx) => {
              const isActive = idx === activeLyricIndex;
              return (
                <div
                  key={idx}
                  className={`inspector-lyric-${idx}`}
                  onClick={() => line.time !== undefined && duration > 0 && seekTo((Math.max(0, line.time - lyricsOffset) / duration) * 100)}
                  style={{
                    fontSize: isActive ? '16px' : '14px',
                    fontWeight: isActive ? 600 : 400,
                    lineHeight: 1.45,
                    color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'color 0.16s ease'
                  }}
                >
                  {line.text}
                </div>
              );
            })
          ) : (
            <div style={{ padding: '48px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.6 }}>
              {lyricsData?.plain || 'No synchronized lyrics available for this track yet.'}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
