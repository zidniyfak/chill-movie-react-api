import { safeGetJSON, safeSetJSON } from './storage';
import { isSameMovie } from './movie';

const CURRENT_USER_KEY = 'chill_user';
const LEGACY_USER_KEY = 'current_user';
const USERS_LIST_KEY = 'users_list';

export const getCurrentUser = () =>
  safeGetJSON(CURRENT_USER_KEY) || safeGetJSON(LEGACY_USER_KEY);

export const getUserWatchlist = () => {
  return getCurrentUser()?.watchlist || [];
};

const persistWatchlist = (updatedWatchlist) => {
  const currentUser = getCurrentUser();
  if (!currentUser) return updatedWatchlist;

  const updatedUser = { ...currentUser, watchlist: updatedWatchlist };
  safeSetJSON(CURRENT_USER_KEY, updatedUser);
  localStorage.removeItem(LEGACY_USER_KEY);

  const usersList = safeGetJSON(USERS_LIST_KEY, []) || [];
  const updatedUsersList = usersList.map((user) =>
    user.email === updatedUser.email ? updatedUser : user,
  );
  safeSetJSON(USERS_LIST_KEY, updatedUsersList);

  return updatedWatchlist;
};

export const setUserWatchlistItem = (movie, shouldExist) => {
  const currentWatchlist = getUserWatchlist();
  const exists = currentWatchlist.some((item) => isSameMovie(item, movie));

  let updatedWatchlist;
  if (shouldExist && !exists) {
    updatedWatchlist = [...currentWatchlist, movie];
  } else if (!shouldExist && exists) {
    updatedWatchlist = currentWatchlist.filter(
      (item) => !isSameMovie(item, movie),
    );
  } else {
    updatedWatchlist = currentWatchlist;
  }

  return persistWatchlist(updatedWatchlist);
};

export const toggleUserWatchlist = (movie) => {
  const currentWatchlist = getUserWatchlist();
  const isExist = currentWatchlist.some((item) => isSameMovie(item, movie));

  const updatedWatchlist = isExist
    ? currentWatchlist.filter((item) => !isSameMovie(item, movie))
    : [...currentWatchlist, movie];

  return persistWatchlist(updatedWatchlist);
};
