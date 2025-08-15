import axios from 'axios';

import { store } from '@/app/store';
import { API } from '@/config';

const apiClient = axios.create({
  baseURL: API.baseUrlV2Telegram
});

apiClient.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
