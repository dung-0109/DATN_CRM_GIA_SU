import * as crypto from 'crypto';

const ENC_PREFIX = 'enc:v1:';

function getEncryptionKey(): Buffer {
  const rawKey = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!rawKey || rawKey.trim().length < 16) {
    throw new Error('ENCRYPTION_KEY hoặc JWT_SECRET chưa được cấu hình để mã hóa dữ liệu nhạy cảm.');
  }
  return crypto.createHash('sha256').update(rawKey).digest();
}

/**
 * Mã hóa chuỗi bằng AES-256-GCM (IV ngẫu nhiên 12 byte + Auth Tag).
 * Định dạng lưu DB: enc:v1:<iv_base64>:<tag_base64>:<ciphertext_base64>
 */
export function encryptText(plainText: string): string {
  const value = (plainText || '').trim();
  if (!value) return value;
  if (value.startsWith(ENC_PREFIX)) return value;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${ENC_PREFIX}${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
}

/**
 * Giải mã chuỗi AES-256-GCM. Hỗ trợ đọc an toàn dữ liệu plaintext cũ chưa kịp mã hóa.
 */
export function decryptText(storedValue?: string | null): string {
  if (!storedValue) return '';
  if (!storedValue.startsWith(ENC_PREFIX)) return storedValue;

  const parts = storedValue.slice(ENC_PREFIX.length).split(':');
  if (parts.length !== 3) {
    throw new Error('Định dạng dữ liệu mã hóa không hợp lệ.');
  }

  const [ivB64, tagB64, dataB64] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

/**
 * Che số CCCD/CMND khi trả ra API danh sách: chỉ hiện 4 số cuối.
 */
export function maskIdentityNumber(value?: string | null): string {
  if (!value || value === 'Chưa cập nhật') return value || 'Chưa cập nhật';
  const cleaned = value.trim();
  if (cleaned.length <= 4) return '****';
  return `${'*'.repeat(cleaned.length - 4)}${cleaned.slice(-4)}`;
}

/**
 * Che số tài khoản ngân hàng khi trả ra API danh sách: chỉ hiện 4 số cuối.
 */
export function maskAccountNumber(value?: string | null): string {
  if (!value) return '';
  const plain = decryptText(value).trim();
  if (plain.length <= 4) return '****';
  return `${'*'.repeat(plain.length - 4)}${plain.slice(-4)}`;
}
