/**
 * Trích xuất thông điệp lỗi tiếng Việt dễ hiểu từ Axios error / NestJS ValidationPipe response.
 */
export function extractApiError(err: any, fallback = 'Đã xảy ra lỗi, vui lòng thử lại'): string {
  const data = err?.response?.data;
  if (data) {
    if (Array.isArray(data.message) && data.message.length > 0) {
      return String(data.message[0]);
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
  }
  if (typeof err === 'string' && err.trim()) return err.trim();
  if (typeof err?.message === 'string' && err.message.trim() && err.message !== 'Network Error') {
    return err.message.trim();
  }
  if (err?.message === 'Network Error' || !err?.response) {
    return 'Không thể kết nối máy chủ. Vui lòng kiểm tra đường truyền mạng.';
  }
  return fallback;
}
