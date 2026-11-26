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
      <nav className="landing-nav">
        {/* Brand Logo & Wordmark */}
        <a href="#hero" className="nav-brand" onClick={closeMobileMenu}>
          <img src={dropifyLogo} alt="Dropify Logo" className="nav-logo-icon" />
          <span className="nav-brand-text">Dropify</span>
        </a>

        {/* Desktop Navigation Links — Concise & Spaced */}
        <div className="nav-links-desktop">
          <a href="#features" className="nav-link">Features</a>
          <a href="#experience" className="nav-link">Experience</a>
          <a href="#faq" className="nav-link">FAQ</a>
        </div>

        {/* Desktop Action Buttons — Minimal & High Contrast */}
        <div className="nav-actions-desktop">
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          {onLaunchWebPlayer && (
            <button
              onClick={onLaunchWebPlayer}
              className="neo-btn neo-btn-sm neo-btn-secondary"
              title="Launch Web Player"
            >
              <Play size={13} fill="currentColor" />
              <span>Player</span>
            </button>
          )}
          <a href="#downloads" className="neo-btn neo-btn-sm neo-btn-primary">
            <Download size={14} />
            <span>Download</span>
          </a>
          <WindowsTitleBarButtons style={{ marginLeft: '12px' }} />
        </div>

        {/* Mobile Right Controls: Direct Theme Toggle + Hamburger Menu */}
        <div className="nav-mobile-actions">
          <button
            className="theme-toggle-btn nav-mobile-theme-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={17} color="#FFE500" /> : <Moon size={17} color="#00C2FF" />}
          </button>
          <button
            className="nav-mobile-toggle"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-nav-menu">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, borderBottom: 'var(--border-medium)' }}>
            <img src={dropifyLogo} alt="Dropify" style={{ width: 36, height: 36, borderRadius: 10, border: 'var(--border-medium)' }} />
            <span style={{ fontWeight: 900, fontSize: '1.3rem' }}>Dropify</span>
          </div>
          <a href="#features" className="mobile-nav-link" onClick={closeMobileMenu}>Features</a>
          <a href="#experience" className="mobile-nav-link" onClick={closeMobileMenu}>Experience</a>
          <a href="#downloads" className="mobile-nav-link" onClick={closeMobileMenu}>Downloads</a>
          <a href="#faq" className="mobile-nav-link" onClick={closeMobileMenu}>FAQ</a>
          <button
            className="mobile-nav-link theme-toggle-btn mobile-toggle theme-toggle-mobile"
            onClick={toggleTheme}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
          >
            <span>{theme === 'dark' ? 'AMOLED Dark Mode' : 'Light Mode'}</span>
            {theme === 'dark' ? <Sun size={18} color="#FFE500" /> : <Moon size={18} color="#00C2FF" />}
          </button>
          <hr style={{ border: 'none', borderTop: 'var(--border-medium)', margin: '4px 0' }} />
          {onLaunchWebPlayer && (
            <button
              onClick={() => { closeMobileMenu(); onLaunchWebPlayer(); }}
              className="neo-btn neo-btn-secondary"
              style={{ width: '100%' }}
            >
              <Play size={16} fill="currentColor" />
              <span>Launch Web Player</span>
            </button>
          )}
          <a
            href="#downloads"
            className="neo-btn neo-btn-primary"
            style={{ width: '100%' }}
            onClick={closeMobileMenu}
          >
            <Download size={16} />
            <span>Download Dropify (v2.0.3.1)</span>
          </a>
        </div>
      )}
    </header>
  );
}
