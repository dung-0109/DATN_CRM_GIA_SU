import {
  decryptText,
  encryptText,
  maskAccountNumber,
  maskIdentityNumber,
} from './crypto.util';

describe('Crypto & PII Masking Util', () => {
  const originalEnv = process.env.ENCRYPTION_KEY;

  beforeAll(() => {
    process.env.ENCRYPTION_KEY = 'test-encryption-key-must-be-long-enough';
  });

  afterAll(() => {
    if (originalEnv === undefined) {
      delete process.env.ENCRYPTION_KEY;
    } else {
      process.env.ENCRYPTION_KEY = originalEnv;
    }
  });

  it('mã hóa và giải mã AES-256-GCM chính xác', () => {
    const raw = '19034567891234';
    const cipher = encryptText(raw);
    expect(cipher.startsWith('enc:v1:')).toBe(true);
    expect(cipher).not.toContain(raw);
    expect(decryptText(cipher)).toBe(raw);
  });

  it('sinh IV ngẫu nhiên nên 2 lần mã hóa cùng chuỗi sẽ khác nhau', () => {
    const raw = '0123456789';
    expect(encryptText(raw)).not.toBe(encryptText(raw));
  });

  it('giữ tương thích ngược với dữ liệu plaintext cũ chưa mã hóa', () => {
    expect(decryptText('1234567890')).toBe('1234567890');
  });

  it('che CCCD đúng định dạng chỉ hiện 4 số cuối', () => {
    expect(maskIdentityNumber('001201012345')).toBe('********2345');
    expect(maskIdentityNumber('Chưa cập nhật')).toBe('Chưa cập nhật');
  });

  it('che số tài khoản ngân hàng kể cả khi đã mã hóa', () => {
    const cipher = encryptText('19034567891234');
    expect(maskAccountNumber(cipher)).toBe('**********1234');
    expect(maskAccountNumber('1234')).toBe('****');
  });
});
