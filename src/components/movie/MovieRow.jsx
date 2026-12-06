import { useRef } from 'react';
import { MdArrowBack, MdArrowForward } from 'react-icons/md';
import MovieCard from './MovieCard';
import { getMovieKey } from '../../utils/movie';

const MovieRow = ({
  title,
  movies = [],
  variant = 'portrait',
  watchlist = [],
  onToggleWatchlist,
}) => {
  const rowRef = useRef(null);

  // Fungsi Scroll Carousel Kiri/Kanan
  const handleScroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75; // Menggeser 75% dari lebar kontainer

      rowRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="flex flex-col gap-2 py-2 md:py-4">
      {/* Title Judul sejajar dengan padding kontainer */}
      <h2 className="px-4 text-lg font-bold sm:px-8 md:px-12 md:text-2xl lg:text-3xl">
        {title}
      </h2>

      {/* Outer Wrapper: overflow-hidden agar kartu terpotong rapi di batas padding */}
      <div className="relative w-full overflow-hidden px-4 sm:px-8 md:px-12">
        {/* Tombol Arrow Prev (Kiri) */}
        <button
          type="button"
          onClick={() => handleScroll('left')}
          className="absolute top-1/2 left-0 z-30 hidden -translate-y-1/2 cursor-pointer rounded-full border border-white/20 bg-black/70 p-2.5 text-white shadow-xl backdrop-blur-md transition-all hover:scale-110 hover:bg-black/95 sm:left-2 md:left-3 md:flex"
          aria-label="Scroll left"
        >
          <MdArrowBack className="h-4 w-4 lg:h-6 lg:w-6" />
        </button>

        {/* Inner Scroll Container */}
        <div
          ref={rowRef}
          className="my-1 flex gap-3 overflow-x-auto py-3 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:gap-4 sm:py-4"
        >
          {(movies || []).map((movie) => (
            <MovieCard
              key={getMovieKey(movie)}
              movie={movie}
              variant={variant}
              watchlist={watchlist}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>

        {/* Tombol Arrow Next (Kanan) */}
        <button
          type="button"
          onClick={() => handleScroll('right')}
          className="absolute top-1/2 right-0 z-30 hidden -translate-y-1/2 cursor-pointer rounded-full border border-white/20 bg-black/70 p-2.5 text-white shadow-xl backdrop-blur-md transition-all hover:scale-110 hover:bg-black/95 sm:right-2 md:right-3 md:flex"
          aria-label="Scroll right"
        >
          <MdArrowForward className="h-4 w-4 lg:h-6 lg:w-6" />
        </button>
      </div>
    </section>
  );
};

export default MovieRow;