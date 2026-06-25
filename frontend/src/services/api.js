import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // إذا لم يوجد طلب أصلي
    if (!originalRequest) {
      return Promise.reject(error);
    }

    // لا تعيد المحاولة أكثر من مرة
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // لا تحاول عمل refresh لطلب refresh نفسه
    if (originalRequest.url?.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      originalRequest._retry = true;

      try {
        await axios.post(
          '/api/auth/refresh',
          {},
          { withCredentials: true }
        );

        return api(originalRequest);
      } catch (refreshError) {
        if (window.location.pathname !== '/login') {
          window.location.replace('/login');
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;