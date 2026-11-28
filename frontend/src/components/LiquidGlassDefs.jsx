import React from 'react';

/**
 * Lightweight Ambient Backdrop Layer for Frosted Glass UI
 */
export function LiquidGlassDefs() {
  return null;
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
