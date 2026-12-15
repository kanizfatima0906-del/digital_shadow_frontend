import api from './api';

export const scanService = {
  create: (scan) => api.post('/scans', scan),
  list: () => api.get('/scans'),
  get: (scanId) => api.get(`/scans/${scanId}`),
  compare: (scanId, otherScanId) =>
    api.get(`/scans/${scanId}/compare/${otherScanId}`),
  updateFindingStatus: (findingId, status) =>
    api.patch(`/scans/findings/${findingId}`, { status, resolutionSource: 'manual' }),
  exportReport: (scanId, format = 'json') => api.get(`/scans/${scanId}/export`, {
    params: { format, download: 'true' },
    responseType: 'blob',
  }),
};
