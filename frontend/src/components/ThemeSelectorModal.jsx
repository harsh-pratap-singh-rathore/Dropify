import React from 'react';
import { X, Palette, Moon, Sun, Monitor, Check } from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function ThemeSelectorModal({ isOpen, onClose }) {
  const { themeMode, setThemeMode } = usePlayer();
  if (!isOpen) return null;

  const themes = [
    { id: 'dark', title: 'Obsidian Studio', subtitle: 'Matte charcoal (#131417) with warm ivory typography', icon: Moon },
    { id: 'amoled', title: 'Pure Black OLED', subtitle: 'Zero-glare black (#000000) surface theme', icon: Moon },
    { id: 'light', title: 'Studio Stone', subtitle: 'Matte architectural stone (#F4F3EF)', icon: Sun },
    { id: 'system', title: 'System Auto', subtitle: 'Follows Windows OS appearance automatically', icon: Monitor }
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="studio-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon"><Palette size={17} /></div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Theme</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>APPEARANCE MODE</span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={onClose}><X size={16} /></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {themes.map((thm) => {
            const active = themeMode === thm.id;
            const IconComp = thm.icon;
            return (
              <button
                key={thm.id}
                type="button"
                onClick={() => setThemeMode(thm.id)}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: active ? 'var(--accent-signal-soft)' : 'var(--bg-surface)',
                  border: `1px solid ${active ? 'var(--accent-signal)' : 'var(--border-subtle)'}`,
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <IconComp size={17} color={active ? 'var(--accent-signal)' : 'var(--text-secondary)'} />
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{thm.title}</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{thm.subtitle}</div>
                  </div>
                </div>
                {active && <Check size={16} color="var(--accent-signal)" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
