import React from 'react';
import { X, Dna, Disc, User, Calendar, ArrowSquareOut, Info } from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function SongDnaModal() {
  const { isDnaOpen, setIsDnaOpen, dnaData, isLoadingDna, currentSong } = usePlayer();

  if (!isDnaOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => setIsDnaOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <Dna size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Track Liner Notes & DNA</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                CREDITS, MEANING & ARCHIVE CONTEXT
              </span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={() => setIsDnaOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {isLoadingDna ? (
          <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px' }}>
            Loading track annotations and artist biography...
          </div>
        ) : dnaData ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="studio-card" style={{ padding: '14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              {currentSong?.thumbnailHigh || currentSong?.thumbnail ? (
                <img
                  src={currentSong.thumbnailHigh || currentSong.thumbnail}
                  alt={dnaData.title}
                  style={{ width: '58px', height: '58px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div style={{ width: '58px', height: '58px', borderRadius: '6px', background: 'var(--bg-surface-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Disc size={24} color="var(--text-muted)" />
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {dnaData.title}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--accent-signal)', fontWeight: 500 }}>{dnaData.artist}</div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  {dnaData.album && <span>{dnaData.album}</span>}
                  {dnaData.releaseDate && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={11} /> {dnaData.releaseDate}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="studio-card" style={{ padding: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <Info size={14} /> About the Track
              </div>
              <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>
                {dnaData.meaning}
              </p>
            </div>

            <div className="studio-card" style={{ padding: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <User size={14} /> About the Artist
              </div>
              <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>
                {dnaData.bio}
              </p>
            </div>

            {dnaData.geniusUrl && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <a href={dnaData.geniusUrl} target="_blank" rel="noreferrer" className="studio-btn" style={{ textDecoration: 'none' }}>
                  <span>Open on Genius</span>
                  <ArrowSquareOut size={14} />
                </a>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
