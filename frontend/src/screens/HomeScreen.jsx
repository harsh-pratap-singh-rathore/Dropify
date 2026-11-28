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
  Waveform,
  Shuffle,
  Queue,
  Check,
  Heart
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

// Curated Spotlight Artists matching Dropify v3.1 Android Build
const CURATED_SPOTLIGHT_ARTISTS = [
  {
    name: 'AUR',
    role: 'Your Rotation',
    accent: '#22C55E',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=80'
  },
  {
    name: 'Djo',
    role: 'DECIDE • 2022',
    accent: '#3B82F6',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150&auto=format&fit=crop&q=80'
  },
  {
    name: 'Banjaare & Roni',
    role: 'Your Rotation',
    accent: '#F59E0B',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&auto=format&fit=crop&q=80'
  },
  {
    name: 'Alka Yagnik',
    role: 'Top in India',
    accent: '#FF2D55',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=150&auto=format&fit=crop&q=80'
  },
  {
    name: 'Arijit Singh',
    role: 'Essential Hits',
    accent: '#10B981',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=80'
  },
  {
    name: 'Anirudh',
    role: 'Top Composer',
    accent: '#8B5CF6',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=150&auto=format&fit=crop&q=80'
  }
];

// Curated Heavy Rotation Tracks matching Dropify v3.1 Android Build
const CURATED_HEAVY_ROTATION = [
  {
    rank: '01',
    id: 'mat_jao_aur',
    title: 'Mat Jao',
    artist: 'AUR',
    duration: 228,
    durationFormatted: '3:48',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80',
    thumbnailHigh: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80'
  },
  {
    rank: '02',
    id: 'end_of_beginning_djo',
    title: 'End of Beginning',
    artist: 'Djo',
    duration: 160,
    durationFormatted: '2:40',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80',
    thumbnailHigh: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80'
  },
  {
    rank: '03',
    id: 'barsaat_banjaare',
    title: 'Barsaat',
    artist: 'Banjaare & Roni',
    duration: 206,
    durationFormatted: '3:26',
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&auto=format&fit=crop&q=80',
    thumbnailHigh: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80'
  },
  {
    rank: '04',
    id: 'tu_hai_kahan_aur',
    title: 'Tu hai kahan',
    artist: 'AUR',
    duration: 252,
    durationFormatted: '4:12',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&auto=format&fit=crop&q=80',
    thumbnailHigh: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80'
  },
  {
    rank: '05',
    id: 'chaleya_anirudh',
    title: 'Chaleya - Jawan',
    artist: 'Arijit Singh, Anirudh',
    duration: 200,
    durationFormatted: '3:20',
    thumbnail: 'https://i.ytimg.com/vi/V7LwfY5U5WI/mqdefault.jpg',
    thumbnailHigh: 'https://i.ytimg.com/vi/V7LwfY5U5WI/hqdefault.jpg'
  }
];

