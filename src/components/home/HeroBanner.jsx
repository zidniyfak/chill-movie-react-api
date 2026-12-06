import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdInfoOutline,
  MdVolumeOff,
  MdVolumeUp,
  MdKeyboardArrowDown,
} from 'react-icons/md';

import Button from '../common/Button';
import IconButton from '../common/IconButton';
import AgeRating from '../common/AgeRating';
import { useMovieModal } from '../../hooks/useMovieModal';
import { FALLBACK_BANNER } from '../../utils/movie';

const HeroBanner = ({ movie, genreOptions, selectedGenre, onGenreChange }) => {
  const [isMuted, setIsMuted] = useState(true);
  const [isGenreOpen, setIsGenreOpen] = useState(false);
  const genreDropdownRef = useRef(null);
  const navigate = useNavigate();
  const { openMovieDetail } = useMovieModal();

  useEffect(() => {
    if (!isGenreOpen) return undefined;
    const handleClickOutside = (e) => {
      if (
        genreDropdownRef.current &&
        !genreDropdownRef.current.contains(e.target)
      ) {
        setIsGenreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isGenreOpen]);

  if (!movie) {
    return (
      <section className="relative flex h-[clamp(224px,50vw,592px)] w-full items-center justify-center bg-gray-900 p-5 lg:p-20">
        <p className="text-gray-400">Memuat banner...</p>
      </section>
    );
  }

  const bannerUrl =
    movie.bannerUrl ||
    movie.posterUrl ||
    `images/posters/landscape/${movie.slug}.webp`;

  const handleImgError = (e) => {
    e.currentTarget.src = FALLBACK_BANNER;
  };

  const normalizedGenres = (genreOptions || []).map((genre) => ({
    id: typeof genre === 'object' ? genre.id : genre[0],
    name: typeof genre === 'object' ? genre.name : genre[1],
  }));

  const selectedGenreName =
    normalizedGenres.find((genre) => String(genre.id) === String(selectedGenre))
      ?.name || 'Genre';

  const handleGenreSelect = (id) => {
    setIsGenreOpen(false);
    if (onGenreChange) {
      onGenreChange({ target: { value: id } });
    }
  };

  return (
    <section className="relative flex h-[clamp(224px,50vw,592px)] w-full flex-col justify-end overflow-hidden p-5 lg:p-20">
      <div className="after:to-page-header-background absolute inset-0 z-1 after:pointer-events-none after:absolute after:inset-0 after:bg-linear-to-b after:from-transparent after:content-['']">
        <img
          className="h-full w-full object-cover object-center"
          src={bannerUrl}
          alt={movie.title}
          onError={handleImgError}
        />
      </div>
      <div className="relative z-2 flex flex-col gap-3 lg:gap-10">
        {genreOptions && onGenreChange && (
          <div ref={genreDropdownRef} className="relative w-fit">
            <button
              type="button"
              onClick={() => setIsGenreOpen((prev) => !prev)}
              aria-expanded={isGenreOpen}
              aria-haspopup="true"
              className="flex cursor-pointer items-center gap-2 rounded-md border border-zinc-700/50 bg-zinc-800/90 px-4 py-2 text-xs font-medium text-white shadow-md backdrop-blur-md transition-colors hover:bg-zinc-700 sm:text-sm"
            >
              {selectedGenreName}
              <MdKeyboardArrowDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isGenreOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isGenreOpen && (
              <div className="absolute top-full left-0 z-50 mt-2 w-72 rounded-xl border border-zinc-700/80 bg-zinc-900/95 p-3 shadow-2xl backdrop-blur-md sm:w-80">
                <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-zinc-300 sm:text-sm">
                  <button
                    type="button"
                    onClick={() => handleGenreSelect('')}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-zinc-800 hover:text-white ${
                      !selectedGenre ? 'bg-zinc-800 text-white' : ''
                    }`}
                  >
                    Semua Genre
                  </button>
                  {normalizedGenres.map((genre) => (
                    <button
                      key={genre.id}
                      type="button"
                      onClick={() => handleGenreSelect(genre.id)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-zinc-800 hover:text-white ${
                        String(selectedGenre) === String(genre.id)
                          ? 'bg-zinc-800 text-white'
                          : ''
                      }`}
                    >
                      {genre.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <h1 className="text-lg leading-tight font-bold lg:text-5xl">
          {movie.title}
        </h1>
        <p className="line-clamp-2 max-w-[75ch] text-xs md:line-clamp-none lg:text-lg">
          {movie.synopsis || 'Sinopsis belum tersedia.'}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              onClick={() => navigate(`/watch/${movie.id}`)}
            >
              Mulai
            </Button>
            <Button
              variant="secondary"
              icon={MdInfoOutline}
              onClick={() => openMovieDetail(movie)}
            >
              Selengkapnya
            </Button>

            <AgeRating rating={movie.age_rating} variant="outline" />
          </div>
          <IconButton
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
            className="text-text-light-secondary"
            variant="outline"
          >
            {isMuted ? (
              <MdVolumeOff className="h-4 w-4 lg:h-6 lg:w-6" />
            ) : (
              <MdVolumeUp className="h-4 w-4 lg:h-6 lg:w-6" />
            )}
          </IconButton>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
