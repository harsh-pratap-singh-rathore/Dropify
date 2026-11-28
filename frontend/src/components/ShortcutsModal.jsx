import React from 'react';
import {
  X,
  Command,
  Play,
  ArrowRight,
  ArrowUp,
  ArrowsOutSimple,
  SpeakerHigh,
  Heart,
  MusicNotes,
  Queue
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

const SHORTCUTS = [
  { key: 'Space / K', desc: 'Play / Pause', icon: Play },
  { key: 'F', desc: 'Fullscreen Now Playing', icon: ArrowsOutSimple },
  { key: 'Q', desc: 'Toggle Queue & Lyrics Panel', icon: Queue },
  { key: 'L', desc: 'Like / Save Current Track', icon: Heart },
  { key: 'M', desc: 'Mute / Unmute Audio', icon: SpeakerHigh },
  { key: 'Left / Right', desc: 'Seek 5s Backward / Forward', icon: ArrowRight },
  { key: 'Shift + Left/Right', desc: 'Previous / Next Track', icon: MusicNotes },
  { key: 'Up / Down', desc: 'Adjust Volume ±5%', icon: ArrowUp }
];

export default function ShortcutsModal() {
  const { isShortcutsOpen, setIsShortcutsOpen } = usePlayer();

  if (!isShortcutsOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => setIsShortcutsOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <Command size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Keyboard Shortcuts</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                DESKTOP TRANSPORT CONTROLS
              </span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={() => setIsShortcutsOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {SHORTCUTS.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                  <IconComp size={15} color="var(--text-secondary)" />
                  <span>{item.desc}</span>
                </div>
                <kbd className="studio-kbd-hint">{item.key}</kbd>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
          <button type="button" className="studio-btn studio-btn-primary" onClick={() => setIsShortcutsOpen(false)}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
