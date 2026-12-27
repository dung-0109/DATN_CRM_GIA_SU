export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 30;

export const isValidPhone = (phone: string) => /^0\d{9}$/.test(phone);

export const sanitizePhone = (value: string) => {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length >= 11) {
    digits = '0' + digits.slice(2);
  }
  if (digits.length > 0 && !digits.startsWith('0')) {
    return digits.startsWith('8') && digits.length <= 2 ? digits : '';
  }
  return digits.slice(0, 10);
};

export const validatePhone = (phone: string): string | null =>
  isValidPhone(phone) ? null : 'Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0';

export const validatePassword = (password: string): string | null => {
  if (!password || !password.trim()) {
    return 'Mật khẩu không được để trống';
  }
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    return `Mật khẩu phải từ ${MIN_PASSWORD_LENGTH} đến ${MAX_PASSWORD_LENGTH} ký tự`;
  }
  return null;
};
