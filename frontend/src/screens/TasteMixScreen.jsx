import React, { useState, useEffect } from 'react';
import {
  Play,
  ArrowsClockwise,
  Sparkle
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

export default function TasteMixScreen() {
  const [tasteData, setTasteData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { playSong, currentSong } = usePlayer();

  const fetchTasteMix = () => {
    setIsLoading(true);
    fetch(apiUrl('/api/taste/mix?count=24'))
      .then((res) => res.json())
      .then((data) => {
        setTasteData(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchTasteMix();
  }, []);

  const handlePlayAll = () => {
    if (tasteData?.tracks?.length > 0) {
      playSong(tasteData.tracks[0], tasteData.tracks, 0, true);
    }
  };

  return (
    <div>
      {/* Clean Editorial Header */}
      <div className="studio-page-header" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Sparkle size={14} weight="fill" color="var(--accent-signal)" />
            <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Circadian Taste Profile
            </span>
          </div>
          <h1 className="studio-page-title">{tasteData?.title || 'Personalized Taste Mix'}</h1>
          {tasteData?.description && (
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>{tasteData.description}</p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="studio-telemetry-badge">PLAY 2.0X • LIKE +5.0 • SKIP -3.0</span>
          <button type="button" className="studio-icon-btn" onClick={fetchTasteMix} disabled={isLoading} title="Regenerate Mix">
            <ArrowsClockwise size={16} className={isLoading ? 'spin-icon' : ''} />
          </button>
          <button type="button" className="studio-btn studio-btn-primary" onClick={handlePlayAll} disabled={isLoading || !tasteData?.tracks?.length}>
            <Play size={13} weight="fill" />
            <span>Play Mix</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: '48px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
          Synthesizing mix from your listening rotation...
        </div>
      ) : tasteData?.tracks?.length > 0 ? (
        <div className="studio-track-table" style={{ marginTop: '18px' }}>
          <div className="studio-table-header">
            <span>#</span>
            <span></span>
            <span>Title</span>
            <span className="col-artist-header">Artist</span>
            <span className="col-time-header" style={{ textAlign: 'right' }}>Time</span>
            <span></span>
          </div>
          {tasteData.tracks.map((track, idx) => {
            const isCurrent = currentSong?.id === track.id;
            return (
              <div
                key={track.id}
                className={`studio-table-row ${isCurrent ? 'is-current' : ''}`}
                onClick={() => playSong(track, tasteData.tracks, idx, true)}
              >
                <span className="tabular-mono" style={{ fontSize: '12px', color: isCurrent ? 'var(--accent-signal)' : 'var(--text-muted)' }}>
                  {idx + 1}
                </span>
                <img
                  src={track.thumbnail || `https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`}
                  alt={track.title}
                  className="studio-table-thumb"
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, color: isCurrent ? 'var(--accent-signal)' : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {track.title}
                  </div>
                  <div className="mobile-inline-artist" style={{ fontSize: '11.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {track.artist}
                  </div>
                </div>
                <span className="col-artist-cell" style={{ fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {track.artist}
                </span>
                <span className="tabular-mono col-time-cell" style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>
                  {track.durationFormatted || '3:30'}
                </span>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Play size={14} weight="fill" color="var(--text-muted)" />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="studio-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)', marginTop: '18px' }}>
          Play or like a few tracks to initialize your Taste Mix.
        </div>
      )}
    </div>
  );
}
