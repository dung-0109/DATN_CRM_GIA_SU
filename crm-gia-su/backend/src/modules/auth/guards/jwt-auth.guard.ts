import { CanActivate, ExecutionContext, Injectable, Optional, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { PrismaService } from '../../../prisma.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    @Optional() private prisma?: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException('Không tìm thấy token xác thực hoặc sai định dạng Bearer');
    }
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret || secret.trim().length < 16) {
      throw new UnauthorizedException('Cấu hình xác thực máy chủ không hợp lệ');
    }
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(token, { secret });
    } catch {
      throw new UnauthorizedException('Token xác thực không hợp lệ hoặc đã hết hạn');
    }

    if (this.prisma && payload?.sub) {
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { isActive: true, deletedAt: true },
      });
      if (!user || user.deletedAt || !user.isActive) {
        throw new UnauthorizedException('Tài khoản đã bị khóa hoặc không còn tồn tại');
      }
    }

    request['user'] = payload; // Chứa { sub: userId, role: UserRole, profileId: string, profileType: UserRole }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
