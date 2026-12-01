const yts = require('yt-search');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Optimized Ytdl instance with multi-client fallback cascade (visionos, web_embedded, tv, mweb, web_creator)
let ytdlInstance = null;
function getYtdl() {
  if (!ytdlInstance) {
    try {
      const { Ytdl, DEFAULT_CLIENTS } = require('@distube/ytdl-core');
      ytdlInstance = new Ytdl({
        clients: DEFAULT_CLIENTS || ['visionos', 'web_embedded', 'tv', 'mweb', 'web_creator'],
        lang: 'en',
        country: 'US'
      });
    } catch (e) {
      console.warn('Ytdl init error:', e.message);
    }
  }
  return ytdlInstance;
}

/**
 * High-Performance Bounded LRU Cache with TTL Eviction
 * Guarantees process memory stability and prevents Out-Of-Memory (OOM) fatal crashes
 */
class BoundedLRUCache {
  constructor(maxSize = 500, ttlMs = 5 * 60 * 60 * 1000) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMs;
    this.cache = new Map();
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return undefined;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return undefined;
    }
    // Refresh LRU recency
    this.cache.delete(key);
    this.cache.set(key, item);
    return item.value;
  }

  set(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) this.cache.delete(oldestKey);
    }
    this.cache.set(key, { value, expiry: Date.now() + this.ttlMs });
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  delete(key) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }
}

// In-memory format & metadata cache (Bounded LRU, TTL: 5 hours)
const infoCache = new BoundedLRUCache(500, 5 * 3600 * 1000);
const streamUrlCache = new BoundedLRUCache(500, 5 * 3600 * 1000);

// Strict Song Filter: YouTube Music Official Songs Only — zero mashups, jukeboxes, slowed/reverb, videos, or podcasts
const NON_SONG_REGEX = /\b(podcast|episode|interview|gameplay|walkthrough|vlog|livestream|live\s*stream|reaction|review|audiobook|documentary|compilation|1\s*hour|10\s*hours|tutorial|unboxing|standup|stand-up|comedy\s*special|full\s*movie|trailer|news|lecture|mashup|jukebox|nonstop|non-stop|medley|slowed|reverb|lofi|lo-fi|8d\s*audio|cover\s*by|whatsapp\s*status|status\s*video|shorts|lyrical\s*video|full\s*video\s*song|audio\s*jukebox|best\s*of\b|top\s*10|top\s*20|top\s*50|playlist|megamix|dj\s*mix|party\s*mix)\b/i;

function isValidSong(title, artist, durationSeconds, durationPartsCount) {
  if (!title || typeof title !== 'string') return false;
  // Reject multi-hour items
  if (durationPartsCount && durationPartsCount >= 3) return false;
  // Pure songs are between 45 seconds and 480 seconds (8 minutes)
  if (durationSeconds < 45 || durationSeconds > 480) return false;
  // Blacklist non-song titles or artists
  if (NON_SONG_REGEX.test(title) || NON_SONG_REGEX.test(artist || '')) return false;
  return true;
}

/**
 * Searches music tracks on YouTube Music using official InnerTube WEB_REMIX API
 * Filters strictly to SONGS ONLY (no videos, no podcasts, no 1-hour loops)
 */
async function searchWithInnerTube(query) {
  try {
    const res = await axios.post('https://music.youtube.com/youtubei/v1/search', {
      query: query.trim(),
      params: 'EgWKAQIIAWoSEAQQAxAFEAkQChAQEA4QFRAR', // YouTube Music "Songs" filter param
      context: {
        client: {
          clientName: 'WEB_REMIX',
          clientVersion: '1.20240101.01.00',
          hl: 'en',
          gl: 'IN'
        }
      }
    }, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
      },
      timeout: 7500
    });

    const sections = res.data.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
    const tracks = [];

    for (const sec of sections) {
      const contents = sec.musicShelfRenderer?.contents || sec.itemSectionRenderer?.contents || [];
      for (const item of contents) {
        const r = item.musicResponsiveListItemRenderer;
        if (!r) continue;

        const videoId = r.playlistItemData?.videoId ||
          r.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchEndpoint?.videoId ||
          r.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.navigationEndpoint?.watchEndpoint?.videoId;

        if (!videoId) continue;

        const title = r.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs?.[0]?.text?.trim() || '';
        if (!title) continue;

        const subRuns = r.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
        const subTexts = subRuns.map(x => x.text).join('').split('•').map(s => s.trim());

        let artist = subTexts[0] || 'Various Artists';
        if (artist.toLowerCase() === 'song' && subTexts[1]) {
          artist = subTexts[1];
        }

        let durationFormatted = '3:30';
        let duration = 210;
        let partsCount = 2;
        for (let i = subTexts.length - 1; i >= 0; i--) {
          const part = subTexts[i];
          if (/^\d{1,2}:\d{2}$/.test(part)) {
            durationFormatted = part;
            const [m, s] = part.split(':').map(Number);
            duration = m * 60 + s;
            break;
          } else if (/^\d{1,2}:\d{2}:\d{2}$/.test(part)) {
            partsCount = 3;
            break;
          }
        }

        if (!isValidSong(title, artist, duration, partsCount)) {
          continue;
        }

        tracks.push({
          id: videoId,
          title,
          artist,
          duration,
          durationFormatted,
          thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
          thumbnailHigh: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
        });
      }
    }

    if (tracks.length > 0) {
      return tracks.slice(0, 30);
    }
  } catch (err) {
    console.warn('InnerTube WEB_REMIX notice:', err.message);
  }

  // Secondary InnerTube WEB fallback if WEB_REMIX returned 0 items
  try {
    const resWeb = await axios.post('https://www.youtube.com/youtubei/v1/search', {
      query: `${query.trim()} audio song`,
      context: {
        client: {
          clientName: 'WEB',
          clientVersion: '2.20240101.01.00',
          hl: 'en',
          gl: 'US'
        }
      }
    }, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
      },
      timeout: 7000
    });

    const sections = resWeb.data.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];
    const webTracks = [];

    for (const sec of sections) {
      const items = sec.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const v = item.videoRenderer;
        if (v && v.videoId && v.title?.runs?.[0]?.text) {
          const durationFormatted = v.lengthText?.simpleText || '0:00';
          const parts = durationFormatted.split(':').map(p => parseInt(p, 10));
          const duration = parts.length === 2 ? parts[0] * 60 + parts[1] : (parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : 0);
          const title = v.title.runs[0].text;
          const artist = v.ownerText?.runs?.[0]?.text || 'Various Artists';

          if (!isValidSong(title, artist, duration, parts.length)) {
            continue;
          }

          webTracks.push({
            id: v.videoId,
            title,
            artist,
            duration,
            durationFormatted,
            thumbnail: `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`,
            thumbnailHigh: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
            views: v.viewCountText?.simpleText || ''
          });
        }
      }
    }
    return webTracks.slice(0, 30);
  } catch (err) {
    console.warn('InnerTube WEB search notice:', err.message);
    return [];
  }
}

