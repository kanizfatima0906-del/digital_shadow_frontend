import api from './api';

export const emailExposureService = {
  check: (email, consent) => api.post('/email-exposure/check', { email, consent }),
  history: () => api.get('/email-exposure/history'),
};
