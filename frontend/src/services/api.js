import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const userAPI = {
  getMe: () => api.get('/users/me'),
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
};

export const foodAPI = {
  search: (q) => api.get('/foods', { params: { q } }),
  createCustom: (data) => api.post('/foods/custom', data),
};

export const mealAPI = {
  log: (data) => api.post('/meals', data),
  getToday: () => api.get('/meals/today'),
  getByDate: (date) => api.get(`/meals/date/${date}`),
  getWeekly: () => api.get('/meals/weekly'),
  delete: (id) => api.delete(`/meals/${id}`),
};

export const healthAPI = {
  logWater: (data) => api.post('/health/water', data),
  getWaterToday: () => api.get('/health/water/today'),
  logWeight: (data) => api.post('/health/weight', data),
  getWeightHistory: () => api.get('/health/weight/history'),
};

export default api;