async function searchWithYtdl(query) {
  const ytdl = await getYtdl();
  if (!ytdl) throw new Error('Ytdl not initialized');
  const items = await ytdl.search(`${query.trim()} song`, { limit: 25 });
  return (items || [])
    .filter(v => isValidSong(v.title, v.author?.name, v.lengthSeconds || 0, 2))
    .map(v => {
      const duration = v.lengthSeconds || 0;
      const min = Math.floor(duration / 60);
      const sec = Math.floor(duration % 60);
      const durationFormatted = `${min}:${sec < 10 ? '0' : ''}${sec}`;
      return {
        id: v.id,
        title: v.title,
        artist: v.author?.name || 'Various Artists',
        duration,
        durationFormatted,
        thumbnail: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`,
        thumbnailHigh: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
        views: v.viewCount ? `${v.viewCount.toLocaleString()} views` : ''
      };
    });
}

async function searchWithYts(query) {
  const results = await yts(`${query.trim()} song`);
  return (results.videos || [])
    .filter(v => isValidSong(v.title, v.author?.name, v.seconds || 0, 2))
    .slice(0, 30)
    .map(v => ({
      id: v.videoId,
      title: v.title,
      artist: v.author?.name || 'Unknown Artist',
      duration: v.seconds,
      durationFormatted: v.timestamp,
      thumbnail: v.videoId ? `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg` : (v.thumbnail || ''),
      thumbnailHigh: v.videoId ? `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg` : (v.thumbnail || ''),
      views: v.views,
      ago: v.ago
    }));
}

/**
 * Searches music tracks on YouTube (Multi-tiered: InnerTube API -> Ytdl -> Yts)
 */
async function searchMusic(query) {
  if (!query || !query.trim()) return [];

  // 1. Official InnerTube API (instant JSON, zero scraping, immune to cloud IP blocks)
  try {
    const tracks = await searchWithInnerTube(query);
    if (tracks.length > 0) return tracks;
  } catch (err) {
    console.warn('InnerTube search notice:', err.message);
  }

  // 2. Ytdl authenticated session
  try {
    const tracks = await searchWithYtdl(query);
    if (tracks.length > 0) return tracks;
  } catch (err) {
    console.warn('Ytdl search notice:', err.message);
  }

  // 3. Fallback to yt-search
  try {
    const tracks = await searchWithYts(query);
    if (tracks.length > 0) return tracks;
  } catch (err) {
    console.error('All search providers failed for query:', query, err?.message || err);
  }

  return [];
}

// Guaranteed Default Home Feed in case disk cache or YouTube is delayed
const DEFAULT_HOME_FEED = {
  "Global Hit Chartbusters": [
    {
      "id": "BddP6PYo2gs",
      "title": "Kesariya - Brahmāstra",
      "artist": "Arijit Singh, Pritam",
      "duration": 268,
      "durationFormatted": "4:28",
      "thumbnail": "https://i.ytimg.com/vi/BddP6PYo2gs/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg"
    },
    {
      "id": "V7LwfY5U5WI",
      "title": "Chaleya - Jawan",
      "artist": "Arijit Singh, Anirudh Ravichander",
      "duration": 200,
      "durationFormatted": "3:20",
      "thumbnail": "https://i.ytimg.com/vi/V7LwfY5U5WI/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/V7LwfY5U5WI/hqdefault.jpg"
    },
    {
      "id": "34Na4j8AVgA",
      "title": "Starboy",
      "artist": "The Weeknd ft. Daft Punk",
      "duration": 230,
      "durationFormatted": "3:50",
      "thumbnail": "https://i.ytimg.com/vi/34Na4j8AVgA/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/34Na4j8AVgA/hqdefault.jpg"
    }
  ],
  "Acoustic Soul & Unplugged": [
    {
      "id": "JGwWNGJdvx8",
      "title": "Shape of You",
      "artist": "Ed Sheeran",
      "duration": 233,
      "durationFormatted": "3:53",
      "thumbnail": "https://i.ytimg.com/vi/JGwWNGJdvx8/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg"
    },
    {
      "id": "cl0a3i2wFcc",
      "title": "G.O.A.T.",
      "artist": "Diljit Dosanjh",
      "duration": 224,
      "durationFormatted": "3:44",
      "thumbnail": "https://i.ytimg.com/vi/cl0a3i2wFcc/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/cl0a3i2wFcc/hqdefault.jpg"
    }
  ],
  "Bollywood & Desi Melodies": [
    {
      "id": "7-x3uDFvHf4",
      "title": "Apna Bana Le - Bhediya",
      "artist": "Arijit Singh, Sachin-Jigar",
      "duration": 261,
      "durationFormatted": "4:21",
      "thumbnail": "https://i.ytimg.com/vi/7-x3uDFvHf4/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/7-x3uDFvHf4/hqdefault.jpg"
    },
    {
      "id": "7wtfhZwyrcc",
      "title": "Believer",
      "artist": "Imagine Dragons",
      "duration": 204,
      "durationFormatted": "3:24",
      "thumbnail": "https://i.ytimg.com/vi/7wtfhZwyrcc/mqdefault.jpg",
      "thumbnailHigh": "https://i.ytimg.com/vi/7wtfhZwyrcc/hqdefault.jpg"
    }
  ]
};

// Home Feed Disk Cache Path
const homeCacheDir = process.env.DROPIFY_DATA_DIR ? path.resolve(process.env.DROPIFY_DATA_DIR) : path.join(__dirname, '..', 'data');
const HOME_CACHE_FILE = path.join(homeCacheDir, 'home_feed_cache.json');
let inMemoryHomeFeed = DEFAULT_HOME_FEED;
let lastHomeRefresh = 0;

try {
  if (fs.existsSync(HOME_CACHE_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(HOME_CACHE_FILE, 'utf-8'));
    if (parsed && Object.keys(parsed).length > 0) {
      inMemoryHomeFeed = parsed;
    }
  }
} catch (e) {
  console.warn('Using default home feed cache:', e.message);
}

// Spotify & YT Music India + Global Top Chart Famous Artists (Official Songs Only — zero mashups)
const DYNAMIC_CATEGORY_POOL = [
  { title: 'India Top 50 • Arijit Singh & Pritam', query: 'Arijit Singh Pritam official song' },
  { title: 'YT Music India • Diljit Dosanjh & Karan Aujla', query: 'Diljit Dosanjh Karan Aujla official song' },
  { title: 'Spotify Top Charts • AP Dhillon & Shubh', query: 'AP Dhillon Shubh official audio' },
  { title: 'Bollywood Blockbuster Hits • Anirudh & Vishal', query: 'Anirudh Ravichander Arijit Singh hit song' },
  { title: 'Global Top Artists • The Weeknd & Taylor Swift', query: 'The Weeknd Taylor Swift official song' },
  { title: 'Desi Pop & Punjabi Chartbusters', query: 'Badshah King Harrdy Sandhu official song' },
  { title: 'Soulful Bollywood • Shreya Ghoshal & Atif Aslam', query: 'Shreya Ghoshal Atif Aslam hit song' },
  { title: 'Romantic India Charts • Darshan Raval & Jubin', query: 'Darshan Raval Jubin Nautiyal official song' },
  { title: 'Global Pop Icons • Ed Sheeran & Dua Lipa', query: 'Ed Sheeran Dua Lipa Bruno Mars official song' },
  { title: 'Indian Indie & Coke Studio Gems', query: 'Anuv Jain Prateek Kuhad official song' },
  { title: 'Pop & Synth Icons • Billie Eilish & Coldplay', query: 'Billie Eilish Coldplay Justin Bieber official song' },
  { title: 'Tollywood & Pan-India Anthems', query: 'Anirudh Ravichander Devi Sri Prasad hit song' }
];

const MOOD_SPECIFIC_POOLS = {
  morning: [
    { title: 'Morning Bollywood • Arijit & Shreya', query: 'Arijit Singh Shreya Ghoshal romantic song' },
    { title: 'Fresh India Charts • Anuv Jain & Pritam', query: 'Anuv Jain Pritam official song' },
    { title: 'Global Morning Pop • Taylor Swift & Coldplay', query: 'Taylor Swift Coldplay official song' },
    { title: 'Feel-Good Punjabi • Diljit Dosanjh', query: 'Diljit Dosanjh hit official song' }
  ],
  afternoon: [
    { title: 'Top Chart Focus • Pritam & Vishal-Shekhar', query: 'Pritam Vishal Shekhar official song' },
    { title: 'Global Pop Charts • The Weeknd & Dua Lipa', query: 'The Weeknd Dua Lipa official song' },
    { title: 'Punjabi Top Charts • Karan Aujla & AP Dhillon', query: 'Karan Aujla AP Dhillon official song' },
    { title: 'Acoustic Bollywood • Atif Aslam & Mohit', query: 'Atif Aslam Mohit Chauhan official song' }
  ],
  evening: [
    { title: 'India Drive • Diljit, Shubh & King', query: 'Shubh King Diljit Dosanjh official song' },
    { title: 'Golden Hour Bollywood • Arijit & Darshan', query: 'Arijit Singh Darshan Raval official song' },
    { title: 'Global Chartbusters • Bruno Mars & Ed Sheeran', query: 'Bruno Mars Ed Sheeran official song' },
    { title: 'Pan-India Chart Hits • Anirudh Ravichander', query: 'Anirudh Ravichander official song' }
  ],
  night: [
    { title: 'Late Night Arijit Singh & Atif Aslam', query: 'Arijit Singh Atif Aslam sad romantic song' },
    { title: 'Midnight R&B • The Weeknd & Billie Eilish', query: 'The Weeknd Billie Eilish official song' },
    { title: 'Acoustic Nights • Anuv Jain & Prateek Kuhad', query: 'Anuv Jain Prateek Kuhad official song' },
    { title: 'Soulful Melodies • Shreya Ghoshal & KK', query: 'KK Shreya Ghoshal official song' }
  ]
};

function getCircadianPeriod(hour) {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

const VALID_MOODS = new Set(['morning', 'afternoon', 'evening', 'night']);
let activeHomeRefreshPromise = null;
let lastForcedRefreshTime = 0;

/**
 * Echo Music Dynamic Home Feed Engine
 * Randomly juggles diverse categories with zero fixed shelves.
 * Every re-roll or refresh delivers brand new randomized sections and tracks.
 */
async function getHomeFeed(options = {}) {
  const { mood = null, forceRefresh = false, hour = new Date().getHours() } = options;
  const sanitizedMood = (typeof mood === 'string' && VALID_MOODS.has(mood.toLowerCase())) ? mood.toLowerCase() : null;
  const period = sanitizedMood ? sanitizedMood : getCircadianPeriod(hour);

  // Return cached feed if within 5 minutes and not forced, or if forceRefresh is triggered too rapidly (30s cooldown)
  const now = Date.now();
  if (!forceRefresh && inMemoryHomeFeed && Object.keys(inMemoryHomeFeed).length > 0 && (now - lastHomeRefresh < 300000)) {
    return inMemoryHomeFeed;
  }
  if (forceRefresh && (now - lastForcedRefreshTime < 30000) && inMemoryHomeFeed && Object.keys(inMemoryHomeFeed).length > 0) {
    return inMemoryHomeFeed;
  }

  // Single-flight promise lock to prevent cache stampedes / concurrent YouTube hammering
  if (activeHomeRefreshPromise) {
    return activeHomeRefreshPromise;
  }

  activeHomeRefreshPromise = (async () => {
    try {
      if (forceRefresh) lastForcedRefreshTime = Date.now();

      // JUGGLE RANDOMLY: Pick 5-6 diverse categories with zero fixed/pinned sections
      let candidatePool = [];
      if (sanitizedMood && MOOD_SPECIFIC_POOLS[sanitizedMood]) {
        const moodItems = [...MOOD_SPECIFIC_POOLS[sanitizedMood]].sort(() => 0.5 - Math.random()).slice(0, 3);
        const extraItems = [...DYNAMIC_CATEGORY_POOL].sort(() => 0.5 - Math.random()).slice(0, 3);
        candidatePool = [...moodItems, ...extraItems];
      } else {
        candidatePool = [...DYNAMIC_CATEGORY_POOL].sort(() => 0.5 - Math.random()).slice(0, 6);
      }

      // Shuffle the chosen categories thoroughly so no category is ever fixed at position 0
      const chosenSections = candidatePool.sort(() => 0.5 - Math.random()).slice(0, 5);

      const promises = chosenSections.map(async (sec) => {
        try {
          const rawTracks = await searchMusic(sec.query);
          // Exclude non-songs, duration between 45s and 480s, shuffle rotation
          const filtered = rawTracks.filter(t => (t.duration || 0) >= 45 && (t.duration || 0) <= 480);
          const shuffled = filtered.sort(() => 0.5 - Math.random()).slice(0, 12);
          return { title: sec.title, tracks: shuffled };
        } catch (err) {
          return { title: sec.title, tracks: [] };
        }
      });

      const sectionResults = await Promise.all(promises);
      const results = {};
      for (const res of sectionResults) {
        if (res.tracks.length > 0) {
          results[res.title] = res.tracks;
        }
      }

      if (Object.keys(results).length > 0) {
        inMemoryHomeFeed = results;
        lastHomeRefresh = Date.now();
        try {
          const cacheDir = path.dirname(HOME_CACHE_FILE);
          if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
          const tmpFile = `${HOME_CACHE_FILE}.${Date.now()}.tmp`;
          fs.writeFileSync(tmpFile, JSON.stringify(results, null, 2), 'utf-8');
          fs.renameSync(tmpFile, HOME_CACHE_FILE);
        } catch (e) {}
      }

      return inMemoryHomeFeed || results;
    } catch (error) {
      console.error('Home feed dynamic refresh error:', error.message);
      return inMemoryHomeFeed || DEFAULT_HOME_FEED;
    } finally {
      activeHomeRefreshPromise = null;
    }
  })();

  return activeHomeRefreshPromise;
}

/**
 * Gets metadata and direct audio stream info
 */
async function getSongDetails(videoId) {
  if (infoCache.has(videoId)) {
    return infoCache.get(videoId);
  }

  try {
    const ytdl = await getYtdl();
    if (!ytdl) throw new Error('Ytdl not initialized');
    const info = await ytdl.getInfo(videoId);
    const details = {
      id: videoId,
      title: info.videoDetails.title,
      artist: info.videoDetails.author?.name || 'Unknown Artist',
      duration: parseInt(info.videoDetails.lengthSeconds, 10),
      thumbnail: info.videoDetails.thumbnails?.[info.videoDetails.thumbnails.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      description: info.videoDetails.description,
      related: (info.related_videos || []).slice(0, 15).map(r => ({
        id: r.id,
        title: r.title,
        artist: r.author?.name || 'Related Artist',
        duration: r.length_seconds,
        thumbnail: `https://i.ytimg.com/vi/${r.id}/hqdefault.jpg`
      }))
    };
    infoCache.set(videoId, details);
    return details;
  } catch (error) {
    try {
      const searchRes = await yts({ videoId });
      const details = {
        id: videoId,
        title: searchRes.title,
        artist: searchRes.author?.name || 'Unknown Artist',
        duration: searchRes.seconds,
        thumbnail: searchRes.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        related: []
      };
      return details;
    } catch (e) {
      throw new Error(`Failed to retrieve song details for ${videoId}: ${error.message}`);
    }
  }
}

