import api from './api';

export const alertService = {
  list: () => api.get('/alerts'),
  updateStatus: (id, status) => api.patch(`/alerts/${id}`, { status }),
};
