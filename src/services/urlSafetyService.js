import api from './api';

export const urlSafetyService = {
  check: (url, consent) => api.post('/url-safety/check', { url, consent }),
  history: () => api.get('/url-safety/history'),
};
