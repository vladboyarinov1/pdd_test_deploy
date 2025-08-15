import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios, { AxiosError } from 'axios';
import { API } from '@/config';

const API_URL = API.baseUrlV2Telegram;

type Status = 'waiting' | 'watched' | 'blocked';

export interface Topic {
  id: number;
  name: string;
  image: string;
  count: number;
  watched: number;
  status: Status;
  total_time: number;
}

export interface Lesson {
  id: number;
  name: string;
  duration: string;
  topic: Topic;
  video: string;
  image: string;
  desc: string;
  questions: [];
  status: Status;
  total_time: number;
}

interface TopicInfo {
  id: number;
  name: string;
  image: string;
  count: number;
  watched: number;
  status: string;
}

interface Progress {
  id: number;
  all: number;
  done: number;
  topic: TopicInfo;
  total_time: string;
  watched_time: string;
}

interface BaseCourseState {
  topics: Topic[];
  lessonsByTopic: { [topicId: number]: Lesson[] };
  currentLesson: Lesson | null;
  progress: Progress | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: BaseCourseState = {
  topics: [],
  lessonsByTopic: {},
  currentLesson: null,
  progress: null,
  status: 'idle',
  error: null
};

interface RootState {
  auth: { token: string };
}

const getToken = (state: RootState) => state.auth.token;

export const fetchTopics = createAsyncThunk(
  'baseCourse/fetchTopics',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.post(
        `${API_URL}/base-course/topics?size=999`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.items;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка загрузки тем');
    }
  }
);

export const fetchLessons = createAsyncThunk(
  'baseCourse/fetchLessons',
  async (topicId: number, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.post(
        `${API_URL}/base-course/lessons?size=999`,
        { topic_id: topicId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return { topicId, lessons: response.data.items };
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка загрузки уроков');
    }
  }
);

export const fetchCurrentLesson = createAsyncThunk(
  'baseCourse/fetchCurrentLesson',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.get(
        `${API_URL}/base-course/current-lesson`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(
        err.response?.data || 'Ошибка загрузки текущего урока'
      );
    }
  }
);

export const fetchProgress = createAsyncThunk(
  'baseCourse/fetchProgress',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.get(`${API_URL}/base-course/progress`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка загрузки прогресса');
    }
  }
);

export const setWatched = createAsyncThunk(
  'baseCourse/setWatched',
  async (lessonId: number, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.post(
        `${API_URL}/base-course/set-watched`,
        { lesson_id: lessonId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(
        err.response?.data || 'Ошибка установки просмотра'
      );
    }
  }
);

const baseCourseSlice = createSlice({
  name: 'baseCourse',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTopics.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchTopics.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.topics = action.payload;
      })
      .addCase(fetchTopics.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(fetchLessons.fulfilled, (state, action) => {
        state.lessonsByTopic[action.payload.topicId] = action.payload.lessons;
      })
      .addCase(fetchCurrentLesson.fulfilled, (state, action) => {
        state.currentLesson = action.payload;
      })
      .addCase(fetchProgress.fulfilled, (state, action) => {
        state.progress = action.payload;
      });
  }
});

export default baseCourseSlice.reducer;
