import api from './api';

export const alertService = {
  list: (params) => api.get('/alerts', { params }),
  updateStatus: (id, status) => api.patch(`/alerts/${id}`, { status }),
};
