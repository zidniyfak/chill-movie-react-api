import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import MovieCard from '../components/movie/MovieCard';
import { fetchWatchlist, removeWatchlist, syncWatchlistLocal } from '../store/movieSlice';
import { getContentId, isSameMovie } from '../utils/movie';

const getMovieFromItem = (item) => item?.content || item?.movie || item;

const normalizeListMovie = (item) => {
  const movie = getMovieFromItem(item);
  if (!movie) return null;
  return { ...movie, id: getContentId(item) ?? movie.id };
};

const MyList = () => {
  const dispatch = useDispatch();
  const { myList, isLoadingWatchlist, watchlistError } = useSelector((state) => state.movie);

  useEffect(() => {
    dispatch(fetchWatchlist());
  }, [dispatch]);

  const handleRemoveFromList = async (movie) => {
    const listItem = myList.find((item) => isSameMovie(item, movie));

    try {
      if (listItem) {
        await dispatch(removeWatchlist(listItem.id)).unwrap();
      }
      dispatch(syncWatchlistLocal({ movie, exists: false }));
    } catch (err) {
      console.error('[MyList] DELETE gagal:', err);
    }
  };

  const movies = myList.map(normalizeListMovie).filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col justify-between gap-10">
      <Navbar />
      <div className="flex flex-col gap-4 px-4 md:gap-8 md:px-20">
        <h1 className="text-2xl font-bold md:text-4xl">Daftar Saya</h1>

        {isLoadingWatchlist ? (
          <div className="py-20 text-center text-gray-400">
            Memuat data...
          </div>
        ) : watchlistError ? (
          <div className="py-20 text-center text-red-400">
            Gagal memuat daftar tontonan. Silakan coba lagi nanti.
          </div>
        ) : movies.length === 0 ? (
          <div className="py-20 text-center text-gray-400">
            Daftar tontonan Anda masih kosong.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <MovieCard
                key={`${movie.media_type || movie.type}-${movie.id}`}
                movie={movie}
                variant="portrait"
                popup={true}
                className="!w-full"
                watchlist={movies}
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
