import React from 'react';

/**
 * Liquid Glass Optical Refraction Filter (#liquid-lens-filter) + Ambient Backdrop
 * Combines locked SVG displacement refraction with frosted glass ambient backing.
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
        visibility: 'hidden',
        zIndex: -9999
      }}
    >
      <defs>
        <filter id="liquid-lens-filter" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.009" numOctaves="2" seed="7" result="rawNoise" />
          <feGaussianBlur in="rawNoise" stdDeviation="20" result="smoothedNormals" />
          <feDisplacementMap in="SourceGraphic" in2="smoothedNormals" scale="48" xChannelSelector="R" yChannelSelector="G" result="refractedBackdrop" />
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
