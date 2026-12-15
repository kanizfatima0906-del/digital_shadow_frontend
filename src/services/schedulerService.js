import api from './api';

export const schedulerService = {
  status: () => api.get('/scheduler/status'),
  runNow: () => api.post('/scheduler/run'),
};