function ShelfSection({ sectionTitle, tracks, onPlayTrack }) {
  const rowRef = useRef(null);

  const scrollBy = (offset) => {
    rowRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="studio-shelf">
      <div className="studio-shelf-header">
        <div className="studio-shelf-title-wrap">
          <h2 className="studio-shelf-title font-editorial">{sectionTitle}</h2>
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

export default function HomeScreen({ onNavigateTaste, onNavigateLibrary, onSearchArtist }) {
  const [sections, setSections] = useState(CLIENT_FALLBACK_SECTIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [activeMood, setActiveMood] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { playSong, togglePlayPause, currentSong, isPlaying, recentlyPlayed, toggleLike, likedSongIds } = usePlayer();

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

  const handleInstantShuffle = () => {
    const allTracks = [
      ...CURATED_HEAVY_ROTATION,
      ...Object.values(sections).flat().filter(Boolean)
    ];
    if (allTracks.length === 0) return;
    const randomTrack = allTracks[Math.floor(Math.random() * allTracks.length)];
    playSong(randomTrack);
  };

  const MOOD_FILTERS = [
    { id: 'all', label: 'All Mixes', icon: Waveform },
    { id: 'morning', label: 'Morning Focus', icon: SunHorizon },
    { id: 'afternoon', label: 'Deep Work', icon: Lightning },
    { id: 'evening', label: 'Evening Chill', icon: MoonStars },
    { id: 'night', label: 'Late Night', icon: MoonStars }
  ];

  return (
    <div className="remapped-home-root">
      {/* 1. TOP 2x2 BENTO QUICK-PLAY GRID (Matching Screenshot 3) */}
      <section className="home-bento-section">
        <div className="home-bento-grid">
          {/* Card 1: Instant Shuffle */}
          <button
            type="button"
            className="home-bento-card bento-card-purple liquid-glass"
            onClick={handleInstantShuffle}
          >
            <div className="bento-card-icon-box bento-icon-purple">
              <Shuffle size={20} weight="bold" />
            </div>
            <div className="bento-card-content">
              <span className="bento-card-title font-editorial">Instant Shuffle</span>
              <span className="bento-card-sub">Surprise Radio</span>
            </div>
          </button>

          {/* Card 2: My Playlists */}
          <button
            type="button"
            className="home-bento-card bento-card-green liquid-glass"
            onClick={onNavigateLibrary}
          >
            <div className="bento-card-icon-box bento-icon-green">
              <Queue size={20} weight="bold" />
            </div>
            <div className="bento-card-content">
              <span className="bento-card-title font-editorial">My Playlists</span>
              <span className="bento-card-sub">Create Playlist</span>
            </div>
          </button>

          {/* Card 3: End of Beginning (Djo) */}
          <button
            type="button"
            className={`home-bento-card bento-card-track liquid-glass ${currentSong?.title === 'End of Beginning' ? 'active-playing' : ''}`}
            onClick={() => {
              const track = CURATED_HEAVY_ROTATION[1];
              if (currentSong?.title === 'End of Beginning') togglePlayPause();
              else playSong(track);
            }}
          >
            <div className="bento-track-thumb-box">
              <img src={CURATED_HEAVY_ROTATION[1].thumbnail} alt="End of Beginning" />
              <div className="bento-play-overlay">
                {currentSong?.title === 'End of Beginning' && isPlaying ? (
                  <Pause size={14} weight="fill" />
                ) : (
                  <Play size={14} weight="fill" />
                )}
              </div>
            </div>
            <div className="bento-card-content">
              <span className="bento-card-title font-editorial">End of Beginning</span>
              <span className="bento-card-sub">Djo</span>
            </div>
          </button>

          {/* Card 4: Mat Jao (AUR) */}
          <button
            type="button"
            className={`home-bento-card bento-card-track liquid-glass ${currentSong?.title === 'Mat Jao' ? 'active-playing' : ''}`}
            onClick={() => {
              const track = CURATED_HEAVY_ROTATION[0];
              if (currentSong?.title === 'Mat Jao') togglePlayPause();
              else playSong(track);
            }}
          >
            <div className="bento-track-thumb-box">
              <img src={CURATED_HEAVY_ROTATION[0].thumbnail} alt="Mat Jao" />
              <div className="bento-play-overlay">
                {currentSong?.title === 'Mat Jao' && isPlaying ? (
                  <Pause size={14} weight="fill" />
                ) : (
                  <Play size={14} weight="fill" />
                )}
              </div>
            </div>
            <div className="bento-card-content">
              <span className="bento-card-title font-editorial">Mat Jao</span>
              <span className="bento-card-sub">AUR</span>
            </div>
          </button>
        </div>
      </section>

      {/* 2. SPOTLIGHT ARTISTS SECTION (Matching Screenshot 3) */}
      <section className="home-spotlight-section">
        <div className="home-section-header-row">
          <h2 className="home-section-title font-editorial">Spotlight Artists</h2>
          <span className="home-section-tag-mono">CURATED</span>
        </div>

        <div className="home-spotlight-scroll">
          {CURATED_SPOTLIGHT_ARTISTS.map((artist) => (
            <div
              key={artist.name}
              className="home-spotlight-item"
              onClick={() => onSearchArtist && onSearchArtist(artist.name)}
            >
              <div className="spotlight-avatar-wrap">
                <img src={artist.avatar} alt={artist.name} className="spotlight-avatar-img" />
                {artist.verified && (
                  <div className="spotlight-check-badge">
                    <Check size={11} weight="bold" />
                  </div>
                )}
              </div>
              <span className="spotlight-artist-name font-editorial">{artist.name}</span>
              <span className="spotlight-artist-role">{artist.role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. HEAVY ROTATION TOP 5 (Matching Screenshot 3) */}
      <section className="home-heavy-rotation-section">
        <div className="home-section-header-row">
          <h2 className="home-section-title font-editorial">Heavy Rotation</h2>
          <span className="home-section-tag-mono">TOP 5</span>
        </div>

        <div className="heavy-rotation-card-container liquid-glass with-refraction">
          <div className="heavy-rotation-list">
            {CURATED_HEAVY_ROTATION.map((track) => {
              const isCurrent = currentSong?.title === track.title || currentSong?.id === track.id;
              const isTrackPlaying = isCurrent && isPlaying;
              const isLiked = likedSongIds?.has(track.id);

              return (
                <div
                  key={track.rank}
                  className={`heavy-track-row ${isCurrent ? 'active' : ''}`}
                  onClick={() => {
                    if (isCurrent) togglePlayPause();
                    else playSong(track);
                  }}
                >
                  <span className="heavy-track-rank">{track.rank}</span>

                  <div className="heavy-track-thumb-frame">
                    <img src={track.thumbnail} alt={track.title} />
                    {isTrackPlaying && (
                      <div className="heavy-playing-bars">
                        <span className="eq-bar bar-1" />
                        <span className="eq-bar bar-2" />
                        <span className="eq-bar bar-3" />
                      </div>
                    )}
                  </div>

                  <div className="heavy-track-info">
                    <span className="heavy-track-title font-editorial">{track.title}</span>
                    <span className="heavy-track-artist">{track.artist}</span>
                  </div>

                  <button
                    type="button"
                    className="heavy-like-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(track);
                    }}
                    aria-label="Favorite track"
                  >
                    <Heart
                      size={18}
                      weight={isLiked ? 'fill' : 'regular'}
                      color={isLiked ? '#FF2D55' : 'currentColor'}
                    />
                  </button>

                  <button
                    type="button"
                    className="heavy-play-droplet liquid-btn-droplet"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCurrent) togglePlayPause();
                      else playSong(track);
                    }}
                    aria-label={isTrackPlaying ? 'Pause' : 'Play'}
                  >
                    {isTrackPlaying ? (
                      <Pause size={15} weight="fill" />
                    ) : (
                      <Play size={15} weight="fill" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DYNAMIC ALGORITHMIC MIXES & SHELVES */}
      <section className="home-shelves-section">
        <div className="studio-page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 className="home-section-title font-editorial">Algorithmic Radios</h2>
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

        {Object.entries(sections).map(([title, tracks]) => (
          <ShelfSection
            key={title}
            sectionTitle={title}
            tracks={tracks}
            onPlayTrack={(t, ctx) => playSong(t, ctx)}
          />
        ))}
      </section>
    </div>
  );
}
