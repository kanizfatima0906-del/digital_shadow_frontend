import api from './api';

export const monitorService = {
  list: () => api.get('/monitored-sources'),
  create: (source) => api.post('/monitored-sources', source),
  update: (id, updates) => api.patch(`/monitored-sources/${id}`, updates),
  remove: (id) => api.delete(`/monitored-sources/${id}`),
  recheck: (id, scan) => api.post(`/monitored-sources/${id}/recheck`, scan),
};
