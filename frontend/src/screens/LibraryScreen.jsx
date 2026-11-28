import React, { useState, useEffect } from 'react';
import {
  Heart,
  ClockCounterClockwise,
  DownloadSimple,
  Playlist,
  Plus,
  Play,
  Trash,
  WifiSlash,
  X
} from '@phosphor-icons/react';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

export default function LibraryScreen({ activeSubTab, setActiveSubTab }) {
  const [library, setLibrary] = useState({ likedSongs: [], playlists: [] });
  const [localTab, setLocalTab] = useState(activeSubTab || 'liked');
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const activeTab = activeSubTab || localTab;
  const setTab = setActiveSubTab || setLocalTab;

  const {
    playSong,
    currentSong,
    toggleLike,
    recentlyPlayed,
    downloadedSongs,
    removeDownloadedSong,
    isOfflineMode,
    setIsOfflineMode
  } = usePlayer();

  const fetchLibrary = () => {
    fetch(apiUrl('/api/library'))
      .then((res) => res.json())
      .then((data) => setLibrary(data || { likedSongs: [], playlists: [] }))
      .catch(() => {});
  };

  useEffect(() => {
    fetchLibrary();
  }, []);

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    fetch(apiUrl('/api/library/playlist'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newPlaylistName.trim() })
    })
      .then((res) => res.json())
      .then(() => {
        setNewPlaylistName('');
        setShowCreateModal(false);
        fetchLibrary();
      })
      .catch(() => {});
  };

  const renderTrackTable = (tracks, queueContext, showRemoveDownload = false) => (
    <div className="studio-track-table">
      <div className="studio-table-header">
        <span>#</span>
        <span></span>
        <span>Title</span>
        <span className="col-artist-header">Artist</span>
        <span className="col-time-header" style={{ textAlign: 'right' }}>Time</span>
        <span></span>
      </div>
      {tracks.map((track, idx) => {
        const isCurrent = currentSong?.id === track.id;
        return (
          <div
            key={`${track.id}-${idx}`}
            className={`studio-table-row ${isCurrent ? 'is-current' : ''}`}
            onClick={() => playSong(track, queueContext, idx, true)}
          >
            <span className="tabular-mono" style={{ fontSize: '12px', color: isCurrent ? 'var(--accent-signal)' : 'var(--text-muted)' }}>
              {idx + 1}
            </span>
            <img
              src={track.thumbnail || `https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`}
              alt={track.title}
              className="studio-table-thumb"
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: isCurrent ? 'var(--accent-signal)' : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {track.title}
              </div>
              <div className="mobile-inline-artist" style={{ fontSize: '11.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {track.artist}
              </div>
            </div>
            <span className="col-artist-cell" style={{ fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {track.artist}
            </span>
            <span className="tabular-mono col-time-cell" style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>
              {track.durationFormatted || '3:30'}
            </span>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }} onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="studio-icon-btn"
                style={{ width: '28px', height: '28px' }}
                onClick={() => {
                  toggleLike(track);
                  setTimeout(fetchLibrary, 250);
                }}
                title="Toggle Like"
              >
                <Heart size={14} weight={activeTab === 'liked' ? 'fill' : 'regular'} color={activeTab === 'liked' ? 'var(--accent-like)' : 'currentColor'} />
              </button>
              {showRemoveDownload && (
                <button
                  type="button"
                  className="studio-icon-btn"
                  style={{ width: '28px', height: '28px', color: 'var(--accent-like)' }}
                  onClick={() => removeDownloadedSong(track.id)}
                  title="Delete offline file"
                >
                  <Trash size={14} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div>
      {/* Header Tabs */}
      <div className="studio-page-header">
        <div className="mood-segment-row">
          <button type="button" className={`mood-segment-btn ${activeTab === 'liked' ? 'active' : ''}`} onClick={() => setTab('liked')}>
            <Heart size={13} weight={activeTab === 'liked' ? 'fill' : 'regular'} />
            <span>Liked ({library.likedSongs?.length || 0})</span>
          </button>
          <button type="button" className={`mood-segment-btn ${activeTab === 'recent' ? 'active' : ''}`} onClick={() => setTab('recent')}>
            <ClockCounterClockwise size={13} />
            <span>Recent ({recentlyPlayed?.length || 0})</span>
          </button>
          <button type="button" className={`mood-segment-btn ${activeTab === 'playlists' ? 'active' : ''}`} onClick={() => setTab('playlists')}>
            <Playlist size={13} />
            <span>Playlists ({library.playlists?.length || 0})</span>
          </button>
          <button type="button" className={`mood-segment-btn ${activeTab === 'downloads' ? 'active' : ''}`} onClick={() => setTab('downloads')}>
            <DownloadSimple size={13} />
            <span>Offline ({downloadedSongs?.length || 0})</span>
          </button>
        </div>

        {activeTab === 'playlists' && (
          <button type="button" className="studio-btn studio-btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={14} weight="bold" />
            <span>New Playlist</span>
          </button>
        )}
      </div>

      {activeTab === 'liked' && (
        library.likedSongs?.length > 0 ? (
          renderTrackTable(library.likedSongs, library.likedSongs)
        ) : (
          <div className="studio-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Heart size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>No Liked Songs Yet</div>
            <div style={{ fontSize: '13px' }}>Tracks you heart during playback will appear here.</div>
          </div>
        )
      )}

      {activeTab === 'recent' && (
        recentlyPlayed?.length > 0 ? (
          renderTrackTable(recentlyPlayed, recentlyPlayed)
        ) : (
          <div className="studio-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <ClockCounterClockwise size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>No Recent Playback</div>
            <div style={{ fontSize: '13px' }}>Your recently played history will populate automatically.</div>
          </div>
        )
      )}

      {activeTab === 'playlists' && (
        library.playlists?.length > 0 ? (
          <div className="studio-grid">
            {library.playlists.map((pl) => (
              <div key={pl.id} className="studio-track-card">
                <div className="studio-card-art-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Playlist size={38} color="var(--text-muted)" />
                  {pl.songs?.length > 0 && (
                    <button
                      type="button"
                      className="studio-card-play-fab"
                      onClick={() => playSong(pl.songs[0], pl.songs, 0, true)}
                    >
                      <Play size={15} weight="fill" />
                    </button>
                  )}
                </div>
                <div className="studio-card-info">
                  <div className="studio-card-title">{pl.name}</div>
                  <div className="studio-card-artist">{pl.songs?.length || 0} tracks</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="studio-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Playlist size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>No Custom Playlists</div>
            <div style={{ fontSize: '13px' }}>Create a playlist to organize your favorite tracks.</div>
          </div>
        )
      )}

      {activeTab === 'downloads' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="studio-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--bg-surface-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isOfflineMode ? 'var(--accent-like)' : 'var(--text-primary)' }}>
                {isOfflineMode ? <WifiSlash size={18} /> : <DownloadSimple size={18} />}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>Offline Playback Mode</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {isOfflineMode ? 'Playing local cached tracks only.' : 'Cache tracks locally for playback without internet.'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="tabular-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {(downloadedSongs.reduce((acc, s) => acc + (s.size || 0), 0) / (1024 * 1024)).toFixed(1)} MB stored
              </div>
              <div className={`studio-toggle ${isOfflineMode ? 'on' : ''}`} onClick={() => setIsOfflineMode(!isOfflineMode)}>
                <div className="studio-toggle-thumb" />
              </div>
            </div>
          </div>

          {downloadedSongs.length > 0 ? (
            renderTrackTable(downloadedSongs, downloadedSongs, true)
          ) : (
            <div className="studio-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <DownloadSimple size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
              <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>No Offline Tracks</div>
              <div style={{ fontSize: '13px' }}>Use the Download Offline option in any track menu to store audio locally.</div>
            </div>
          )}
        </div>
      )}

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="studio-modal" style={{ maxWidth: '380px' }} onClick={(e) => e.stopPropagation()}>
            <div className="studio-modal-header">
              <span style={{ fontSize: '15px', fontWeight: 600 }}>Create Playlist</span>
              <button type="button" className="studio-icon-btn" onClick={() => setShowCreateModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreatePlaylist} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                className="studio-input"
                placeholder="Playlist name..."
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" className="studio-btn" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="studio-btn studio-btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
