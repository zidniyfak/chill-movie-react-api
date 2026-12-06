import { useCallback, useState } from 'react';
import MovieDetailModal from '../components/movie/MovieDetailModal';
import MovieModalContext from './modalContext';

const MovieModalProvider = ({ children }) => {
  const [selectedMovie, setSelectedMovie] = useState(null);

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
        <MovieDetailModal movie={selectedMovie} onClose={closeMovieDetail} />
      )}
    </MovieModalContext.Provider>
  );
};

export default MovieModalProvider;
