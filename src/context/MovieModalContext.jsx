import { useCallback, useState } from 'react';
import MovieDetailModal from '../components/movie/MovieDetailModal';
import { useWatchlist } from '../hooks/useWatchlist';
import MovieModalContext from './modalContext';

const MovieModalProvider = ({ children }) => {
  const [selectedMovie, setSelectedMovie] = useState(null);
  const { watchlist, toggleWatchlist } = useWatchlist();

  const openMovieDetail = useCallback((movie) => {
    if (movie) setSelectedMovie(movie);
  }, []);

  const closeMovieDetail = useCallback(() => {
    setSelectedMovie(null);
  }, []);

  return (
    <MovieModalContext.Provider
      value={{ selectedMovie, openMovieDetail, closeMovieDetail }}
    >
      {children}
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          watchlist={watchlist}
          onToggleWatchlist={toggleWatchlist}
          onClose={closeMovieDetail}
        />
      )}
    </MovieModalContext.Provider>
  );
};

export default MovieModalProvider;
