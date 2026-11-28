import React from 'react';
import { X, Gauge, ArrowCounterClockwise, CassetteTape } from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function SpeedPitchModal() {
  const {
    isSpeedModalOpen,
    setIsSpeedModalOpen,
    playbackSpeed,
    setPlaybackSpeed,
    varispeed,
    setVarispeed
  } = usePlayer();

  if (!isSpeedModalOpen) return null;

  const presets = [0.5, 0.75, 0.9, 1.0, 1.1, 1.25, 1.5, 2.0];

  return (
    <div className="modal-backdrop" onClick={() => setIsSpeedModalOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <Gauge size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Tempo & Varispeed</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                TIME-STRETCH & ANALOG PITCH
              </span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={() => setIsSpeedModalOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div style={{ textAlign: 'center', margin: '16px 0 18px' }}>
          <div className="tabular-mono" style={{ fontSize: '36px', fontWeight: 700, color: 'var(--accent-signal)' }}>
            {playbackSpeed.toFixed(2)}x
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {playbackSpeed === 1.0 ? 'Reference Speed' : playbackSpeed < 1.0 ? 'Slowed Tempo' : 'Accelerated Tempo'}
          </div>
        </div>

        <div style={{ marginBottom: '18px' }}>
          <input
            type="range"
            min="0.25"
            max="2.0"
            step="0.05"
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-signal)' }}
          />
          <div className="tabular-mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>0.25x</span>
            <span>1.00x</span>
            <span>2.00x</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '18px' }}>
          {presets.map((rate) => {
            const isSelected = Math.abs(playbackSpeed - rate) < 0.01;
            return (
              <button
                key={rate}
                type="button"
                className={`studio-btn tabular-mono ${isSelected ? 'studio-btn-primary' : ''}`}
                style={{ fontSize: '12.5px' }}
                onClick={() => setPlaybackSpeed(rate)}
              >
                {rate}x
              </button>
            );
          })}
        </div>

        <div
          className="studio-card"
          onClick={() => setVarispeed(!varispeed)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', marginBottom: '18px', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CassetteTape size={18} color={varispeed ? 'var(--accent-signal)' : 'var(--text-secondary)'} />
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 600 }}>Analog Varispeed</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                {varispeed ? 'Alters vocal pitch proportionally with speed' : 'Digital pitch lock enabled'}
              </div>
            </div>
          </div>
          <div className={`studio-toggle ${varispeed ? 'on' : ''}`}>
            <div className="studio-toggle-thumb" />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
          <button
            type="button"
            className="studio-btn"
            onClick={() => {
              setPlaybackSpeed(1.0);
              setVarispeed(false);
            }}
          >
            <ArrowCounterClockwise size={14} />
            <span>Reset 1.0x</span>
          </button>
          <button type="button" className="studio-btn studio-btn-primary" onClick={() => setIsSpeedModalOpen(false)}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