/**
 * Resolves best audio format (Opus 160kbps itag 251 or AAC 128kbps itag 140)
 */
async function resolveAudioFormat(videoId, preferredFormat = null) {
  const cacheKey = preferredFormat ? `${videoId}_${preferredFormat}` : videoId;
  const cached = streamUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.format;
  }

  const ytdl = await getYtdl();
  if (!ytdl) throw new Error('Ytdl not initialized');
  const info = await ytdl.getInfo(videoId, {
    requestOptions: {
      timeout: 8000
    }
  });
  const audioFormats = (info.formats || []).filter(f => f.hasAudio && !f.hasVideo && f.url);

  if (audioFormats.length === 0) {
    throw new Error('No direct audio format found');
  }

  // Prioritize based on preferred format or default:
  // itag 251 (Opus WebM 160kbps) & itag 140 (AAC 128kbps M4A)
  const sorted = audioFormats.sort((a, b) => {
    const getPriority = (f) => {
      if (preferredFormat === 'mp4' || preferredFormat === 'aac') {
        if (f.itag === 140) return 100;
      }
      if (f.itag === 251) return 90;
      if (f.itag === 140) return 80;
      return 10;
    };
    const diff = getPriority(b) - getPriority(a);
    if (diff !== 0) return diff;
    return (b.bitrate || 0) - (a.bitrate || 0);
  });

  const bestFormat = sorted[0];
  streamUrlCache.set(cacheKey, {
    format: bestFormat,
    expiresAt: Date.now() + 5 * 3600 * 1000 // 5 hours TTL
  });

  return bestFormat;
}

