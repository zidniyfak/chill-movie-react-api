import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchMyListAPI,
  addToMyListAPI,
  removeFromMyListAPI,
  fetchUserProfileAPI,
  updateUserProfileAPI,
  getTmdbTrending,
  getTmdbTrendingMovies,
  getTmdbTrendingSeries,
  getTmdbTopRatedMovies,
  getTmdbTopRatedSeries,
  getTmdbNewReleases,
  normalizeTMDBMovie,
  normalizeId,
} from '../services/api';
import { safeSetJSON } from '../utils/storage';
import { setUserWatchlistItem, toggleUserWatchlist } from '../utils/watchlist';
import { getContentId, isSameMovie } from '../utils/movie';

export const fetchHomeData = createAsyncThunk(
  'movie/fetchHomeData',
  async (_, { rejectWithValue }) => {
    try {
      const [trending, trendingMovies, trendingSeries, topMovies, topSeries, newReleases, list] = await Promise.all([
        getTmdbTrending(),
        getTmdbTrendingMovies(),
        getTmdbTrendingSeries(),
        getTmdbTopRatedMovies(),
        getTmdbTopRatedSeries(),
        getTmdbNewReleases(),
        fetchMyListAPI(),
      ]);

      const isWatchable = (item) => item?.media_type !== 'person';

      return {
        trending: trending
          .filter(isWatchable)
          .map((item) => normalizeTMDBMovie(item, item.media_type || 'movie')),
        trendingMovies: trendingMovies.map((item) => normalizeTMDBMovie(item, 'movie')),
        trendingSeries: trendingSeries.map((item) => normalizeTMDBMovie(item, 'tv')),
        topMovies: topMovies.map((item) => normalizeTMDBMovie(item, 'movie')),
        topSeries: topSeries.map((item) => normalizeTMDBMovie(item, 'tv')),
        newReleases: newReleases.map((item) => normalizeTMDBMovie(item, 'movie')),
        myList: Array.isArray(list) ? list : [],
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchWatchlist = createAsyncThunk(
  'movie/fetchWatchlist',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchMyListAPI();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const addWatchlist = createAsyncThunk(
  'movie/addWatchlist',
  async (movie, { rejectWithValue, dispatch }) => {
    try {
      const created = await addToMyListAPI({
        ...movie,
        tmdbId: movie.tmdbId || movie.id,
        contentId: movie.id,
      });
      return created;
    } catch (error) {
      dispatch(fetchWatchlist());
      return rejectWithValue(error.message);
    }
  },
);

export const removeWatchlist = createAsyncThunk(
  'movie/removeWatchlist',
  async (listItemId, { rejectWithValue, dispatch }) => {
    try {
      await removeFromMyListAPI(listItemId);
      return listItemId;
    } catch (error) {
      dispatch(fetchWatchlist());
      return rejectWithValue(error.message);
    }
  },
);

export const fetchUserProfile = createAsyncThunk(
  'movie/fetchUserProfile',
  async (userId, { rejectWithValue }) => {
    try {
      const data = await fetchUserProfileAPI(userId);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const updateUserSubscription = createAsyncThunk(
  'movie/updateUserSubscription',
  async ({ userId, subscriptionData }, { rejectWithValue }) => {
    try {
      const data = await updateUserProfileAPI(userId, subscriptionData);
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchTMDBHomeData = createAsyncThunk(
  'movie/fetchTMDBHomeData',
  async (_, { rejectWithValue }) => {
    try {
      const [trending, trendingMovies, trendingSeries, topMovies, topSeries, newReleases] = await Promise.all([
        getTmdbTrending(),
        getTmdbTrendingMovies(),
        getTmdbTrendingSeries(),
        getTmdbTopRatedMovies(),
        getTmdbTopRatedSeries(),
        getTmdbNewReleases(),
      ]);

      const isWatchable = (item) => item?.media_type !== 'person';

      return {
        trending: trending
          .filter(isWatchable)
          .map((item) => normalizeTMDBMovie(item, item.media_type || 'movie')),
        trendingMovies: trendingMovies.map((item) => normalizeTMDBMovie(item, 'movie')),
        trendingSeries: trendingSeries.map((item) => normalizeTMDBMovie(item, 'tv')),
        topMovies: topMovies.map((item) => normalizeTMDBMovie(item, 'movie')),
        topSeries: topSeries.map((item) => normalizeTMDBMovie(item, 'tv')),
        newReleases: newReleases.map((item) => normalizeTMDBMovie(item, 'movie')),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const initialState = {
  trending: [],
  trendingMovies: [],
  trendingSeries: [],
  topMovies: [],
  topSeries: [],
  newReleases: [],
  myList: [],
  user: null,
  activeMovieDetail: null,
  isLoading: false,
  isLoadingHome: false,
  isLoadingWatchlist: false,
  isLoadingUser: false,
  error: null,
  watchlistError: null,
  userError: null,
};

const movieSlice = createSlice({
  name: 'movie',
  initialState,
  reducers: {
    setActiveMovieDetail: (state, action) => {
      state.activeMovieDetail = action.payload;
    },
    clearActiveMovieDetail: (state) => {
      state.activeMovieDetail = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      safeSetJSON('chill_user', action.payload);
    },
    clearUser: (state) => {
      state.user = null;
      localStorage.removeItem('chill_user');
    },
    syncWatchlistLocal: (state, action) => {
      const { movie, exists } = action.payload;
      const updated = setUserWatchlistItem(movie, exists);
      safeSetJSON('user_watchlist', updated);
    },
    toggleWatchlistLocal: (state, action) => {
      const movie = action.payload;
      const updated = toggleUserWatchlist(movie);
      safeSetJSON('user_watchlist', updated);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeData.pending, (state) => {
        state.isLoadingHome = true;
        state.error = null;
      })
      .addCase(fetchHomeData.fulfilled, (state, action) => {
        state.isLoadingHome = false;
        state.myList = action.payload.myList;
        state.trending = action.payload.trending;
        state.trendingMovies = action.payload.trendingMovies;
        state.trendingSeries = action.payload.trendingSeries;
        state.topMovies = action.payload.topMovies;
        state.topSeries = action.payload.topSeries;
        state.newReleases = action.payload.newReleases;
      })
      .addCase(fetchHomeData.rejected, (state, action) => {
        state.isLoadingHome = false;
        state.error = action.payload;
      })
      .addCase(fetchWatchlist.pending, (state) => {
        state.isLoadingWatchlist = true;
        state.watchlistError = null;
      })
      .addCase(fetchWatchlist.fulfilled, (state, action) => {
        state.isLoadingWatchlist = false;
        state.myList = action.payload;
      })
      .addCase(fetchWatchlist.rejected, (state, action) => {
        state.isLoadingWatchlist = false;
        state.watchlistError = action.payload;
      })
      .addCase(addWatchlist.pending, (state, action) => {
        const movie = action.meta.arg;
        const alreadyExists = state.myList.some((item) => isSameMovie(item, movie));
        if (!alreadyExists) {
          state.myList.push({
            ...movie,
            tmdbId: movie.tmdbId || movie.id,
            contentId: movie.id,
            _optimistic: true,
          });
        }
      })
      .addCase(addWatchlist.fulfilled, (state, action) => {
        const payload = action.payload;
        const refId = getContentId(payload);
        state.myList = state.myList.filter(
          (item) => String(getContentId(item)) !== String(refId),
        );
        state.myList.push(payload);
      })
      .addCase(addWatchlist.rejected, (state, action) => {
        const movie = action.meta.arg;
        state.myList = state.myList.filter(
          (item) => !(item._optimistic && isSameMovie(item, movie)),
        );
      })
      .addCase(removeWatchlist.pending, (state, action) => {
        state.myList = state.myList.filter(
          (item) => normalizeId(item.id) !== normalizeId(action.meta.arg),
        );
      })
      .addCase(removeWatchlist.fulfilled, (state, action) => {
        state.myList = state.myList.filter(
          (item) => normalizeId(item.id) !== normalizeId(action.payload),
        );
      })
      .addCase(removeWatchlist.rejected, (state, action) => {
        state.watchlistError = action.payload;
      })
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoadingUser = true;
        state.userError = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoadingUser = false;
        state.user = action.payload;
        safeSetJSON('chill_user', action.payload);
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoadingUser = false;
        state.userError = action.payload;
      })
      .addCase(updateUserSubscription.fulfilled, (state, action) => {
        state.user = action.payload;
        safeSetJSON('chill_user', action.payload);
      })
      .addCase(fetchTMDBHomeData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTMDBHomeData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.trending = action.payload.trending;
        state.trendingMovies = action.payload.trendingMovies;
        state.trendingSeries = action.payload.trendingSeries;
        state.topMovies = action.payload.topMovies;
        state.topSeries = action.payload.topSeries;
        state.newReleases = action.payload.newReleases;
      })
      .addCase(fetchTMDBHomeData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setActiveMovieDetail,
  clearActiveMovieDetail,
  setUser,
  clearUser,
  syncWatchlistLocal,
  toggleWatchlistLocal,
} = movieSlice.actions;

export default movieSlice.reducer;
