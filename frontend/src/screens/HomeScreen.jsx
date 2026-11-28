import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  CaretLeft,
  CaretRight,
  ArrowsClockwise,
  SunHorizon,
  Lightning,
  MoonStars,
  Waveform
} from '@phosphor-icons/react';
import TrackCard from '../components/TrackCard';
import { usePlayer } from '../context/PlayerContext';
import { apiUrl } from '../config';

const CLIENT_FALLBACK_SECTIONS = {
  'Essential Rotation': [
    {
      id: 'BddP6PYo2gs',
      title: 'Kesariya - Brahmāstra',
      artist: 'Arijit Singh, Pritam',
      duration: 268,
      durationFormatted: '4:28',
      thumbnail: 'https://i.ytimg.com/vi/BddP6PYo2gs/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg'
    },
    {
      id: 'V7LwfY5U5WI',
      title: 'Chaleya - Jawan',
      artist: 'Arijit Singh, Anirudh Ravichander',
      duration: 200,
      durationFormatted: '3:20',
      thumbnail: 'https://i.ytimg.com/vi/V7LwfY5U5WI/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/V7LwfY5U5WI/hqdefault.jpg'
    },
    {
      id: '34Na4j8AVgA',
      title: 'Starboy',
      artist: 'The Weeknd ft. Daft Punk',
      duration: 230,
      durationFormatted: '3:50',
      thumbnail: 'https://i.ytimg.com/vi/34Na4j8AVgA/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/34Na4j8AVgA/hqdefault.jpg'
    }
  ],
  'Acoustic Sessions': [
    {
      id: 'JGwWNGJdvx8',
      title: 'Shape of You',
      artist: 'Ed Sheeran',
      duration: 233,
      durationFormatted: '3:53',
      thumbnail: 'https://i.ytimg.com/vi/JGwWNGJdvx8/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg'
    },
    {
      id: 'cl0a3i2wFcc',
      title: 'G.O.A.T.',
      artist: 'Diljit Dosanjh',
      duration: 224,
      durationFormatted: '3:44',
      thumbnail: 'https://i.ytimg.com/vi/cl0a3i2wFcc/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/cl0a3i2wFcc/hqdefault.jpg'
    }
  ],
  'Midnight Favorites': [
    {
      id: '7-x3uDFvHf4',
      title: 'Apna Bana Le - Bhediya',
      artist: 'Arijit Singh, Sachin-Jigar',
      duration: 261,
      durationFormatted: '4:21',
      thumbnail: 'https://i.ytimg.com/vi/7-x3uDFvHf4/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/7-x3uDFvHf4/hqdefault.jpg'
    },
    {
      id: '7wtfhZwyrcc',
      title: 'Believer',
      artist: 'Imagine Dragons',
      duration: 204,
      durationFormatted: '3:24',
      thumbnail: 'https://i.ytimg.com/vi/7wtfhZwyrcc/mqdefault.jpg',
      thumbnailHigh: 'https://i.ytimg.com/vi/7wtfhZwyrcc/hqdefault.jpg'
    }
  ]
};

function ShelfSection({ sectionTitle, tracks, onPlayTrack }) {
  const rowRef = useRef(null);

  const scrollBy = (offset) => {
    rowRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="studio-shelf">
      <div className="studio-shelf-header">
        <div className="studio-shelf-title-wrap">
          <h2 className="studio-shelf-title">{sectionTitle}</h2>
          <span className="studio-shelf-meta">{tracks.length} tracks</span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button type="button" className="studio-icon-btn" onClick={() => scrollBy(-400)} aria-label="Scroll left">
            <CaretLeft size={16} />
          </button>
          <button type="button" className="studio-icon-btn" onClick={() => scrollBy(400)} aria-label="Scroll right">
            <CaretRight size={16} />
          </button>
        </div>
      </div>

      <div className="studio-shelf-row" ref={rowRef}>
        {tracks.map((track) => (
          <TrackCard
            key={track.id}
            song={track}
            onPlay={(t) => onPlayTrack(t, tracks)}
            queueContext={tracks}
          />
        ))}
      </div>
    </section>
  );
}

function getGreetingText() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 21) return 'Good evening';
  return 'Late night listening';
}

