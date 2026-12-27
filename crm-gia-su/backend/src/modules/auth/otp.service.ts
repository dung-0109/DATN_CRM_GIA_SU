import { BadRequestException, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

export type OtpPurpose = 'RESET_PASSWORD' | 'REGISTER_EMAIL';

interface OtpEntry {
  codeHash: string;
  expiresAt: number;
  createdAt: number;
  attempts: number;
}

@Injectable()
export class OtpService {
  private readonly ttlMs = 5 * 60 * 1000; // 5 phút
  private readonly resendCooldownMs = 60 * 1000; // 60 giây giữa các lần gửi lại
  private readonly maxAttempts = 5;
  private readonly store = new Map<string, OtpEntry>();

  private buildKey(identifier: string, purpose: OtpPurpose): string {
    return `${purpose}:${identifier.trim().toLowerCase()}`;
  }

  private hashCode(code: string): string {
    return crypto.createHash('sha256').update(code).digest('hex');
  }

  getCooldownRemainingSeconds(identifier: string, purpose: OtpPurpose): number {
    const key = this.buildKey(identifier, purpose);
    const entry = this.store.get(key);
    if (!entry) return 0;
    const elapsed = Date.now() - entry.createdAt;
    if (elapsed >= this.resendCooldownMs) return 0;
    return Math.ceil((this.resendCooldownMs - elapsed) / 1000);
  }

  private pruneExpired(now: number) {
    if (this.store.size <= 100) return;
    for (const [k, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(k);
      }
    }
  }

  generateOtp(identifier: string, purpose: OtpPurpose): string {
    const code = crypto.randomInt(100000, 1000000).toString();
    const key = this.buildKey(identifier, purpose);
    const now = Date.now();
    this.pruneExpired(now);
    this.store.set(key, {
      codeHash: this.hashCode(code),
      expiresAt: now + this.ttlMs,
      createdAt: now,
      attempts: 0,
    });
    return code;
  }

  verifyAndConsumeOtp(identifier: string, purpose: OtpPurpose, inputOtp: string): void {
    const key = this.buildKey(identifier, purpose);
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
