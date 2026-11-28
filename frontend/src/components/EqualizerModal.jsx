import React, { useMemo } from 'react';
import {
  X,
  SlidersHorizontal,
  ArrowCounterClockwise,
  WaveSine,
  ArrowsLeftRight
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';

const PRESETS = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Bass Boost': [5, 4.5, 3.5, 2, 0, 0, 0, 1, 2, 2.5],
  'Vocal Clarity': [-2, -1, 0, 1.5, 3, 3.5, 3, 2, 1, 0],
  Electronic: [4.5, 4, 2, 0, -1, 1, 2, 3, 4, 4.5],
  Rock: [4, 3, 1.5, 0, -1, 0.5, 1.5, 2.5, 3.5, 4],
  Audiophile: [1.5, 1, 0.5, 0, 0, 0, 0.5, 1, 1.5, 2]
};

const FREQ_LABELS = ['32Hz', '64Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'];

export default function EqualizerModal() {
  const {
    isEqOpen,
    setIsEqOpen,
    isEqualizerEnabled,
    setIsEqualizerEnabled,
    eqGains,
    updateEqGain,
    stereoWidth,
    updateStereoWidth,
    crossfadeDuration,
    setCrossfadeDuration
  } = usePlayer();

  const activePreset = useMemo(() => {
    for (const [name, gains] of Object.entries(PRESETS)) {
      if (gains.every((g, i) => Math.abs(g - (eqGains[i] || 0)) < 0.1)) return name;
    }
    return 'Custom';
  }, [eqGains]);

  const { curvePath, areaPath, nodePoints } = useMemo(() => {
    const W = 540;
    const H = 110;
    const padX = 24;
    const stepX = (W - padX * 2) / (FREQ_LABELS.length - 1);
    const midY = H / 2;

    const pts = (eqGains || []).map((gain, i) => {
      const x = padX + i * stepX;
      const clamped = Math.max(-12, Math.min(12, gain || 0));
      const y = midY - (clamped / 12) * (midY - 12);
      return { x, y, gain: clamped };
    });

    if (pts.length === 0) return { curvePath: '', areaPath: '', nodePoints: [] };

    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const area = `${path} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`;
    return { curvePath: path, areaPath: area, nodePoints: pts };
  }, [eqGains]);

  if (!isEqOpen) return null;

  const applyPreset = (name) => {
    const gains = PRESETS[name];
    if (gains) gains.forEach((v, idx) => updateEqGain(idx, v));
  };

  return (
    <div className="modal-backdrop" onClick={() => setIsEqOpen(false)}>
      <div className="studio-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="studio-modal-header">
          <div className="studio-modal-title-group">
            <div className="studio-modal-icon">
              <SlidersHorizontal size={17} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>10-Band Parametric DSP</h2>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                REAL-TIME BIQUAD PEAKING FILTER CHAIN
              </span>
            </div>
          </div>
          <button type="button" className="studio-icon-btn" onClick={() => setIsEqOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Enable & Preset Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className={`studio-toggle ${isEqualizerEnabled ? 'on' : ''}`} onClick={() => setIsEqualizerEnabled(!isEqualizerEnabled)}>
              <div className="studio-toggle-thumb" />
            </div>
            <span style={{ fontSize: '13px', fontWeight: 600 }}>
              {isEqualizerEnabled ? 'DSP Enabled' : 'Bypassed'}
            </span>
          </div>

          <button type="button" className="studio-btn" style={{ height: '28px', padding: '0 10px', fontSize: '12px' }} onClick={() => applyPreset('Flat')}>
            <ArrowCounterClockwise size={13} />
            <span>Reset Flat</span>
          </button>
        </div>

        <div className="mood-segment-row" style={{ marginBottom: '14px' }}>
          {Object.keys(PRESETS).map((name) => (
            <button
              key={name}
              type="button"
              className={`mood-segment-btn ${activePreset === name ? 'active' : ''}`}
              onClick={() => applyPreset(name)}
            >
              {name}
            </button>
          ))}
        </div>

        {/* Matte Studio Frequency Response Graph */}
        <div style={{ position: 'relative', height: '112px', background: '#111215', border: '1px solid var(--border-subtle)', borderRadius: '10px', overflow: 'hidden', marginBottom: '16px' }}>
          <svg viewBox="0 0 540 110" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
            <defs>
              <linearGradient id="studioEqArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E06D3B" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#E06D3B" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            <line x1="0" y1="16" x2="540" y2="16" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="55" x2="540" y2="55" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
            <line x1="0" y1="94" x2="540" y2="94" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="3 3" />
            {isEqualizerEnabled && <path d={areaPath} fill="url(#studioEqArea)" />}
            <path d={curvePath} fill="none" stroke={isEqualizerEnabled ? '#E06D3B' : '#555'} strokeWidth="2" strokeLinecap="round" />
            {nodePoints.map((node, i) => (
              <circle
                key={i}
                cx={node.x}
                cy={node.y}
                r="3.5"
                fill={isEqualizerEnabled ? '#F3F1ED' : '#666'}
                stroke="#111215"
                strokeWidth="1.5"
              />
            ))}
          </svg>
          <span className="tabular-mono" style={{ position: 'absolute', top: '4px', left: '8px', fontSize: '10px', color: '#6A6C73' }}>+12dB</span>
          <span className="tabular-mono" style={{ position: 'absolute', bottom: '4px', left: '8px', fontSize: '10px', color: '#6A6C73' }}>-12dB</span>
        </div>

        {/* 10 Vertical Fader Sliders */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '6px', padding: '12px', background: 'var(--bg-surface)', borderRadius: '10px', border: '1px solid var(--border-subtle)', marginBottom: '16px' }}>
          {eqGains.map((gain, idx) => (
            <div key={FREQ_LABELS[idx]} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <span className="tabular-mono" style={{ fontSize: '10.5px', color: gain !== 0 ? 'var(--accent-signal)' : 'var(--text-muted)' }}>
                {gain > 0 ? `+${gain}` : gain}
              </span>
              <input
                type="range"
                min="-12"
                max="12"
                step="0.5"
                value={gain}
                disabled={!isEqualizerEnabled}
                onChange={(e) => updateEqGain(idx, parseFloat(e.target.value))}
                style={{ writingMode: 'vertical-lr', direction: 'rtl', height: '108px', accentColor: 'var(--accent-signal)', cursor: 'pointer' }}
                aria-label={FREQ_LABELS[idx]}
              />
              <span className="tabular-mono" style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{FREQ_LABELS[idx]}</span>
            </div>
          ))}
        </div>

        {/* Stereo Width & Crossfade */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="studio-card" style={{ padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                <WaveSine size={14} /> Stereo Widener
              </span>
              <span className="tabular-mono" style={{ fontSize: '12px', color: 'var(--accent-signal)' }}>{stereoWidth.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0"
              max="2.0"
              step="0.05"
              value={stereoWidth}
              onChange={(e) => updateStereoWidth(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-signal)' }}
            />
          </div>

          <div className="studio-card" style={{ padding: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600 }}>
                <ArrowsLeftRight size={14} /> Crossfade
              </span>
              <span className="tabular-mono" style={{ fontSize: '12px', color: 'var(--accent-signal)' }}>{crossfadeDuration}s</span>
            </div>
            <input
              type="range"
              min="0"
              max="8"
              step="0.5"
              value={crossfadeDuration}
              onChange={(e) => setCrossfadeDuration(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-signal)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
