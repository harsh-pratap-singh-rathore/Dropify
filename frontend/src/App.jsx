import React, { useState, useEffect } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import Navbar from './components/Navbar';
import PlayerBar from './components/PlayerBar';
import FullscreenPlayer from './components/FullscreenPlayer';
import EqualizerModal from './components/EqualizerModal';
import MusicFlowModal from './components/MusicFlowModal';
import ShortcutsModal from './components/ShortcutsModal';
import SongDnaModal from './components/SongDnaModal';
import QueueDrawer from './components/QueueDrawer';
import SleepTimerModal from './components/SleepTimerModal';
import SpeedPitchModal from './components/SpeedPitchModal';
import ShareModal from './components/ShareModal';
import SettingsModal from './components/SettingsModal';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import LibraryScreen from './screens/LibraryScreen';
import TasteMixScreen from './screens/TasteMixScreen';
import MobileBottomNav from './components/MobileBottomNav';
import LandingPage from './landing/LandingPage';
import DynamicIsland from './components/DynamicIsland';
import WindowsTitleBarButtons from './components/WindowsTitleBarButtons';
import './App.css';

function MainApp({ onBackToLanding }) {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const {
    currentSong,
    togglePlayPause,
    seekTo,
    volume,
    handleVolumeChange,
    playNext,
    playPrevious,
    toggleLike,
    isFullscreenPlayerOpen,
    setIsFullscreenPlayerOpen,
    isEqOpen,
    setIsEqOpen,
    isMusicFlowOpen,
    setIsMusicFlowOpen,
    isShortcutsOpen,
    setIsShortcutsOpen,
    isDnaOpen,
    setIsDnaOpen,
    isQueueOpen,
    setIsQueueOpen,
    isSleepTimerModalOpen,
    setIsSleepTimerModalOpen,
    isSpeedModalOpen,
    setIsSpeedModalOpen,
    isShareOpen,
    setIsShareOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    audioManager
  } = usePlayer();

  const handleSearchTrigger = (query) => {
    setIsFullscreenPlayerOpen(false);
    setSearchQuery(query);
    setActiveTab('search');
  };

  const handleTabSwitch = (tab) => {
    setIsFullscreenPlayerOpen(false);
    setActiveTab(tab);
  };

  // Lock body scroll when full modals are open to prevent background scrolling & mobile rubber-banding (UI-04)
  useEffect(() => {
    const isAnyModalOpen =
      isFullscreenPlayerOpen ||
      isEqOpen ||
      isMusicFlowOpen ||
      isShortcutsOpen ||
      isDnaOpen ||
      isQueueOpen ||
      isSleepTimerModalOpen ||
      isSpeedModalOpen ||
      isShareOpen ||
      isSettingsOpen;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [
    isFullscreenPlayerOpen,
    isEqOpen,
    isMusicFlowOpen,
    isShortcutsOpen,
    isDnaOpen,
    isQueueOpen,
    isSleepTimerModalOpen,
    isSpeedModalOpen,
    isShareOpen,
    isSettingsOpen
  ]);

  // Audiophile Keyboard Controls: Space (Play/Pause), Escape (Exit Fullscreen/Modals), Arrows (Seek/Vol)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Do not trigger shortcuts while typing inside inputs or textareas
      const target = e.target;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      switch (e.key) {
        case ' ': // Space: Toggle Play/Pause
        case 'k':
        case 'K':
          e.preventDefault();
          togglePlayPause();
          break;

        case 'Escape': // Escape: Close topmost modal first, then fullscreen player (UI-02)
          e.preventDefault();
          if (isShortcutsOpen) {
            setIsShortcutsOpen(false);
          } else if (isSettingsOpen) {
            setIsSettingsOpen(false);
          } else if (isShareOpen) {
            setIsShareOpen(false);
          } else if (isSpeedModalOpen) {
            setIsSpeedModalOpen(false);
          } else if (isSleepTimerModalOpen) {
            setIsSleepTimerModalOpen(false);
          } else if (isDnaOpen) {
            setIsDnaOpen(false);
          } else if (isQueueOpen) {
            setIsQueueOpen(false);
          } else if (isEqOpen) {
            setIsEqOpen(false);
          } else if (isMusicFlowOpen) {
            setIsMusicFlowOpen(false);
          } else if (isFullscreenPlayerOpen) {
            setIsFullscreenPlayerOpen(false);
          }
          break;

        case '?': // ?: Toggle Shortcuts Guide
          e.preventDefault();
          setIsShortcutsOpen((prev) => !prev);
          break;

        case 'f': // F: Toggle Fullscreen Player
        case 'F':
          e.preventDefault();
          if (currentSong) {
            setIsFullscreenPlayerOpen((prev) => !prev);
          }
          break;

        case 'ArrowLeft': { // Seek backward 5s (or Shift+Arrow: Previous)
          e.preventDefault();
          if (e.shiftKey) {
            playPrevious();
          } else {
            const cur = audioManager?.getCurrentTime() || 0;
            const dur = audioManager?.getDuration() || 0;
            if (dur > 0) {
              seekTo(Math.max(0, ((cur - 5) / dur) * 100));
            }
          }
          break;
        }

        case 'ArrowRight': { // Seek forward 5s (or Shift+Arrow: Next)
          e.preventDefault();
          if (e.shiftKey) {
            playNext(true);
          } else {
            const cur = audioManager?.getCurrentTime() || 0;
            const dur = audioManager?.getDuration() || 0;
            if (dur > 0) {
              seekTo(Math.min(100, ((cur + 5) / dur) * 100));
            }
          }
          break;
        }

        case 'ArrowUp': // Volume Up 5%
          e.preventDefault();
          handleVolumeChange(Math.min(1, +(volume + 0.05).toFixed(2)));
          break;

        case 'ArrowDown': // Volume Down 5%
          e.preventDefault();
          handleVolumeChange(Math.max(0, +(volume - 0.05).toFixed(2)));
          break;

        case 'm': // M: Toggle Mute
        case 'M':
          e.preventDefault();
          handleVolumeChange(volume === 0 ? 0.8 : 0);
          break;

        case 'l': // L: Like Current Track
        case 'L':
          if (currentSong) {
            e.preventDefault();
            toggleLike(currentSong);
          }
          break;

        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentSong,
    volume,
    isFullscreenPlayerOpen,
    isEqOpen,
    isMusicFlowOpen,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    handleVolumeChange,
    setIsFullscreenPlayerOpen,
    setIsEqOpen,
    setIsMusicFlowOpen,
    setIsShortcutsOpen,
    toggleLike,
    audioManager
  ]);

  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);

  return (
    <div className="app-layout">
      {/* Desktop Window Titlebar (Windows 11 Fluent Caption Buttons - Top Right Fixed) */}
      {isElectron && (
        <header className="desktop-window-titlebar">
          <div className="desktop-titlebar-drag-area">
            <span className="desktop-titlebar-brand">DROPIFY PC</span>
            <span className="desktop-titlebar-tag">DSP v2.0.2</span>
          </div>
          <WindowsTitleBarButtons />
        </header>
      )}

      {/* Liquid Ambient Glow Layer */}
      {currentSong?.thumbnail && (
        <div
          className="ambient-glow"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 20%, rgba(255, 51, 102, 0.10) 0%, rgba(7, 9, 14, 0.94) 75%), url(${currentSong.thumbnailHigh || currentSong.thumbnail})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.25,
            filter: 'blur(80px) saturate(160%)'
          }}
        />
      )}

      {/* Top Floating Dynamic Island: Only in Web Browser mode; in Electron Desktop, the separate floating frameless window is used */}
      {!isElectron && <DynamicIsland standalone={false} />}

      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabSwitch}
        onSearch={handleSearchTrigger}
        onBackToLanding={onBackToLanding}
      />

      {/* Main Screen Views */}
      <main className="content-container">
        {activeTab === 'home' && <HomeScreen onNavigateTaste={() => handleTabSwitch('taste')} />}
        {activeTab === 'search' && <SearchScreen initialQuery={searchQuery} />}
        {activeTab === 'library' && <LibraryScreen />}
        {activeTab === 'taste' && <TasteMixScreen />}
      </main>

      {/* Bottom Floating Player Bar */}
      <PlayerBar />

      {/* Mobile Web App Bottom Navigation Bar (Spotify / Apple Music PWA Experience) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={handleTabSwitch}
        onOpenMusicFlow={() => setIsMusicFlowOpen(true)}
      />

      {/* Fullscreen Player Experience */}
      <FullscreenPlayer />

      {/* Parametric Equalizer & DSP Modal */}
      <EqualizerModal />

      {/* Music Flow "For You" Vertical Pager */}
      <MusicFlowModal />

      {/* Audiophile Keyboard Shortcuts Modal */}
      <ShortcutsModal />

      {/* Song DNA Modal (Genius Stories & Wikipedia Insights) */}
      <SongDnaModal />

      {/* Up Next Queue Drawer */}
      <QueueDrawer />

      {/* Sleep Timer Modal */}
      <SleepTimerModal />

      {/* Speed & Varispeed Pitch Modal */}
      <SpeedPitchModal />

      {/* Universal Share Modal (Odesli / Song.link) */}
      <ShareModal />

      {/* Dropify Engine Settings Modal */}
      <SettingsModal onOpenEq={() => setIsEqOpen(true)} />
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.warn('Dropify recovered from render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '60px 24px',
          textAlign: 'center',
          color: '#fff',
          background: '#06080d',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px'
        }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Dropify Audio Engine</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '420px' }}>
            A visual rendering notice was caught. Your player state is preserved.
          </p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
            className="btn-primary"
            style={{ padding: '10px 24px' }}
          >
            Refresh Audio Player
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState(() => {
    // 0. Standalone Dynamic Island Mode (Electron separate floating window or explicit URL mode)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('mode') === 'island' || urlParams.get('island') === 'true' || window.location.hash.includes('island')) {
        return 'island';
      }
    }
    // 1. Electron environment always loads desktop player
    if (typeof window !== 'undefined' && window.electronAPI) {
      return 'player';
    }
    // 2. URL search parameters or explicit routes
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('player') === 'true' || window.location.pathname === '/app' || window.location.pathname === '/player') {
        return 'player';
      }
    }
    // 3. Official Product Landing Page by default
    return 'landing';
  });

  // Keep browser history synced with back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('mode') === 'island' || urlParams.get('island') === 'true' || window.location.hash.includes('island')) {
        setViewMode('island');
      } else if (urlParams.get('player') === 'true' || window.location.pathname === '/app' || window.location.pathname === '/player') {
        setViewMode('player');
      } else {
        setViewMode('landing');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const launchWebPlayer = () => {
    setViewMode('player');
    try {
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set('player', 'true');
      window.history.pushState({ view: 'player' }, '', newUrl.toString());
      window.scrollTo(0, 0);
    } catch (_) {}
  };

  const returnToLanding = () => {
    setViewMode('landing');
    try {
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('player');
      const targetPath = newUrl.pathname === '/app' || newUrl.pathname === '/player' ? '/' : newUrl.pathname;
      window.history.pushState({ view: 'landing' }, '', targetPath + (newUrl.searchParams.toString() ? '?' + newUrl.searchParams.toString() : ''));
      window.scrollTo(0, 0);
    } catch (_) {}
  };

  if (viewMode === 'island') {
    return <DynamicIsland standalone={true} />;
  }

  if (viewMode === 'landing') {
    return <LandingPage onLaunchWebPlayer={launchWebPlayer} />;
  }

  return (
    <ErrorBoundary>
      <PlayerProvider>
        <MainApp onBackToLanding={returnToLanding} />
      </PlayerProvider>
    </ErrorBoundary>
  );
}