/**
 * Streams audio for a given videoId directly to Express response
 * Handles HTTP Range requests for seeking support (HTTP 206 Partial Content)
 * Proxies the stream from Google Video CDN to avoid client IP binding (403 Forbidden)
 */
async function streamAudio(videoId, req, res) {
  const abortController = new AbortController();
  let isCleanedUp = false;
  let upstreamStream = null;

  const cleanup = () => {
    if (!isCleanedUp) {
      isCleanedUp = true;
      try { abortController.abort(); } catch (_) {}
      if (upstreamStream && !upstreamStream.destroyed) {
        try { upstreamStream.destroy(); } catch (_) {}
      }
    }
  };

  req.on('close', cleanup);
  res.on('close', cleanup);
  res.on('finish', cleanup);
  res.on('error', () => {
    cleanup();
  });

  try {
    const userAgent = req.headers['user-agent'] || '';
    const isAppleSafari = /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && !/Chrome|CriOS/i.test(userAgent));
    const preferredFormat = req.query.format || (isAppleSafari ? 'mp4' : null);

    let format = await resolveAudioFormat(videoId, preferredFormat);
    if (!format || !format.url) {
      throw new Error('No streaming URL resolved');
    }

    const MAX_UPSTREAM_REDIRECTS = 3;

    const fetchUpstream = async (targetUrl) => {
      let currentUrl = targetUrl;
      let redirectsFollowed = 0;

      while (true) {
        // SEC-05: Enforce HTTPS and validate against Google/YouTube media domains
        try {
          const parsed = new URL(currentUrl);
          if (parsed.protocol !== 'https:' || !/(?:googlevideo\.com|youtube\.com)$/i.test(parsed.hostname)) {
            throw new Error(`Forbidden upstream audio host: ${parsed.hostname}`);
          }
        } catch (urlErr) {
          throw new Error('Invalid upstream streaming URL: ' + urlErr.message);
        }

        const upstreamHeaders = {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
        };
        if (req.headers.range) {
          upstreamHeaders['Range'] = req.headers.range;
        }

        const res = await axios.get(currentUrl, {
          headers: upstreamHeaders,
          responseType: 'stream',
          signal: abortController.signal,
          timeout: 10000,
          maxRedirects: 0, // SEC-05: Prevent uncontrolled SSRF redirect chasing
          validateStatus: (status) => (status >= 200 && status < 400) || status === 416
        });

        // BE-05: Handle HTTP 3xx redirects securely by following up to MAX_UPSTREAM_REDIRECTS
        if (res.status >= 300 && res.status < 400) {
          const location = res.headers['location'];
          if (!location) {
            throw new Error(`Upstream redirected with HTTP ${res.status} but no Location header`);
          }
          if (redirectsFollowed >= MAX_UPSTREAM_REDIRECTS) {
            throw new Error(`Too many upstream redirects (limit ${MAX_UPSTREAM_REDIRECTS})`);
          }
          // Destroy unconsumed redirect stream body to prevent socket/memory leaks
          if (res.data && typeof res.data.destroy === 'function') {
            res.data.destroy();
          }
          currentUrl = new URL(location, currentUrl).href;
          redirectsFollowed++;
          continue;
        }

        return res;
      }
    };

    let upstreamRes;
    try {
      upstreamRes = await fetchUpstream(format.url);
    } catch (err) {
      const status = err.response?.status;
      if (status === 403 || status === 410 || status === 404) {
        const cacheKey = preferredFormat ? `${videoId}_${preferredFormat}` : videoId;
        streamUrlCache.delete(cacheKey);
        streamUrlCache.delete(videoId);
        format = await resolveAudioFormat(videoId, preferredFormat);
        upstreamRes = await fetchUpstream(format.url);
      } else {
        throw err;
      }
    }

    // BE-03: Handle HTTP 416 Range Not Satisfiable cleanly
    if (upstreamRes.status === 416) {
      res.setHeader('Accept-Ranges', 'bytes');
      if (upstreamRes.headers['content-range']) {
        res.setHeader('Content-Range', upstreamRes.headers['content-range']);
      }
      return res.status(416).end();
    }

    // BE-04: Set CORS and range caching headers (no-cache private, Vary: Range)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'no-cache, private');
    res.setHeader('Vary', 'Range');

    const contentType = upstreamRes.headers['content-type'] || format.mimeType || (preferredFormat === 'mp4' ? 'audio/mp4; codecs="mp4a.40.2"' : 'audio/webm; codecs="opus"');
    res.setHeader('Content-Type', contentType);

    if (upstreamRes.headers['content-range']) {
      res.setHeader('Content-Range', upstreamRes.headers['content-range']);
    }
    if (upstreamRes.headers['content-length']) {
      res.setHeader('Content-Length', upstreamRes.headers['content-length']);
    }

    res.status(upstreamRes.status);

    upstreamStream = upstreamRes.data;

    upstreamRes.data.on('error', (streamErr) => {
      cleanup();
      if (!res.headersSent) {
        try { res.status(500).end(); } catch (_) {}
      } else {
        try { res.end(); } catch (_) {}
      }
    });

    upstreamRes.data.pipe(res);
  } catch (error) {
    if (abortController.signal.aborted || req.destroyed) {
      return;
    }
    console.warn(`Direct stream error for ${videoId}:`, error.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Playback stream failed', message: error.message });
    }
  }
}