export default function HomeScreen({ onNavigateTaste }) {
  const [sections, setSections] = useState(CLIENT_FALLBACK_SECTIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [activeMood, setActiveMood] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { playSong, togglePlayPause, currentSong, isPlaying, recentlyPlayed } = usePlayer();

  const fetchFeed = (mood = null, refresh = false) => {
    if (refresh) setIsRefreshing(true);
    else setIsLoading(true);

    const params = new URLSearchParams();
    if (mood && mood !== 'all') params.append('mood', mood);
    if (refresh) params.append('refresh', 'true');
    params.append('_t', Date.now().toString());

    fetch(apiUrl(`/api/home?${params.toString()}`))
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        if (data && typeof data === 'object' && !data.error && Object.keys(data).length > 0) {
          setSections(data);
        }
        setIsLoading(false);
        setIsRefreshing(false);
      })
      .catch(() => {
        setIsLoading(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleMoodSelect = (moodKey) => {
    setActiveMood(moodKey);
    fetchFeed(moodKey, true);
  };

  const MOOD_FILTERS = [
    { id: 'all', label: 'All Mixes', icon: Waveform },
    { id: 'morning', label: 'Morning Focus', icon: SunHorizon },
    { id: 'afternoon', label: 'Deep Work', icon: Lightning },
    { id: 'evening', label: 'Evening Chill', icon: MoonStars },
    { id: 'night', label: 'Late Night', icon: MoonStars }
  ];

  // Top Quick-Resume tiles (from recentlyPlayed or first section)
  const fallbackPool = Object.values(sections).flat().filter(Boolean);
  const quickResumeTracks = (recentlyPlayed?.length > 0 ? recentlyPlayed : fallbackPool).slice(0, 6);

  return (
    <div>
      {/* Clean Page Header & Mood Segments */}
      <div className="studio-page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 className="studio-page-title">{getGreetingText()}</h1>
          <button
            type="button"
            className="studio-btn"
            style={{ height: '28px', padding: '0 10px', fontSize: '12px' }}
            onClick={onNavigateTaste}
          >
            <Play size={12} weight="fill" />
            <span>Taste Mix</span>
          </button>
        </div>

        <div className="mood-segment-row">
          {MOOD_FILTERS.map((m) => {
            const IconComp = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                className={`mood-segment-btn ${activeMood === m.id ? 'active' : ''}`}
                onClick={() => handleMoodSelect(m.id)}
              >
                <IconComp size={13} weight={activeMood === m.id ? 'fill' : 'regular'} />
                <span>{m.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            className="studio-icon-btn"
            onClick={() => fetchFeed(activeMood, true)}
            disabled={isRefreshing}
            title="Refresh Mixes"
          >
            <ArrowsClockwise size={15} className={isRefreshing ? 'spin-icon' : ''} />
          </button>
        </div>
      </div>

      {/* Quick Resume Compact Tiles */}
      {quickResumeTracks.length > 0 && (
        <section className="quick-resume-section">
          <div className="quick-resume-grid">
            {quickResumeTracks.map((track) => {
              const isCurrent = currentSong?.id === track.id;
              return (
                <div
                  key={track.id}
                  className={`quick-resume-tile ${isCurrent ? 'playing' : ''}`}
                  onClick={() => (isCurrent ? togglePlayPause() : playSong(track))}
                >
                  <img
                    src={track.thumbnail || `https://i.ytimg.com/vi/${track.id}/mqdefault.jpg`}
                    alt={track.title}
                    className="quick-resume-art"
                  />
                  <div className="quick-resume-meta">
                    <div className="quick-resume-title">{track.title}</div>
                    <div className="quick-resume-artist">{track.artist}</div>
                  </div>
                  <div style={{ color: isCurrent ? 'var(--accent-signal)' : 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                    {isCurrent && isPlaying ? <Pause size={15} weight="fill" /> : <Play size={15} weight="fill" />}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Editorial Shelves */}
      {isLoading ? (
        <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '24px 0' }}>
          Loading studio catalog...
        </div>
      ) : (
        Object.entries(sections).map(([sectionTitle, tracks]) => {
          if (!Array.isArray(tracks) || tracks.length === 0) return null;
          return (
            <ShelfSection
              key={sectionTitle}
              sectionTitle={sectionTitle}
              tracks={tracks}
              onPlayTrack={(t) => playSong(t)}
            />
          );
        })
      )}
    </div>
  );
}
