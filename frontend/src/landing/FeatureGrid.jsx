import React from 'react';
import { Sliders, Bell, Disc, Sparkles, Monitor, Radio, LayoutGrid, User, Palette, Database } from 'lucide-react';

export default function FeatureGrid() {
  const features = [
    {
      title: 'Instant Echo-Speed Playback',
      badge: 'New v3.7.0',
      badgeClass: 'badge-android',
      icon: <Radio size={22} />,
      desc: 'Pre-warmed InnerTube Studio Max streams with hedged resolution and 256 KB instant-start chunking eliminate buffering delays. Experimental Lossless FLAC stays strictly opt-in inside Settings.',
      specs: ['Studio Max Default', '256 KB Fast Start', 'Optional FLAC']
    },
    {
      title: 'Complete Parallel Music Search',
      badge: 'v3.7.0 Engine',
      badgeClass: 'badge-android',
      icon: <Sparkles size={22} />,
      desc: 'Runs YouTube Music Detailed, Songs Filter, and YouTube Video searches concurrentlyâ€”merging studio singles, regional releases, covers & remixes while pre-warming top hits.',
      specs: ['3x Concurrent Search', 'Top Result Fix', 'Pre-Armed Play']
    },
    {
      title: 'Artwork Card Stage & 360Â° Dial',
      badge: 'Android & Web',
      badgeClass: 'badge-both',
      icon: <Disc size={22} />,
      desc: 'Opens directly on crisp HD Artwork with a guided swipe-left/right track gestureâ€”and lets you switch seamlessly to 360Â° Rotary Dial, Video, or Lyrics inside the floating pill.',
      specs: ['Art Card Default', 'Swipe Gestures', '360Â° Dial Mode']
    },
    {
      title: 'YouTube & Spotify Link + Share Import',
      badge: 'Up to 500 Tracks',
      badgeClass: 'badge-android',
      icon: <Palette size={22} />,
      desc: 'Paste or Android-share any YouTube playlist, single YouTube video/short link, or Spotify playlist/album directly into Liked Songs, an existing playlist, or a new playlist.',
      specs: ['YT & Spotify Links', 'Android Share Sheet', '500-Track Scale']
    },
    {
      title: 'Liquid Glass Everywhere',
      badge: 'v3.7.0 Refined',
      badgeClass: 'badge-both',
      icon: <LayoutGrid size={22} />,
      desc: 'Unified smoked glass surfaces, sharper specular rims, and crisp contrast extend across Fullscreen Player, Mini-Player, Dock, Library dialogs, playlist pickers, and audio controls.',
      specs: ['Frosted Sheets', 'Specular Rims', '120Hz Spring']
    },
    {
      title: 'Box-Free Synced Lyrics Engine',
      badge: 'v3.7.0 Verified',
      badgeClass: 'badge-both',
      icon: <User size={22} />,
      desc: 'Lyrics float border-free over live blurred artwork with romanization and karaoke syllables, fueled by verified matching across SimpMusic, LRCLIB, NetEase Cloud, and YouTube.',
      specs: ['LRCLIB + NetEase', 'Zero Boxes', 'Instant Offset Sync']
    },
    {
      title: '3-Pane Anodized Studio (Windows PC)',
      badge: 'Windows v3.0 Beta',
      badgeClass: 'badge-windows',
      icon: <Monitor size={22} />,
      desc: 'Desktop-native 3-pane Electron workstation with persistent navigation rail, live collapsible Queue/Lyrics inspector, Dynamic Island HUD, and Windows 11 caption controls.',
      specs: ['3-Pane Studio', 'Dynamic Island', 'Discord RPC']
    },
    {
      title: 'Zero-ANR Offline Downloads & Vault',
      badge: 'v3.7.0 Hardened',
      badgeClass: 'badge-both',
      icon: <Database size={22} />,
      desc: 'Probed range-chunked downloading writes verified offline tracks cleanly with matching containers and retryable progressâ€”alongside a live Spotlight Artist discography engine.',
      specs: ['1 MB Chunking', 'Artist Browse', 'Cache Control']
    },
    {
      title: 'Same-Vibe Radio & Dolby Atmos',
      badge: 'Android & Windows',
      badgeClass: 'badge-both',
      icon: <Sliders size={22} />,
      desc: 'Choose Dolby Atmos Spatial, Stereo Direct, or Mono with Hardware Offload and 10-band DSP EQ, while Same-Vibe Radio extends every queue endlessly.',
      specs: ['Dolby Atmos', 'Same-Vibe Radio', '10-Band EQ']
    }
  ];

  return (
    <section id="features" className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Engineered Capabilities</div>
          <h2 className="section-title font-editorial">Verified builds. Zero fluff.</h2>
          <p className="section-subtitle">
            Every feature listed here runs live in the shipped Dropify v3.7.0 Android APK and Windows v3.0.0-beta.1 Anodized Studio builds.
          </p>
        </div>

        <div className="features-grid">
          {features.map((f, idx) => (
            <div key={idx} className="liquid-glass feature-card">
              <div className="feature-top">
                <div className="liquid-btn-droplet feature-icon-circle" aria-hidden="true">
                  {f.icon}
                </div>
                <span className={`feature-badge ${f.badgeClass}`}>{f.badge}</span>
              </div>
              <h3 className="feature-title font-editorial">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
              <div className="feature-specs">
                {f.specs.map((s, sIdx) => (
                  <span key={sIdx} className="feature-spec-tag">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
