import React from 'react';
import { Disc, FileText, Compass, Check, Video, Sparkles, Radio } from 'lucide-react';
import screenshotTurntable from '../assets/brand/screenshot_turntable.jpg';
import screenshotLyrics from '../assets/brand/screenshot_lyrics.jpg';
import screenshotHome from '../assets/brand/screenshot_home.jpg';

export default function ProductExperience() {
  return (
    <section id="experience" className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Dropify v3.1 Experience</div>
          <h2 className="section-title font-editorial">Refractive glass. Pure acoustics.</h2>
          <p className="section-subtitle">
            Explore the actual Dropify v3.1 Android build—featuring Liquid Glass meniscus lenses, 360° HD dial control, Soria serif editorial typography, and blurred album-art ambience.
          </p>
        </div>

        <div className="experience-layout">
          {/* Row 1: 360° Rotary Dial & Isolated Liquid Droplet Controls */}
          <div className="experience-row">
            <div className="experience-visual">
              <div className="experience-phone-chassis">
                <div className="smartphone-camera-pill">
                  <span className="camera-lens-dot" />
                </div>
                <img src={screenshotTurntable} alt="Dropify v3.1.0 360° HD Dial Screen" loading="lazy" />
              </div>
            </div>

            <div className="experience-content">
              <div className="experience-pills">
                <span className="experience-pill liquid-glass">
                  <Disc size={14} />
                  <span>360° HD Rotary Dial</span>
                </span>
                <span className="experience-pill liquid-glass">
                  <Video size={14} />
                  <span>Art • Dial • Video • Lyrics</span>
                </span>
              </div>

              <h3 className="experience-title font-editorial">
                Tactile 360° rotary dial over blurred artwork ambience.
              </h3>
              <p className="experience-desc">
                Switch fluidly between Cover Art, precision radial 360° Dial, synced Video, and Lyrics via the floating optical capsule. Every transport button floats as an isolated liquid droplet with luminous inner rim highlights above the dynamic color-matched background.
              </p>

              <ul className="experience-bullet-list">
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Crisp HD circular artwork centered inside a precision 60-tick rotary seek dial</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Atelier Audio • Live telemetry pill with luminous liquid-glow progress bar</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Isolated droplet buttons for Shuffle, Previous, Play/Pause, Next, and Repeat</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Row 2: Atelier Home, Spotlight Artists & Floating Liquid Dock */}
          <div className="experience-row reverse">
            <div className="experience-visual">
              <div className="experience-phone-chassis">
                <div className="smartphone-camera-pill">
                  <span className="camera-lens-dot" />
                </div>
                <img src={screenshotHome} alt="Dropify v3.1.0 Home Screen and Liquid Glass Dock" loading="lazy" />
              </div>
            </div>

            <div className="experience-content">
              <div className="experience-pills">
                <span className="experience-pill liquid-glass">
                  <Compass size={14} />
                  <span>Atelier Home</span>
                </span>
                <span className="experience-pill liquid-glass">
                  <Sparkles size={14} />
                  <span>Spotlight Artists</span>
                </span>
              </div>

              <h3 className="experience-title font-editorial">
                Curated Spotlight Artists & a floating Liquid Glass dock.
              </h3>
              <p className="experience-desc">
                Your home canvas organizes listening into a calm hierarchy: translucent quick-action bento pills (`Instant Shuffle`, `My Playlists`, recent stations), curated Spotlight Artists with verified badges, and your Heavy Rotation Top 5 inside a curved glass card—all sitting behind a persistent Liquid Glass Mini-Player and 4-tab navigation dock.
              </p>

              <ul className="experience-bullet-list">
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Pull-to-refresh mixes and ambient quick-play station capsules</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Curated Spotlight Artists row with circular portraits & full discographies</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Heavy Rotation 01–05 chart beneath the optical floating Mini-Player capsule</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Row 3: Box-Free Synced Lyrics */}
          <div className="experience-row">
            <div className="experience-visual">
              <div className="experience-phone-chassis">
                <div className="smartphone-camera-pill">
                  <span className="camera-lens-dot" />
                </div>
                <img src={screenshotLyrics} alt="Dropify v3.1.0 Box-Free Synced Lyrics Screen" loading="lazy" />
              </div>
            </div>

            <div className="experience-content">
              <div className="experience-pills">
                <span className="experience-pill liquid-glass">
                  <FileText size={14} />
                  <span>Box-Free Fluid Lyrics</span>
                </span>
                <span className="experience-pill liquid-glass">
                  <Radio size={14} />
                  <span>LRCLIB + NetEase Engine</span>
                </span>
              </div>

              <h3 className="experience-title font-editorial">
                Box-free lyrics that melt straight into the stage.
              </h3>
              <p className="experience-desc">
                Dropify v3.1 removes heavy borders around lyrics so verses float directly across the blurred album backdrop with glowing active-line emphasis. Powered by multi-provider matching across LRCLIB, NetEase, and Lyrics.ovh with instant manual Sync adjustment.
              </p>

              <ul className="experience-bullet-list">
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Multi-provider exact track verification across LRCLIB, NetEase & Lyrics.ovh</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Adaptive 60–120Hz silky scroll animation synced down to millisecond offsets</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>One-tap offline download, queue addition, and Favorite toggle right beside track title</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
