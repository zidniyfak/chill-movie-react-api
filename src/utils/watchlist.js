import { safeGetJSON, safeSetJSON } from './storage';

const CURRENT_USER_KEY = 'current_user';
const USERS_LIST_KEY = 'users_list';

export const getCurrentUser = () => safeGetJSON(CURRENT_USER_KEY);

export const getUserWatchlist = () => {
  return getCurrentUser()?.watchlist || [];
};

export const toggleUserWatchlist = (movie) => {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    alert('Silakan login terlebih dahulu!');
    return [];
  }

  const currentWatchlist = currentUser.watchlist || [];
  const isExist = currentWatchlist.some((item) => item.id === movie.id);

  const updatedWatchlist = isExist
    ? currentWatchlist.filter((item) => item.id !== movie.id)
    : [...currentWatchlist, movie];

  // 1. Update sesi user aktif
  const updatedUser = { ...currentUser, watchlist: updatedWatchlist };
  safeSetJSON(CURRENT_USER_KEY, updatedUser);

  // 2. Sync ke array users_list utama
  const usersList = safeGetJSON(USERS_LIST_KEY, []) || [];
  const updatedUsersList = usersList.map((user) =>
    user.email === updatedUser.email ? updatedUser : user,
  );
  safeSetJSON(USERS_LIST_KEY, updatedUsersList);

  return updatedWatchlist;
};
