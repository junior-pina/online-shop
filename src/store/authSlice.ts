import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearSession, getStoredSession } from '../services/authService';
import { AuthUser } from '../types/Auth';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const storedSession = getStoredSession();

const initialState: AuthState = {
  user: storedSession?.user || null,
  token: storedSession?.token || null,
  isAuthenticated: !!storedSession,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: AuthUser; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      clearSession();
    },
    refreshSession: (state, action: PayloadAction<{ user: AuthUser; token: string } | null>) => {
      state.user = action.payload?.user || null;
      state.token = action.payload?.token || null;
      state.isAuthenticated = !!action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    }
  },
});

export const { loginFailure, loginStart, loginSuccess, logout, refreshSession, setLoading } = authSlice.actions;
export default authSlice.reducer;
