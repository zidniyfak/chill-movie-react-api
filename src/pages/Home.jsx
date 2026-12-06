import { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import HeroBanner from '../components/home/HeroBanner';
import MovieRow from '../components/movie/MovieRow';
import Footer from '../components/layout/Footer';
import { useWatchlist } from '../hooks/useWatchlist';
import {
  fetchContentsAPI,
  fetchMyListAPI,
  addToMyListAPI,
  removeFromMyListAPI,
  updateContentAPI,
} from '../services/api';

const getContentId = (item) =>
  item?.contentId ?? item?.content?.id ?? item?.movie?.id ?? item?.id;

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [myList, setMyList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { watchlist, toggleWatchlist } = useWatchlist();

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const [contents, list] = await Promise.all([
          fetchContentsAPI(),
          fetchMyListAPI(),
        ]);
        if (cancelled) return;
        setMovies(Array.isArray(contents) ? contents : []);
        setMyList(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleWatchlist = async (movie) => {
    const isInWatchlist = watchlist.some((item) => item.id === movie.id);

    try {
      if (isInWatchlist) {
        // DELETE /my-list/:id
        const listItem = myList.find(
          (item) => getContentId(item) === movie.id,
        );
        if (listItem) {
          await removeFromMyListAPI(listItem.id);
          setMyList((prev) => prev.filter((item) => item.id !== listItem.id));
        }

        updateContentAPI(movie.id, { ...movie, isWatchlist: false }).catch(
          (err) => console.error('[Home] UPDATE gagal:', err),
        );
      } else {
        const created = await addToMyListAPI({
          ...movie,
          contentId: movie.id,
        });
        setMyList((prev) => [...prev, created]);

        updateContentAPI(movie.id, { ...movie, isWatchlist: true }).catch(
          (err) => console.error('[Home] UPDATE gagal:', err),
        );
      }
      toggleWatchlist(movie);
    } catch (err) {
      console.error('[Home] Watchlist API error:', err);
    }
  };

  const trendingMovie = movies.filter((movie) => movie.isTrending);
  const top10Movie = [...movies]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 10);
  const continueWatching = movies.filter((movie) => movie.isContinueWatching);
  const newRelease = movies.filter((movie) => movie.isNewRelease);

  // Pilih film untuk banner: prioritas trending, jika tidak ada pakai film pertama
  const featuredMovie =
    trendingMovie.length > 0 ? trendingMovie[0] : movies[0] || null;

  const continueWatchingMovies =
    continueWatching.length > 0 ? continueWatching : movies;
  const newReleaseMovies = newRelease.length > 0 ? newRelease : movies;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex flex-col gap-5">
        <HeroBanner movie={featuredMovie} />
        {isLoading ? (
          <p className="px-5 py-10 text-center text-gray-400 md:px-20">
            Memuat data...
          </p>
        ) : error ? (
          <p className="px-5 py-10 text-center text-red-400 md:px-20">
            Gagal memuat data dari server. Silakan coba lagi nanti.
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

export default Home;
