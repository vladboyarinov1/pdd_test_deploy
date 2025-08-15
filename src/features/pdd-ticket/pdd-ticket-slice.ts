import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios, { AxiosError } from 'axios';
import { API } from '@/config';

const API_URL = API.baseUrlV2Telegram;
const API_URL_V1 = API.baseUrlV1;

interface Answer {
  id: number;
  answer: string;
  correct: boolean;
}

interface Question {
  id: number;
  ticket_no: number;
  question_no: number;
  topic_id: number;
  question: string;
  hint: string;
  image: string | null;
  answers: Answer[];
}

interface TestResult {
  category_id: number;
  finished_at: string;
  id: number;
  mode: number;
  passed: boolean;
  started_at: string;
  ticket_no: number;
  topic_id: number;
  user_id: number;
}

interface Topic {
  category_id: number;
  count: string;
  id: number;
  name: string;
}

interface PddTicketState {
  isTestCompleted: boolean;
  ticketNumbers: {
    category: {
      id: number;
      name: string;
    };
    number: number;
    count: number;
  }[];
  topics: Topic[];
  categories: [];
  currentTest: {
    testId: number | null;
    questions: Question[];
    answers: { [questionId: number]: number };
    result: TestResult | null;
    currentQuestionIndex: number;
    answeredQuestions: number[];
    skippedQuestions: number[];
    mode: 'ticket' | 'topic' | 'exam';
    initialQuestionIds: number[];
    extraSetIds: number[][];
    extraQuestions: { [questionId: number]: Question[] };
    initialMistakesCount: number;
    extraQuestionsFetched: number;
  };
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  selectedCategory: number;
  finishStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: PddTicketState = {
  isTestCompleted: false,
  ticketNumbers: [],
  categories: [],
  topics: [],
  currentTest: {
    testId: null,
    questions: [],
    answers: {},
    result: null,
    currentQuestionIndex: 0,
    answeredQuestions: [],
    skippedQuestions: [],
    mode: 'ticket',
    initialQuestionIds: [],
    extraSetIds: [],
    extraQuestions: {},
    initialMistakesCount: 0,
    extraQuestionsFetched: 0
  },
  status: 'idle',
  error: null,
  selectedCategory: 1,
  finishStatus: 'idle'
};

interface RootState {
  auth: { token: string };
}

interface FetchQuestionsParams {
  questNo?: number;
  ticketNo?: number;
  topicNo?: number;
}

const getToken = (state: RootState) => state.auth.token;

export const fetchQuestions = createAsyncThunk(
  'pddTicket/fetchQuestions',
  async (params: FetchQuestionsParams, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const token = getToken(state);

      const queryParts: string[] = [];
      if (params.questNo !== undefined) {
        queryParts.push(`quest_no=${params.questNo}`);
      }
      if (params.ticketNo !== undefined) {
        queryParts.push(`ticket_no=${params.ticketNo}`);
      }
      if (params.topicNo !== undefined) {
        queryParts.push(`topic_no=${params.topicNo}`);
      }

      const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';

      const response = await axios.get(
        `${API_URL}/pdd-ticket/questions${queryString}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      return response.data;
    } catch (error) {
      const err = error as AxiosError;
      return rejectWithValue(
        err.response?.data || 'Ошибка загрузки списка вопросов'
      );
    }
  }
);

export const fetchTicketNumbers = createAsyncThunk(
  'pddTicket/fetchTicketNumbers',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.get(`${API_URL_V1}/pdd-ticket/numbers-all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(
        err.response?.data || 'Ошибка загрузки номеров билетов'
      );
    }
  }
);

export const fetchTopics = createAsyncThunk(
  'pddTicket/fetchTopics',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.get(
        `${API_URL_V1}/pdd-ticket/topics?type=all`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка загрузки тем');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'pddTicket/fetchCategories',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.get(`${API_URL}/pdd-ticket/category`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка загрузки категорий');
    }
  }
);
export const startTest = createAsyncThunk(
  'pddTicket/startTest',
  async (
    {
      mode,
      id,
      categoryId
    }: {
      mode: 'ticket' | 'topic' | 'exam';
      id?: number;
      categoryId?: number;
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const token = getToken(getState() as RootState);
      let url;
      if (mode === 'exam') {
        url = `${API_URL_V1}/pdd-ticket/start/2${categoryId ? `?category_id=${categoryId}` : ''}`;
      } else {
        const hm = mode === 'topic' ? 1 : 0;
        if (!id) throw new Error('ID обязателен для режимов topic и ticket');
        url = `${API_URL_V1}/pdd-ticket/start/${hm}/${id}${categoryId ? `?category_id=${categoryId}` : ''}`;
      }
      const response = await axios.post(
        url,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data as { id: number; tickets: Question[] };
    } catch (error) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка начала теста');
    }
  }
);

