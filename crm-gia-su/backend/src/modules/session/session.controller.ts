import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SessionService } from './session.service';
import {
  ConfirmSessionDto,
  DisputeSessionDto,
  RecordAttendanceDto,
  ResolveDisputeSessionDto,
} from './dto/session-actions.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Get()
  async getSessions(
    @Query('classId') classId: string,
    @CurrentUser() user: any,
  ) {
    return this.sessionService.getSessionsByClass(classId, user);
  }

  // API Điểm danh buổi học (Gia sư)
  @Post('attendance')
  @Roles(UserRole.TUTOR)
  async recordAttendance(
    @CurrentUser('profileId') tutorId: string,
    @Body() dto: RecordAttendanceDto,
  ) {
    return this.sessionService.recordAttendance(tutorId, dto);
  }

  // API Xác nhận buổi học & Đánh giá (Phụ huynh)
  @Post(':id/confirm')
  @Roles(UserRole.PARENT)
  async confirmSession(
    @CurrentUser('profileId') parentId: string,
    @Param('id') sessionId: string,
    @Body() dto: ConfirmSessionDto,
  ) {
    return this.sessionService.parentConfirmSession(parentId, sessionId, dto);
  }

  // API Khiếu nại buổi học (Phụ huynh)
  @Post(':id/dispute')
  @Roles(UserRole.PARENT)
  async disputeSession(
    @CurrentUser('profileId') parentId: string,
    @Param('id') sessionId: string,
    @Body() dto: DisputeSessionDto,
  ) {
    return this.sessionService.parentDisputeSession(parentId, sessionId, dto);
  }

  // Lấy danh sách khiếu nại (Học vụ, Admin)
  @Get('disputes')
  @Roles(UserRole.ADMIN)
  async getDisputes() {
    return this.sessionService.getDisputes();
  }

  // Giải quyết khiếu nại
  @Post('disputes/:id/resolve')
  @Roles(UserRole.ADMIN)
  async resolveDispute(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') sessionId: string,
    @Body() body: ResolveDisputeSessionDto,
  ) {
    return this.sessionService.resolveDispute(sessionId, body.outcome, body.note || '', adminUserId);
  }

  // Quét tự động duyệt các buổi học
  @Post('trigger-auto-confirm')
  @Roles(UserRole.ADMIN)
  async triggerAutoConfirm() {
    return this.sessionService.triggerAutoConfirm();
  }
}
