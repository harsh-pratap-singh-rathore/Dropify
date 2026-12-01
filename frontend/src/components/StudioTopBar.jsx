import React, { useState, useEffect, useRef } from 'react';
import {
  MagnifyingGlass,
  Microphone,
  X,
  ArrowRight,
  Sun,
  Moon,
  WifiSlash,
  ArrowLeft
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';
import WindowsTitleBarButtons from './WindowsTitleBarButtons';
import dropifyLogo from '../assets/brand/dropify_logo.png';

export default function StudioTopBar({ setActiveTab, onSearch, onBackToLanding }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const searchInputRef = useRef(null);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);
  const recognitionRef = useRef(null);

  const {
    audioQuality,
    isOfflineMode,
    themeMode,
    setThemeMode,
    setIsFullscreenPlayerOpen
  } = usePlayer();

  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (_) {}
      }
    };
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const clean = query.trim();
    if (!clean || clean.length < 2) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(() => {
      fetch(apiUrl(`/api/suggest?q=${encodeURIComponent(clean)}`))
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setSuggestions(data.slice(0, 6));
        })
        .catch(() => setSuggestions([]));

      // Also live-update Search screen results as user types
      if (onSearch) {
        setActiveTab('search');
        onSearch(clean);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const submitQuery = (text) => {
    const clean = text.trim();
    if (!clean) return;
    setShowSuggestions(false);
    setIsFullscreenPlayerOpen(false);
    setActiveTab('search');
    onSearch(clean);
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setQuery('Trending Music');
      submitQuery('Trending Music');
      return;
    }
    try {
      if (isListening) {
        setIsListening(false);
        recognitionRef.current?.abort();
        return;
      }
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          setQuery(transcript.trim());
          if (event.results?.[0]?.isFinal) {
            setIsListening(false);
            submitQuery(transcript.trim());
          }
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch (_) {
      setIsListening(false);
    }
  };

  const cycleTheme = () => {
    const order = ['dark', 'amoled', 'light'];
    const idx = order.indexOf(themeMode);
    setThemeMode(order[(idx + 1) % order.length]);
  };

  const qualityLabel = audioQuality === 'LOSSLESS' ? 'FLAC LOSSLESS' : audioQuality === 'HIGH' ? '320K OPUS' : audioQuality;

  return (
    <header className="studio-topbar">
      {/* Left Brand Lockup */}
      <div className="studio-topbar-left">
        <div className="studio-brand-lockup" onClick={() => setActiveTab('home')}>
          <img src={dropifyLogo} alt="Dropify" className="studio-brand-logo" />
          <span className="studio-brand-name font-editorial">Dropify</span>
        </div>
        {onBackToLanding && !isElectron && (
          <button
            type="button"
            className="studio-btn topbar-back-site-btn"
            style={{ height: '26px', padding: '0 9px', fontSize: '11px' }}
            onClick={onBackToLanding}
            title="Return to Website"
          >
            <ArrowLeft size={12} weight="bold" />
            <span className="topbar-site-label">Site</span>
          </button>
        )}
      </div>

      {/* Center Integrated Omnibox Search */}
      <div className="studio-topbar-center" ref={containerRef}>
        <form
          className="studio-omnibox"
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery(query);
          }}
        >
          <MagnifyingGlass size={15} color="var(--text-muted)" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search tracks, artists, albums..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => {
              if (suggestions.length > 0) setShowSuggestions(true);
            }}
          />
          {query ? (
            <button
              type="button"
              className="studio-icon-btn"
              style={{ width: '22px', height: '22px' }}
              onClick={() => {
                setQuery('');
                setSuggestions([]);
              }}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          ) : (
            <span className="studio-kbd-hint">Ctrl+K</span>
          )}
          <button
            type="button"
            className={`studio-icon-btn ${isListening ? 'active' : ''}`}
            style={{ width: '24px', height: '24px' }}
            onClick={handleVoiceSearch}
            title="Voice Search"
          >
            <Microphone size={14} weight={isListening ? 'fill' : 'regular'} />
          </button>
        </form>

        {showSuggestions && suggestions.length > 0 && (
          <div className="studio-suggestions-popover">
            {suggestions.map((item, idx) => (
              <div
                key={idx}
                className="studio-suggestion-row"
                onClick={() => {
                  setQuery(item);
                  submitQuery(item);
                }}
              >
                <MagnifyingGlass size={13} color="var(--text-muted)" />
                <span style={{ flex: 1 }}>{item}</span>
                <ArrowRight size={13} color="var(--text-muted)" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Status & Native Window Controls */}
      <div className="studio-topbar-right">
        {isOfflineMode && (
          <span className="studio-offline-pill">
            <WifiSlash size={12} weight="bold" />
            <span>Offline</span>
          </span>
        )}
        <span className="studio-telemetry-badge">{qualityLabel}</span>
        <button
          type="button"
          className="studio-icon-btn"
          onClick={cycleTheme}
          title={`Theme: ${themeMode} (Click to switch)`}
        >
          {themeMode === 'light' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        {isElectron && <WindowsTitleBarButtons />}
      </div>
    </header>
  );
}
