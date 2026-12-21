import axios from 'axios';
import { getTokenForPath, clearSession, resolvePortal } from './sessionStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000', // API Server base
});

// Tự động gắn Authorization token theo CỔNG hiện tại (mỗi portal một phiên riêng)
api.interceptors.request.use((config) => {
  const token = getTokenForPath();
  if (token) {
    config.headers.authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Bắt lỗi 401 (token hết hạn hoặc không hợp lệ) để tự động xóa phiên và chuyển hướng về trang đăng nhập
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const portal = resolvePortal(window.location.pathname);
      clearSession(portal);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
