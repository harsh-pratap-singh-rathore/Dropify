import React from 'react';
import { Sliders, Bell, Disc, Sparkles, Monitor, Radio, LayoutGrid, User, Palette, Database } from 'lucide-react';

export default function FeatureGrid() {
  const features = [
    {
      title: 'Liquid Glass Optical Refraction',
      badge: 'v3.1.0 Core',
      badgeClass: 'badge-both',
      icon: <Sparkles size={22} />,
      desc: 'True optical displacement refraction, 33dp curved edge meniscus depth, dual-masked specular rims, and isolated droplet controls across Mini-Player, Dock & Fullscreen views.',
      specs: ['Optical Lens', '33dp Meniscus', '120Hz Spring']
    },
    {
      title: 'Obsidian-Crimson Identity & Soria Type',
      badge: 'New v3.1.0',
      badgeClass: 'badge-android',
      icon: <Palette size={22} />,
      desc: 'An all-new glossy chrome Obsidian-Crimson emblem paired with the Soria editorial serif font family and smoked titanium / pure black OLED palettes.',
      specs: ['New Emblem', 'Soria Serif', 'Obsidian Dark']
    },
    {
      title: '360° HD Dial & Mode Switcher',
      badge: 'Android & Web',
      badgeClass: 'badge-both',
      icon: <Disc size={22} />,
      desc: 'Switch instantly between Art, 360° Rotary Dial, Video, and Lyrics inside the top glass capsule while scrubbed audio glows smoothly along the timeline.',
      specs: ['360° Dial', 'Art/Video/Lyrics', 'Luminous Seekbar']
    },
    {
      title: 'Box-Free Synced Lyrics Engine',
      badge: 'v3.1.0 Engine',
      badgeClass: 'badge-both',
      icon: <LayoutGrid size={22} />,
      desc: 'Lyrics float border-free over live blurred artwork, fueled by cascading verified matching across LRCLIB, NetEase Cloud, and Lyrics.ovh.',
      specs: ['LRCLIB + NetEase', 'Zero Boxes', 'Instant Offset Sync']
    },
    {
      title: 'Spotlight Artists & Heavy Rotation',
      badge: 'Android & Windows',
      badgeClass: 'badge-both',
      icon: <User size={22} />,
      desc: 'Curated circular artist hubs, pull-to-refresh daily mixes, pure artist discographies free of duplicate re-uploads, and live Heavy Rotation Top 5.',
      specs: ['Artist Hubs', 'Pull-to-Refresh', 'Anti-Reupload']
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
      title: 'Zero-ANR Offline Downloads & Cache',
      badge: 'v3.1.0 Hardened',
      badgeClass: 'badge-both',
      icon: <Database size={22} />,
      desc: 'Background concurrency hardening eliminates freezes while downloading tracks offline, alongside a real-time Stream Cache Manager that keeps saved tracks intact.',
      specs: ['Zero-ANR', 'Offline Vault', 'Cache Control']
    },
    {
      title: 'Same-Vibe Radio & 10-Band DSP EQ',
      badge: 'Android & Windows',
      badgeClass: 'badge-both',
      icon: <Sliders size={22} />,
      desc: 'Sculpt 32Hz–16kHz frequency response with AutoEq presets and varispeed pitch control, then let Same-Vibe Radio extend your queue effortlessly.',
      specs: ['10-Band EQ', 'Same-Vibe Radio', '320k Opus']
    },
    {
      title: 'Media3 Lockscreen & System Tray',
      badge: 'Native OS',
      badgeClass: 'badge-android',
      icon: <Bell size={22} />,
      desc: 'Control playback and Favorite status from Android notification lockscreens or Windows Taskbar Thumbar buttons & global hardware media keys.',
      specs: ['Media3 ExoPlayer', 'Taskbar Thumbar', 'One-Tap Like']
    }
  ];

  return (
    <section id="features" className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Engineered Capabilities</div>
          <h2 className="section-title font-editorial">Verified builds. Zero fluff.</h2>
          <p className="section-subtitle">
            Every feature listed here runs live in the shipped Dropify v3.1.0 Android APK and Windows v3.0.0-beta.1 Anodized Studio builds.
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
