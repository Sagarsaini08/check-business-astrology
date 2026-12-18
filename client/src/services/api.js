import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  return {
    message: data?.message || error?.message || fallback,
    errors: data?.errors || {},
    status: error?.response?.status || 500,
  };
}

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
};

export const reportService = {
  lookupLocation: (location) => api.post('/reports/geocode', { location }).then((r) => r.data),
  createReport: (payload) => api.post('/reports', payload, { timeout: 120000 }).then((r) => r.data),
  getReports: () => api.get('/reports').then((r) => r.data),
  getReportById: (id) => api.get(`/reports/${id}`).then((r) => r.data),
  deleteReport: (id) => api.delete(`/reports/${id}`).then((r) => r.data),
};

export default api;
