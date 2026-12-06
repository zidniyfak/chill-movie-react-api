import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

import Navbar from '../components/layout/Navbar';
import HeroBanner from '../components/home/HeroBanner';
import MovieRow from '../components/movie/MovieRow';
import Footer from '../components/layout/Footer';
import { fetchHomeData, fetchWatchlist, addWatchlist, removeWatchlist, syncWatchlistLocal } from '../store/movieSlice';
import { movies as dummyMovies } from '../data/dummyMovies';
import { TMDB_GENRES, isSameMovie, getMovieKey } from '../utils/movie';

const BrowsePage = () => {
  const location = useLocation();
  const { genre } = useParams();
  const dispatch = useDispatch();
  const { trending, trendingMovies, trendingSeries, topMovies, topSeries, newReleases, myList, isLoadingHome, isLoadingWatchlist } = useSelector((state) => state.movie);

  const [selectedGenre, setSelectedGenre] = useState(null);

  const isSeriesPage = location.pathname.startsWith('/series');
  const isGenrePage = location.pathname.startsWith('/genre');

  useEffect(() => {
    if (trending.length === 0 && topMovies.length === 0) {
      dispatch(fetchHomeData());
    }
    if (myList.length === 0) {
      dispatch(fetchWatchlist());
    }
  }, [dispatch, trending.length, topMovies.length, myList.length]);

  const allMovies = useMemo(() => {
    const combined = [...trending, ...topMovies, ...topSeries, ...newReleases];
    const unique = Array.from(new Map(combined.map((m) => [getMovieKey(m), m])).values());
    return unique.length > 0 ? unique : dummyMovies;
  }, [trending, topMovies, topSeries, newReleases]);

  const genreId = useMemo(() => {
    if (!genre) return null;
    const entry = TMDB_GENRES.find(
      (g) => g.name.toLowerCase() === decodeURIComponent(genre).toLowerCase(),
    );
    return entry ? entry.id : null;
  }, [genre]);

  const filteredMovies = useMemo(() => {
    let result = allMovies;

    if (isSeriesPage) {
      result = result.filter((movie) => movie.type === 'series');
    } else if (!isGenrePage) {
      result = result.filter((movie) => movie.type !== 'series');
    }

    if (isGenrePage && genreId) {
      result = result.filter((movie) => {
        const ids = movie.genre_ids || [];
        const names = movie.genres || [];
        const genreName = TMDB_GENRES.find((g) => g.id === genreId)?.name;
        return (
          ids.includes(genreId) ||
          (genreName && names.some((name) => name.toLowerCase() === genreName.toLowerCase()))
        );
      });
      if (result.length === 0) {
        result = allMovies.filter((movie) =>
          isSeriesPage ? movie.type === 'series' : movie.type !== 'series',
        );
      }
    }

    if (selectedGenre) {
      result = result.filter((movie) => {
        const ids = movie.genre_ids || [];
        const names = movie.genres || [];
        const genreName = TMDB_GENRES.find((g) => g.id === selectedGenre)?.name;
        return (
          ids.includes(selectedGenre) ||
          (genreName && names.some((name) => name.toLowerCase() === genreName.toLowerCase()))
        );
      });
    }

    return result;
  }, [allMovies, isSeriesPage, isGenrePage, genreId, selectedGenre]);

  const trendingMovie = filteredMovies.filter((movie) => movie.isTrending);
  const trendingRowSource = isSeriesPage
    ? trendingSeries.length > 0
      ? trendingSeries
      : trending.filter((m) => m.type === 'series' || m.media_type === 'tv')
    : trendingMovies.length > 0
      ? trendingMovies
      : trending.filter((m) => m.type !== 'series' && m.media_type !== 'tv');
  const trendingRow = trendingRowSource.filter((movie) =>
    isSeriesPage
      ? movie.type === 'series' || movie.media_type === 'tv'
      : movie.type !== 'series' && movie.media_type !== 'tv',
  );
  const trendingRowTitle = isSeriesPage ? 'Series Trending' : 'Film Trending';
  const top10Movie = [...filteredMovies]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 10);
  const continueWatching = filteredMovies.filter((movie) => movie.isContinueWatching);
  const newRelease = filteredMovies.filter((movie) => movie.isNewRelease);

  const continueWatchingMovies =
    continueWatching.length > 0 ? continueWatching : filteredMovies;
  const newReleaseMovies = newRelease.length > 0 ? newRelease : filteredMovies;

  const featuredMovie =
    trendingMovie.length > 0 ? trendingMovie[0] : filteredMovies[0] || null;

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
      console.error('[BrowsePage] Watchlist API error:', err);
    }
  };

  const handleGenreChange = (e) => {
    const value = e.target.value;
    setSelectedGenre(value ? Number(value) : null);
  };

  const genreOptions = TMDB_GENRES;
  const isLoading = isLoadingHome || isLoadingWatchlist;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex flex-col gap-5">
        <HeroBanner
          movie={featuredMovie}
          genreOptions={genreOptions}
          selectedGenre={selectedGenre}
          onGenreChange={handleGenreChange}
        />

        {isLoading ? (
          <div className="flex flex-col gap-5">
            {[...Array(3)].map((_, i) => (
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
        ) : filteredMovies.length === 0 ? (
          <p className="px-5 py-10 text-center text-gray-400 md:px-20">
            Tidak ada konten ditemukan.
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
              title={trendingRowTitle}
              movies={trendingRow.length > 0 ? trendingRow : trendingMovie}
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

export default BrowsePage;
