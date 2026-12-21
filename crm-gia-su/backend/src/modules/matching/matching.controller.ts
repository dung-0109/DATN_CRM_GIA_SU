import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MatchingService } from './matching.service';
import { ProposeTutorDto, VerdictTrialDto } from './dto/matching-actions.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/matching')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MatchingController {
  constructor(private readonly matchingService: MatchingService) {}

  // 1. Admin: Xem toàn bộ danh sách yêu cầu và tiến trình
  @Get('requests')
  @Roles(UserRole.ADMIN)
  async getAllRequests(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.matchingService.findAllRequests({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  // 2. Admin: Gợi ý gia sư phù hợp
  @Get('requests/:id/suggest')
  @Roles(UserRole.ADMIN)
  async suggestTutors(@Param('id') id: string) {
    return this.matchingService.suggestTutors(id);
  }

  // 3. Admin: Gán / Đề xuất gia sư cho yêu cầu
  @Post('requests/:id/propose')
  @Roles(UserRole.ADMIN)
  async proposeTutor(
    @Param('id') requestId: string,
    @Body() body: ProposeTutorDto,
  ) {
    return this.matchingService.proposeTutor(requestId, body.tutorId);
  }

  // 4. Admin: Phân xử kết quả dạy thử (Khi thử không đạt)
  @Post('requests/:id/verdict-trial')
  @Roles(UserRole.ADMIN)
  async verdictTrial(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') requestId: string,
    @Body() body: VerdictTrialDto,
  ) {
    return this.matchingService.adminVerdictTrial(requestId, body, adminUserId);
  }

  // 5. Admin: Ghép lại gia sư khác cho yêu cầu
  @Post('requests/:id/rematch')
  @Roles(UserRole.ADMIN)
  async rematchRequest(@Param('id') requestId: string) {
    return this.matchingService.rematchRequest(requestId);
  }
}
