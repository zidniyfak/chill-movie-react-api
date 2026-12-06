import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdClose,
  MdPlayArrow,
  MdAdd,
  MdCheck,
  MdStar,
  MdVolumeOff,
  MdVolumeUp,
} from 'react-icons/md';

import MovieCard from './MovieCard';
import AgeRating from '../common/AgeRating';
import { formatDuration } from '../../utils/format';
import { movies as allMovies, GENRE_MASTER } from '../../data/dummyMovies';
import { useMovieModal } from '../../hooks/useMovieModal';

const getGenreNames = (movie) => {
  if (Array.isArray(movie?.genres) && movie.genres.length > 0) {
    return movie.genres;
  }
  if (Array.isArray(movie?.genre_ids) && movie.genre_ids.length > 0) {
    return movie.genre_ids
      .map((id) => GENRE_MASTER[id])
      .filter(Boolean);
  }
  return [];
};

const MovieDetailModal = ({ movie, watchlist = [], onToggleWatchlist, onClose }) => {
  const navigate = useNavigate();
  const { openMovieDetail } = useMovieModal();
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!movie) return null;

  const isWatchlisted = watchlist.some((item) => item.id === movie.id);
  const bannerUrl =
    movie.bannerUrl ||
    `images/posters/landscape/${movie.slug}.webp`;
  const genreNames = getGenreNames(movie);
  const durationLabel = formatDuration(movie.duration_minutes);

  const recommendations = allMovies
    .filter((item) => item.id !== movie.id && item.type === movie.type)
    .slice(0, 4);

  const handleStart = () => {
    onClose();
    navigate(`/watch/${movie.id}`);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-999 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${movie.title}`}
    >
      <div className="bg-body-background border-outline-border max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl border scrollbar-none sm:rounded-2xl">
        {/* Banner */}
        <div className="relative h-56 w-full sm:h-80">
          <img
            src={bannerUrl}
            alt={movie.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#181818] via-[#181818]/40 to-transparent" />

          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="bg-extra-background/80 absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/20"
            aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
          >
            {isMuted ? (
              <MdVolumeOff className="h-5 w-5" />
            ) : (
              <MdVolumeUp className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="bg-extra-background/80 absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/20"
            aria-label="Tutup"
          >
            <MdClose className="h-5 w-5" />
          </button>

          <div className="absolute right-0 bottom-0 left-0 flex flex-col gap-3 p-4 sm:p-6">
            <h2 className="text-xl font-bold sm:text-3xl">{movie.title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStart}
                className="bg-primary-300 hover:bg-primary-400 flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold text-white transition"
              >
                <MdPlayArrow className="h-5 w-5" />
                Mulai
              </button>
              <button
                type="button"
                onClick={() => onToggleWatchlist(movie)}
                className={`flex items-center gap-1.5 rounded-full border px-5 py-2 text-sm font-bold transition ${
                  isWatchlisted
                    ? 'border-primary-300 bg-primary-300/20 text-primary-300'
                    : 'border-outline-border bg-extra-background/80 text-white hover:bg-white/10'
                }`}
              >
                {isWatchlisted ? (
                  <MdCheck className="h-5 w-5" />
                ) : (
                  <MdAdd className="h-5 w-5" />
                )}
                {isWatchlisted ? 'Di Daftar Saya' : 'Tambah ke Daftar'}
              </button>
            </div>
          </div>
        </div>

        {/* Detail Info */}
        <div className="flex flex-col gap-4 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-300">
            {movie.rating && (
              <span className="flex items-center gap-1 font-semibold text-white">
                <MdStar className="h-4 w-4 text-yellow-400" /> {movie.rating}
              </span>
            )}
            {movie.release_year && <span>{movie.release_year}</span>}
            {durationLabel && <span>{durationLabel}</span>}
            <AgeRating rating={movie.age_rating} />
            <span className="rounded border border-gray-600 px-1.5 py-0.5 text-[10px] font-bold uppercase">
              {movie.type === 'series' ? 'Series' : 'Film'}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-gray-300">
            {movie.synopsis || 'Sinopsis belum tersedia.'}
          </p>

          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-gray-500">Genre</dt>
              <dd className="text-gray-200">
                {genreNames.length > 0 ? genreNames.join(', ') : '-'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-500">Cast</dt>
              <dd className="text-gray-200">{movie.cast || '-'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-500">
                Pembuat Film
              </dt>
              <dd className="text-gray-200">{movie.director || '-'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-gray-500">Durasi</dt>
              <dd className="text-gray-200">
                {durationLabel || 'Tidak diketahui'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Rekomendasi Serupa */}
        {recommendations.length > 0 && (
          <div className="border-outline-border border-t p-4 sm:p-6 lg:p-8">
            <h3 className="mb-4 text-base font-bold">
              Rekomendasi Serupa
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none sm:grid sm:grid-cols-4 sm:overflow-visible">
              {recommendations.map((item) => (
                <div
                  key={item.id}
                  className="w-28 shrink-0 cursor-pointer sm:w-auto"
                  onClick={() => openMovieDetail(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') openMovieDetail(item);
                  }}
                >
                  <MovieCard
                    movie={item}
                    variant="portrait"
                    popup={false}
                    watchlist={watchlist}
                    onToggleWatchlist={onToggleWatchlist}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetailModal;
