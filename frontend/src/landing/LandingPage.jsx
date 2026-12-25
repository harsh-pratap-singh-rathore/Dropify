import React, { useState, useEffect } from 'react';
import './LandingPage.css';
import useTheme from './useTheme';
import useDownloads from './useDownloads';

import Navbar from './Navbar';
import HeroSection from './HeroSection';
import RemappedHomeShowcase from './RemappedHomeShowcase';
import BrandPromise from './BrandPromise';
import ProductExperience from './ProductExperience';
import FeatureGrid from './FeatureGrid';
import PlatformShowcase from './PlatformShowcase';
import DownloadCenter from './DownloadCenter';
import HowToGetStarted from './HowToGetStarted';
import FaqSection from './FaqSection';
import FinalCta from './FinalCta';
import Footer from './Footer';
import ChecksumModal from './ChecksumModal';
import { LiquidGlassDefs } from '../components/LiquidGlassDefs';

export default function LandingPage({ onLaunchWebPlayer }) {
  const [checksumModalOpen, setChecksumModalOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const downloadTracker = useDownloads();

  // Smooth scroll support for anchor hash links
  useEffect(() => {
    const handleHashClick = (e) => {
      const target = e.target.closest('a[href^="#"]');
      if (target) {
        const hash = target.getAttribute('href');
        if (hash && hash !== '#') {
          const el = document.querySelector(hash);
          if (el) {
            e.preventDefault();
            el.scrollIntoView({ behavior: 'smooth' });
            window.history.pushState(null, '', hash);
          }
        }
      }
    };

    document.addEventListener('click', handleHashClick);
    return () => document.removeEventListener('click', handleHashClick);
  }, []);

  return (
    <div className={`dropify-landing ${theme === 'dark' ? 'dark' : ''}`} data-theme={theme}>
      {/* Root SVG Optical Displacement Filter (#liquid-lens-filter) */}
      <LiquidGlassDefs />

      {/* Optical Refraction Stage Backdrop (Drifting Orbs, Optical Grid & Typography for Lens Bending) */}
      <div className="liquid-viewport-backdrop" aria-hidden="true">
        <div className="ambient-orb orb-crimson" />
        <div className="ambient-orb orb-cobalt" />
        <div className="ambient-orb orb-amber" />
        <div className="ambient-orb orb-slate" />
        <div className="optical-grid-layer" />
        <div className="optical-watermark-layer">
          <span>DROPIFY â€¢ LIQUID GLASS BETA</span>
        </div>
      </div>

      {/* Tier 1: Floating Liquid Glass Sticky Navigation */}
      <Navbar onLaunchWebPlayer={onLaunchWebPlayer} theme={theme} toggleTheme={toggleTheme} />

      {/* Hero Section with Obsidian-Crimson Emblem & Latest v3.7.0 Highlights */}
      <HeroSection onLaunchWebPlayer={onLaunchWebPlayer} downloadTracker={downloadTracker} />

      {/* Live Interactive 4-Track Liquid Glass Sandbox */}
      <RemappedHomeShowcase onLaunchWebPlayer={onLaunchWebPlayer} />

      {/* Brand Philosophy */}
      <BrandPromise />

      {/* Real v3.7.0 Screenshots Showcase (Artwork Card + Dial, Home, Box-Free Lyrics) */}
      <ProductExperience />

      {/* Verified v3.7.0 + Windows v3.0 Features Bento Grid */}
      <FeatureGrid />

      {/* Native Android & Anodized Studio Windows Showcase */}
      <PlatformShowcase />

      {/* Download Center & Preserved Real-Time Download Engine */}
      <DownloadCenter
        onOpenChecksumModal={() => setChecksumModalOpen(true)}
        downloadTracker={downloadTracker}
      />

      {/* Setup Steps */}
      <HowToGetStarted />

      {/* FAQ Accordion */}
      <FaqSection />

      {/* Final CTA */}
      <FinalCta onLaunchWebPlayer={onLaunchWebPlayer} />

      {/* Footer */}
      <Footer
        onOpenChecksumModal={() => setChecksumModalOpen(true)}
        onLaunchWebPlayer={onLaunchWebPlayer}
      />

      {/* SHA-256 Verification Modal */}
      <ChecksumModal
        isOpen={checksumModalOpen}
        onClose={() => setChecksumModalOpen(false)}
      />
    </div>
  );
}
