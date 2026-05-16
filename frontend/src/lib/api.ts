import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cognify_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: (credentials: any) => api.post('/auth/login', credentials),
  signup: (userData: any) => api.post('/auth/signup', userData),
  getProfile: () => api.get('/auth/profile'),
};

export const sessionApi = {
  start: (data: any) => api.post('/session/start', data),
  sendAnswer: (sessionId: string, data: any) => api.post(`/session/${sessionId}/answer`, data),
  getSession: (sessionId: string) => api.get(`/session/${sessionId}`),
};

export const commandApi = {
  execute: (input: any, useLLM: boolean = true) => {
    const data = typeof input === 'string' ? { prompt: input, useLLM } : { payload: input, useLLM };
    return api.post('/command', data);
  },
};

export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
};

export default api;
