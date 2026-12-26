import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SendRegisterOtpDto } from './dto/send-register-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ProfileSwitchDto } from './dto/profile-switch.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('send-register-otp')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async sendRegisterOtp(@Body() sendRegisterOtpDto: SendRegisterOtpDto) {
    return this.authService.sendRegisterOtp(sendRegisterOtpDto);
  }

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('verify-otp')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtp(verifyOtpDto);
  }

  // Yêu cầu đặt lại mật khẩu (sinh OTP ngẫu nhiên 6 số, hiệu lực 5 phút)
  @Post('forgot-password')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  // Xác thực OTP + cập nhật mật khẩu mới
  @Post('reset-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  // Đổi mật khẩu khi đã đăng nhập
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUser('sub') userId: string,
    @Body() body: ChangePasswordDto,
  ) {
    return this.authService.changePassword(userId, body);
  }

  @Post('profile-switch')
  @UseGuards(JwtAuthGuard)
  async profileSwitch(
    @CurrentUser('sub') userId: string,
    @CurrentUser('role') currentRole: UserRole,
    @Body() profileSwitchDto: ProfileSwitchDto,
  ) {
    return this.authService.profileSwitch(userId, currentRole, profileSwitchDto);
  }
}
