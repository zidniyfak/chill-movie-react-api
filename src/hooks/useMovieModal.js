import { useContext } from 'react';
import MovieModalContext from '../context/modalContext';

export const useMovieModal = () => {
  const context = useContext(MovieModalContext);
  if (!context) {
    throw new Error('useMovieModal harus digunakan di dalam MovieModalProvider');
  }
  return context;
};
