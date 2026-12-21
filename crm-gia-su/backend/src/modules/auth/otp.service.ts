import { BadRequestException, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

export type OtpPurpose = 'VERIFY_ACCOUNT' | 'RESET_PASSWORD';

interface OtpEntry {
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

@Injectable()
export class OtpService {
  private readonly ttlMs = 5 * 60 * 1000; // 5 phút
  private readonly maxAttempts = 5;
  private readonly store = new Map<string, OtpEntry>();

  private buildKey(phone: string, purpose: OtpPurpose): string {
    return `${purpose}:${phone.trim()}`;
  }

  private hashCode(code: string): string {
    return crypto.createHash('sha256').update(code).digest('hex');
  }

  generateOtp(phone: string, purpose: OtpPurpose): string {
    const code = crypto.randomInt(100000, 1000000).toString();
    const key = this.buildKey(phone, purpose);
    this.store.set(key, {
      codeHash: this.hashCode(code),
      expiresAt: Date.now() + this.ttlMs,
      attempts: 0,
    });
    return code;
  }

  verifyAndConsumeOtp(phone: string, purpose: OtpPurpose, inputOtp: string): void {
    const key = this.buildKey(phone, purpose);
    const entry = this.store.get(key);

    if (!entry) {
      throw new BadRequestException('Chưa có mã OTP hợp lệ hoặc mã đã được sử dụng. Vui lòng yêu cầu mã mới.');
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      throw new BadRequestException('Mã OTP đã hết hạn (quá 5 phút). Vui lòng yêu cầu mã mới.');
    }

    if (entry.attempts >= this.maxAttempts) {
      this.store.delete(key);
      throw new BadRequestException('Bạn đã nhập sai OTP quá 5 lần. Vui lòng yêu cầu mã mới.');
    }

    const inputHash = Buffer.from(this.hashCode(inputOtp.trim()), 'hex');
    const storedHash = Buffer.from(entry.codeHash, 'hex');
    const isValid =
      inputHash.length === storedHash.length && crypto.timingSafeEqual(inputHash, storedHash);

    if (!isValid) {
      entry.attempts += 1;
      const remaining = this.maxAttempts - entry.attempts;
      if (remaining <= 0) {
        this.store.delete(key);
        throw new BadRequestException('Bạn đã nhập sai OTP quá 5 lần. Vui lòng yêu cầu mã mới.');
      }
      throw new BadRequestException(`Mã OTP không chính xác. Bạn còn ${remaining} lần thử.`);
    }

    // Xóa ngay sau khi xác thực thành công (dùng 1 lần)
    this.store.delete(key);
  }
}
