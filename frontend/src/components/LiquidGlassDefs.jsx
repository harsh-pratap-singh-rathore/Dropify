import React from 'react';

/**
 * Lightweight no-op exports replacing heavy SVG optical refraction lenses
 * with fast Frosted Matte Studio surfaces (zero Chromium SVG displacement overhead).
 */
export function LiquidGlassDefs() {
  return null;
}

export function LiquidGlassCard({ children, className = '', style = {}, ...props }) {
  return (
    <div className={`studio-card ${className}`.trim()} style={style} {...props}>
      {children}
    </div>
  );
}

export function LiquidGlassButton({ children, className = '', style = {}, onClick, ...props }) {
  return (
    <button type="button" className={`studio-icon-btn ${className}`.trim()} style={style} onClick={onClick} {...props}>
      {children}
    </button>
  );
}

export function LiquidGlassPlayButton({ children, className = '', style = {}, onClick, ...props }) {
  return (
    <button type="button" className={`console-play-btn ${className}`.trim()} style={style} onClick={onClick} {...props}>
      {children}
    </button>
  );
}

export function AmbientLiquidBackdrop({ currentSong }) {
  const art = currentSong?.thumbnailHigh || currentSong?.thumbnail || (currentSong?.id ? `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg` : null);

  return (
    <div aria-hidden="true" className="ambient-liquid-backdrop">
      {art ? (
        <div
          className="ambient-liquid-art"
          style={{ backgroundImage: `url(${art})` }}
        />
      ) : (
        <div className="ambient-liquid-mesh" />
      )}
      <div className="ambient-liquid-vignette" />
    </div>
  );
}
