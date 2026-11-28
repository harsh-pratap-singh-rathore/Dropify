import React from 'react';

/**
 * ============================================================================
 * LIQUID GLASS: SVG OPTICAL REFRACTION LENS (LOCKED SKILL SPECIFICATION)
 * ============================================================================
 * Parameters locked by /liquid-glass specification:
 *  - baseFrequency: 0.009 0.009
 *  - stdDeviation: 20
 *  - scale: 48
 */
export function LiquidGlassDefs({
  id = 'liquid-lens-filter',
  roughness = 0.009,
  smoothness = 20,
  refractionScale = 48
}) {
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
        <filter
          id={id}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency={`${roughness} ${roughness}`}
            numOctaves="2"
            seed="7"
            result="rawNoise"
          />
          <feGaussianBlur
            in="rawNoise"
            stdDeviation={smoothness}
            result="smoothedNormals"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothedNormals"
            scale={refractionScale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="refractedBackdrop"
          />
        </filter>
      </defs>
    </svg>
  );
}

export function LiquidGlassCard({
  children,
  className = '',
  withRefraction = true,
  style = {},
  ...props
}) {
  const classes = [
    'liquid-glass',
    withRefraction ? 'with-refraction' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={style} {...props}>
      {children}
    </div>
  );
}

export function LiquidGlassButton({
  children,
  className = '',
  style = {},
  onClick,
  ...props
}) {
  return (
    <button
      type="button"
      className={`liquid-btn-droplet ${className}`.trim()}
      style={style}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

export function LiquidGlassPlayButton({
  children,
  className = '',
  style = {},
  onClick,
  ...props
}) {
  return (
    <button
      type="button"
      className={`liquid-btn-droplet play-btn-hero ${className}`.trim()}
      style={style}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

export function AmbientLiquidBackdrop({ currentSong }) {
  const art =
    currentSong?.thumbnailHigh ||
    currentSong?.thumbnail ||
    (currentSong?.id ? `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg` : null);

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

export default LiquidGlassCard;
