import api from './api';

export const recommendationService = {
  list: () => api.get('/recommendations'),
  updateStatus: (id, status) => api.patch(`/recommendations/${id}`, { status }),
};
