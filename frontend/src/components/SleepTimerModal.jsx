import React from 'react';
import { X, Moon, Clock, Check, SpeakerSlash } from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function SleepTimerModal() {
  const {
    isSleepTimerModalOpen,
    setIsSleepTimerModalOpen,
    sleepTimer,
    startSleepTimer,
    clearSleepTimer
  } = usePlayer();

  if (!isSleepTimerModalOpen) return null;

  const presets = [
    { label: '5 Minutes', value: 5 },
    { label: '10 Minutes', value: 10 },
    { label: '15 Minutes', value: 15 },
    { label: '30 Minutes', value: 30 },
    { label: '45 Minutes', value: 45 },
    { label: '60 Minutes', value: 60 },
    { label: 'End of Current Track', value: -1 }
  ];

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="modal-backdrop" onClick={() => setIsSleepTimerModalOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '400px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <Moon size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Sleep Timer</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                SMOOTH FADE-OUT & PAUSE
              </span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={() => setIsSleepTimerModalOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {sleepTimer.active && (
          <div className="studio-card" style={{ padding: '14px', marginBottom: '14px', textAlign: 'center', borderColor: 'var(--accent-signal)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--accent-signal)', fontSize: '12px', fontWeight: 600 }}>
              <Clock size={14} />
              <span>{sleepTimer.pauseAtSongEnd ? 'Stopping after current track' : 'Countdown active'}</span>
            </div>
            {!sleepTimer.pauseAtSongEnd && (
              <div className="tabular-mono" style={{ fontSize: '28px', fontWeight: 700, margin: '6px 0' }}>
                {formatCountdown(sleepTimer.remainingSeconds)}
              </div>
            )}
            <button type="button" className="studio-btn" onClick={clearSleepTimer} style={{ height: '28px', fontSize: '12px', color: 'var(--accent-like)' }}>
              Cancel Timer
            </button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {presets.map((item) => {
            const isSelected = sleepTimer.active && (item.value === -1 ? sleepTimer.pauseAtSongEnd : sleepTimer.initialMinutes === item.value);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  startSleepTimer(item.value);
                  setIsSleepTimerModalOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: isSelected ? 'var(--accent-signal-soft)' : 'var(--bg-surface)',
                  border: `1px solid ${isSelected ? 'var(--accent-signal)' : 'var(--border-subtle)'}`,
                  color: 'var(--text-primary)',
                  fontSize: '13.5px',
                  fontWeight: isSelected ? 600 : 500,
                  cursor: 'pointer'
                }}
              >
                <span>{item.label}</span>
                {isSelected && <Check size={15} color="var(--accent-signal)" />}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '14px', color: 'var(--text-muted)', fontSize: '12px' }}>
          <SpeakerSlash size={13} />
          <span>Volume fades gradually over 3 seconds before stopping.</span>
        </div>
      </div>
    </div>
  );
}
