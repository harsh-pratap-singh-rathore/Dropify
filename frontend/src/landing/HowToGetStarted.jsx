import React from 'react';

export default function HowToGetStarted() {
  const steps = [
    {
      num: '01',
      title: 'Choose Device',
      desc: 'Pick Android (universal signed v3.7.0 APK) or Windows PC (Anodized Studio Installer or Portable).'
    },
    {
      num: '02',
      title: 'Grab the Build',
      desc: 'Download directly via Vercel high-speed CDN or GitHub Releasesâ€”zero registration required.'
    },
    {
      num: '03',
      title: 'Install Quickly',
      desc: 'Open the APK on Android (enable install from source) or run Setup / Portable .exe on Windows.'
    },
    {
      num: '04',
      title: 'Pure Listening',
      desc: 'Swipe Artwork cards to skip tracks, paste/share YouTube & Spotify links, and enjoy instant ad-free audio.'
    }
  ];

  return (
    <section className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Fast Setup</div>
          <h2 className="section-title font-editorial">Up and listening in 30 seconds.</h2>
          <p className="section-subtitle">
            No account sign-ups, no email verification, and no card details required.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((s, idx) => (
            <div key={idx} className="liquid-glass step-card">
              <div className="liquid-btn-droplet step-number-badge">{s.num}</div>
              <h3 className="step-title font-editorial">{s.title}</h3>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
