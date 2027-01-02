import { Injectable, BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ProfileSwitchDto } from './dto/profile-switch.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserRole } from '@prisma/client';
import { OtpService } from './otp.service';
import { MailService } from './mail.service';
import { SendRegisterOtpDto } from './dto/send-register-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private otpService: OtpService,
    private mailService?: MailService,
  ) {}

  private normalizeVnPhone(raw: string): string {
    const trimmed = String(raw || '').trim();
    const digits = trimmed.replace(/\D/g, '');
    if (digits.startsWith('84') && digits.length === 11) {
      return `0${digits.slice(2)}`;
    }
    if (/^0\d{9}$/.test(digits)) {
      return digits;
    }
    return trimmed;
  }

  async login(loginDto: LoginDto) {
    const rawIdentifier = (loginDto.identifier || loginDto.phone || '').trim();
    if (!rawIdentifier) {
      throw new BadRequestException('Vui lòng nhập Email hoặc Số điện thoại');
    }

    const isEmail = rawIdentifier.includes('@');
    const normalizedPhone = isEmail ? rawIdentifier : this.normalizeVnPhone(rawIdentifier);
    const user = await this.prisma.user.findUnique({
      where: isEmail
        ? { email: rawIdentifier.toLowerCase() }
        : { phone: normalizedPhone },
      include: {
        parentProfile: true,
        tutorProfile: true,
      },
    });

    if (!user || user.deletedAt) {
      throw new UnauthorizedException('Email/Số điện thoại hoặc mật khẩu không chính xác');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email/Số điện thoại hoặc mật khẩu không chính xác');
    }

    // Tách biệt cổng đăng nhập: chặn ADMIN ở /login (dùng chung thông báo tránh dò tài khoản)
    if (loginDto.portal === 'USER' && user.role === UserRole.ADMIN) {
      throw new UnauthorizedException('Email/Số điện thoại hoặc mật khẩu không chính xác');
    }
    if (loginDto.portal === 'ADMIN' && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Tài khoản này không có quyền truy cập trang Quản trị.');
    }

    if (!user.isActive) {
      const msg = user.lockReason
        ? `Tài khoản của bạn đã bị khóa. Lý do: ${user.lockReason}`
        : 'Tài khoản chưa được kích hoạt hoặc đã bị khóa';
      throw new BadRequestException(msg);
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Lấy các profile khả dụng để hiển thị ở frontend
    const profiles = await this.buildProfilesPayload(user);

    // Tạo token kèm profileId mặc định theo vai trò để có thể truy cập ngay các cổng
    const defaultProfileId = user.tutorProfile?.id || user.parentProfile?.id || user.id;
    const payload = { 
      sub: user.id, 
      role: user.role, 
      profileId: defaultProfileId, 
      profileType: user.role 
    };
    const token = await this.jwtService.signAsync(payload);

    return {
      message: 'Đăng nhập thành công',
      accessToken: token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
      profiles,
    };
  }

  // Xây danh sách profile khả dụng của tài khoản (dùng cho login)
  private async buildProfilesPayload(user: any) {
    const profiles: any[] = [];

    if (user.role === UserRole.PARENT && user.parentProfile) {
      profiles.push({
        id: user.parentProfile.id,
        name: user.parentProfile.fullName + ' (Phụ huynh)',
        type: UserRole.PARENT,
      });
    } else if (user.role === UserRole.TUTOR && user.tutorProfile) {
      profiles.push({
        id: user.tutorProfile.id,
        name: user.tutorProfile.fullName + ' (Gia sư)',
        type: UserRole.TUTOR,
      });
    } else if (user.role === UserRole.ADMIN) {
      profiles.push({
        id: user.id,
        name: user.fullName || 'Quản trị viên',
        type: user.role,
      });
    }

    return profiles;
  }

  async sendRegisterOtp(dto: SendRegisterOtpDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingEmail) {
      throw new BadRequestException('Email này đã được đăng ký trong hệ thống');
    }

    if (dto.phone) {
      const normalizedPhone = this.normalizeVnPhone(dto.phone);
      const existingPhone = await this.prisma.user.findUnique({
        where: { phone: normalizedPhone },
      });
      if (existingPhone) {
        throw new BadRequestException('Số điện thoại này đã được đăng ký trong hệ thống');
      }
    }

    const cooldown = this.otpService.getCooldownRemainingSeconds(normalizedEmail, 'REGISTER_EMAIL');
    if (cooldown > 0) {
      throw new BadRequestException(
        `Vui lòng chờ ${cooldown} giây trước khi yêu cầu gửi lại mã OTP.`,
      );
    }

    const otp = this.otpService.generateOtp(normalizedEmail, 'REGISTER_EMAIL');
    const mailResult = this.mailService
      ? await this.mailService.sendRegisterOtpEmail({
          to: normalizedEmail,
          otp,
          fullName: dto.fullName,
        })
      : { delivered: false };

    return {
      message: mailResult.delivered
        ? `Đã gửi mã xác thực OTP gồm 6 chữ số tới email ${normalizedEmail}. Vui lòng kiểm tra hộp thư (kể cả mục Spam/Quảng cáo).`
        : `Hệ thống chưa cấu hình SMTP Gmail nên chưa gửi được email thật tới ${normalizedEmail}. Vui lòng cấu hình SMTP_USER và SMTP_PASS trong file .env (hoặc xem mã OTP test tại terminal Backend).`,
      email: normalizedEmail,
      emailSent: mailResult.delivered,
      expiresInSeconds: 300,
      resendAfterSeconds: 60,
    };
  }

  async register(registerDto: RegisterDto) {
    if (registerDto.role !== UserRole.PARENT && registerDto.role !== UserRole.TUTOR) {
      throw new BadRequestException('Chỉ được phép đăng ký tài khoản Phụ huynh hoặc Gia sư');
    }

    const normalizedPhone = this.normalizeVnPhone(registerDto.phone);
    const existingUser = await this.prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });

    if (existingUser) {
      throw new BadRequestException('Số điện thoại này đã được đăng ký');
    }

    const normalizedEmail = registerDto.email.trim().toLowerCase();
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingEmail) {
      throw new BadRequestException('Email này đã được đăng ký');
    }

    // Xác thực mã OTP 6 số đã gửi về Email trước khi tạo tài khoản
    this.otpService.verifyAndConsumeOtp(normalizedEmail, 'REGISTER_EMAIL', registerDto.otp);

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: normalizedEmail,
          phone: normalizedPhone,
          fullName: registerDto.fullName.trim(),
          passwordHash: hashedPassword,
          role: registerDto.role,
          isActive: true,
        },
      });

      // Tự động tạo Profile tương ứng với Role ngay khi đăng ký (atomic trong cùng transaction)
      if (registerDto.role === UserRole.PARENT) {
        await tx.parent.create({
          data: {
            id: createdUser.id,
            fullName: registerDto.fullName.trim() || 'Phụ huynh chưa đặt tên',
            address: 'Chưa cập nhật',
            district: 'Chưa cập nhật',
            province: 'Chưa cập nhật',
          },
        });
      } else if (registerDto.role === UserRole.TUTOR) {
        const placeholderHash = 'PENDING_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24);
        await tx.tutor.create({
          data: {
            id: createdUser.id,
            fullName: registerDto.fullName.trim() || 'Gia sư chưa đặt tên',
            gender: 'Chưa rõ',
            dateOfBirth: new Date('2000-01-01'),
            identityNumber: 'Chưa cập nhật',
            identityNumberHash: placeholderHash,
            occupation: 'Chưa cập nhật',
            qualification: 'Chưa cập nhật',
            status: 'PENDING_REVIEW',
          },
        });
      }
      return createdUser;
    });

    return {
      message: 'Đăng ký thành công. Tài khoản của bạn đã sẵn sàng để đăng nhập.',
      phone: user.phone,
    };
  }

  // Yêu cầu đặt lại mật khẩu - gửi OTP 6 số qua Email (giống luồng đăng ký, tuyệt đối không trả devOtp ra HTTP)
  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const rawIdentifier = String(
      forgotPasswordDto.identifier || forgotPasswordDto.email || forgotPasswordDto.phone || '',
    ).trim();
    if (!rawIdentifier) {
      throw new BadRequestException('Vui lòng nhập Email hoặc Số điện thoại đã đăng ký');
    }

    const isEmail = rawIdentifier.includes('@');
    const normalizedPhone = isEmail ? rawIdentifier : this.normalizeVnPhone(rawIdentifier);

    const user = await this.prisma.user.findUnique({
      where: isEmail
        ? { email: rawIdentifier.toLowerCase() }
        : { phone: normalizedPhone },
    });

    const neutralResponse = {
      message:
        'Nếu tài khoản tồn tại, đang hoạt động và đã liên kết Email, mã xác thực OTP 6 chữ số đã được gửi về hộp thư (hiệu lực 5 phút).',
      expiresInSeconds: 300,
      resendAfterSeconds: 60,
    };

    if (!user || user.deletedAt || !user.isActive || !user.email) {
      return neutralResponse;
    }

    const otpKey = user.email.trim().toLowerCase();
    const cooldown = this.otpService.getCooldownRemainingSeconds(otpKey, 'RESET_PASSWORD');
    if (cooldown > 0) {
      throw new BadRequestException(
        `Vui lòng chờ ${cooldown} giây trước khi yêu cầu gửi lại mã OTP.`,
      );
    }

    const otp = this.otpService.generateOtp(otpKey, 'RESET_PASSWORD');
    if (this.mailService) {
      await this.mailService.sendResetPasswordOtpEmail({
        to: otpKey,
        otp,
        fullName: user.fullName || undefined,
      });
    }

    return neutralResponse;
  }

  // Xác thực OTP (đã gửi qua Email) và cập nhật mật khẩu mới
  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const rawIdentifier = String(
      resetPasswordDto.identifier || resetPasswordDto.email || resetPasswordDto.phone || '',
    ).trim();
    if (!rawIdentifier) {
      throw new BadRequestException('Thông tin đặt lại mật khẩu không hợp lệ');
    }
    if (!resetPasswordDto.newPassword || resetPasswordDto.newPassword.trim().length < 6) {
      throw new BadRequestException('Mật khẩu mới phải dài tối thiểu 6 ký tự và không chỉ chứa khoảng trắng');
    }

    const isEmail = rawIdentifier.includes('@');
    const normalizedPhone = isEmail ? rawIdentifier : this.normalizeVnPhone(rawIdentifier);

    const user = await this.prisma.user.findUnique({
      where: isEmail
        ? { email: rawIdentifier.toLowerCase() }
        : { phone: normalizedPhone },
    });

    if (!user || user.deletedAt || !user.isActive || !user.email) {
      throw new BadRequestException('Thông tin đặt lại mật khẩu không hợp lệ');
    }

    const otpKey = user.email.trim().toLowerCase();
    this.otpService.verifyAndConsumeOtp(otpKey, 'RESET_PASSWORD', resetPasswordDto.otp);

    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashedPassword },
    });

    return {
      message: 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.',
    };
  }

  async changePassword(userId: string, body: { currentPassword: string; newPassword: string }) {
    if (!body?.currentPassword || !body?.newPassword) {
      throw new BadRequestException('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới');
    }
    if (body.newPassword.trim().length < 6) {
      throw new BadRequestException('Mật khẩu mới phải có ít nhất 6 ký tự và không chỉ chứa khoảng trắng');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt || !user.isActive) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
    }
    const isMatch = await bcrypt.compare(body.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu hiện tại không chính xác');
    }
    const hashedPassword = await bcrypt.hash(body.newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: hashedPassword },
    });
    return { message: 'Đổi mật khẩu thành công!' };
  }

  async profileSwitch(userId: string, currentRole: UserRole, dto: ProfileSwitchDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.deletedAt || !user.isActive) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
    }

    // 1. Chuyển đổi sang Profile PHỤ HUYNH
    if (dto.profileType === UserRole.PARENT) {
      if (user.role !== UserRole.PARENT) {
        throw new ForbiddenException('Tài khoản này không sở hữu profile Phụ huynh');
      }

      const parent = await this.prisma.parent.findUnique({
        where: { id: dto.profileId },
      });

      if (!parent || parent.id !== userId) {
        throw new ForbiddenException('Profile Phụ huynh không hợp lệ hoặc không thuộc về bạn');
      }

      // Tạo JWT chứa profile_type = PARENT
      const payload = {
        sub: user.id,
        role: user.role,
        profileId: parent.id,
        profileType: UserRole.PARENT,
      };

      const token = await this.jwtService.signAsync(payload);
      return {
        message: 'Chuyển sang profile Phụ huynh thành công',
        accessToken: token,
        profile: {
          id: parent.id,
          name: parent.fullName,
          type: UserRole.PARENT,
        },
      };
    }

    // 2. Chuyển đổi sang Profile GIA SƯ
    if (dto.profileType === UserRole.TUTOR) {
      if (user.role !== UserRole.TUTOR) {
        throw new ForbiddenException('Tài khoản này không sở hữu profile Gia sư');
      }

      const tutor = await this.prisma.tutor.findUnique({
        where: { id: dto.profileId },
      });

      if (!tutor || tutor.id !== userId) {
        throw new ForbiddenException('Profile Gia sư không hợp lệ hoặc không thuộc về bạn');
      }

      const payload = {
        sub: user.id,
        role: user.role,
        profileId: tutor.id,
        profileType: UserRole.TUTOR,
      };

      const token = await this.jwtService.signAsync(payload);
      return {
        message: 'Chuyển sang profile Gia sư thành công',
        accessToken: token,
        profile: {
          id: tutor.id,
          name: tutor.fullName,
          type: UserRole.TUTOR,
        },
      };
    }

    // 3. Chuyển đổi sang vai trò ADMIN
    if (dto.profileType === UserRole.ADMIN) {
      if (user.role !== UserRole.ADMIN) {
        throw new ForbiddenException('Tài khoản này không có quyền truy cập vai trò Quản trị viên');
      }

      if (dto.profileId !== userId) {
        throw new ForbiddenException('Profile Quản trị viên không hợp lệ hoặc không thuộc về bạn');
      }

      const payload = {
        sub: user.id,
        role: user.role,
        profileId: user.id,
        profileType: dto.profileType,
      };

      const token = await this.jwtService.signAsync(payload);
      return {
        message: `Chuyển sang vai trò ${dto.profileType} thành công`,
        accessToken: token,
        profile: {
          id: user.id,
          name: user.fullName || 'Quản trị viên',
          type: dto.profileType,
        },
      };
    }

    throw new BadRequestException('Loại profile chuyển đổi không được hỗ trợ');
  }
}
