import React from 'react';
import { Download, Play } from 'lucide-react';
import dropifyIcon from '../assets/brand/dropify_icon.png';

export default function FinalCta({ onLaunchWebPlayer }) {
  return (
    <section className="landing-section" style={{ paddingTop: 40, paddingBottom: 72 }}>
      <div className="landing-container">
        <div className="final-cta-card liquid-glass with-refraction">
          <div className="final-cta-emblem">
            <img src={dropifyIcon} alt="Dropify Emblem" className="final-cta-icon" />
          </div>

          <div className="final-cta-badge">DROPIFY V3.7.0 // INSTANT LIQUID GLASS</div>

          <h2 className="final-cta-title font-editorial">
            Ready for pure music <br />
            in Liquid Glass?
          </h2>

          <p className="final-cta-subtitle">
            â€œYour music. Your rules.â€ Experience instant Echo-speed Studio Max playback, swipeable Artwork Card + 360Â° HD dial, YouTube &amp; Spotify 500-song imports, box-free synced lyrics, and Anodized Studio on Android and Windows PC.
          </p>

          <div className="final-cta-buttons">
            <a href="#downloads" className="lg-btn lg-btn-crimson">
              <Download size={18} />
              <span>Get Dropify v3.7.0 Free</span>
            </a>

            {onLaunchWebPlayer && (
              <button
                type="button"
                onClick={onLaunchWebPlayer}
                className="lg-btn lg-btn-glass"
              >
                <Play size={17} fill="currentColor" />
                <span>Launch Web Player</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
