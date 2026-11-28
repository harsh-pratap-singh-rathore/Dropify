import React, { useState } from 'react';
import { Download, Play, Menu, X, Sun, Moon } from 'lucide-react';
import dropifyLogo from '../assets/brand/dropify_logo.png';
import useTheme from './useTheme';
import WindowsTitleBarButtons from '../components/WindowsTitleBarButtons';

export default function Navbar({ onLaunchWebPlayer, theme: propTheme, toggleTheme: propToggleTheme }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const themeHook = useTheme();

  const theme = propTheme || themeHook.theme;
  const toggleTheme = propToggleTheme || themeHook.toggleTheme;

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="landing-nav-wrapper">
      <nav className="landing-nav liquid-glass with-refraction">
        {/* Brand Emblem & Soria Wordmark */}
        <a href="#hero" className="nav-brand" onClick={closeMobileMenu}>
          <img src={dropifyLogo} alt="Dropify Obsidian-Crimson Logo" className="nav-logo-icon" />
          <span className="nav-brand-text">Dropify</span>
        </a>

        {/* Concise Desktop Links */}
        <div className="nav-links-desktop">
          <a href="#features" className="nav-link">Features</a>
          <a href="#experience" className="nav-link">Experience</a>
          <a href="#faq" className="nav-link">FAQ</a>
        </div>

        {/* Desktop Actions + Isolated Theme Droplet */}
        <div className="nav-actions-desktop">
          <button
            type="button"
            className="liquid-btn-droplet nav-droplet-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Platinum Mist Light Mode' : 'Switch to Obsidian Dark Mode'}
            title={theme === 'dark' ? 'Switch to Platinum Mist Light Mode' : 'Switch to Obsidian Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {onLaunchWebPlayer && (
            <button
              type="button"
              onClick={onLaunchWebPlayer}
              className="lg-btn lg-btn-sm lg-btn-glass"
              title="Launch Dropify Web Player"
            >
              <Play size={13} fill="currentColor" />
              <span>Player</span>
            </button>
          )}

          <a href="#downloads" className="lg-btn lg-btn-sm lg-btn-crimson">
            <Download size={14} />
            <span>Download</span>
          </a>

          <WindowsTitleBarButtons style={{ marginLeft: '10px' }} />
        </div>

        {/* Mobile Right Controls: Direct Isolated Droplet Theme Toggle + Menu */}
        <div className="nav-mobile-actions">
          <button
            type="button"
            className="liquid-btn-droplet nav-mobile-theme-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="liquid-btn-droplet nav-mobile-toggle"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu (Liquid Glass Capsule) */}
      {mobileMenuOpen && (
        <div className="mobile-nav-menu liquid-glass with-refraction">
          <div className="mobile-drawer-brand">
            <img src={dropifyLogo} alt="Dropify Logo" className="mobile-drawer-logo" />
            <div>
              <div className="mobile-drawer-title">Dropify</div>
              <div className="mobile-drawer-sub">v3.1.0 Liquid Glass Beta</div>
            </div>
          </div>

          <a href="#features" className="mobile-nav-link" onClick={closeMobileMenu}>Features</a>
          <a href="#experience" className="mobile-nav-link" onClick={closeMobileMenu}>Experience</a>
          <a href="#downloads" className="mobile-nav-link" onClick={closeMobileMenu}>Downloads</a>
          <a href="#faq" className="mobile-nav-link" onClick={closeMobileMenu}>FAQ</a>

          <button
            type="button"
            className="mobile-nav-link theme-toggle-mobile"
            onClick={toggleTheme}
          >
            <span>{theme === 'dark' ? 'Obsidian Dark Mode' : 'Platinum Mist Light'}</span>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="mobile-drawer-divider" />

          {onLaunchWebPlayer && (
            <button
              type="button"
              onClick={() => { closeMobileMenu(); onLaunchWebPlayer(); }}
              className="lg-btn lg-btn-glass"
              style={{ width: '100%' }}
            >
              <Play size={16} fill="currentColor" />
              <span>Launch Web Player</span>
            </button>
          )}
          <a
            href="#downloads"
            className="lg-btn lg-btn-crimson"
            style={{ width: '100%' }}
            onClick={closeMobileMenu}
          >
            <Download size={16} />
            <span>Download Dropify (v3.1.0)</span>
          </a>
        </div>
      )}
    </header>
  );
}
