import React, { useState } from 'react';
import { X, ShareNetwork, Copy, Check, ArrowSquareOut } from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

export default function ShareModal() {
  const { isShareOpen, setIsShareOpen, shareSong } = usePlayer();
  const [copied, setCopied] = useState(false);

  if (!isShareOpen || !shareSong) return null;

  const universalUrl = `https://song.link/y/${shareSong.id}`;

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="modal-backdrop" onClick={() => setIsShareOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <ShareNetwork size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Share Track</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                UNIVERSAL CROSS-PLATFORM LINK
              </span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={() => setIsShareOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="studio-card" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', marginBottom: '16px' }}>
          <img
            src={shareSong.thumbnailHigh || shareSong.thumbnail || `https://i.ytimg.com/vi/${shareSong.id}/mqdefault.jpg`}
            alt={shareSong.title}
            style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {shareSong.title}
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{shareSong.artist}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          <input type="text" className="studio-input tabular-mono" readOnly value={universalUrl} style={{ fontSize: '12px' }} />
          <button type="button" className="studio-btn studio-btn-primary" onClick={() => handleCopy(universalUrl)}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="studio-btn"
            style={{ flex: 1 }}
            onClick={() => handleCopy(`Listening to "${shareSong.title}" by ${shareSong.artist} — ${universalUrl}`)}
          >
            Copy with Track Info
          </button>
          <a href={universalUrl} target="_blank" rel="noreferrer" className="studio-btn" style={{ flex: 1, textDecoration: 'none' }}>
            <span>Open Page</span>
            <ArrowSquareOut size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
