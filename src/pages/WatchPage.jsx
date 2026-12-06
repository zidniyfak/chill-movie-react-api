import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  MdArrowBack,
  MdPlayArrow,
  MdPause,
  MdReplay,
  MdForward,
  MdVolumeOff,
  MdVolumeUp,
  MdFullscreen,
  MdSubtitles,
  MdSpeed,
  MdPlaylistPlay,
  MdSkipNext,
  MdClose,
} from 'react-icons/md';

import { fetchHomeData, setActiveMovieDetail } from '../store/movieSlice';
import { movies as dummyMovies } from '../data/dummyMovies';
import { getTmdbAnyDetail, normalizeTMDBMovie } from '../services/api';
import { FALLBACK_BANNER, getMovieKey } from '../utils/movie';

const SKIP_SECONDS = 10;

const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
};

const WatchPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { trending, topMovies, topSeries, newReleases, isLoadingHome } = useSelector((state) => state.movie);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [episode, setEpisode] = useState(() => {
    const ep = Number(searchParams.get('episode'));
    return Number.isFinite(ep) && ep > 0 ? ep : 1;
  });
  const [subtitlesOn, setSubtitlesOn] = useState(false);
  const [showEpisodePanel, setShowEpisodePanel] = useState(false);
  const [remoteMovie, setRemoteMovie] = useState(null);
  const [detailFailed, setDetailFailed] = useState(false);
  const [prevId, setPrevId] = useState(id);
  const progressRef = useRef(null);
  const isDraggingRef = useRef(false);

  if (prevId !== id) {
    setPrevId(id);
    setProgress(0);
    setIsPlaying(true);
    const epParam = Number(searchParams.get('episode'));
    setEpisode(Number.isFinite(epParam) && epParam > 0 ? epParam : 1);
    setShowEpisodePanel(false);
    setRemoteMovie(null);
    setDetailFailed(false);
  }

  useEffect(() => {
    if (trending.length === 0 && topMovies.length === 0) {
      dispatch(fetchHomeData());
    }
  }, [dispatch, trending.length, topMovies.length]);

  const allMovies = useMemo(() => {
    const combined = [...trending, ...topMovies, ...topSeries, ...newReleases];
    const unique = Array.from(new Map(combined.map((m) => [getMovieKey(m), m])).values());
    return unique.length > 0 ? unique : dummyMovies;
  }, [trending, topMovies, topSeries, newReleases]);

  const listedMovie = useMemo(() => {
    return allMovies.find((item) => String(item.id) === String(id)) || null;
  }, [allMovies, id]);

  const currentMovie = listedMovie || remoteMovie;
  const isFetchingDetail =
    Boolean(id) && !listedMovie && !remoteMovie && !detailFailed;

  useEffect(() => {
    if (listedMovie || remoteMovie || detailFailed || !id) return undefined;
    let cancelled = false;
    getTmdbAnyDetail(id)
      .then((data) => {
        if (cancelled) return;
        const type = data.name && !data.title ? 'tv' : 'movie';
        setRemoteMovie(normalizeTMDBMovie(data, type));
      })
      .catch((error) => {
        console.error('[WatchPage] Failed to fetch movie detail:', error);
        if (!cancelled) setDetailFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id, listedMovie, remoteMovie, detailFailed]);

  useEffect(() => {
    if (currentMovie) {
      dispatch(setActiveMovieDetail(currentMovie));
    }
    return () => {
      dispatch(setActiveMovieDetail(null));
    };
  }, [currentMovie, dispatch]);

  const durationSeconds = useMemo(() => {
    if (currentMovie?.duration_minutes) {
      return currentMovie.duration_minutes * 60;
    }
    return currentMovie?.type === 'series' ? 45 * 60 : 120 * 60;
  }, [currentMovie]);

  useEffect(() => {
    if (!isPlaying || !currentMovie) return undefined;
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + speed;
        return next >= durationSeconds ? 0 : next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, speed, durationSeconds, currentMovie]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => setShowControls(false), 3000);
    return () => clearTimeout(timer);
  }, [isPlaying, progress]);

  const handleSkip = (seconds) => {
    setProgress((prev) =>
      Math.min(durationSeconds, Math.max(0, prev + seconds)),
    );
  };

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setProgress(Math.floor(ratio * durationSeconds));
  };

  const handleProgressDragStart = (e) => {
    isDraggingRef.current = true;
    handleProgressClick(e);
    const onMove = (ev) => {
      if (!isDraggingRef.current || !progressRef.current) return;
      const rect = progressRef.current.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
      setProgress(Math.floor(ratio * durationSeconds));
    };
    const onUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const nextMovie = useMemo(() => {
    if (!currentMovie) return null;
    const idx = allMovies.findIndex((item) => String(item.id) === String(currentMovie.id));
    if (idx === -1) return allMovies[0] || null;
    return allMovies[(idx + 1) % allMovies.length] || null;
  }, [allMovies, currentMovie]);

  const cycleSpeed = () => {
    const speeds = [0.5, 1, 1.25, 1.5, 2];
    setSpeed((prev) => speeds[(speeds.indexOf(prev) + 1) % speeds.length]);
  };

  const handleFullscreen = () => {
    const el = document.documentElement;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      el.requestFullscreen?.();
    }
  };

  if (isLoadingHome || isFetchingDetail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-gray-400">
        Memuat data...
      </div>
    );
  }

  if (!currentMovie) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black text-white">
        <p className="text-gray-400">Konten tidak ditemukan.</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black"
        >
          Kembali
        </button>
      </div>
    );
  }

  const posterUrl =
    currentMovie.bannerUrl ||
    currentMovie.posterUrl ||
    `images/posters/landscape/${currentMovie.slug}.webp`;
  const progressPercent = durationSeconds > 0 ? (progress / durationSeconds) * 100 : 0;
  const isSeries = currentMovie.type === 'series' || currentMovie.media_type === 'tv';

  return (
    <div
      className="relative flex min-h-screen flex-col bg-black text-white"
      onMouseMove={() => setShowControls(true)}
    >
      {/* Top-left Back Button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className={`absolute top-6 left-6 z-30 cursor-pointer rounded-full p-2 text-white transition-colors hover:bg-white/20 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-label="Kembali"
      >
        <MdArrowBack className="h-6 w-6" />
      </button>

      {/* Lewati Intro */}
      <button
        type="button"
        onClick={() => handleSkip(90)}
        className="absolute right-8 bottom-20 z-30 cursor-pointer rounded-full bg-white px-4 py-2 text-xs font-semibold text-black shadow-lg transition-all hover:bg-white/90 md:text-sm"
      >
        Lewati Intro
      </button>

      {/* Bottom Controls */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-6 py-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <div
          ref={progressRef}
          className="group mb-3 h-1.5 w-full cursor-pointer rounded-full bg-white/20"
          onClick={handleProgressClick}
          onPointerDown={handleProgressDragStart}
          role="slider"
          aria-label="Progress video"
          aria-valuenow={Math.floor(progressPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-primary-300 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          {/* Left Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 sm:h-10 sm:w-10"
              aria-label={isPlaying ? 'Jeda' : 'Putar'}
            >
              {isPlaying ? (
                <MdPause className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <MdPlayArrow className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSkip(-SKIP_SECONDS)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 sm:h-10 sm:w-10"
              aria-label={`Mundur ${SKIP_SECONDS} detik`}
            >
              <MdReplay className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="absolute text-[8px] font-bold">10</span>
            </button>

            <button
              type="button"
              onClick={() => handleSkip(SKIP_SECONDS)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 sm:h-10 sm:w-10"
              aria-label={`Maju ${SKIP_SECONDS} detik`}
            >
              <MdForward className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="absolute text-[8px] font-bold">10</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 sm:h-10 sm:w-10"
              aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {isMuted ? (
                <MdVolumeOff className="h-4 w-4 sm:h-5 sm:w-5" />
              ) : (
                <MdVolumeUp className="h-4 w-4 sm:h-5 sm:w-5" />
              )}
            </button>

            <span className="hidden text-xs text-gray-400 sm:inline">
              {formatTime(progress)} / {formatTime(durationSeconds)}
            </span>
          </div>

          {/* Center Info */}
          <div className="hidden min-w-0 flex-1 justify-center px-4 md:flex">
            <span className="truncate text-sm font-medium tracking-wide text-white">
              {currentMovie.title}
              {isSeries ? ` Episode ${episode}` : ''}
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                if (nextMovie) navigate(`/watch/${nextMovie.id}`);
              }}
              disabled={!nextMovie}
              className="hidden h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-95 disabled:opacity-40 sm:flex"
              aria-label="Episode berikutnya"
            >
              <MdSkipNext className="h-5 w-5" />
            </button>

            {isSeries && (
              <button
                type="button"
                onClick={() => setShowEpisodePanel((prev) => !prev)}
                className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-95 sm:h-10 sm:w-10 ${
                  showEpisodePanel ? 'bg-white/20' : ''
                }`}
                aria-label="Daftar episode"
                aria-expanded={showEpisodePanel}
              >
                <MdPlaylistPlay className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setSubtitlesOn((prev) => !prev)}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-95 sm:h-10 sm:w-10 ${
                subtitlesOn ? 'bg-white/20' : ''
              }`}
              aria-label={subtitlesOn ? 'Matikan subtitle' : 'Nyalakan subtitle'}
              aria-pressed={subtitlesOn}
            >
              <MdSubtitles className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <button
              type="button"
              onClick={cycleSpeed}
              className="hidden h-9 items-center justify-center rounded-full px-2 text-xs font-bold transition hover:bg-white/10 sm:flex"
              aria-label="Kecepatan putar"
            >
              <MdSpeed className="mr-1 h-4 w-4" />
              {speed}x
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 active:scale-95 sm:h-10 sm:w-10"
              aria-label="Layar penuh"
            >
              <MdFullscreen className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Video Area */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <img
          src={posterUrl}
          alt={currentMovie.title}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_BANNER;
          }}
        />
        <div className="absolute inset-0 bg-black/50" />

        {/* Center Play/Pause */}
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="relative z-10 flex cursor-pointer items-center justify-center rounded-full border-2 border-white/80 bg-black/20 p-4 text-white backdrop-blur-sm transition-all hover:scale-110 hover:border-white sm:p-6"
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
        >
          {isPlaying ? (
            <MdPause className="h-8 w-8 sm:h-10 sm:w-10" />
          ) : (
            <MdPlayArrow className="ml-1 h-8 w-8 sm:h-10 sm:w-10" />
          )}
        </button>
      </div>

      {/* Episode Panel */}
      {showEpisodePanel && isSeries && (
        <div className="absolute top-16 right-4 bottom-24 z-30 flex w-64 flex-col overflow-hidden rounded-xl border border-white/10 bg-black/90 backdrop-blur-md sm:right-8">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <h3 className="text-sm font-bold">Episode</h3>
            <button
              type="button"
              onClick={() => setShowEpisodePanel(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-white/10"
              aria-label="Tutup daftar episode"
            >
              <MdClose className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((ep) => (
              <button
                key={ep}
                type="button"
                onClick={() => {
                  setEpisode(ep);
                  setProgress(0);
                  setShowEpisodePanel(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-white/10 ${
                  episode === ep ? 'bg-white/15 font-bold' : ''
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-xs font-bold">
                  {ep}
                </span>
                <span className="truncate">Episode {ep}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WatchPage;
