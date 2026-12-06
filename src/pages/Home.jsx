import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Navbar from '../components/layout/Navbar';
import HeroBanner from '../components/home/HeroBanner';
import MovieRow from '../components/movie/MovieRow';
import Footer from '../components/layout/Footer';
import {
  fetchHomeData,
  fetchWatchlist,
  addWatchlist,
  removeWatchlist,
  syncWatchlistLocal,
  fetchUserProfile,
} from '../store/movieSlice';
import { getCurrentUser } from '../utils/watchlist';
import { isSameMovie } from '../utils/movie';

const Home = () => {
  const dispatch = useDispatch();
  const {
    trending,
    trendingMovies,
    topMovies,
    newReleases,
    myList,
    isLoadingHome,
    isLoadingWatchlist,
    error,
    watchlistError,
  } = useSelector((state) => state.movie);

  useEffect(() => {
    dispatch(fetchHomeData());
    dispatch(fetchWatchlist());
    const currentUser = getCurrentUser();
    if (currentUser?.id) {
      dispatch(fetchUserProfile(currentUser.id));
    }
  }, [dispatch]);

  const handleToggleWatchlist = async (movie) => {
    const isInWatchlist = myList.some((item) => isSameMovie(item, movie));

    try {
      if (isInWatchlist) {
        const listItem = myList.find((item) => isSameMovie(item, movie));
        if (listItem) {
          await dispatch(removeWatchlist(listItem.id)).unwrap();
        }
        dispatch(syncWatchlistLocal({ movie, exists: false }));
      } else {
        await dispatch(addWatchlist(movie)).unwrap();
        dispatch(syncWatchlistLocal({ movie, exists: true }));
      }
    } catch (err) {
      console.error('[Home] Watchlist API error:', err);
    }
  };

  const trendingMovie =
    trendingMovies.length > 0
      ? trendingMovies
      : trending.filter((m) => m.type !== 'series' && m.media_type !== 'tv');
  const top10Movie = topMovies.length > 0 ? topMovies : trendingMovie;
  const continueWatching = trendingMovie.filter((movie) => movie.isContinueWatching);
  const newRelease = newReleases.length > 0 ? newReleases : trendingMovie;

  const featuredMovie =
    trendingMovie.length > 0 ? trendingMovie[0] : topMovies[0] || null;

  const continueWatchingMovies =
    continueWatching.length > 0 ? continueWatching : trendingMovie;
  const newReleaseMovies = newRelease.length > 0 ? newRelease : trendingMovie;

  const isLoading = isLoadingHome || isLoadingWatchlist;
  const hasError = error || watchlistError;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex flex-col gap-5">
        <HeroBanner movie={featuredMovie} />
        {isLoading ? (
          <div className="flex flex-col gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-5 md:px-20">
                <div className="mb-3 h-6 w-48 animate-pulse rounded bg-gray-800" />
                <div className="flex gap-4 overflow-hidden">
                  {[...Array(5)].map((_, j) => (
                    <div
                      key={j}
                      className="h-40 w-28 shrink-0 animate-pulse rounded-lg bg-gray-800 sm:h-48 sm:w-32"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : hasError ? (
          <p className="px-5 py-10 text-center text-red-400 md:px-20">
            Gagal memuat data dari server. Silakan coba lagi nanti.
          </p>
        ) : (
          <>
            <MovieRow
              title="Melanjutkan Tonton Film"
              movies={continueWatchingMovies}
              variant="landscape"
              watchlist={myList}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieRow
              title="Top Rating Film dan Series Hari Ini"
              movies={top10Movie}
              variant="portrait"
              watchlist={myList}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieRow
              title="Film Trending"
              movies={trendingMovie}
              variant="portrait"
              watchlist={myList}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieRow
              title="Rilis Baru"
              movies={newReleaseMovies}
              variant="portrait"
              watchlist={myList}
              onToggleWatchlist={handleToggleWatchlist}
            />
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Home;