// ============================================================================
// DROPIFY v3.2 RADIO & ENDLESS RECOMMENDATION ENGINE (Ported from RadioQueueResolver.kt)
// ============================================================================
const radioCache = new BoundedLRUCache(80, 2 * 60 * 60 * 1000);

const RADIO_NOISE_PATTERNS = [
  /\([^)\]]*(official|music\s*video|lyric|audio|visuali[sz]er|slowed|reverb|acoustic|4k|hd|full\s*song|version|remix|edit)[^)\]]*\)/gi,
  /\[[^)\]]*(official|music\s*video|lyric|audio|visuali[sz]er|slowed|reverb|acoustic|4k|hd|full\s*song|version|remix|edit)[^)\]]*\]/gi,
  /\b(official\s*(music\s*)?video|official\s*audio|lyric(s|al)?(\s*video)?|audio\s*only|full\s*song|visuali[sz]er|slowed\s*(\+)?\s*reverb|4k\s*ultra\s*hd)\b/gi,
  /\b(ft\.?|feat\.?|featuring)\s+.*$/i
];

function normalizeTitleForComparison(raw) {
  let text = String(raw || '').trim();
  if (!text) return '';
  for (const pat of RADIO_NOISE_PATTERNS) {
    text = text.replace(pat, '');
  }
  text = text.trim().replace(/^-+|-+$/g, '').replace(/^\|+|\|+$/g, '').trim();
  if (text.includes(' - ')) {
    const parts = text.split(' - ');
    if (parts.length >= 2) {
      const p0 = parts[0].trim();
      const p1 = parts[1].trim();
      const collabRe = /(,|&|\bx\b|\bfeat\b|\bft\b|\bfeaturing\b)/i;
      if (!p0.replace(/[^a-zA-Z0-9]/g, '')) text = p1;
      else if (!p1.replace(/[^a-zA-Z0-9]/g, '')) text = p0;
      else if (collabRe.test(p0) && !collabRe.test(p1)) text = p1;
      else if (collabRe.test(p1) && !collabRe.test(p0)) text = p0;
      else text = p1;
    }
  } else if (text.includes(' | ')) {
    text = text.split(' | ')[0].trim();
  }
  return text.replace(/[^a-zA-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function parseDurationSec(text) {
  if (!text) return 210;
  const parts = String(text).split(':').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n));
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 210;
}

function formatSec(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function isCandidateSeedReupload(seedNormTitle, seedArtist, song) {
  if (!seedNormTitle) return false;
  const candNormTitle = normalizeTitleForComparison(song.title);
  if (candNormTitle === seedNormTitle) return true;
  if (String(song.title || '').includes(' - ')) {
    for (const part of song.title.split(' - ')) {
      if (normalizeTitleForComparison(part) === seedNormTitle) return true;
    }
  }
  const candArtist = String(song.artist || '').trim().toLowerCase();
  if (seedArtist && (candArtist === seedArtist || candArtist.includes(seedArtist) || seedArtist.includes(candArtist))) {
    if (candNormTitle.includes(seedNormTitle) || seedNormTitle.includes(candNormTitle)) return true;
  }
  return false;
}

function extractPanelTracks(panelContents) {
  const out = [];
  if (!Array.isArray(panelContents)) return out;
  for (const item of panelContents) {
    const r = item?.playlistPanelVideoRenderer || item?.automixPreviewVideoRenderer?.content?.playlistPanelVideoRenderer;
    if (!r || !r.videoId) continue;
    const title = r.title?.runs?.map(x => x.text).join('').trim() || '';
    if (!title) continue;
    const artistRuns = r.longBylineText?.runs || r.shortBylineText?.runs || [];
    const artist = artistRuns[0]?.text?.trim() || 'Various Artists';
    const durText = r.lengthText?.runs?.[0]?.text || r.lengthText?.simpleText || '';
    const duration = parseDurationSec(durText);
    const partsCount = durText ? durText.split(':').length : 2;
    if (!isValidSong(title, artist, duration, partsCount)) continue;
    const thumbs = r.thumbnail?.thumbnails || [];
    const bestThumb = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${r.videoId}/hqdefault.jpg`;
    out.push({
      id: r.videoId,
      title,
      artist,
      duration,
      durationFormatted: durText || formatSec(duration),
      thumbnail: `https://i.ytimg.com/vi/${r.videoId}/mqdefault.jpg`,
      thumbnailHigh: bestThumb
    });
  }
  return out;
}

