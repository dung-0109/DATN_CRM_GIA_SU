import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { UserRole } from '@prisma/client';
import { RegisterDto } from './dto/register.dto';
import { OtpService } from './otp.service';
import { AuthService } from './auth.service';
import * as bcrypt from 'bcrypt';

describe('Day 1 Auth Security Checks', () => {
  describe('TC-01: Chặn leo thang đặc quyền khi đăng ký', () => {
    it('từ chối RegisterDto khi role là ADMIN', async () => {
      const dto = plainToInstance(RegisterDto, {
        email: 'attacker@example.com',
        phone: '0912345678',
        password: 'password123',
        fullName: 'Attacker',
        role: UserRole.ADMIN,
        otp: '123456',
      });
      const errors = await validate(dto);
      expect(errors.some((e) => e.property === 'role')).toBe(true);
    });

    it('chấp nhận RegisterDto khi role là PARENT hoặc TUTOR', async () => {
      for (const role of [UserRole.PARENT, UserRole.TUTOR]) {
        const dto = plainToInstance(RegisterDto, {
          email: 'user@example.com',
          phone: '0912345678',
          password: 'password123',
          fullName: 'Valid User',
          role,
          otp: '123456',
        });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('AuthService.register chặn phòng thủ nếu gọi thẳng với role ADMIN', async () => {
      const prismaMock: any = { user: { findUnique: jest.fn() } };
      const service = new AuthService(prismaMock, {} as any, new OtpService());

      await expect(
        service.register({
          email: 'attacker@example.com',
          phone: '0912345678',
          password: 'password123',
          fullName: 'Attacker',
          role: UserRole.ADMIN,
          otp: '123456',
        }),
      ).rejects.toThrow('Chỉ được phép đăng ký tài khoản Phụ huynh hoặc Gia sư');
    });
  });

  describe('TC-02: Bảo mật OTP (ngẫu nhiên, hết hạn, giới hạn lần thử, dùng 1 lần)', () => {
    it('từ chối mã OTP cứng 123456 nếu không khớp mã sinh ra', () => {
      const otpService = new OtpService();
      const generated = otpService.generateOtp('0912345678', 'RESET_PASSWORD');
      expect(generated).toMatch(/^\d{6}$/);

      if (generated !== '123456') {
        expect(() =>
          otpService.verifyAndConsumeOtp('0912345678', 'RESET_PASSWORD', '123456'),
        ).toThrow();
      }
    });

    it('không cho phép dùng lại OTP đã xác thực thành công', () => {
      const otpService = new OtpService();
      const code = otpService.generateOtp('0987654321', 'RESET_PASSWORD');

      expect(() =>
        otpService.verifyAndConsumeOtp('0987654321', 'RESET_PASSWORD', code),
      ).not.toThrow();
      expect(() =>
        otpService.verifyAndConsumeOtp('0987654321', 'RESET_PASSWORD', code),
      ).toThrow();
    });

    it('khóa OTP sau 5 lần nhập sai liên tiếp', () => {
      const otpService = new OtpService();
      const code = otpService.generateOtp('0900000000', 'RESET_PASSWORD');
      const wrong = code === '000000' ? '999999' : '000000';

      for (let i = 0; i < 5; i++) {
        expect(() =>
          otpService.verifyAndConsumeOtp('0900000000', 'RESET_PASSWORD', wrong),
        ).toThrow();
      }

      // Lần thứ 6 dù nhập đúng mã cũng phải bị từ chối
      expect(() =>
        otpService.verifyAndConsumeOtp('0900000000', 'RESET_PASSWORD', code),
      ).toThrow();
    });

    it('từ chối OTP khi chưa yêu cầu mã trước đó', () => {
      const otpService = new OtpService();
      expect(() =>
        otpService.verifyAndConsumeOtp('0123456789', 'RESET_PASSWORD', '123456'),
      ).toThrow();
    });

    it('từ chối OTP khi đã quá hạn 5 phút', () => {
      jest.useFakeTimers();
      try {
        const otpService = new OtpService();
        const code = otpService.generateOtp('0911111111', 'RESET_PASSWORD');
        jest.advanceTimersByTime(5 * 60 * 1000 + 1);
        expect(() =>
          otpService.verifyAndConsumeOtp('0911111111', 'RESET_PASSWORD', code),
        ).toThrow(/hết hạn/);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('AuthService.login', () => {
    it('cập nhật lastLoginAt và chỉ trả profile PARENT (không tạo sub-profile STUDENT)', async () => {
      const hash = await bcrypt.hash('secret123', 4);
      const prismaMock: any = {
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'u1',
            phone: '0912345678',
            email: 'p@example.com',
            passwordHash: hash,
            role: UserRole.PARENT,
            isActive: true,
            parentProfile: { id: 'u1', fullName: 'Phụ huynh A' },
            tutorProfile: null,
            staffProfile: null,
          }),
          update: jest.fn().mockResolvedValue({}),
        },
        student: {
          findMany: jest.fn().mockResolvedValue([{ id: 's1', fullName: 'Bé B' }]),
        },
      };
      const jwtMock: any = { signAsync: jest.fn().mockResolvedValue('jwt-token') };
      const service = new AuthService(prismaMock, jwtMock, new OtpService());

      const res = await service.login({ identifier: '0912345678', password: 'secret123' });

      expect(res.accessToken).toBe('jwt-token');
      expect(prismaMock.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'u1' },
          data: expect.objectContaining({ lastLoginAt: expect.any(Date) }),
        }),
      );
      expect(prismaMock.student.findMany).not.toHaveBeenCalled();
      expect(res.profiles).toEqual([
        { id: 'u1', name: 'Phụ huynh A (Phụ huynh)', type: UserRole.PARENT },
      ]);
    });
  });
});
