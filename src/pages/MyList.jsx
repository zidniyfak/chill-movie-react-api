import { useEffect, useState } from 'react';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import MovieCard from '../components/movie/MovieCard';
import { fetchMyListAPI, removeFromMyListAPI } from '../services/api';
import { getUserWatchlist, toggleUserWatchlist } from '../utils/watchlist';

const getContentId = (item) =>
  item?.contentId ?? item?.content?.id ?? item?.movie?.id ?? item?.id;

const getMovieFromItem = (item) => item?.content || item?.movie || item;

const MyList = () => {
  const [items, setItems] = useState([]);
  const [watchlist, setWatchlist] = useState(() => getUserWatchlist());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // GET /my-list saat komponen mount
  useEffect(() => {
    let cancelled = false;

    const loadMyList = async () => {
      try {
        const data = await fetchMyListAPI();
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadMyList();
    return () => {
      cancelled = true;
    };
  }, []);

  // DELETE /my-list/:id saat user menekan tombol hapus
  const handleRemoveFromList = async (movie) => {
    const listItem = items.find((item) => getContentId(item) === movie.id);

    try {
      if (listItem) {
        await removeFromMyListAPI(listItem.id);
        setItems((prev) => prev.filter((item) => item.id !== listItem.id));
      }

      // Sinkronkan watchlist lokal hanya jika film memang sedang tersimpan
      const isInLocalWatchlist = watchlist.some((item) => item.id === movie.id);
      if (isInLocalWatchlist) {
        setWatchlist(toggleUserWatchlist(movie));
      }
    } catch (err) {
      console.error('[MyList] DELETE gagal:', err);
    }
  };

  const movies = items.map(getMovieFromItem).filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col justify-between gap-10">
      <Navbar />
      <div className="flex flex-col gap-4 px-4 md:gap-8 md:px-20">
        <h1 className="text-2xl font-bold md:text-4xl">Daftar Saya</h1>

        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            Memuat data...
          </div>
        ) : error ? (
          <div className="py-20 text-center text-red-400">
            Gagal memuat daftar tontonan. Silakan coba lagi nanti.
          </div>
        ) : movies.length === 0 ? (
          <div className="py-20 text-center text-gray-400">
            Daftar tontonan Anda masih kosong.
          </div>
        ) : (
          <div className="flex flex-wrap justify-start gap-2.5 sm:gap-4 xl:gap-5">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                variant="portrait"
                popup={true}
                watchlist={watchlist}
                onToggleWatchlist={handleRemoveFromList}
              />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default MyList;
