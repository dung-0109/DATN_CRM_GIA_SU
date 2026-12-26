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
    const requestUrl = String(error.config?.url || '');
    const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
    if (error.response?.status === 401 && !isAuthAttempt) {
      const portal = resolvePortal(window.location.pathname);
      clearSession(portal);
      const loginTarget = portal === 'STAFF' ? '/admin' : '/login';
      if (window.location.pathname !== loginTarget) {
        window.location.href = loginTarget;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
