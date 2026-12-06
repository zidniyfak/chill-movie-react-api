import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';

import Navbar from '../components/layout/Navbar';
import HeroBanner from '../components/home/HeroBanner';
import MovieRow from '../components/movie/MovieRow';
import Footer from '../components/layout/Footer';
import { fetchContentsAPI } from '../services/api';
import { movies as dummyMovies, GENRE_MASTER } from '../data/dummyMovies';
import { useWatchlist } from '../hooks/useWatchlist';

const PAGE_TITLES = {
  series: 'Series',
  film: 'Film',
};

const BrowsePage = () => {
  const location = useLocation();
  const { genre } = useParams();
  const { watchlist, toggleWatchlist } = useWatchlist();

  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState(null);

  const isSeriesPage = location.pathname.startsWith('/series');
  const isGenrePage = location.pathname.startsWith('/genre');

  // GET: muat konten dari API (fallback dummy data)
  useEffect(() => {
    let cancelled = false;

    const loadContents = async () => {
      try {
        const contents = await fetchContentsAPI();
        if (!cancelled) {
          setMovies(Array.isArray(contents) && contents.length > 0 ? contents : dummyMovies);
        }
      } catch (err) {
        console.error('[BrowsePage] GET gagal:', err);
        if (!cancelled) setMovies(dummyMovies);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadContents();
    return () => {
      cancelled = true;
    };
  }, []);

  const genreId = useMemo(() => {
    if (!genre) return null;
    const entry = Object.entries(GENRE_MASTER).find(
      ([, name]) => name.toLowerCase() === genre.toLowerCase(),
    );
    return entry ? Number(entry[0]) : null;
  }, [genre]);

  const filteredMovies = useMemo(() => {
    let result = movies;

    if (isSeriesPage) {
      result = result.filter((movie) => movie.type === 'series');
    } else if (!isGenrePage) {
      result = result.filter((movie) => movie.type !== 'series');
    }

    if (isGenrePage && genreId) {
      result = result.filter((movie) => {
        const ids = movie.genre_ids || [];
        const names = movie.genres || [];
        return (
          ids.includes(genreId) ||
          names.some((name) => name.toLowerCase() === genre.toLowerCase())
        );
      });
      // Fallback: jika tidak ada yang cocok, tampilkan semua tipe tersebut
      if (result.length === 0) {
        result = movies.filter((movie) =>
          isSeriesPage ? movie.type === 'series' : movie.type !== 'series',
        );
      }
    }

    // Filter genre dropdown
    if (selectedGenre) {
      result = result.filter((movie) => {
        const ids = movie.genre_ids || [];
        const names = movie.genres || [];
        return (
          ids.includes(selectedGenre) ||
          names.some((name) => name.toLowerCase() === GENRE_MASTER[selectedGenre]?.toLowerCase())
        );
      });
    }

    return result;
  }, [movies, isSeriesPage, isGenrePage, genreId, genre, selectedGenre]);

  const trendingMovie = filteredMovies.filter((movie) => movie.isTrending);
  const top10Movie = [...filteredMovies]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 10);
  const continueWatching = filteredMovies.filter((movie) => movie.isContinueWatching);
  const newRelease = filteredMovies.filter((movie) => movie.isNewRelease);

  const continueWatchingMovies =
    continueWatching.length > 0 ? continueWatching : filteredMovies;
  const newReleaseMovies = newRelease.length > 0 ? newRelease : filteredMovies;

  // Pilih film untuk banner: prioritas trending, jika tidak ada pakai film pertama
  const featuredMovie =
    trendingMovie.length > 0 ? trendingMovie[0] : filteredMovies[0] || null;

  const handleToggleWatchlist = toggleWatchlist;

  const title = isGenrePage
    ? `Genre: ${genre}`
    : PAGE_TITLES[location.pathname.replace('/', '')] || 'Jelajahi';

  const handleGenreChange = (e) => {
    const value = e.target.value;
    setSelectedGenre(value ? Number(value) : null);
  };

  const genreOptions = Object.entries(GENRE_MASTER);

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
          <p className="px-5 py-10 text-center text-gray-400 md:px-20">
            Memuat data...
          </p>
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
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieRow
              title="Top Rating Film dan Series Hari Ini"
              movies={top10Movie}
              variant="portrait"
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieRow
              title="Film Trending"
              movies={trendingMovie}
              variant="portrait"
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />
            <MovieRow
              title="Rilis Baru"
              movies={newReleaseMovies}
              variant="portrait"
              watchlist={watchlist}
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
