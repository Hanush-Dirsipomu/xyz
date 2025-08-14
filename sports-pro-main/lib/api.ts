import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (token: string) => api.post('/auth/verify-email', { token }),
  resendVerification: (email: string) => api.post('/auth/resend-verification', { email }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string) => 
    api.post('/auth/reset-password', { token, newPassword }),
  changePassword: (currentPassword: string, newPassword: string) => 
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

// User API
export const userAPI = {
  getProfile: (id: string) => api.get(`/users/${id}`),
  updateProfile: (id: string, data: any) => api.put(`/users/${id}`, data),
};

// Health API
export const healthAPI = {
  getVitals: (userId: string, params?: any) => api.get(`/health/vitals/${userId}`, { params }),
  logVital: (data: any) => api.post('/health/vitals', data),
  getLatestVitals: (userId: string, type?: string) => 
    api.get(`/health/vitals/${userId}/latest`, { params: { type } }),
  getAverageVitals: (userId: string, type: string, days: number) => 
    api.get(`/health/vitals/${userId}/average`, { params: { type, days } }),
  getSleepLogs: (userId: string, days?: number) => 
    api.get(`/health/sleep/${userId}`, { params: { days } }),
  logSleep: (data: any) => api.post('/health/sleep', data),
  getSleepStats: (userId: string, days?: number) => 
    api.get(`/health/sleep/${userId}/stats`, { params: { days } }),
  getBloodPressure: (userId: string, days?: number) => 
    api.get(`/health/blood-pressure/${userId}`, { params: { days } }),
  logBloodPressure: (data: any) => api.post('/health/blood-pressure', data),
  getWeightLogs: (userId: string, days?: number) => 
    api.get(`/health/weight/${userId}`, { params: { days } }),
  logWeight: (data: any) => api.post('/health/weight', data),
  getDashboard: (userId: string) => api.get(`/health/dashboard/${userId}`),
};

// Workout API
export const workoutAPI = {
  getWorkouts: (userId: string, params?: any) => api.get(`/workouts/${userId}`, { params }),
  createWorkout: (data: any) => api.post('/workouts', data),
  updateWorkout: (id: string, data: any) => api.put(`/workouts/${id}`, data),
  deleteWorkout: (id: string) => api.delete(`/workouts/${id}`),
  startWorkout: (id: string) => api.post(`/workouts/${id}/start`),
  completeWorkout: (id: string, data?: any) => api.post(`/workouts/${id}/complete`, data),
  getWorkoutStats: (userId: string, days?: number) => 
    api.get(`/workouts/${userId}/stats`, { params: { days } }),
};

// Nutrition API
export const nutritionAPI = {
  getLogs: (userId: string, params?: any) => api.get(`/nutrition/logs/${userId}`, { params }),
  logFood: (data: any) => api.post('/nutrition/logs', data),
  getGoals: (userId: string) => api.get(`/nutrition/goals/${userId}`),
  updateGoals: (userId: string, data: any) => api.put(`/nutrition/goals/${userId}`, data),
  getDailySummary: (userId: string, date?: string) => 
    api.get(`/nutrition/daily/${userId}`, { params: { date } }),
  logWater: (data: any) => api.post('/nutrition/water', data),
};

// Progress API
export const progressAPI = {
  getProgress: (userId: string, days?: number) => 
    api.get(`/progress/${userId}`, { params: { days } }),
};

// Equipment API
export const equipmentAPI = {
  getEquipment: (params?: any) => api.get('/equipment', { params }),
  getRecommendations: (userId: string) => api.get(`/equipment/recommendations/${userId}`),
};

// Events API
export const eventsAPI = {
  getEvents: (params?: any) => api.get('/events', { params }),
  joinEvent: (id: string) => api.post(`/events/${id}/join`),
};

// Community API
export const communityAPI = {
  getGroups: (params?: any) => api.get('/community/groups', { params }),
  getFeed: (params?: any) => api.get('/community/feed', { params }),
};

// Clubs API
export const clubsAPI = {
  getClubs: (params?: any) => api.get('/clubs', { params }),
  createClub: (data: any) => api.post('/clubs', data),
  joinClub: (id: string) => api.post(`/clubs/${id}/join`),
};

// Search API
export const searchAPI = {
  search: (query: string, params?: any) => api.get('/search', { params: { q: query, ...params } }),
};

// Email API
export const emailAPI = {
  sendWelcome: (email: string, name: string) => api.post('/email/welcome', { email, name }),
  sendAchievement: (email: string, name: string, achievement: any) => 
    api.post('/email/achievement', { email, name, achievement }),
};

// Utility functions
export const setAuthToken = (token: string) => {
  localStorage.setItem('token', token);
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const removeAuthToken = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const setUser = (user: any) => {
  localStorage.setItem('user', JSON.stringify(user));
};

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export default api; 