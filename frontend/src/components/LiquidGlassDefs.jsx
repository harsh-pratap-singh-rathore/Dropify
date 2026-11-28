import React from 'react';

/**
 * Lightweight Ambient Backdrop Layer for Liquid Glass refraction
 * Zero SVG turbulence shaders; uses GPU-friendly blurred art or static studio gradient mesh.
 */
export function LiquidGlassDefs() {
  return null;
}

export function AmbientLiquidBackdrop({ currentSong, isPlaying }) {
  const art = currentSong?.thumbnailHigh || currentSong?.thumbnail || (currentSong?.id ? `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg` : null);

  return (
    <div
      aria-hidden="true"
      className={`ambient-liquid-backdrop ${isPlaying ? 'is-playing' : ''}`}
    >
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
