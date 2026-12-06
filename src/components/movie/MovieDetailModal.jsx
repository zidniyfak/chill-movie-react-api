import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  MdClose,
  MdPlayArrow,
  MdAdd,
  MdCheck,
  MdVolumeOff,
  MdVolumeUp,
  MdWorkspacePremium,
} from 'react-icons/md';

import MovieCard from './MovieCard';
import { formatDuration } from '../../utils/format';
import { GENRE_MASTER } from '../../data/dummyMovies';
import {
  addWatchlist,
  removeWatchlist,
  syncWatchlistLocal,
  fetchWatchlist,
} from '../../store/movieSlice';
import { getUserWatchlist } from '../../utils/watchlist';
import { isSameMovie, getGenreNames as getSharedGenreNames, FALLBACK_BANNER } from '../../utils/movie';
import {
  getTmdbRecommendations,
  getTmdbSimilar,
  getTmdbCredits,
  getTmdbTvSeasonDetail,
  getImageUrl,
  normalizeTMDBMovie,
} from '../../services/api';

const getGenreNames = (movie) => getSharedGenreNames(movie, GENRE_MASTER);

const MovieDetailModal = ({ movie, onClose }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { myList } = useSelector((state) => state.movie);
  const [isMuted, setIsMuted] = useState(true);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [isLoadingSimilar, setIsLoadingSimilar] = useState(false);
  const [credits, setCredits] = useState({ cast: [], director: null });
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [episodes, setEpisodes] = useState([]);
  const [isLoadingEpisodes, setIsLoadingEpisodes] = useState(false);
  const [prevMovieId, setPrevMovieId] = useState(movie?.id);
  const scrollRef = useRef(null);

  if (prevMovieId !== movie?.id) {
    setPrevMovieId(movie?.id);
    setSelectedSeason(1);
    setEpisodes([]);
    setSimilarMovies([]);
  }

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

  useEffect(() => {
    if (!movie?.id) return;
    scrollRef.current?.scrollTo({ top: 0 });

    const type = movie.media_type || movie.type || 'movie';
    const isSeries = type === 'series' || type === 'tv';

    const fetchCredits = async () => {
      try {
        const creditData = await getTmdbCredits(movie.id, type);
        setCredits(creditData);
      } catch (error) {
        console.error('[MovieDetailModal] Failed to fetch credits:', error);
      }
    };

    if (isSeries) {
      queueMicrotask(() => {
        setIsLoadingEpisodes(true);
        setIsLoadingSimilar(false);
      });
      getTmdbTvSeasonDetail(movie.id, 1)
        .then((data) => setEpisodes(data?.episodes || []))
        .catch((error) => {
          console.error('[MovieDetailModal] Failed to fetch episodes:', error);
          setEpisodes([]);
        })
        .finally(() => setIsLoadingEpisodes(false));
      fetchCredits();
      return;
    }

    const fetchSimilar = async () => {
      queueMicrotask(() => {
        setIsLoadingSimilar(true);
        setCredits({ cast: [], director: null });
      });
      try {
        let similar = [];
        try {
          similar = await getTmdbRecommendations(movie.id, type);
        } catch {
          similar = await getTmdbSimilar(movie.id, type);
        }
        const normalized = similar
          .filter((item) => item.id !== movie.id)
          .slice(0, 6)
          .map((item) => normalizeTMDBMovie(item, type));
        setSimilarMovies(normalized);
      } catch (error) {
        console.error('[MovieDetailModal] Failed to fetch similar movies:', error);
        setSimilarMovies([]);
      } finally {
        setIsLoadingSimilar(false);
      }
      fetchCredits();
    };
    fetchSimilar();
  }, [movie?.id, movie?.media_type, movie?.type]);

  useEffect(() => {
    const type = movie?.media_type || movie?.type || 'movie';
    const isSeries = type === 'series' || type === 'tv';
    if (!isSeries || !movie?.id) return;

    queueMicrotask(() => setIsLoadingEpisodes(true));
    getTmdbTvSeasonDetail(movie.id, selectedSeason)
      .then((data) => setEpisodes(data?.episodes || []))
      .catch((error) => {
        console.error('[MovieDetailModal] Failed to fetch episodes:', error);
        setEpisodes([]);
      })
      .finally(() => setIsLoadingEpisodes(false));
  }, [selectedSeason, movie?.id, movie?.media_type, movie?.type]);

  if (!movie) return null;

  const localWatchlist = getUserWatchlist();
  const isWatchlisted =
    myList.some((item) => isSameMovie(item, movie)) ||
    localWatchlist.some((item) => isSameMovie(item, movie));
  const bannerUrl =
    movie.bannerUrl ||
    `images/posters/landscape/${movie.slug}.webp`;
  const genreNames = getGenreNames(movie);
  const durationLabel = formatDuration(movie.duration_minutes);

  const recommendations = similarMovies.length > 0 ? similarMovies : [];
  const contentType = movie.media_type || movie.type || 'movie';
  const isSeries = contentType === 'series' || contentType === 'tv';
  const seasonCount = Math.max(1, Number(movie.number_of_seasons) || 1);
  const isPremium = Boolean(
    movie.isPremium || movie.subscription_required || movie.badge === 'premium',
  );

  const handleStart = () => {
    onClose();
    navigate(`/watch/${movie.id}`);
  };

  const handlePlayEpisode = (episode) => {
    onClose();
    navigate(
      `/watch/${movie.id}?season=${selectedSeason}&episode=${episode.episode_number}`,
    );
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleToggleWatchlist = async () => {
    const inRedux = myList.some((item) => isSameMovie(item, movie));
    const inLocal = localWatchlist.some((item) => isSameMovie(item, movie));
    const shouldExist = !(inRedux || inLocal);

    try {
      if (shouldExist) {
        await dispatch(addWatchlist(movie)).unwrap();
      } else {
        const listItem = myList.find((item) => isSameMovie(item, movie));
        if (listItem) {
          await dispatch(removeWatchlist(listItem.id)).unwrap();
        } else {
          dispatch(fetchWatchlist());
        }
      }
      dispatch(syncWatchlistLocal({ movie, exists: shouldExist }));
    } catch (err) {
      console.error('[MovieDetailModal] Watchlist error:', err);
      dispatch(fetchWatchlist());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6 md:p-8"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${movie.title}`}
    >
      <div
        ref={scrollRef}
        className="border-outline-border max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl border border-zinc-800 bg-[#181818] shadow-2xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:max-h-[88vh] sm:rounded-2xl md:max-w-3xl lg:max-w-4xl"
      >
        {/* Banner */}
        <div className="relative h-48 w-full sm:h-64 md:h-80">
          <img
            src={bannerUrl}
            alt={movie.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_BANNER;
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/40 to-transparent" />
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-32 bg-gradient-to-t from-[#181818] via-[#181818]/60 to-transparent" />

          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="absolute top-4 left-4 z-30 cursor-pointer rounded-full border border-white/20 bg-black/60 p-2 text-white transition-colors hover:bg-black/80"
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
            className="absolute top-4 right-4 z-30 cursor-pointer rounded-full border border-white/20 bg-black/60 p-2 text-white transition-colors hover:bg-black/80"
            aria-label="Tutup"
          >
            <MdClose className="h-5 w-5" />
          </button>

          <div className="absolute right-0 bottom-0 left-0 z-30 flex flex-col gap-3 p-4 sm:p-6">
            <h2 className="text-xl font-bold sm:text-3xl">{movie.title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStart}
                className="flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <MdPlayArrow className="h-5 w-5" />
                Mulai
              </button>
              <button
                type="button"
                onClick={handleToggleWatchlist}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/40 p-2.5 text-white transition-all hover:bg-white/20"
                title={isWatchlisted ? 'Hapus dari Daftar' : 'Tambah ke Daftar'}
                aria-label={isWatchlisted ? 'Hapus dari daftar' : 'Tambah ke daftar'}
              >
                {isWatchlisted ? (
                  <MdCheck className="h-5 w-5" />
                ) : (
                  <MdAdd className="h-5 w-5" />
                )}
              </button>
              {isPremium && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/langganan');
                  }}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-black shadow-md transition-all hover:bg-amber-500 sm:text-sm"
                >
                  <MdWorkspacePremium className="h-4 w-4" />
                  <span>Premium</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Detail Info - grid 2 kolom */}
        <div className="my-6 grid grid-cols-1 gap-6 px-6 sm:px-8 md:grid-cols-3">
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-zinc-300">
              {movie.release_year && <span>{movie.release_year}</span>}
              {durationLabel && <span>{durationLabel}</span>}
              {movie.age_rating && (
                <span className="rounded border border-zinc-500 px-2 py-0.5 text-xs text-zinc-300">
                  {movie.age_rating}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {movie.synopsis || 'Sinopsis belum tersedia.'}
            </p>
          </div>

          <div className="flex flex-col gap-3 md:col-span-1">
            <div className="flex items-start gap-3">
              <span className="w-20 shrink-0 text-xs text-zinc-400">Cast</span>
              <span className="text-xs font-medium text-zinc-200">
                {credits.cast.length > 0
                  ? credits.cast.join(', ')
                  : movie.cast || '-'}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-20 shrink-0 text-xs text-zinc-400">Genre</span>
              <span className="text-xs font-medium text-zinc-200">
                {genreNames.length > 0 ? genreNames.join(', ') : '-'}
              </span>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-20 shrink-0 text-xs text-zinc-400">
                Pembuat Film
              </span>
              <span className="text-xs font-medium text-zinc-200">
                {credits.director || movie.director || '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Rekomendasi Serupa (Film) */}
        {!isSeries && (isLoadingSimilar || recommendations.length > 0) && (
          <div>
            <h3 className="mb-4 px-6 text-base font-bold text-white sm:px-8">
              Rekomendasi Serupa
            </h3>
            {isLoadingSimilar ? (
              <div className="grid grid-cols-3 gap-4 px-6 pb-8 sm:px-8">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[2/3] w-full animate-pulse rounded-lg border border-zinc-800 bg-zinc-800"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4 px-6 pb-8 sm:px-8">
                {recommendations.map((item) => (
                  <MovieCard
                    key={item.id}
                    movie={item}
                    variant="portrait"
                    popup={false}
                    watchlist={localWatchlist}
                    onToggleWatchlist={handleToggleWatchlist}
                    className="!w-full"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {isSeries && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-3 px-6 sm:px-8">
              <h3 className="text-base font-bold text-white">Daftar Episode</h3>
              <select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(Number(e.target.value))}
                className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-700 focus:outline-none sm:text-sm"
                aria-label="Pilih season"
              >
                {Array.from({ length: seasonCount }, (_, i) => i + 1).map(
                  (season) => (
                    <option key={season} value={season}>
                      Season {season}
                    </option>
                  ),
                )}
              </select>
            </div>

            {isLoadingEpisodes ? (
              <div className="flex flex-col gap-2 px-6 pb-8 sm:px-8">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 rounded-lg p-3"
                  >
                    <div className="aspect-video w-28 shrink-0 animate-pulse rounded-md bg-zinc-800 sm:w-36" />
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="h-3 w-2/3 animate-pulse rounded bg-zinc-800" />
                      <div className="h-3 w-full animate-pulse rounded bg-zinc-800" />
                    </div>
                  </div>
                ))}
              </div>
            ) : episodes.length === 0 ? (
              <p className="px-6 pb-8 text-sm text-zinc-400 sm:px-8">
                Episode untuk season ini belum tersedia.
              </p>
            ) : (
              <div className="flex flex-col gap-2 px-6 pb-8 sm:px-8">
                {episodes.map((episode) => {
                  const stillUrl = episode.still_path
                    ? getImageUrl(episode.still_path, 'w300')
                    : bannerUrl;
                  const epDuration = episode.runtime
                    ? `${episode.runtime}m`
                    : '';
                  return (
                    <button
                      key={episode.id || episode.episode_number}
                      type="button"
                      onClick={() => handlePlayEpisode(episode)}
                      className="flex cursor-pointer items-center gap-4 rounded-lg p-3 text-left transition-colors hover:bg-zinc-800/60"
                    >
                      <span className="w-4 shrink-0 text-center text-sm font-bold text-zinc-400">
                        {episode.episode_number}
                      </span>
                      <img
                        src={stillUrl}
                        alt={episode.name || `Episode ${episode.episode_number}`}
                        className="aspect-video w-28 shrink-0 rounded-md object-cover sm:w-36"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_BANNER;
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-bold text-white">
                            {episode.name ||
                              `Episode ${episode.episode_number}`}
                          </p>
                          {epDuration && (
                            <span className="shrink-0 text-xs text-zinc-400">
                              {epDuration}
                            </span>
                          )}
                        </div>
                        {episode.overview && (
                          <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                            {episode.overview}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetailModal;
