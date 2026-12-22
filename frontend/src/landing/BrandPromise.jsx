import React from 'react';
import { Sparkles, Ban, Music } from 'lucide-react';

export default function BrandPromise() {
  const promises = [
    {
      number: '01',
      icon: <Sparkles size={26} />,
      headline: '100% Free',
      description:
        'No subscription tiers, no payment walls, and no premium upsells. Every capability—from 320k Opus streaming to offline saves and 10-band DSP EQ—is unlocked from day one.'
    },
    {
      number: '02',
      icon: <Ban size={26} />,
      headline: '100% Ad-Free',
      description:
        'Music should never be interrupted by audio commercials or sponsored popups. Dropify strips away ad clutter so every transition between tracks flows effortlessly.'
    },
    {
      number: '03',
      icon: <Music size={26} />,
      headline: 'Built for Ritual',
      description:
        'Designed like fine acoustic hardware layered behind refractive Liquid Glass: instant Studio Max audio, swipeable Artwork Cards, 360° dial scrubbing, and box-free lyrics.'
    }
  ];

  return (
    <section className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Our Core Philosophy</div>
          <h2 className="section-title font-editorial">Built for listeners, not advertisers.</h2>
          <p className="section-subtitle">
            Most streaming platforms became crowded storefronts. Dropify brings focus back to sound clarity, editorial craft, and uninterrupted playback.
          </p>
        </div>

        <div className="promise-grid">
          {promises.map((p, idx) => (
            <div key={idx} className="liquid-glass promise-card">
              <div className="liquid-btn-droplet promise-icon-droplet" aria-hidden="true">
                {p.icon}
              </div>
              <span className="promise-number">PILLAR // {p.number}</span>
              <h3 className="promise-headline font-editorial">{p.headline}</h3>
              <p className="promise-text">{p.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
