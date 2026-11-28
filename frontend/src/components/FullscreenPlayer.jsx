import React, { useState, useEffect, useRef } from 'react';
import {
  CaretDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  TextAlignLeft,
  Waveform,
  MagnifyingGlass,
  Plus,
  Minus,
  Dna,
  Gauge,
  Moon,
  ShareNetwork,
  DownloadSimple,
  Check,
  Queue,
  Copy,
  Translate
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function FullscreenPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    progress,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    lyricsData,
    setLyricsData,
    activeLyricIndex,
    isLoadingLyrics,
    setIsLoadingLyrics,
    lyricsOffset,
    setLyricsOffset,
    isFullscreenPlayerOpen,
    setIsFullscreenPlayerOpen,
    setIsEqOpen,
    fetchDna,
    setIsSpeedModalOpen,
    sleepTimer,
    setIsSleepTimerModalOpen,
    openShareModal,
    downloadSong,
    downloadedSongs,
    isDownloadingMap,
    audioQuality,
    audioManager
  } = usePlayer();

  const [activeTab, setActiveTab] = useState('lyrics'); // 'lyrics' | 'spectrum'
  const [manualQuery, setManualQuery] = useState('');
  const [showManualSearch, setShowManualSearch] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);
  const [isRomanized, setIsRomanized] = useState(false);
  const canvasRef = useRef(null);
  const lyricsContainerRef = useRef(null);

  useEffect(() => {
    if (currentSong?.id) {
      setManualQuery('');
      setShowManualSearch(false);
    }
  }, [currentSong?.id]);

  useEffect(() => {
    if (activeLyricIndex >= 0 && lyricsContainerRef.current) {
      const el = lyricsContainerRef.current.querySelector(`.lyric-line-${activeLyricIndex}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIndex]);

  // Precision Matte Studio Oscilloscope (No rainbow neon gradients)
  useEffect(() => {
    if (!isFullscreenPlayerOpen || activeTab !== 'spectrum') return;
    let animId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = 56;
    const dataArray = new Uint8Array(bufferLength);
    const peakArray = new Float32Array(bufferLength);
    let frame = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      frame++;

      try {
        if (audioManager?.getFrequencyData) audioManager.getFrequencyData(dataArray);
      } catch (_) {}

      let sum = 0;
      for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
      const isSimulated = !isPlaying || sum < 15;

      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = '#111215';
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural baseline grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let y = 40; y < H; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      const barW = Math.max(5, Math.floor(W / bufferLength));
      for (let i = 0; i < bufferLength; i++) {
        let barH;
        if (isSimulated) {
          const wave = (Math.sin(frame * 0.04 + i * 0.25) + Math.cos(frame * 0.025 + i * 0.14) + 2) / 4;
          barH = isPlaying ? Math.max(8, wave * (H * 0.65)) : 4;
        } else {
          barH = Math.max(4, (dataArray[i] / 255) * (H * 0.8));
        }

        if (barH > peakArray[i]) peakArray[i] = barH;
        else peakArray[i] = Math.max(0, peakArray[i] - 1.5);

        const rx = i * barW + 2;
        const ry = H - 16 - barH;
        const rw = Math.max(2, barW - 4);

        ctx.fillStyle = '#F3F1ED';
        ctx.fillRect(rx, ry, rw, barH);

        // Restrained Braun Signal Amber peak cap
        const peakY = H - 16 - peakArray[i] - 4;
        ctx.fillStyle = '#E06D3B';
        ctx.fillRect(rx, Math.max(4, peakY), rw, 2);
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isFullscreenPlayerOpen, activeTab, audioManager, isPlaying]);

  if (!isFullscreenPlayerOpen || !currentSong) return null;

  const albumArt = currentSong.thumbnailHigh || currentSong.thumbnail || `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg`;
  const isDownloaded = downloadedSongs.some((s) => s.id === currentSong?.id);

  const handleCopyLyrics = () => {
    const text = lyricsData?.lines?.length > 0
      ? lyricsData.lines.map((l) => l.text).join('\n')
      : lyricsData?.plain || '';
    if (!text) return;
    navigator.clipboard.writeText(`${currentSong.title} — ${currentSong.artist}\n\n${text}`).then(() => {
      setCopiedLyrics(true);
      setTimeout(() => setCopiedLyrics(false), 2000);
    }).catch(() => {});
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    setIsLoadingLyrics(true);
    fetch(apiUrl(`/api/lyrics/${currentSong.id}?title=${encodeURIComponent(manualQuery.trim())}&artist=&duration=${currentSong.duration || ''}`))
      .then((res) => res.json())
      .then((data) => {
        setLyricsData(data);
        setIsLoadingLyrics(false);
        setShowManualSearch(false);
      })
      .catch(() => setIsLoadingLyrics(false));
  };

  return (
    <div className="studio-fullscreen">
      <div className="fullscreen-backdrop-art" style={{ backgroundImage: `url(${albumArt})` }} />

      {/* Header */}
      <header className="fullscreen-header-bar">
        <button type="button" className="studio-icon-btn" onClick={() => setIsFullscreenPlayerOpen(false)} title="Minimize (Esc)">
          <CaretDown size={20} weight="bold" />
        </button>

        <div className="right-panel-tabs">
          <button type="button" className={`right-panel-tab ${activeTab === 'lyrics' ? 'active' : ''}`} onClick={() => setActiveTab('lyrics')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <TextAlignLeft size={13} /> Lyrics
            </span>
          </button>
          <button type="button" className={`right-panel-tab ${activeTab === 'spectrum' ? 'active' : ''}`} onClick={() => setActiveTab('spectrum')}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Waveform size={13} /> Spectrum
            </span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button type="button" className="studio-icon-btn" onClick={() => fetchDna(currentSong)} title="Song DNA & Credits">
            <Dna size={16} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => setIsSpeedModalOpen(true)} title="Tempo & Varispeed">
            <Gauge size={16} />
          </button>
          <button
            type="button"
            className={`studio-icon-btn ${sleepTimer?.active ? 'active' : ''}`}
            onClick={() => setIsSleepTimerModalOpen(true)}
            title="Sleep Timer"
          >
            <Moon size={16} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => openShareModal(currentSong)} title="Share">
            <ShareNetwork size={16} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => downloadSong(currentSong)} title="Download Offline">
            {isDownloaded ? <Check size={16} color="var(--accent-ok)" /> : <DownloadSimple size={16} />}
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => setIsEqOpen(true)} title="10-Band EQ">
            <SlidersHorizontal size={16} />
          </button>
        </div>
      </header>

      {/* Main Split Stage */}
      <div className="fullscreen-stage">
        {/* Left: Sharp Album Art + Meta */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', alignItems: 'flex-start' }}>
          <div className="fullscreen-art-frame">
            <img src={albumArt} alt={currentSong.title} />
          </div>
          <div style={{ width: '100%' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.025em', color: 'var(--text-primary)', marginBottom: '4px' }}>
              {currentSong.title}
            </h1>
            <div style={{ fontSize: '15px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              {currentSong.artist}
            </div>
            <span className="studio-telemetry-badge">
              {audioQuality === 'LOSSLESS' ? 'FLAC LOSSLESS' : '320K OPUS'} • 10-BAND DSP
            </span>
          </div>
        </div>

        {/* Right: Lyrics or Studio Spectrum */}
        <div className="fullscreen-lyrics-box">
          {activeTab === 'lyrics' ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)', gap: '8px', flexWrap: 'wrap' }}>
                <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {lyricsData.synced ? 'SYNCED' : 'PLAIN'} • {lyricsData.provider || 'LYRICS'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {lyricsData.synced && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginRight: '6px' }}>
                      <button type="button" className="studio-icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => setLyricsOffset((p) => +(p - 0.5).toFixed(1))}>
                        <Minus size={12} />
                      </button>
                      <span className="tabular-mono" style={{ fontSize: '11px', minWidth: '38px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        {lyricsOffset >= 0 ? `+${lyricsOffset}s` : `${lyricsOffset}s`}
                      </span>
                      <button type="button" className="studio-icon-btn" style={{ width: '26px', height: '26px' }} onClick={() => setLyricsOffset((p) => +(p + 0.5).toFixed(1))}>
                        <Plus size={12} />
                      </button>
                    </div>
                  )}

                  <button type="button" className="studio-btn" style={{ height: '28px', padding: '0 10px', fontSize: '12px' }} onClick={handleCopyLyrics}>
                    {copiedLyrics ? <Check size={12} color="var(--accent-ok)" /> : <Copy size={12} />}
                    <span>{copiedLyrics ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button type="button" className={`studio-btn ${isRomanized ? 'studio-btn-primary' : ''}`} style={{ height: '28px', padding: '0 10px', fontSize: '12px' }} onClick={() => setIsRomanized(!isRomanized)}>
                    <Translate size={12} />
                    <span>{isRomanized ? 'Latin' : 'Romanize'}</span>
                  </button>

                  <button type="button" className="studio-btn" style={{ height: '28px', padding: '0 10px', fontSize: '12px' }} onClick={() => setShowManualSearch(!showManualSearch)}>
                    <MagnifyingGlass size={12} />
                    <span>Match</span>
                  </button>
                </div>
              </div>

              {showManualSearch && (
                <form onSubmit={handleManualSearch} style={{ display: 'flex', gap: '8px', paddingTop: '12px' }}>
                  <input
                    type="text"
                    className="studio-input"
                    placeholder="Search exact song title..."
                    value={manualQuery}
                    onChange={(e) => setManualQuery(e.target.value)}
                  />
                  <button type="submit" className="studio-btn studio-btn-primary">Find</button>
                </form>
              )}

              {isLoadingLyrics ? (
                <div style={{ padding: '48px 0', color: 'var(--text-muted)', fontSize: '14px' }}>Loading lyrics...</div>
              ) : lyricsData.lines?.length > 0 ? (
                <div className="fullscreen-lyrics-scroll" ref={lyricsContainerRef}>
                  {lyricsData.lines.map((line, idx) => (
                    <div
                      key={idx}
                      className={`studio-lyric-line lyric-line-${idx} ${idx === activeLyricIndex ? 'active' : ''}`}
                      onClick={() => line.time !== undefined && duration > 0 && seekTo((Math.max(0, line.time - lyricsOffset) / duration) * 100)}
                    >
                      {isRomanized && line.romanized ? line.romanized : line.text}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '64px 0', color: 'var(--text-muted)', fontSize: '15px', lineHeight: 1.6 }}>
                  {lyricsData.plain || 'Lyrics unavailable for this track.'}
                </div>
              )}
            </>
          ) : (
            <div className="studio-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span className="tabular-mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                56-BAND STUDIO SPECTRUM MONITOR
              </span>
              <canvas ref={canvasRef} width={600} height={280} style={{ width: '100%', height: '280px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Scrubber & Transport */}
      <footer className="fullscreen-controls-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="tabular-mono" style={{ fontSize: '12px', color: 'var(--text-muted)', minWidth: '40px' }}>{formatSeconds(currentTime)}</span>
          <div
            style={{ flex: 1, height: '14px', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              seekTo(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
            }}
          >
            <div style={{ width: '100%', height: '4px', background: 'var(--border-strong)', borderRadius: '9999px', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(0, Math.min(100, progress || 0))}%`, height: '100%', background: 'var(--accent-signal)' }} />
            </div>
          </div>
          <span className="tabular-mono" style={{ fontSize: '12px', color: 'var(--text-muted)', minWidth: '40px', textAlign: 'right' }}>{formatSeconds(duration)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px' }}>
          <button type="button" className="studio-icon-btn" style={{ width: '40px', height: '40px' }} onClick={playPrevious} aria-label="Previous track">
            <SkipBack size={22} weight="fill" />
          </button>
          <button type="button" className="console-play-btn" style={{ width: '48px', height: '48px' }} onClick={togglePlayPause} aria-label={isPlaying ? 'Pause' : 'Play'}>
            {isPlaying ? <Pause size={22} weight="fill" /> : <Play size={22} weight="fill" style={{ marginLeft: '2px' }} />}
          </button>
          <button type="button" className="studio-icon-btn" style={{ width: '40px', height: '40px' }} onClick={() => playNext(true)} aria-label="Next track">
            <SkipForward size={22} weight="fill" />
          </button>
        </div>
      </footer>
    </div>
  );
}