async function fetchInnerTubeRadio(videoId, clientMode = 'WEB_REMIX') {
  const isRemix = clientMode === 'WEB_REMIX';
  const endpoint = isRemix
    ? 'https://music.youtube.com/youtubei/v1/next?prettyPrint=false'
    : 'https://www.youtube.com/youtubei/v1/next?prettyPrint=false';

  const payload = {
    context: {
      client: isRemix
        ? { clientName: 'WEB_REMIX', clientVersion: '1.20241118.01.00', hl: 'en', gl: 'IN' }
        : { clientName: 'WEB', clientVersion: '2.20241118.01.00', hl: 'en', gl: 'IN' }
    },
    videoId,
    playlistId: isRemix ? `RDAMVM${videoId}` : `RD${videoId}`,
    isAudioOnly: true
  };

  const resp = await axios.post(endpoint, payload, {
    timeout: 5500,
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      Origin: isRemix ? 'https://music.youtube.com' : 'https://www.youtube.com',
      Referer: isRemix ? 'https://music.youtube.com/' : 'https://www.youtube.com/'
    }
  });

  if (Array.isArray(resp.data?.contents?.twoColumnWatchNextResults?.playlist?.playlist?.contents)) {
    return extractPanelTracks(resp.data.contents.twoColumnWatchNextResults.playlist.playlist.contents);
  }

  const tabs = resp.data?.contents?.singleColumnMusicWatchNextResultsRenderer
    ?.tabbedRenderer?.watchNextTabbedResultsRenderer?.tabs || [];
  const tracks = [];
  for (const t of tabs) {
    const sections = t?.tabRenderer?.content?.musicQueueRenderer?.content?.playlistPanelRenderer?.contents;
    if (Array.isArray(sections)) {
      tracks.push(...extractPanelTracks(sections));
    }
  }
  return tracks;
}

