import axios from 'axios';
import { TMDB_GENRE_MAP } from '../utils/movie';

const cleanBaseUrl = (url) => url?.replace(/\/+$/, '') || '';

const MOCKAPI_URL = cleanBaseUrl(import.meta.env.VITE_MOCKAPI_URL);
const TMDB_BASE_URL = cleanBaseUrl(import.meta.env.VITE_TMDB_BASE_URL);
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const TMDB_IMAGE_BASE = cleanBaseUrl(import.meta.env.VITE_TMDB_IMAGE_BASE);

const mockAPI = axios.create({
  baseURL: MOCKAPI_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const tmdbAPI = axios.create({
  baseURL: TMDB_BASE_URL,
  timeout: 15000,
  params: {
    api_key: TMDB_API_KEY,
    language: 'en-US',
  },
});

const createInterceptor = (instance, name) => {
  instance.interceptors.response.use(
    (response) => {
      console.log(
        `[${name}] ${response.config.method?.toUpperCase()} ${response.config.url} -> ${response.status}`,
      );
      return response;
    },
    (error) => {
      const { response, config } = error;

      if (response) {
        console.error(
          `[${name} ERROR] ${config?.method?.toUpperCase()} ${config?.url} -> ${response.status}`,
          response.data,
        );
      } else if (config) {
        console.error(
          `[${name} ERROR] ${config.method?.toUpperCase()} ${config.url} ->`,
          error.message,
        );
      } else {
        console.error(`[${name} ERROR]`, error.message);
      }

      return Promise.reject(error);
    },
  );
};

createInterceptor(mockAPI, 'MockAPI');
createInterceptor(tmdbAPI, 'TMDB');

export const getImageUrl = (path, size = 'w500') => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${TMDB_IMAGE_BASE.replace('/w500', `/${size}`)}${path}`;
};

export const normalizeId = (id) => {
  if (id === null || id === undefined) return '';
  return String(id);
};

export const fetchMyListAPI = async () => {
  const { data } = await mockAPI.get('/my-list');
  return data;
};

export const addToMyListAPI = async (itemData) => {
  const { data } = await mockAPI.post('/my-list', itemData);
  return data;
};

export const removeFromMyListAPI = async (id) => {
  const { data } = await mockAPI.delete(`/my-list/${id}`);
  return data;
};

export const fetchUsersListAPI = async () => {
  const { data } = await mockAPI.get('/users');
  return Array.isArray(data) ? data : [];
};

export const createUserAPI = async (userData) => {
  const { data } = await mockAPI.post('/users', userData);
  return data;
};

export const fetchUserProfileAPI = async (userId) => {
  try {
    const { data } = await mockAPI.get(`/users/${userId}`);
    return data;
  } catch (error) {
    if (error.response?.status === 404) {
      console.warn(`[MockAPI] /users/${userId} returned 404, trying fallback...`);
      const users = await fetchUsersListAPI();
      if (users.length > 0) {
        const fallbackUser = users.find((u) => normalizeId(u.id) === normalizeId(userId)) || users[0];
        console.log(`[MockAPI] Using fallback user:`, fallbackUser);
        return fallbackUser;
      }
      const defaultUser = {
        id: userId,
        username: 'User',
        email: 'user@example.com',
        isSubscribed: false,
        subscriptionPlan: null,
      };
      const { data: created } = await mockAPI.post('/users', defaultUser);
      console.log(`[MockAPI] Created default user:`, created);
      return created;
    }
    throw error;
  }
};

export const updateUserProfileAPI = async (userId, userData) => {
  try {
    const { data } = await mockAPI.put(`/users/${userId}`, userData);
    return data;
  } catch (error) {
    if (error.response?.status === 404) {
      console.warn(`[MockAPI] /users/${userId} PUT returned 404, trying fallback...`);
      const users = await fetchUsersListAPI();
      if (users.length > 0) {
        const targetUser = users.find((u) => normalizeId(u.id) === normalizeId(userId)) || users[0];
        const updated = { ...targetUser, ...userData };
        const { data } = await mockAPI.put(`/users/${targetUser.id}`, updated);
        console.log(`[MockAPI] Updated fallback user:`, data);
        return data;
      }
      const defaultUser = {
        id: userId,
        username: 'User',
        email: 'user@example.com',
        ...userData,
      };
      const { data: created } = await mockAPI.post('/users', defaultUser);
      console.log(`[MockAPI] Created user:`, created);
      return created;
    }
    throw error;
  }
};

export const getTmdbTrending = async () => {
  const { data } = await tmdbAPI.get('/trending/all/day');
  return data.results || [];
};

export const getTmdbTrendingMovies = async () => {
  const { data } = await tmdbAPI.get('/trending/movie/day');
  return data.results || [];
};

export const getTmdbTrendingSeries = async () => {
  const { data } = await tmdbAPI.get('/trending/tv/day');
  return data.results || [];
};

export const getTmdbTopRatedMovies = async () => {
  const { data } = await tmdbAPI.get('/movie/top_rated');
  return data.results || [];
};

export const getTmdbTopRatedSeries = async () => {
  const { data } = await tmdbAPI.get('/tv/top_rated');
  return data.results || [];
};

export const getTmdbNewReleases = async () => {
  const { data } = await tmdbAPI.get('/movie/now_playing');
  return data.results || [];
};

export const getTmdbMovieDetail = async (id, type = 'movie') => {
  const endpoint = type === 'tv' || type === 'series' ? `/tv/${id}` : `/movie/${id}`;
  const { data } = await tmdbAPI.get(endpoint);
  return data;
};

export const getTmdbMovieGenres = async () => {
  const { data } = await tmdbAPI.get('/genre/movie/list');
  return data.genres || [];
};

export const getTmdbSeriesGenres = async () => {
  const { data } = await tmdbAPI.get('/genre/tv/list');
  return data.genres || [];
};

export const getTmdbMoviesByGenre = async (genreId) => {
  const { data } = await tmdbAPI.get('/discover/movie', {
    params: { with_genres: genreId },
  });
  return data.results || [];
};

export const getTmdbSeriesByGenre = async (genreId) => {
  const { data } = await tmdbAPI.get('/discover/tv', {
    params: { with_genres: genreId },
  });
  return data.results || [];
};

export const getTmdbSimilar = async (id, type = 'movie') => {
  const endpoint = type === 'tv' || type === 'series' ? `/tv/${id}/similar` : `/movie/${id}/similar`;
  const { data } = await tmdbAPI.get(endpoint);
  return data.results || [];
};

export const getTmdbRecommendations = async (id, type = 'movie') => {
  const endpoint = type === 'tv' || type === 'series' ? `/tv/${id}/recommendations` : `/movie/${id}/recommendations`;
  const { data } = await tmdbAPI.get(endpoint);
  return data.results || [];
};

export const getTmdbTvSeasonDetail = async (tvId, seasonNumber = 1) => {
  try {
    const { data } = await tmdbAPI.get(`/tv/${tvId}/season/${seasonNumber}`);
    return data;
  } catch (error) {
    console.error('[TMDB API Error] Failed to fetch TV Season detail:', error);
    return { episodes: [] };
  }
};

export const getTmdbCredits = async (id, type = 'movie') => {
  const endpoint = type === 'tv' || type === 'series' ? `/tv/${id}/credits` : `/movie/${id}/credits`;
  const { data } = await tmdbAPI.get(endpoint);
  return {
    cast: (data.cast || []).slice(0, 5).map((person) => person.name),
    director:
      (data.crew || []).find((person) => person.job === 'Director')?.name ||
      null,
  };
};

export const getTmdbAnyDetail = async (id) => {
  try {
    return await getTmdbMovieDetail(id, 'movie');
  } catch (error) {
    if (error.response?.status === 404) {
      return getTmdbMovieDetail(id, 'tv');
    }
    throw error;
  }
};

export const normalizeTMDBMovie = (item, type = 'movie') => {
  const isSeries = type === 'tv' || type === 'series' || item.media_type === 'tv';
  const mediaType = item.media_type || (isSeries ? 'tv' : 'movie');
  return {
    id: item.id,
    title: item.title || item.name || 'Untitled',
    slug: (item.title || item.name || 'untitled')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, ''),
    type: isSeries ? 'series' : 'movie',
    media_type: mediaType,
    synopsis: item.overview || '',
    rating: item.vote_average ? Number(item.vote_average.toFixed(1)) : 0,
    duration_minutes: item.runtime || null,
    number_of_seasons: item.number_of_seasons ?? null,
    number_of_episodes: item.number_of_episodes ?? null,
    release_year: item.release_date
      ? new Date(item.release_date).getFullYear()
      : item.first_air_date
        ? new Date(item.first_air_date).getFullYear()
        : null,
    age_rating: '13+',
    badge: null,
    badge_ids: [],
    genre_ids: item.genre_ids || [],
    genres: (() => {
      const fromIds = (item.genre_ids || [])
        .map((id) => TMDB_GENRE_MAP[id])
        .filter(Boolean);
      if (fromIds.length > 0) return fromIds;
      return (item.genres || []).map((g) => g.name).filter(Boolean);
    })(),
    posterUrl: item.poster_path ? getImageUrl(item.poster_path, 'w500') : '',
    bannerUrl: item.backdrop_path ? getImageUrl(item.backdrop_path, 'w1280') : '',
    isTrending: false,
    isWatchlist: false,
    isContinueWatching: false,
    isNewRelease: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
};

export const runDiagnostics = async () => {
  console.log('=== API DIAGNOSTICS START ===');
  console.log('MockAPI URL:', MOCKAPI_URL);
  console.log('TMDB Base URL:', TMDB_BASE_URL);
  console.log('TMDB API Key:', TMDB_API_KEY ? 'SET' : 'NOT SET');

  try {
    console.log('\n--- Testing TMDB Trending ---');
    const trending = await getTmdbTrending();
    console.log('TMDB Trending OK:', trending.length, 'items');
  } catch (error) {
    console.error('TMDB Trending FAILED:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }

  try {
    console.log('\n--- Testing MockAPI /my-list ---');
    const myList = await fetchMyListAPI();
    console.log('MockAPI /my-list OK:', Array.isArray(myList) ? myList.length : 'not array', 'items');
  } catch (error) {
    console.error('MockAPI /my-list FAILED:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }

  try {
    console.log('\n--- Testing MockAPI /users ---');
    const users = await fetchUsersListAPI();
    console.log('MockAPI /users OK:', users.length, 'items');
  } catch (error) {
    console.error('MockAPI /users FAILED:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }

  try {
    console.log('\n--- Testing MockAPI /users/1 ---');
    const user = await fetchUserProfileAPI(1);
    console.log('MockAPI /users/1 OK:', user);
  } catch (error) {
    console.error('MockAPI /users/1 FAILED:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }

  console.log('\n=== API DIAGNOSTICS END ===');
};

export default mockAPI;
