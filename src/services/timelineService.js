import api from './api';

export const timelineService = {
  list: (params = {}) => api.get('/timeline', { params }),
};
