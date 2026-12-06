import { Fragment, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdStar,
  MdPlayArrow,
  MdCheck,
  MdAdd,
  MdKeyboardArrowDown,
} from 'react-icons/md';
import { formatDuration } from '../../utils/format';
import { useMovieModal } from '../../hooks/useMovieModal';
import { isSameMovie, FALLBACK_POSTER, FALLBACK_BANNER } from '../../utils/movie';

const CARD_VARIANTS = {
  portrait: {
    // 5 card di desktop (1440px): w-[234px] dengan gap-7 (28px) -> 5 * 234 + 4 * 28 = 1282px
    style: 'w-[96px] sm:w-[140px] md:w-[180px] xl:w-[234px] aspect-[2/3]',
  },
  landscape: {
    // 4 card di desktop (1440px): w-[298px] dengan gap-7 (28px) -> 4 * 298 + 3 * 28 = 1276px
    style: 'w-[320px] sm:w-[240px] md:w-[260px] xl:w-[298px] aspect-video',
  },
};

const MovieCard = ({
  movie,
  variant = 'portrait',
  popup = true,
  watchlist = [],
  onToggleWatchlist,
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [renderPopup, setRenderPopup] = useState(false);
  const [cardRect, setCardRect] = useState(null);
  const cardRef = useRef(null);
  const leaveTimer = useRef(null);
  const enterFrame = useRef(null);
  const { openMovieDetail } = useMovieModal();
  const navigate = useNavigate();

  const canShowPopup = () =>
    typeof window !== 'undefined' &&
    window.innerWidth >= 768 &&
    window.matchMedia('(hover: hover)').matches;

  const clearLeaveTimer = () => {
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
  };

  const handleMouseEnter = () => {
    if (!canShowPopup()) return;
    clearLeaveTimer();
    if (cardRef.current) {
      setCardRect(cardRef.current.getBoundingClientRect());
    }
    setRenderPopup(true);
    if (enterFrame.current) cancelAnimationFrame(enterFrame.current);
    enterFrame.current = requestAnimationFrame(() => setIsHovered(true));
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    clearLeaveTimer();
    leaveTimer.current = setTimeout(() => setRenderPopup(false), 200);
  };

  useEffect(
    () => () => {
      clearLeaveTimer();
      if (enterFrame.current) cancelAnimationFrame(enterFrame.current);
    },
    [],
  );

  useEffect(() => {
    const hidePopup = () => {
      setIsHovered(false);
      setRenderPopup(false);
    };
    window.addEventListener('scroll', hidePopup, true);
    window.addEventListener('resize', hidePopup);
    return () => {
      window.removeEventListener('scroll', hidePopup, true);
      window.removeEventListener('resize', hidePopup);
    };
  }, []);

  if (!movie) return null;

  const config = CARD_VARIANTS[variant] || CARD_VARIANTS.portrait;
  const posterPortrait =
    movie.posterUrl || `images/posters/portrait/${movie.slug}.webp`;
  const posterLandscape =
    movie.bannerUrl || `images/posters/landscape/${movie.slug}.webp`;

  const isLandscape = variant === 'landscape';
  const numericId = Number(movie.id);
  const progressPercent = Number.isFinite(numericId)
    ? ((numericId * 17) % 50) + 35
    : 40;
  const isPremium =
    movie.isPremium ||
    movie.subscription_required ||
    movie.badge === 'premium' ||
    movie.is_vip;
  const isTop10 =
    movie.isTop10 ||
    Number(movie.rating) >= 8 ||
    movie.badge === 'top10' ||
    movie.badge_ids?.includes?.('top10');
  const isNewEpisode =
    movie.isNewRelease ||
    movie.is_new ||
    movie.badge === 'new' ||
    movie.badge === 'newEpisode' ||
    (movie.type === 'series' && movie.has_new_episode) ||
    movie.badge_ids?.includes?.('newEpisode');
  const isWatchlisted = watchlist.some((item) => isSameMovie(item, movie));
  const durationLabel = formatDuration(movie.duration_minutes);
  const isSeries =
    movie.type === 'series' ||
    movie.media_type === 'tv' ||
    !!movie.number_of_episodes;
  const episodeCountLabel = `${
    movie.episode_count || movie.number_of_episodes || 12
  } Episode`;
  const metaLabel = isSeries ? episodeCountLabel : durationLabel || '2j 33m';
  const watchProgress = movie.progress ?? movie.watchProgress;
  const displayGenres = (
    movie.genres?.length ? movie.genres : ['Aksi', 'Drama']
  ).slice(0, 3);

  const newEpisodeLabel =
    movie.type === 'series' || movie.media_type === 'tv'
      ? 'Episode Baru'
      : 'Baru';

  const badgesOverlay = (
    <>
      <div className="pointer-events-none absolute left-2 top-2 z-20 flex flex-col items-start gap-1">
        {isNewEpisode && (
          <span className="rounded-full border border-blue-400/40 bg-blue-600/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-lg backdrop-blur-md sm:text-xs">
            {newEpisodeLabel}
          </span>
        )}
        {isPremium && (
          <span className="flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold tracking-tight text-black shadow-lg backdrop-blur-sm sm:text-xs">
            Premium
          </span>
        )}
      </div>
      {isTop10 && (
        <span className="pointer-events-none absolute right-2 top-2 z-20 rounded-md border border-red-500/50 bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg sm:text-xs">
          Top 10
        </span>
      )}
    </>
  );

  const popupStyle = cardRect
    ? (() => {
        const width = cardRect.width * 1.25;
        const minHeight = cardRect.height * 1.15;
        const estimatedHeight = Math.max(
          (width * 9) / 16 + 170,
          minHeight,
        );
        const left = Math.max(
          8,
          Math.min(
            cardRect.left + cardRect.width / 2 - width / 2,
            window.innerWidth - width - 8,
          ),
        );
        let top = cardRect.top + cardRect.height / 2 - estimatedHeight / 2;
        top = Math.max(8, Math.min(top, window.innerHeight - estimatedHeight - 8));
        return { top, left, width, minHeight };
      })()
    : null;

  return (
    <div
      ref={cardRef}
      className={`relative shrink-0 grow-0 basis-auto cursor-pointer transition-shadow duration-300 ${config.style} ${className}`}
      onClick={() => openMovieDetail(movie)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') openMovieDetail(movie);
      }}
    >
      {/* Card Utama */}
      <div
        className={`relative h-full w-full cursor-pointer overflow-hidden rounded-lg text-left transition-opacity duration-200 ${
          isHovered ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src={isLandscape ? posterLandscape : posterPortrait}
          alt={movie.title}
          className="h-full w-full object-cover object-center"
          onError={(e) => {
            e.currentTarget.src = isLandscape ? FALLBACK_BANNER : FALLBACK_POSTER;
          }}
        />

        {isLandscape && (
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 pt-6 text-sm">
            <span className="max-w-[75%] truncate font-bold text-white">
              {movie.title}
            </span>
            {movie.rating && (
              <p className="flex items-center gap-1 font-semibold text-white">
                <MdStar className="h-4 w-4 text-yellow-400" /> {movie.rating}
              </p>
            )}
          </div>
        )}

        {badgesOverlay}

        {watchProgress != null && (
          <div className="absolute bottom-0 left-0 right-0 z-20 h-1 overflow-hidden bg-zinc-700/80">
            <div
              className="h-full bg-red-600 transition-all duration-300"
              style={{ width: `${watchProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* Pop-up Hover Melayang: fixed overlay di koordinat kartu, tidak terpotong overflow container */}
      {popup && renderPopup && popupStyle && (
        <div
          className={`fixed z-50 hidden origin-center flex-col overflow-hidden rounded-xl border border-zinc-700/60 bg-[#181818] text-white shadow-2xl transition-all duration-300 ease-out md:flex ${
            isHovered
              ? 'pointer-events-auto -translate-y-4 scale-110 opacity-100 sm:scale-115'
              : 'pointer-events-none scale-100 opacity-0'
          }`}
          style={popupStyle}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative aspect-video w-full">
            {badgesOverlay}
            <img
              src={posterLandscape}
              alt={movie.title}
              className="h-full w-full rounded-t-xl object-cover"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_BANNER;
              }}
            />
            {watchProgress != null && (
              <div className="absolute bottom-0 left-0 right-0 z-20 h-1 overflow-hidden bg-zinc-700/80">
                <div
                  className="h-full bg-red-600 transition-all duration-300"
                  style={{ width: `${watchProgress}%` }}
                />
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 rounded-b-xl bg-[#181818] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!movie.id) return;
                    navigate(`/watch/${movie.id}`);
                  }}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow transition-all hover:bg-zinc-200"
                  aria-label="Play"
                >
                  <MdPlayArrow className="ml-0.5 h-5 w-5 fill-current" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onToggleWatchlist) onToggleWatchlist(movie);
                  }}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-zinc-800/60 text-white transition-all hover:bg-zinc-700 ${
                    isWatchlisted
                      ? 'border-emerald-500 hover:border-emerald-400'
                      : 'border-zinc-600 hover:border-white'
                  }`}
                  aria-label={
                    isWatchlisted ? 'Hapus dari daftar' : 'Tambah ke daftar'
                  }
                  title={isWatchlisted ? 'Hapus dari Daftar' : 'Tambah ke Daftar'}
                >
                  {isWatchlisted ? (
                    <MdCheck className="h-4 w-4" />
                  ) : (
                    <MdAdd className="h-4 w-4" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openMovieDetail(movie);
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-600 bg-zinc-800/60 text-white transition-all hover:border-white hover:bg-zinc-700"
                aria-label="Detail selengkapnya"
              >
                <MdKeyboardArrowDown className="h-4 w-4" />
              </button>
            </div>

            {isLandscape ? (
              <div className="flex w-full flex-col">
                {movie.type === 'series' && (
                  <span className="block text-sm font-bold">"Episode 1"</span>
                )}
                <div className="flex items-center justify-between">
                  <div className="h-1.5 w-3/4 rounded-full bg-gray-700">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-white">{metaLabel}</span>
                </div>
              </div>
            ) : (
              <div className="mt-1 flex items-center gap-2">
                {movie.age_rating && (
                  <span className="rounded bg-zinc-700 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200">
                    {movie.age_rating}
                  </span>
                )}
                <span className="text-xs font-bold text-white">{metaLabel}</span>
              </div>
            )}

            <div className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-zinc-400">
              {displayGenres.map((genre, index) => (
                <Fragment key={index}>
                  <span className="truncate">
                    {typeof genre === 'string' ? genre : genre.name}
                  </span>
                  {index < displayGenres.length - 1 && (
                    <span className="select-none font-bold text-zinc-500">
                      •
                    </span>
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieCard;
