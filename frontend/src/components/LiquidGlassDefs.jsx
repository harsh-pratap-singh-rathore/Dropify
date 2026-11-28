import React from 'react';

/**
 * Global SVG Optical Refraction & Chromatic Aberration Filter + Live Ambient Mesh Backdrop
 * Ported from Echo Music's Apple-matched Liquid Glass Beta pipeline (GlassEffect.kt).
 */
export function LiquidGlassDefs() {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: 'fixed',
        width: 0,
        height: 0,
        pointerEvents: 'none',
        visibility: 'hidden'
      }}
    >
      <defs>
        <filter id="liquid-glass-lens" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="3" result="smoothNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothNoise"
            scale="6"
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
        </filter>
      </defs>
    </svg>
  );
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
