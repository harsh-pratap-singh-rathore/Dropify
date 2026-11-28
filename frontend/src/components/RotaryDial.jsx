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
            stroke={t.isActive ? 'rgba(207, 212, 234, 0.85)' : 'rgba(255, 255, 255, 0.14)'}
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
          stroke="rgba(255, 255, 255, 0.08)"
          strokeWidth={4}
        />

        {/* Active Silver Lavender Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--atelier-lavender, #CFD4EA)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: isDragging ? 'none' : 'stroke-dashoffset 0.12s linear',
            filter: 'drop-shadow(0 0 8px rgba(207, 212, 234, 0.45))'
          }}
        />

        {/* Glowing Droplet Scrub Knob */}
        <circle
          cx={knobX}
          cy={knobY}
          r={isDragging ? 8 : 6}
          fill="#F2F4F8"
          stroke="#0B0B0D"
          strokeWidth={2}
          filter="url(#atelier-tip-glow)"
          style={{ transition: isDragging ? 'none' : 'r 0.15s ease' }}
        />
      </svg>

      {/* Center Circular Artwork with Frosted Specular Rim */}
      <div
        style={{
          width: `${size - 68}px`,
          height: `${size - 68}px`,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '1.5px solid rgba(255, 255, 255, 0.16)',
          boxShadow: isPlaying
            ? '0 16px 40px rgba(0, 0, 0, 0.75), 0 0 28px rgba(207, 212, 234, 0.18)'
            : '0 10px 28px rgba(0, 0, 0, 0.65)',
          position: 'relative',
          pointerEvents: 'none',
          transition: 'box-shadow 0.4s ease'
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
            objectFit: 'cover',
            transform: isPlaying ? 'scale(1.04)' : 'scale(1)',
            transition: 'transform 0.6s ease'
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)'
          }}
        />
      </div>
    </div>
  );
}
