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
          <div className="section-tag liquid-glass">Dropify v3.7.0 Experience</div>
          <h2 className="section-title font-editorial">Instant audio. Refractive glass.</h2>
          <p className="section-subtitle">
            Explore the actual Dropify v3.7.0 Android buildâ€”featuring Artwork Card stage with swipe gestures, 360Â° HD dial mode, instant Studio Max start (plus optional Lossless FLAC in Settings), and blurred album-art ambience.
          </p>
        </div>

        <div className="experience-layout">
          {/* Row 1: 360Â° Rotary Dial & Isolated Liquid Droplet Controls */}
          <div className="experience-row">
            <div className="experience-visual">
              <div className="experience-phone-chassis">
                <div className="smartphone-camera-pill">
                  <span className="camera-lens-dot" />
                </div>
                <img src={screenshotTurntable} alt="Dropify v3.7.0 Artwork Card & 360Â° HD Dial Screen" loading="lazy" />
              </div>
            </div>

            <div className="experience-content">
              <div className="experience-pills">
                <span className="experience-pill liquid-glass">
                  <Disc size={14} />
                  <span>Artwork Card + 360Â° Dial</span>
                </span>
                <span className="experience-pill liquid-glass">
                  <Video size={14} />
                  <span>Art â€¢ Dial â€¢ Video â€¢ Lyrics</span>
                </span>
              </div>

              <h3 className="experience-title font-editorial">
                Swipeable Artwork Card default &amp; 360Â° rotary dial stage.
              </h3>
              <p className="experience-desc">
                Dropify v3.7.0 opens directly on crisp HD Artwork with a built-in left/right swipe gesture hint to change songs effortlesslyâ€”or switch via the top glass pill into precision radial 360Â° Dial, synced Video, or Lyrics with instant Studio Max audio playback.
              </p>

              <ul className="experience-bullet-list">
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Crisp HD circular artwork centered inside a precision 60-tick rotary seek dial</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Atelier Audio â€¢ Live telemetry pill with luminous liquid-glow progress bar</span>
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
                <img src={screenshotHome} alt="Dropify v3.7.0 Home Screen and Liquid Glass Dock" loading="lazy" />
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
                Your home canvas organizes listening into a calm hierarchy: translucent quick-action bento pills (`Instant Shuffle`, `My Playlists`, recent stations), curated Spotlight Artists with verified badges, and your Heavy Rotation Top 5 inside a curved glass cardâ€”all sitting behind a persistent Liquid Glass Mini-Player and 4-tab navigation dock.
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
                  <span>Heavy Rotation 01â€“05 chart beneath the optical floating Mini-Player capsule</span>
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
                <img src={screenshotLyrics} alt="Dropify v3.7.0 Box-Free Synced Lyrics Screen" loading="lazy" />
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
                Heavy borders stay gone so verses, phonetic romanization, and karaoke syllables float directly across blurred artworkâ€”alongside frosted Library dialogs, YouTube playlist imports, and sharp Liquid Glass contrast.
              </p>

              <ul className="experience-bullet-list">
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Multi-provider exact track verification across LRCLIB, NetEase & Lyrics.ovh</span>
                </li>
                <li className="bullet-item">
                  <span className="liquid-btn-droplet bullet-icon"><Check size={13} /></span>
                  <span>Adaptive 60â€“120Hz silky scroll animation synced down to millisecond offsets</span>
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
