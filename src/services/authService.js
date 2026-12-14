import api from './api';

export const authService = {
  register: (credentials) => api.post('/auth/register', credentials),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  me: () => api.get('/auth/me'),
};
