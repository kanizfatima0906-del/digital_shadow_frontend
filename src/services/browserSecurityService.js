import api from './api';

export const browserSecurityService = {
  check: (payload) => api.post('/browser-security/check', payload),
  history: () => api.get('/browser-security/history'),
};
