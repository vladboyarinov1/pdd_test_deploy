import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

import { API } from '@/config';

interface OnboardingState {
  completed: boolean;
  version: string | null;
  loading: boolean;
  error: string | null;
}

const API_URL = API.baseUrlV1;

const initialState: OnboardingState = {
  completed: !!localStorage.getItem('onboardingCompleted'),
  version: null,
  loading: false,
  error: null
};

export const fetchVersion = createAsyncThunk<
  string,
  void,
  { rejectValue: string }
>('onboarding/fetchVersion', async () => {
  try {
    const response = await axios.get(`${API_URL}/app-version`);
    const items = response.data as Array<{ name?: string; version?: string }>;
    if (Array.isArray(items) && items.length) {
      const telegram = items.find(
        (it) => it.name?.toLowerCase?.() === 'telegram'
      );
      const platform = window?.Telegram?.WebApp?.platform?.toLowerCase?.();
      const platformItem = items.find(
        (it) => it.name?.toLowerCase?.() === platform
      );
      const chosen = telegram ?? platformItem ?? items[0];
      return chosen?.version ?? '0.0.0';
    }
    return '0.0.0';
  } catch {
    return '0.0.0';
  }
});

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    completeOnboarding: (state) => {
      state.completed = true;
      localStorage.setItem('onboardingCompleted', 'true');
    },
    resetOnboarding: (state) => {
      state.completed = false;
      localStorage.removeItem('onboardingCompleted');
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVersion.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVersion.fulfilled, (state, action) => {
        state.loading = false;
        state.version = action.payload;
      })
      .addCase(fetchVersion.rejected, (state) => {
        state.loading = false;
        state.error = 'Неизвестная ошибка';
      });
  }
});

export const { completeOnboarding, resetOnboarding } = onboardingSlice.actions;
export default onboardingSlice.reducer;
