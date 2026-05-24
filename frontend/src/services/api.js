import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  getMe: () => api.get('/auth/me'),
  getUsers: (params) => api.get('/auth/users', { params }),
};

export const studentAPI = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  predict: (id) => api.post(`/students/${id}/predict`),
  riskHistory: (id) => api.get(`/students/${id}/risk-history`),
};

export const attendanceAPI = {
  getAll: (params) => api.get('/attendance', { params }),
  create: (data) => api.post('/attendance', data),
  bulkCreate: (records) => api.post('/attendance/bulk', { records }),
  stats: (studentId) => api.get(`/attendance/stats/${studentId}`),
  lowAttendance: (threshold) => api.get('/attendance/low-attendance', { params: { threshold } }),
};

export const gradeAPI = {
  getAll: (params) => api.get('/grades', { params }),
  create: (data) => api.post('/grades', data),
  update: (id, data) => api.put(`/grades/${id}`, data),
  delete: (id) => api.delete(`/grades/${id}`),
  getGPA: (studentId) => api.get(`/grades/student/${studentId}/gpa`),
  getTrends: (studentId) => api.get(`/grades/student/${studentId}/trends`),
};

export const subjectAPI = {
  getAll: (params) => api.get('/subjects', { params }),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  simulateEmail: (data) => api.post('/notifications/simulate-email', data),
};

export const analyticsAPI = {
  dashboard: () => api.get('/analytics/dashboard'),
  overview: () => api.get('/analytics/overview'),
  riskOverview: () => api.get('/analytics/risk-overview'),
  aiInsights: () => api.get('/analytics/ai-insights'),
  batchPredict: () => api.post('/analytics/batch-predict'),
  getSettings: () => api.get('/analytics/settings'),
  updateSettings: (settings) => api.put('/analytics/settings', { settings }),
  getBehaviors: (params) => api.get('/analytics/behaviors', { params }),
  createBehavior: (data) => api.post('/analytics/behaviors', data),
};

export const reportAPI = {
  getAll: () => api.get('/reports'),
  studentReport: (studentId, format) =>
    api.get(`/reports/student/${studentId}`, { params: { format }, responseType: format === 'pdf' ? 'blob' : 'json' }),
  exportCSV: (type) => api.get('/reports/export/csv', { params: { type }, responseType: 'blob' }),
};

export default api;
