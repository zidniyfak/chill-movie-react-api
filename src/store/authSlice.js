import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchUsersListAPI,
  createUserAPI,
} from '../services/api';
import { updateUserSubscription, fetchUserProfile } from './movieSlice';
import { safeGetJSON, safeSetJSON } from '../utils/storage';

const LEGACY_USERS_KEY = 'users_list';

const findLocalUser = (identifier, password) => {
  const users = safeGetJSON(LEGACY_USERS_KEY, []) || [];
  return users.find((user) => {
    const userEmail = String(user.email || '').toLowerCase();
    const userUsername = String(user.username || '').toLowerCase();
    return (
      user.password === password &&
      (userEmail === identifier || userUsername === identifier)
    );
  });
};

export const AUTH_STORAGE_KEY = 'chill_user';

const getStoredUser = () => safeGetJSON(AUTH_STORAGE_KEY);

const persistUser = (user) => {
  if (user) {
    safeSetJSON(AUTH_STORAGE_KEY, user);
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const users = await fetchUsersListAPI();
      const identifier = String(email || '').trim().toLowerCase();

      const foundUser = users.find((user) => {
        const userEmail = String(user.email || '').toLowerCase();
        const userUsername = String(user.username || '').toLowerCase();
        const passwordMatch = user.password === password;
        return (
          passwordMatch &&
          (userEmail === identifier || userUsername === identifier)
        );
      });

      if (!foundUser) {
        return rejectWithValue('Email atau password salah');
      }

      persistUser(foundUser);
      return foundUser;
    } catch (error) {
      const identifier = String(email || '').trim().toLowerCase();
      const localUser = findLocalUser(identifier, password);
      if (localUser) {
        persistUser(localUser);
        return localUser;
      }
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Gagal terhubung ke server. Coba lagi nanti.',
      );
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (newUserData, { rejectWithValue }) => {
    const payload = {
      username: newUserData.username,
      email: newUserData.email,
      password: newUserData.password,
      avatar: newUserData.avatar || '',
      isSubscribed: false,
      subscriptionPlan: null,
      watchlist: [],
    };

    try {
      const users = await fetchUsersListAPI();
      const identifier = String(
        newUserData.email || newUserData.username || '',
      )
        .trim()
        .toLowerCase();

      const isTaken = users.some((user) => {
        const userEmail = String(user.email || '').toLowerCase();
        const userUsername = String(user.username || '').toLowerCase();
        return userEmail === identifier || userUsername === identifier;
      });

      if (isTaken) {
        return rejectWithValue('Email atau username sudah digunakan');
      }

      const createdUser = await createUserAPI(payload);
      persistUser(createdUser);
      return createdUser;
    } catch {
      const localUsers = safeGetJSON(LEGACY_USERS_KEY, []) || [];
      const localUser = {
        id: Date.now(),
        ...payload,
      };
      safeSetJSON(LEGACY_USERS_KEY, [...localUsers, localUser]);
      persistUser(localUser);
      return localUser;
    }
  },
);

const initialUser = getStoredUser();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    isAuthenticated: Boolean(initialUser),
    authLoading: false,
    authError: null,
  },
  reducers: {
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.authError = null;
      persistUser(null);
    },
    clearAuthError: (state) => {
      state.authError = null;
    },
    setAuthUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      persistUser(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.authLoading = true;
        state.authError = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.authLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authError = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.authLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.authError = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.authLoading = true;
        state.authError = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.authLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.authError = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.authLoading = false;
        state.authError = action.payload;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        if (state.user && String(state.user.id) === String(action.payload?.id)) {
          state.user = action.payload;
          persistUser(action.payload);
        }
      })
      .addCase(updateUserSubscription.fulfilled, (state, action) => {
        if (state.user && String(state.user.id) === String(action.payload?.id)) {
          state.user = action.payload;
          persistUser(action.payload);
        }
      });
  },
});

export const { logoutUser, clearAuthError, setAuthUser } = authSlice.actions;

export default authSlice.reducer;
