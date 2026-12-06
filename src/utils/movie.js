export const TMDB_GENRES = [
  { id: 28, name: 'Aksi' },
  { id: 12, name: 'Petualangan' },
  { id: 16, name: 'Animasi' },
  { id: 35, name: 'Komedi' },
  { id: 80, name: 'Kejahatan' },
  { id: 99, name: 'Dokumenter' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Keluarga' },
  { id: 14, name: 'Fantasi' },
  { id: 36, name: 'Sejarah' },
  { id: 27, name: 'Horor' },
  { id: 10402, name: 'Musik' },
  { id: 10749, name: 'Romansa' },
  { id: 878, name: 'Fiksi Ilmiah' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'Perang' },
  { id: 37, name: 'Barat' },
  { id: 10759, name: 'Aksi & Petualangan' },
  { id: 10762, name: 'Anak-anak' },
  { id: 10763, name: 'Berita' },
  { id: 10764, name: 'Reality' },
  { id: 10765, name: 'Fiksi Ilmiah & Fantasi' },
  { id: 10766, name: 'Sandiwara' },
  { id: 10767, name: 'Talk Show' },
  { id: 10768, name: 'Perang & Politik' },
];

export const TMDB_GENRE_MAP = Object.fromEntries(
  TMDB_GENRES.map((genre) => [genre.id, genre.name]),
);

export const FALLBACK_POSTER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='450' viewBox='0 0 300 450'><rect width='300' height='450' fill='%2322282a'/><text x='150' y='225' fill='%23666' font-family='sans-serif' font-size='28' text-anchor='middle' dominant-baseline='middle'>CHILL</text></svg>";

export const FALLBACK_BANNER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><rect width='1280' height='720' fill='%2322282a'/><text x='640' y='360' fill='%23666' font-family='sans-serif' font-size='48' text-anchor='middle' dominant-baseline='middle'>CHILL</text></svg>";

export const getContentId = (item) =>
  item?.tmdbId ??
  item?.contentId ??
  item?.content?.id ??
  item?.movie?.id ??
  item?.id ??
  null;

export const getMediaType = (item) => {
  const raw = item?.media_type || item?.type;
  if (raw === 'tv' || raw === 'series') return 'tv';
  if (raw === 'movie') return 'movie';
  return null;
};

export const isSameMovie = (a, b) => {
  if (!a || !b) return false;
  const idA = getContentId(a);
  const idB = getContentId(b);
  if (idA === null || idB === null) return false;
  if (String(idA) !== String(idB)) return false;
  const typeA = getMediaType(a);
  const typeB = getMediaType(b);
  if (typeA && typeB && typeA !== typeB) return false;
  return true;
};

export const getMovieKey = (item) =>
  `${getMediaType(item) || 'unknown'}-${getContentId(item)}`;

export const getGenreNames = (movie, fallbackMap = {}) => {
  if (Array.isArray(movie?.genres) && movie.genres.length > 0) {
    return movie.genres;
  }
  if (Array.isArray(movie?.genre_ids) && movie.genre_ids.length > 0) {
    return movie.genre_ids
      .map((id) => TMDB_GENRE_MAP[id] || fallbackMap[id])
      .filter(Boolean);
  }
  return [];
};
