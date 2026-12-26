import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from '../../prisma.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { OtpService } from './otp.service';
import { MailService } from './mail.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      global: true, // Cho phép dùng JwtService ở các module khác mà không cần import lại
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret || secret.trim().length < 16) {
          throw new Error(
            'JWT_SECRET chưa được cấu hình hoặc quá ngắn (tối thiểu 16 ký tự). Vui lòng kiểm tra file .env.',
          );
        }
        return {
          secret,
          signOptions: { expiresIn: '7d' },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, OtpService, MailService, PrismaService, JwtAuthGuard, RolesGuard],
  exports: [AuthService, OtpService, MailService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
