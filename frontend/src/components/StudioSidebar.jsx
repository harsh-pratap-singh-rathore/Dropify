import React, { useEffect, useState } from 'react';
import {
  House,
  MagnifyingGlass,
  Sparkle,
  Radio,
  Heart,
  ClockCounterClockwise,
  DownloadSimple,
  Playlist,
  SlidersHorizontal,
  GearSix
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

export default function StudioSidebar({ activeTab, setActiveTab, librarySubTab, setLibrarySubTab }) {
  const {
    likedSongIds,
    recentlyPlayed,
    downloadedSongs,
    setIsMusicFlowOpen,
    setIsEqOpen,
    setIsSettingsOpen,
    playSong
  } = usePlayer();

  const [playlists, setPlaylists] = useState([]);

  useEffect(() => {
    fetch(apiUrl('/api/library'))
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.playlists)) {
          setPlaylists(data.playlists);
        }
      })
      .catch(() => {});
  }, [activeTab]);

  const openLibrarySection = (sub) => {
    setLibrarySubTab(sub);
    setActiveTab('library');
  };

  return (
    <aside className="studio-sidebar">
      {/* Discover Group */}
      <div className="sidebar-group">
        <div className="sidebar-section-label">Discover</div>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          <House size={17} weight={activeTab === 'home' ? 'fill' : 'regular'} />
          <span>Home</span>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          <MagnifyingGlass size={17} weight={activeTab === 'search' ? 'bold' : 'regular'} />
          <span>Search</span>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'taste' ? 'active' : ''}`}
          onClick={() => setActiveTab('taste')}
        >
          <Sparkle size={17} weight={activeTab === 'taste' ? 'fill' : 'regular'} />
          <span>Taste Mix</span>
        </button>

        <button
          type="button"
          className="sidebar-nav-item"
          onClick={() => setIsMusicFlowOpen(true)}
        >
          <Radio size={17} />
          <span>Music Flow</span>
        </button>
      </div>

      {/* Library Group */}
      <div className="sidebar-group">
        <div className="sidebar-section-label">Library</div>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'library' && librarySubTab === 'liked' ? 'active' : ''}`}
          onClick={() => openLibrarySection('liked')}
        >
          <Heart size={17} weight={activeTab === 'library' && librarySubTab === 'liked' ? 'fill' : 'regular'} />
          <span>Liked Songs</span>
          {likedSongIds?.size > 0 && <span className="sidebar-count">{likedSongIds.size}</span>}
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'library' && librarySubTab === 'recent' ? 'active' : ''}`}
          onClick={() => openLibrarySection('recent')}
        >
          <ClockCounterClockwise size={17} />
          <span>Recently Played</span>
          {recentlyPlayed?.length > 0 && <span className="sidebar-count">{recentlyPlayed.length}</span>}
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'library' && librarySubTab === 'downloads' ? 'active' : ''}`}
          onClick={() => openLibrarySection('downloads')}
        >
          <DownloadSimple size={17} />
          <span>Offline Downloads</span>
          {downloadedSongs?.length > 0 && <span className="sidebar-count">{downloadedSongs.length}</span>}
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${activeTab === 'library' && librarySubTab === 'playlists' ? 'active' : ''}`}
          onClick={() => openLibrarySection('playlists')}
        >
          <Playlist size={17} />
          <span>Playlists</span>
          {playlists.length > 0 && <span className="sidebar-count">{playlists.length}</span>}
        </button>
      </div>

      {/* Saved Playlists List */}
      {playlists.length > 0 && (
        <div className="sidebar-group" style={{ overflowY: 'auto' }}>
          <div className="sidebar-section-label">Your Playlists</div>
          {playlists.map((pl) => (
            <button
              key={pl.id}
              type="button"
              className="sidebar-nav-item"
              onClick={() => {
                if (pl.songs?.length > 0) {
                  playSong(pl.songs[0], pl.songs, 0, true);
                } else {
                  openLibrarySection('playlists');
                }
              }}
              title={pl.name}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                {pl.name}
              </span>
              <span className="sidebar-count">{pl.songs?.length || 0}</span>
            </button>
          ))}
        </div>
      )}

      {/* Footer Audio Tools */}
      <div className="sidebar-footer">
        <button type="button" className="sidebar-nav-item" onClick={() => setIsEqOpen(true)}>
          <SlidersHorizontal size={17} />
          <span>10-Band EQ</span>
        </button>
        <button type="button" className="sidebar-nav-item" onClick={() => setIsSettingsOpen(true)}>
          <GearSix size={17} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
