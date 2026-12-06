import { useEffect, useState } from 'react';
import { getUserWatchlist, toggleUserWatchlist } from '../utils/watchlist';

export const WATCHLIST_EVENT = 'watchlist-changed';

export const useWatchlist = () => {
  const [watchlist, setWatchlist] = useState(() => getUserWatchlist());

  // Sinkronkan antar instance hook (misal: toggle dari dalam modal)
  useEffect(() => {
    const handleChange = () => setWatchlist(getUserWatchlist());
    window.addEventListener(WATCHLIST_EVENT, handleChange);
    return () => window.removeEventListener(WATCHLIST_EVENT, handleChange);
  }, []);

  const toggleWatchlist = (movie) => {
    const updated = toggleUserWatchlist(movie);
    setWatchlist(updated);
    window.dispatchEvent(new Event(WATCHLIST_EVENT));
    return updated;
  };

  return { watchlist, toggleWatchlist };
};