async function getRadioRecommendations(seedSongId, options = {}) {
  const sId = String(seedSongId || '').trim();
  if (!sId) return [];

  const {
    seedSong = null,
    excludeIds = [],
    recentHistory = [],
    likedSongs = []
  } = options;

  const excludeSet = new Set(Array.isArray(excludeIds) ? excludeIds : Array.from(excludeIds || []));
  const blockedIds = new Set([...excludeSet, sId, ...recentHistory.slice(0, 6).map(s => s.id).filter(Boolean)]);

  if (excludeSet.size === 0 && recentHistory.length === 0 && likedSongs.length === 0) {
    const cached = radioCache.get(sId);
    if (cached && cached.length > 0) return cached;
  }

  let effectiveSeed = seedSong || { id: sId, title: '', artist: '' };
  if (!effectiveSeed.title) {
    try {
      const info = infoCache.get(sId);
      if (info) effectiveSeed = { ...effectiveSeed, title: info.title, artist: info.artist };
    } catch (_) {}
  }

  const combinedPool = [];

  try {
    const remixTracks = await fetchInnerTubeRadio(sId, 'WEB_REMIX');
    combinedPool.push(...remixTracks);
  } catch (e) {
    console.warn(`WEB_REMIX radio failed for ${sId}:`, e.message);
  }

  if (combinedPool.length < 12) {
    try {
      const webTracks = await fetchInnerTubeRadio(sId, 'WEB');
      combinedPool.push(...webTracks);
    } catch (e) {
      console.warn(`WEB radio fallback failed for ${sId}:`, e.message);
    }
  }

  const artistCounts = new Map();
  for (const s of [...likedSongs, ...recentHistory]) {
    const a = String(s?.artist || '').trim();
    if (!a || a.toLowerCase() === 'unknown artist' || a.toLowerCase() === String(effectiveSeed.artist || '').toLowerCase()) continue;
    artistCounts.set(a, (artistCounts.get(a) || 0) + 1);
  }
  const tasteArtists = [...artistCounts.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]).slice(0, 2);

  if (effectiveSeed.artist && effectiveSeed.artist !== 'Unknown Artist' && (combinedPool.length < 18 || excludeSet.size > 0)) {
    try {
      const query = tasteArtists.length > 0
        ? `${tasteArtists[0]} ${effectiveSeed.title || ''} similar vibe mix`
        : `songs similar to ${effectiveSeed.title || effectiveSeed.artist} mix`;
      const searched = await searchMusic(query);
      if (Array.isArray(searched)) combinedPool.push(...searched);
    } catch (_) {}
  }

  if (combinedPool.length < 14 && tasteArtists.length > 0) {
    try {
      const searched = await searchMusic(`${tasteArtists.join(' ')} chill radio mix`);
      if (Array.isArray(searched)) combinedPool.push(...searched);
    } catch (_) {}
  }

  const seedNormTitle = normalizeTitleForComparison(effectiveSeed.title);
  const seedArtistLower = String(effectiveSeed.artist || '').trim().toLowerCase();
  const seedPrimaryArtist = seedArtistLower.split(/[,&x]|feat\.?|ft\.?/i)[0].trim();
  const seenIds = new Set();
  const seenTitles = new Set();
  const filtered = [];

  for (const cand of combinedPool) {
    if (!cand || !cand.id || cand.id === sId) continue;
    if (seenIds.has(cand.id) || blockedIds.has(cand.id)) continue;
    if (isCandidateSeedReupload(seedNormTitle, seedArtistLower, cand)) continue;
    const normTitle = normalizeTitleForComparison(cand.title);
    if (normTitle && seenTitles.has(normTitle)) continue;
    seenIds.add(cand.id);
    if (normTitle) seenTitles.add(normTitle);
    filtered.push(cand);
  }

  const likedArtists = new Set(likedSongs.map(s => String(s?.artist || '').toLowerCase()).filter(Boolean));
  const recentArtists = new Set(recentHistory.map(s => String(s?.artist || '').toLowerCase()).filter(Boolean));

  const scored = filtered
    .map((item, idx) => {
      let score = Math.max(0, 40 - idx);
      const candArtist = String(item.artist || '').toLowerCase();
      const isSameAsSeed = seedPrimaryArtist && seedPrimaryArtist.length > 2 && candArtist.includes(seedPrimaryArtist);
      // Strongly prefer similar-vibe DIFFERENT artists instead of repeating the same artist
      if (isSameAsSeed) score -= 22;
      if (likedArtists.has(candArtist) && !isSameAsSeed) score += 16;
      if (recentArtists.has(candArtist) && !isSameAsSeed) score += 8;
      if (item.duration >= 90 && item.duration <= 420) score += 8;
      return { item, score, artistKey: candArtist.split(/[,&]/)[0].trim() || candArtist };
    })
    .sort((a, b) => b.score - a.score);

  // Enforce max 2 tracks per artist and prevent back-to-back same artist
  const artistCountsMap = new Map();
  const capped = [];
  for (const entry of scored) {
    const count = artistCountsMap.get(entry.artistKey) || 0;
    if (count >= 2) continue;
    artistCountsMap.set(entry.artistKey, count + 1);
    capped.push(entry);
  }

  const interleaved = [];
  const remaining = [...capped];
  let lastArtist = seedPrimaryArtist;
  while (remaining.length > 0 && interleaved.length < 40) {
    let pickIdx = remaining.findIndex(x => x.artistKey !== lastArtist);
    if (pickIdx === -1) pickIdx = 0;
    const [picked] = remaining.splice(pickIdx, 1);
    interleaved.push(picked.item);
    lastArtist = picked.artistKey;
  }
  const ranked = interleaved;

  if (ranked.length > 0 && excludeSet.size === 0 && recentHistory.length === 0 && likedSongs.length === 0) {
    radioCache.set(sId, ranked);
  }

  return ranked;
}

module.exports = {
  searchMusic,
  getHomeFeed,
  getSongDetails,
  getRadioRecommendations,
  streamAudio,
  resolveAudioFormat,
  streamUrlCache,
  infoCache
};
