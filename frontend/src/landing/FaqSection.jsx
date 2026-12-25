import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'What is Dropify?',
      a: 'Dropify is an ad-free, open-source music player available for Android (Liquid Glass Beta), Windows PC (Anodized Studio), and Web. It brings studio-grade 320k Opus streaming, a 360Â° HD rotary dial, box-free synced lyrics, and a 10-band graphic equalizer together with zero ads or subscriptions.'
    },
    {
      q: 'What is new in Dropify v3.7.0?',
      a: 'Dropify v3.7.0 makes playback Echo-speed instant by default (pre-warmed Studio Max InnerTube with Experimental Lossless FLAC strictly opt-in inside Settings), fixes incomplete search by running 3 concurrent InnerTube searches, opens Now Playing on the Artwork Card with a first-time left/right swipe hint, adds YouTube playlist/video & Android Share Sheet import (to New Playlist, Existing Playlist, or Liked Songs), and upgrades Library sheets & dialogs to full Liquid Glass.'
    },
    {
      q: 'Is Dropify truly 100% free with zero ads?',
      a: 'Yes. Dropify contains no audio advertisements, video banners, or subscription paywalls. Every audiophile featureâ€”offline storage, 10-band EQ, varispeed, YouTube/Spotify playlist imports, and high-bitrate Opus/AAC streamsâ€”is completely unlocked.'
    },
    {
      q: 'How do I install the Android APK (v3.7.0)?',
      a: "Download dropify-v3.7.0.apk directly to your Android phone. Tap the downloaded APK in your browser or Files app, allow 'Install unknown apps' for that source if prompted once, and confirm Install."
    },
    {
      q: 'Where did the Lossless FLAC & 360Â° Dial options go?',
      a: 'Both remain fully built-in! Studio Max (Opus/AAC) and Artwork Card mode are now the snappy defaults so every song starts instantly. Open Settings â†’ Audio Engine to opt into Experimental Lossless FLAC routes, or tap Dial in the player capsule / toggle "Default to Rotary Dial Mode" in Settings.'
    },
    {
      q: 'How do I install Dropify on Windows PC (v3.0 Beta)?',
      a: "Download Dropify Setup 3.0.0-beta.1.exe (or Dropify-Portable-3.0.0-beta.1.exe if you prefer running without installation) for the 3-pane Anodized Studio desktop app. If Windows SmartScreen appears on the unsigned open-source binary, click 'More info' â†’ 'Run anyway'."
    },
    {
      q: 'Can I still use Dropify directly in my web browser?',
      a: "Yes! Click 'Player' in the top bar (or 'Launch Web Player' in the hero section) anytime to open the Dropify Web Studio directly inside any modern desktop or mobile browser."
    },
    {
      q: 'Does Dropify support offline music downloads & YouTube link import?',
      a: 'Yes! Dropify v3.7.0 features verified 1 MB chunked background downloads plus direct YouTube playlist, single video, and Spotify link imports (up to 500 songs) â€” either by pasting a link in Library or sharing directly from YouTube via the Android Share menu.'
    },
    {
      q: 'How do future updates work?',
      a: 'Both Android and Windows builds check the central Dropify release manifest (/api/updates) automatically. Whenever a new signed release publishes, you receive an in-app update notification while keeping all playlists and liked tracks safe.'
    }
  ];

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section id="faq" className="landing-section">
      <div className="landing-container">
        <div className="section-header">
          <div className="section-tag liquid-glass">Common Questions</div>
          <h2 className="section-title font-editorial">Frequently Asked Questions</h2>
          <p className="section-subtitle">
            Everything you need to know about Dropify v3.7.0, supported platforms, and safe installation.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className={`liquid-glass faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <span className="liquid-btn-droplet faq-chevron">
                    <ChevronDown size={17} />
                  </span>
                </button>
                {isOpen && (
                  <div className="faq-content">
                    <p style={{ margin: 0 }}>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
