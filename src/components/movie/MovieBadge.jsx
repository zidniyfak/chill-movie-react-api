const BADGE_VARIANTS = {
  premium: {
    position: 'top-2 left-2',
    style: 'rounded-md bg-blue-600 text-white',
  },
  newEpisode: {
    position: 'top-2 left-2',
    style: 'rounded-md bg-blue-600 text-white',
  },
  top10: {
    position: 'top-0 right-0',
    style: 'rounded-bl-lg bg-red-600 text-white',
  },
};

const MovieBadge = ({ type, children }) => {
  const variant = BADGE_VARIANTS[type];

  if (!variant) return null;

  return (
    <span
      className={`absolute z-10 px-2 py-0.5 text-[10px] font-bold shadow-md sm:text-xs ${variant.position} ${variant.style}`}
    >
      {children}
    </span>
  );
};

export default MovieBadge;
