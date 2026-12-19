import React, { useState, useEffect } from 'react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import StudioTopBar from './components/StudioTopBar';
import StudioSidebar from './components/StudioSidebar';
import RightInspector from './components/RightInspector';
import PlayerBar from './components/PlayerBar';
import FullscreenPlayer from './components/FullscreenPlayer';
import EqualizerModal from './components/EqualizerModal';
import MusicFlowModal from './components/MusicFlowModal';
import ShortcutsModal from './components/ShortcutsModal';
import SongDnaModal from './components/SongDnaModal';
import SleepTimerModal from './components/SleepTimerModal';
import SpeedPitchModal from './components/SpeedPitchModal';
import ShareModal from './components/ShareModal';
import SettingsModal from './components/SettingsModal';
import HomeScreen from './screens/HomeScreen';
import SearchScreen from './screens/SearchScreen';
import LibraryScreen from './screens/LibraryScreen';
import TasteMixScreen from './screens/TasteMixScreen';
import LandingPage from './landing/LandingPage';
import DynamicIsland from './components/DynamicIsland';
import MobileBottomNav from './components/MobileBottomNav';
import { extractAmbientHarmony } from './utils/ambientPalette';
import './App.css';

function MainApp({ onBackToLanding }) {
  const [activeTab, setActiveTab] = useState('home');
  const [librarySubTab, setLibrarySubTab] = useState('liked');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectorMode, setInspectorMode] = useState('queue'); // 'queue' | 'lyrics'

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

  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI);

  const handleSearchTrigger = (query) => {
    setIsFullscreenPlayerOpen(false);
    setSearchQuery(query);
    setActiveTab('search');
  };

  const handleTabSwitch = (tab) => {
    setIsFullscreenPlayerOpen(false);
    setActiveTab(tab);
  };

  const handleToggleInspector = (targetMode) => {
    if (isQueueOpen && inspectorMode === targetMode) {
      setIsQueueOpen(false);
    } else {
      setInspectorMode(targetMode);
      setIsQueueOpen(true);
    }
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        if (e.key === 'Escape') target.blur();
        return;
      }

      switch (e.key) {
        case ' ':
        case 'k':
        case 'K':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'Escape':
          e.preventDefault();
          if (isShortcutsOpen) setIsShortcutsOpen(false);
          else if (isSettingsOpen) setIsSettingsOpen(false);
          else if (isShareOpen) setIsShareOpen(false);
          else if (isSpeedModalOpen) setIsSpeedModalOpen(false);
          else if (isSleepTimerModalOpen) setIsSleepTimerModalOpen(false);
          else if (isDnaOpen) setIsDnaOpen(false);
          else if (isEqOpen) setIsEqOpen(false);
          else if (isMusicFlowOpen) setIsMusicFlowOpen(false);
          else if (isFullscreenPlayerOpen) setIsFullscreenPlayerOpen(false);
          else if (isQueueOpen) setIsQueueOpen(false);
          break;
        case 'f':
        case 'F':
          if (currentSong) setIsFullscreenPlayerOpen((p) => !p);
          break;
        case 'q':
        case 'Q':
          setIsQueueOpen((p) => !p);
          break;
        case 'm':
        case 'M':
          handleVolumeChange(volume === 0 ? 0.8 : 0);
          break;
        case 'l':
        case 'L':
          if (currentSong) toggleLike(currentSong);
          break;
        case 'ArrowRight':
          if (e.shiftKey) {
            e.preventDefault();
            playNext(true);
          } else if (audioManager) {
            e.preventDefault();
            const cur = audioManager.getCurrentTime();
            const dur = audioManager.getDuration();
            if (dur > 0) seekTo(Math.min(100, ((cur + 5) / dur) * 100));
          }
          break;
        case 'ArrowLeft':
          if (e.shiftKey) {
            e.preventDefault();
            playPrevious();
          } else if (audioManager) {
            e.preventDefault();
            const cur = audioManager.getCurrentTime();
            const dur = audioManager.getDuration();
            if (dur > 0) seekTo(Math.max(0, ((cur - 5) / dur) * 100));
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentSong, volume, isFullscreenPlayerOpen, isEqOpen, isMusicFlowOpen,
    isShortcutsOpen, isDnaOpen, isQueueOpen, isSleepTimerModalOpen,
    isSpeedModalOpen, isShareOpen, isSettingsOpen
  ]);

  const bgArt = currentSong?.thumbnailHigh || currentSong?.thumbnail || (currentSong?.id ? `https://i.ytimg.com/vi/${currentSong.id}/hqdefault.jpg` : null);

  useEffect(() => {
    let cancelled = false;
    extractAmbientHarmony(bgArt, currentSong?.id || currentSong?.title || 'dropify-studio').then((harmony) => {
      if (cancelled || typeof document === 'undefined') return;
      document.documentElement.style.setProperty('--ambient-rgb', harmony.primary);
      document.documentElement.style.setProperty('--ambient-secondary-rgb', harmony.secondary);
    });
    return () => { cancelled = true; };
  }, [bgArt, currentSong?.id, currentSong?.title]);

  return (
    <div className={`studio-shell ${isQueueOpen ? 'has-inspector' : ''}`}>
      {bgArt && (
        <>
          <div className="studio-ambient-bg" style={{ backgroundImage: `url(${bgArt})` }} />
          <div className="studio-ambient-scrim" />
        </>
      )}

      {/* Integrated 46px Window Top Bar */}
      <StudioTopBar
        setActiveTab={handleTabSwitch}
        onSearch={handleSearchTrigger}
        onBackToLanding={onBackToLanding}
      />

      {/* Middle 3-Pane Workspace: Sidebar Rail | Main Scroll Viewport | Right Inspector */}
      <div className="studio-workspace">
        <StudioSidebar
          activeTab={activeTab}
          setActiveTab={handleTabSwitch}
          librarySubTab={librarySubTab}
          setLibrarySubTab={setLibrarySubTab}
        />

        <main className="studio-main">
          {activeTab === 'home' && (
            <HomeScreen
              onNavigateTaste={() => handleTabSwitch('taste')}
              onNavigateLibrary={() => handleTabSwitch('library')}
              onSearchArtist={(artist) => handleSearchTrigger(artist)}
            />
          )}
          {activeTab === 'search' && <SearchScreen initialQuery={searchQuery} />}
          {activeTab === 'library' && <LibraryScreen activeSubTab={librarySubTab} setActiveSubTab={setLibrarySubTab} />}
          {activeTab === 'taste' && <TasteMixScreen />}
        </main>

        {isQueueOpen && (
          <RightInspector
            mode={inspectorMode}
            setMode={setInspectorMode}
            onClose={() => setIsQueueOpen(false)}
          />
        )}
      </div>

      {/* Architectural Console (Desktop) / Floating Mini-Player (Mobile) */}
      <PlayerBar
        inspectorOpen={isQueueOpen}
        inspectorMode={inspectorMode}
        onToggleInspector={handleToggleInspector}
      />

      {/* Floating Liquid Glass Bottom Navigation Dock (Mobile & Touch Devices) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={handleTabSwitch}
      />

      {/* Overlays & Modals */}
      <FullscreenPlayer />
      <EqualizerModal />
      <MusicFlowModal />
      <ShortcutsModal />
      <SongDnaModal />
      <SleepTimerModal />
      <SpeedPitchModal />
      <ShareModal />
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
        <div style={{ padding: '60px 24px', textAlign: 'center', color: '#F3F1ED', background: '#131417', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Dropify Studio</h2>
          <p style={{ color: '#9E9FA7', fontSize: '13.5px' }}>A display notice was caught. Click below to reload the workspace.</p>
          <button className="studio-btn studio-btn-primary" onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}>
            Reload Studio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('mode') === 'island' || urlParams.get('island') === 'true' || window.location.hash.includes('island')) {
        return 'island';
      }
      if (window.electronAPI) return 'player';
      if (urlParams.get('track') || urlParams.get('player') === 'true' || window.location.pathname === '/app' || window.location.pathname === '/player') {
        return 'player';
      }
    }
    return 'landing';
  });

  useEffect(() => {
    const handlePopState = () => {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('mode') === 'island' || urlParams.get('island') === 'true' || window.location.hash.includes('island')) {
        setViewMode('island');
      } else if (urlParams.get('track') || urlParams.get('player') === 'true' || window.location.pathname === '/app' || window.location.pathname === '/player') {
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
    } catch (_) {}
  };

  const returnToLanding = () => {
    setViewMode('landing');
    try {
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('player');
      const targetPath = newUrl.pathname === '/app' || newUrl.pathname === '/player' ? '/' : newUrl.pathname;
      window.history.pushState({ view: 'landing' }, '', targetPath + (newUrl.searchParams.toString() ? '?' + newUrl.searchParams.toString() : ''));
    } catch (_) {}
  };

  if (viewMode === 'island') return <DynamicIsland standalone={true} />;
  if (viewMode === 'landing') return <LandingPage onLaunchWebPlayer={launchWebPlayer} />;

  return (
    <ErrorBoundary>
      <PlayerProvider>
        <MainApp onBackToLanding={returnToLanding} />
      </PlayerProvider>
    </ErrorBoundary>
  );
}
