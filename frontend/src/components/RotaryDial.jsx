import React, { useRef, useState, useCallback, useEffect } from 'react';

export default function RotaryDial({
  progress = 0,
  onSeek,
  albumArt,
  title,
  isPlaying = false,
  size = 280
}) {
  const dialRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const clampedProgress = Math.max(0, Math.min(100, progress || 0));
  const angleDeg = (clampedProgress / 100) * 360;

  const calculateProgressFromEvent = useCallback((clientX, clientY) => {
    if (!dialRef.current) return null;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    // 0 degrees at top (12 o'clock), clockwise
    let rad = Math.atan2(dy, dx) + Math.PI / 2;
    if (rad < 0) rad += Math.PI * 2;
    const pct = (rad / (Math.PI * 2)) * 100;
    return Math.max(0, Math.min(100, pct));
  }, []);

  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    const pct = calculateProgressFromEvent(e.clientX, e.clientY);
    if (pct !== null && onSeek) onSeek(pct);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handlePointerMove = (e) => {
      const pct = calculateProgressFromEvent(e.clientX, e.clientY);
      if (pct !== null && onSeek) onSeek(pct);
    };
    const handlePointerUp = () => {
      setIsDragging(false);
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, calculateProgressFromEvent, onSeek]);

  const radius = size / 2 - 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  // Knob coordinates
  const knobRad = ((angleDeg - 90) * Math.PI) / 180;
  const knobX = size / 2 + radius * Math.cos(knobRad);
  const knobY = size / 2 + radius * Math.sin(knobRad);

  // 48 Atelier tick marks
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const tickDeg = (i / 48) * 360;
    const isActive = tickDeg <= angleDeg;
    const isMajor = i % 4 === 0;
    const rOuter = size / 2 - 2;
    const rInner = rOuter - (isMajor ? 7 : 4);
    const rad = ((tickDeg - 90) * Math.PI) / 180;
    return {
      x1: size / 2 + rInner * Math.cos(rad),
      y1: size / 2 + rInner * Math.sin(rad),
      x2: size / 2 + rOuter * Math.cos(rad),
      y2: size / 2 + rOuter * Math.sin(rad),
      isActive,
      isMajor
    };
  });

  return (
    <div
      ref={dialRef}
      onPointerDown={handlePointerDown}
      role="slider"
      aria-label="360 degree rotary track scrubber"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clampedProgress)}
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        touchAction: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        <defs>
          <filter id="atelier-tip-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Precision Perimeter Ticks */}
        {ticks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isActive ? 'rgba(var(--ambient-rgb, 224, 109, 59), 0.92)' : 'rgba(255, 255, 255, 0.16)'}
            strokeWidth={t.isMajor ? 1.8 : 1}
            strokeLinecap="round"
          />
        ))}

        {/* Track Rail */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.09)"
          strokeWidth={4}
        />

        {/* Active Ambient Accent Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(var(--ambient-rgb, 224, 109, 59))"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: isDragging ? 'none' : 'stroke-dashoffset 0.12s linear',
            filter: 'drop-shadow(0 0 10px rgba(var(--ambient-rgb, 224, 109, 59), 0.55))'
          }}
        />

        {/* Glowing Droplet Scrub Knob */}
        <circle
          cx={knobX}
          cy={knobY}
          r={isDragging ? 8.5 : 6.5}
          fill="#F3F1ED"
          stroke="rgb(var(--ambient-rgb, 224, 109, 59))"
          strokeWidth={2}
          filter="url(#atelier-tip-glow)"
          style={{ transition: isDragging ? 'none' : 'r 0.15s ease' }}
        />
      </svg>

      {/* Center Rotating Vinyl Artwork Disc with Ambient Halo */}
      <div
        style={{
          width: `${size - 68}px`,
          height: `${size - 68}px`,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '1.5px solid rgba(var(--ambient-rgb, 224, 109, 59), 0.36)',
          boxShadow: isPlaying
            ? '0 18px 46px rgba(0, 0, 0, 0.72), 0 0 42px rgba(var(--ambient-rgb, 224, 109, 59), 0.32)'
            : '0 10px 28px rgba(0, 0, 0, 0.6)',
          position: 'relative',
          pointerEvents: 'none',
          transition: 'box-shadow 0.4s ease, border-color 0.4s ease',
          animation: 'studioSpin 18s linear infinite',
          animationPlayState: isPlaying ? 'running' : 'paused'
        }}
      >
        <img
          src={albumArt}
          alt={title || 'Album Artwork'}
          onError={(e) => {
            if (e.currentTarget.src.includes('maxresdefault.jpg')) {
              e.currentTarget.src = e.currentTarget.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
            }
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'radial-gradient(circle, transparent 42%, rgba(0, 0, 0, 0.35) 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.28)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '16px',
            height: '16px',
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: '#131417',
            border: '2px solid rgba(255, 255, 255, 0.45)',
            boxShadow: '0 0 8px rgba(0, 0, 0, 0.65)'
          }}
        />
      </div>
    </div>
  );
}