export const fetchExtraQuestions = createAsyncThunk(
  'pddTicket/fetchExtraQuestions',
  async (
    {
      questionId,
      categoryId
    }: {
      questionId: number;
      categoryId: number;
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootState;
      const token = state.auth.token;
      const url = `${API_URL_V1}/pdd-ticket/extra/${questionId}?category_id=${categoryId}`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return {
        questionId,
        extraQuestions: response.data.questions as Question[]
      };
    } catch (error) {
      const err = error as AxiosError;
      return rejectWithValue(
        err.response?.data || 'Ошибка загрузки дополнительных вопросов'
      );
    }
  }
);

export const finishTest = createAsyncThunk(
  'pddTicket/finishTest',
  async (
    {
      testId,
      answers
    }: {
      testId: number;
      answers: { question_id: number; answer_id: number }[];
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const token = getToken(getState() as RootState);
      const response = await axios.post(
        `${API_URL_V1}/pdd-ticket/finish/${testId}`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data.result;
    } catch (error: unknown) {
      const err = error as AxiosError;
      return rejectWithValue(err.response?.data || 'Ошибка завершения теста');
    }
  }
);

const pddTicketSlice = createSlice({
  name: 'pddTicket',
  initialState,
  reducers: {
    resetTest: (state) => {
      state.currentTest = initialState.currentTest;
      state.status = 'idle';
      state.finishStatus = 'idle';
      state.error = null;
      state.isTestCompleted = false;
    },
    setTestCompleted: (state, action) => {
      state.isTestCompleted = action.payload;
    },
    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setAnswer: (state, action) => {
      const { questionId, answerId } = action.payload;
      state.currentTest.answers[questionId] = answerId;
      if (!state.currentTest.answeredQuestions.includes(questionId)) {
        state.currentTest.answeredQuestions.push(questionId);
      }
      const questionIndex = state.currentTest.questions.findIndex(
        (q: Question) => q.id === questionId
      );
      state.currentTest.skippedQuestions =
        state.currentTest.skippedQuestions.filter(
          (index: number) => index !== questionIndex
        );
      if (
        state.currentTest.mode === 'exam' &&
        state.currentTest.initialQuestionIds.includes(questionId)
      ) {
        const question = state.currentTest.questions.find(
          (q: Question) => q.id === questionId
        );
        const selectedAnswer = question?.answers.find(
          (a: Answer) => a.id === answerId
        );
        if (selectedAnswer && !selectedAnswer.correct) {
          state.currentTest.initialMistakesCount += 1;
        }
      }
    },
    nextQuestion: (state) => {
      if (
        state.currentTest.currentQuestionIndex <
        state.currentTest.questions.length - 1
      ) {
        state.currentTest.currentQuestionIndex += 1;
      }
    },
    prevQuestion: (state) => {
      if (state.currentTest.currentQuestionIndex > 0) {
        state.currentTest.currentQuestionIndex -= 1;
      }
    },
    skipQuestion: (state) => {
      const currentIndex = state.currentTest.currentQuestionIndex;
      if (!state.currentTest.skippedQuestions.includes(currentIndex)) {
        state.currentTest.skippedQuestions.push(currentIndex);
      }
    },
    goToQuestion: (state, action) => {
      state.currentTest.currentQuestionIndex = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTicketNumbers.fulfilled, (state, action) => {
        state.ticketNumbers = action.payload;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.currentTest.questions = action.payload;
      })
      .addCase(fetchTopics.fulfilled, (state, action) => {
        state.topics = action.payload;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(startTest.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(startTest.fulfilled, (state, action) => {
        state.status = 'succeeded';
        const { id, tickets } = action.payload;
        state.currentTest.testId = id;
        state.currentTest.questions = tickets;
        state.currentTest.answers = {};
        state.currentTest.result = null;
        state.currentTest.currentQuestionIndex = 0;
        state.currentTest.answeredQuestions = [];
        state.currentTest.skippedQuestions = [];
        state.currentTest.mode = action.meta.arg.mode;
        state.currentTest.initialMistakesCount = 0;
        state.currentTest.extraQuestionsFetched = 0;
        if (action.meta.arg.mode === 'exam') {
          state.currentTest.initialQuestionIds = tickets.map((q) => q.id);
          state.currentTest.extraSetIds = [];
        } else {
          state.currentTest.initialQuestionIds = [];
          state.currentTest.extraSetIds = [];
        }
      })
      .addCase(fetchExtraQuestions.fulfilled, (state, action) => {
        const { questionId, extraQuestions } = action.payload;
        state.currentTest.extraQuestions[questionId] = extraQuestions;
        state.currentTest.questions = [
          ...state.currentTest.questions,
          ...extraQuestions
        ];
        state.currentTest.extraQuestionsFetched += 1;
      })
      .addCase(startTest.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(finishTest.pending, (state) => {
        state.finishStatus = 'loading';
      })
      .addCase(finishTest.fulfilled, (state, action) => {
        state.finishStatus = 'succeeded';
        state.currentTest.result = action.payload;
      })
      .addCase(finishTest.rejected, (state) => {
        state.finishStatus = 'failed';
      });
  }
});

export const {
  setAnswer,
  skipQuestion,
  nextQuestion,
  prevQuestion,
  setTestCompleted,
  goToQuestion,
  setCategory,
  resetTest
} = pddTicketSlice.actions;
export default pddTicketSlice.reducer;
