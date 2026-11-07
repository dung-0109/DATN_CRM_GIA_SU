import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { MatchingService } from './matching.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/matching')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MatchingController {
  constructor(private readonly matchingService: MatchingService) {}

  // 1. Admin: Xem toàn bộ danh sách yêu cầu và tiến trình
  @Get('requests')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async getAllRequests() {
    return this.matchingService.findAllRequests();
  }

  // 2. Admin: Gợi ý gia sư phù hợp
  @Get('requests/:id/suggest')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async suggestTutors(@Param('id') id: string) {
    return this.matchingService.suggestTutors(id);
  }

  // 3. Admin: Gán / Đề xuất gia sư cho yêu cầu
  @Post('requests/:id/propose')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async proposeTutor(
    @Param('id') requestId: string,
    @Body('tutorId') tutorId: string,
  ) {
    return this.matchingService.proposeTutor(requestId, tutorId);
  }

  // 4. Admin: Phân xử kết quả dạy thử (Khi thử không đạt)
  @Post('requests/:id/verdict-trial')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC)
  async verdictTrial(
    @Param('id') requestId: string,
    @Body() body: { verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT'; note?: string },
  ) {
    return this.matchingService.adminVerdictTrial(requestId, body);
  }

  // 5. Admin: Ghép lại gia sư khác cho yêu cầu
  @Post('requests/:id/rematch')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async rematchRequest(@Param('id') requestId: string) {
    return this.matchingService.rematchRequest(requestId);
  }
}
