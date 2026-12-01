import React, { useState, useEffect } from 'react';
import {
  MagnifyingGlass,
  Play,
  Heart,
  X
} from '@phosphor-icons/react';
import TrackCard from '../components/TrackCard';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

const GENRE_FILTERS = [
  'Top Hits 2026',
  'Acoustic Chill',
  'Deep Focus',
  'Lo-Fi Beats',
  'Indie Pop',
  'Synthwave',
  'Bollywood Acoustic'
];

export default function SearchScreen({ initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [activeChip, setActiveChip] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const { playSong, toggleLike, likedSongIds, currentSong } = usePlayer();

  const executeSearch = (term, signal) => {
    if (!term || !term.trim()) return;
    setIsLoading(true);
    fetch(apiUrl(`/api/search?q=${encodeURIComponent(term.trim())}`), signal ? { signal } : undefined)
      .then((res) => res.json())
      .then((data) => {
        setResults(Array.isArray(data) ? data : (Array.isArray(data?.results) ? data.results : []));
        setIsLoading(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setResults([]);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      const controller = new AbortController();
      executeSearch(initialQuery, controller.signal);
      return () => controller.abort();
    }
  }, [initialQuery]);

  // Live debounced search as user types
  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    if (clean.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      executeSearch(clean, controller.signal);
    }, 260);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const topResult = results[0] || null;
  const topSongs = results.slice(1, 5);
  const remainingResults = results.slice(5);

  return (
    <div>
      {/* Search Bar & Filter Pills */}
      <div className="studio-page-header" style={{ marginBottom: '20px' }}>
        <form
          className="search-header-form"
          onSubmit={(e) => {
            e.preventDefault();
            executeSearch(query);
          }}
        >
          <div className="studio-omnibox" style={{ height: '36px' }}>
            <MagnifyingGlass size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search tracks, artists, albums..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="studio-icon-btn"
                style={{ width: '24px', height: '24px' }}
                onClick={() => {
                  setQuery('');
                  setResults([]);
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>
          <button type="submit" className="studio-btn studio-btn-primary" style={{ height: '36px' }}>
            Search
          </button>
        </form>

        <div className="mood-segment-row">
          {GENRE_FILTERS.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`mood-segment-btn ${activeChip === chip ? 'active' : ''}`}
              onClick={() => {
                setActiveChip(chip);
                setQuery(chip);
                executeSearch(chip);
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: '48px 0', color: 'var(--text-muted)', fontSize: '13.5px' }}>
          Searching catalog...
        </div>
      ) : results.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* Top Result + Top 4 Songs Desktop Split (Responsive on Mobile) */}
          {topResult && (
            <div className="search-top-results-split">
              <div
                className="studio-card search-top-match-card"
                onClick={() => playSong(topResult, results, 0, true)}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Top Match
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                  <img
                    src={topResult.thumbnailHigh || topResult.thumbnail || `https://i.ytimg.com/vi/${topResult.id}/hqdefault.jpg`}
                    alt={topResult.title}
                    style={{ width: '82px', height: '82px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div className="font-editorial" style={{ fontSize: '19px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {topResult.title}
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{topResult.artist}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" className="studio-btn studio-btn-primary" style={{ height: '32px' }}>
                    <Play size={13} weight="fill" />
                    <span>Play Now</span>
                  </button>
                </div>
              </div>

              {topSongs.length > 0 && (
                <div className="studio-track-table">
                  {topSongs.map((track, idx) => {
                    const isCurrent = currentSong?.id === track.id;
                    const isLiked = likedSongIds.has(track.id);
                    return (
                      <div
                        key={track.id}
                        className={`studio-table-row search-quick-row ${isCurrent ? 'is-current' : ''}`}
                        onClick={() => playSong(track, results, idx + 1, true)}
                      >
                        <span className="tabular-mono col-rank" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{idx + 1}</span>
                        <img src={track.thumbnail || `https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`} alt={track.title} className="studio-table-thumb" />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '13.5px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: isCurrent ? 'var(--accent-signal)' : 'var(--text-primary)' }}>
                            {track.title}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {track.artist}
                          </div>
                        </div>
                        <span className="tabular-mono col-time" style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'right' }}>
                          {track.durationFormatted || '3:30'}
                        </span>
                        <button
                          type="button"
                          className="studio-icon-btn"
                          style={{ width: '28px', height: '28px' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleLike(track);
                          }}
                        >
                          <Heart size={14} weight={isLiked ? 'fill' : 'regular'} color={isLiked ? 'var(--accent-like)' : 'currentColor'} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Full Catalog Grid */}
          {remainingResults.length > 0 && (
            <section>
              <div className="studio-shelf-header">
                <div className="studio-shelf-title-wrap">
                  <h2 className="studio-shelf-title">All Matches</h2>
                  <span className="studio-shelf-meta">{results.length} results</span>
                </div>
              </div>
              <div className="studio-grid">
                {remainingResults.map((track) => (
                  <TrackCard
                    key={track.id}
                    song={track}
                    onPlay={(t) => playSong(t)}
                    queueContext={results}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="studio-card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <MagnifyingGlass size={32} style={{ marginBottom: '10px', opacity: 0.5 }} />
          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            Search the catalog
          </div>
          <div style={{ fontSize: '13px' }}>
            Type a track title or artist name above, or pick a curated category.
          </div>
        </div>
      )}
    </div>
  );
}
