import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

import { API } from '@/config';

const API_URL = API.baseUrlV2Telegram;

interface AuthState {
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AuthState = {
  token: null,
  status: 'idle',
  error: null
};

export const verifyTelegramAuth = createAsyncThunk(
  'auth/verify',
  async (initData: string, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/webhook/init`, {
        initData
      });
      return response.data.token;
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      return rejectWithValue('Не удалось авторизоваться. Проверьте сервер.');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setToken: (state, action) => {
      state.token = action.payload;
    },
    clearToken: (state) => {
      state.token = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyTelegramAuth.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(verifyTelegramAuth.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload;
      })
      .addCase(verifyTelegramAuth.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  }
});

export const { setToken, clearToken } = authSlice.actions;
export default authSlice.reducer;
