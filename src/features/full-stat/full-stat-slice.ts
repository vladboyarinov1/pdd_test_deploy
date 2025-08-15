import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios, { AxiosError } from 'axios';

import type { RootState } from '@/app/store';
import { API } from '@/config';

const API_URL = API.baseUrlV2Telegram;

export interface StatEntry {
  total: number;
  success: number;
  fail: number;
}

export interface FullStatData {
  pdd: {
    exam: StatEntry;
    topic: StatEntry;
    training: StatEntry;
    total: StatEntry;
  };
  pdd_cd: {
    exam: StatEntry;
    topic: StatEntry;
    training: StatEntry;
    total: StatEntry;
  };
}

interface FullStatState {
  fullStat: FullStatData | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: FullStatState = {
  fullStat: null,
  status: 'idle',
  error: null
};

const getToken = (state: RootState) => state.auth.token;

export const fetchFullStat = createAsyncThunk<
  FullStatData,
  void,
  {
    state: RootState;
    rejectValue: string;
  }
>('fullStat/fetchFullStat', async (_, { getState, rejectWithValue }) => {
  try {
    const token = getToken(getState());
    const response = await axios.get<FullStatData>(
      `${API_URL}/pdd-ticket/full-stat`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return response.data;
  } catch (error) {
    const err = error as AxiosError;
    return rejectWithValue(
      (err.response && (err.response.data as string)) ||
        'Ошибка получения статистики'
    );
  }
});

export const fullStatSlice = createSlice({
  name: 'fullStat',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFullStat.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchFullStat.fulfilled, (state, action) => {
        state.fullStat = action.payload;
        state.status = 'succeeded';
      })
      .addCase(fetchFullStat.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Ошибка получения статистики';
      });
  }
});

export default fullStatSlice.reducer;
