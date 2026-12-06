import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
} from 'react-icons/md';

import { fetchContentsAPI } from '../services/api';
import { movies as dummyMovies } from '../data/dummyMovies';
import { formatDuration } from '../utils/format';

const SKIP_SECONDS = 10;

const formatTime = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
};

const WatchPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0); // detik
  const [speed, setSpeed] = useState(1);
  const [showControls, setShowControls] = useState(true);

  // GET: ambil detail konten berdasarkan id
  useEffect(() => {
    let cancelled = false;

    const loadMovie = async () => {
      try {
        const contents = await fetchContentsAPI();
        const found = Array.isArray(contents)
          ? contents.find((item) => String(item.id) === String(id))
          : null;
        if (!cancelled) setMovie(found || null);
      } catch (err) {
        console.error('[WatchPage] GET gagal:', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadMovie();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const fallbackMovie = dummyMovies.find(
    (item) => String(item.id) === String(id),
  );
  const currentMovie = movie || fallbackMovie;

  const durationSeconds = useMemo(() => {
    if (currentMovie?.duration_minutes) {
      return currentMovie.duration_minutes * 60;
    }
    return currentMovie?.type === 'series' ? 45 * 60 : 120 * 60;
  }, [currentMovie]);

  // Simulasi progress pemutaran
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

  // Sembunyikan kontrol setelah idle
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
    const ratio = (e.clientX - rect.left) / rect.width;
    setProgress(Math.floor(ratio * durationSeconds));
  };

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

  if (isLoading) {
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
  const progressPercent = (progress / durationSeconds) * 100;

  return (
    <div
      className="relative flex min-h-screen flex-col bg-black text-white"
      onMouseMove={() => setShowControls(true)}
    >
      {/* Top Bar */}
      <div
        className={`absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-linear-to-b from-black/80 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          aria-label="Kembali"
        >
          <MdArrowBack className="h-6 w-6" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold sm:text-base">
            {currentMovie.title}
          </h1>
          <p className="truncate text-xs text-gray-400">
            {currentMovie.type === 'series'
              ? 'Episode 1'
              : formatDuration(currentMovie.duration_minutes) || 'Film'}
          </p>
        </div>
      </div>

      {/* Video Area */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <img
          src={posterUrl}
          alt={currentMovie.title}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-black/50" />

        {/* Center Play/Pause */}
        <button
          type="button"
          onClick={() => setIsPlaying((prev) => !prev)}
          className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur transition hover:scale-105 hover:bg-white/30"
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
        >
          {isPlaying ? (
            <MdPause className="h-10 w-10" />
          ) : (
            <MdPlayArrow className="ml-1 h-10 w-10" />
          )}
        </button>

        {/* Lewati Intro */}
        <button
          type="button"
          className="absolute right-4 bottom-24 z-10 rounded-full border border-white/30 bg-black/60 px-4 py-2 text-xs font-semibold backdrop-blur transition hover:bg-black/80"
        >
          Lewati Intro
        </button>
      </div>

      {/* Bottom Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-linear-to-t from-black/90 to-transparent px-4 pt-10 pb-4 transition-opacity duration-300 sm:px-8 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <div
          className="group mb-3 h-1.5 w-full cursor-pointer rounded-full bg-white/20"
          onClick={handleProgressClick}
          role="slider"
          aria-label="Progress video"
          aria-valuenow={Math.floor(progressPercent)}
        >
          <div
            className="h-full rounded-full bg-primary-300 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label={isPlaying ? 'Jeda' : 'Putar'}
          >
            {isPlaying ? (
              <MdPause className="h-6 w-6" />
            ) : (
              <MdPlayArrow className="h-6 w-6" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSkip(-SKIP_SECONDS)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label={`Mundur ${SKIP_SECONDS} detik`}
          >
            <MdReplay className="h-5 w-5" />
            <span className="absolute text-[8px] font-bold">10</span>
          </button>

          <button
            type="button"
            onClick={() => handleSkip(SKIP_SECONDS)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label={`Maju ${SKIP_SECONDS} detik`}
          >
            <MdForward className="h-5 w-5" />
            <span className="absolute text-[8px] font-bold">10</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
          >
            {isMuted ? (
              <MdVolumeOff className="h-5 w-5" />
            ) : (
              <MdVolumeUp className="h-5 w-5" />
            )}
          </button>

          <span className="text-xs text-gray-300">
            {formatTime(progress)} / {formatTime(durationSeconds)}
          </span>

          <div className="flex-1" />

          <button
            type="button"
            onClick={() => navigate(`/watch/${currentMovie.id + 1}`)}
            className="hidden items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold transition hover:bg-white/10 sm:flex"
          >
            <MdSkipNext className="h-5 w-5" />
            Episode Berikutnya
          </button>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label="Daftar episode"
          >
            <MdPlaylistPlay className="h-5 w-5" />
          </button>

          <button
            type="button"
            className="hidden h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10 sm:flex"
            aria-label="Subtitle"
          >
            <MdSubtitles className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={cycleSpeed}
            className="flex h-10 items-center justify-center rounded-full px-2 text-xs font-bold transition hover:bg-white/10"
            aria-label="Kecepatan putar"
          >
            <MdSpeed className="mr-1 h-5 w-5" />
            {speed}x
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/10"
            aria-label="Layar penuh"
          >
            <MdFullscreen className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default WatchPage;
