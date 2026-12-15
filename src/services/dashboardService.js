import api from './api';

export const dashboardService = {
  summary: () => api.get('/dashboard/summary'),
  exportReport: (format = 'json') => api.get('/dashboard/export', {
    params: { format, download: 'true' },
    responseType: 'blob',
  }),
};
