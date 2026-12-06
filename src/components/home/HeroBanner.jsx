import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdInfoOutline, MdVolumeOff, MdVolumeUp } from 'react-icons/md';

import Button from '../common/Button';
import IconButton from '../common/IconButton';
import AgeRating from '../common/AgeRating';
import { useMovieModal } from '../../hooks/useMovieModal';

const HeroBanner = ({ movie, genreOptions, selectedGenre, onGenreChange }) => {
  const [isMuted, setIsMuted] = useState(true);
  const navigate = useNavigate();
  const { openMovieDetail } = useMovieModal();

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

  return (
    <section className="relative flex h-[clamp(224px,50vw,592px)] w-full flex-col justify-end overflow-hidden p-5 lg:p-20">
      <div className="after:to-page-header-background absolute inset-0 z-1 after:pointer-events-none after:absolute after:inset-0 after:bg-linear-to-b after:from-transparent after:content-['']">
        <img
          className="h-full w-full object-cover object-center"
          src={bannerUrl}
          alt={movie.title}
        />
      </div>
      <div className="relative z-2 flex flex-col gap-3 lg:gap-10">
        {genreOptions && onGenreChange && (
          <select
            value={selectedGenre || ''}
            onChange={onGenreChange}
            className="bg-paper-background border-outline-border w-fit rounded-full border px-4 py-2 text-sm font-bold text-white outline-none focus:border-primary-300"
          >
            <option value="">Semua Genre</option>
            {genreOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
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
