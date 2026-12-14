import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const api = axios.create({
  baseURL,
});

let refreshPromise;

function clearAuth() {
  localStorage.removeItem('digital_shadow_token');
  localStorage.removeItem('digital_shadow_refresh_token');
  localStorage.removeItem('digital_shadow_user');
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('digital_shadow_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status !== 401
      || originalRequest?._retry
      || originalRequest?.url === '/auth/refresh'
      || originalRequest?.url === '/auth/login'
      || originalRequest?.url === '/auth/register'
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem('digital_shadow_refresh_token');
    if (!refreshToken) {
      clearAuth();
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      refreshPromise ||= axios.post(`${baseURL}/auth/refresh`, { refreshToken });
      const { data } = await refreshPromise;
      refreshPromise = undefined;
      localStorage.setItem('digital_shadow_token', data.accessToken);
      localStorage.setItem('digital_shadow_refresh_token', data.refreshToken);
      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      refreshPromise = undefined;
      clearAuth();
      sessionStorage.setItem('digital_shadow_return_to', `${window.location.pathname}${window.location.search}${window.location.hash}`);
      window.location.assign('/login');
      return Promise.reject(refreshError);
    }
  },
);

export default api;
