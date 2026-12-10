import { Controller, Post, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { MatchingService } from './matching.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/tutor-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TutorRequestsController {
  constructor(private readonly matchingService: MatchingService) {}

  // 1. Phụ huynh: Tạo yêu cầu tìm gia sư
  @Post()
  @Roles(UserRole.PARENT)
  async create(
    @CurrentUser('profileId') parentId: string,
    @Body() dto: CreateRequestDto,
  ) {
    return this.matchingService.createRequest(parentId, dto);
  }

  // 2. Phụ huynh: Xem danh sách yêu cầu của mình
  @Get('my')
  @Roles(UserRole.PARENT)
  async getMyRequests(@CurrentUser('profileId') parentId: string) {
    return this.matchingService.findMyRequests(parentId);
  }

  // 3. Phụ huynh: Sửa yêu cầu (khi chưa ghép gia sư)
  @Put(':id')
  @Roles(UserRole.PARENT)
  async updateRequest(
    @CurrentUser('profileId') parentId: string,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.matchingService.updateRequest(parentId, id, dto);
  }

  // 4. Phụ huynh: Hủy yêu cầu
  @Post(':id/cancel')
  @Roles(UserRole.PARENT)
  async cancelRequest(
    @CurrentUser('profileId') parentId: string,
    @Param('id') id: string,
  ) {
    return this.matchingService.cancelRequest(parentId, id);
  }

  // 5. Phụ huynh: Duyệt đồng ý gia sư được ghép
  @Post(':id/approve-proposed-tutor')
  @Roles(UserRole.PARENT)
  async approveProposedTutor(
    @CurrentUser('profileId') parentId: string,
    @Param('id') id: string,
  ) {
    return this.matchingService.approveProposedTutor(parentId, id);
  }

  // 6. Phụ huynh: Từ chối gia sư được ghép kèm lý do -> Admin ghép lại
  @Post(':id/reject-proposed-tutor')
  @Roles(UserRole.PARENT)
  async rejectProposedTutor(
    @CurrentUser('profileId') parentId: string,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.matchingService.rejectProposedTutor(parentId, id, reason);
  }

  // 7. Phụ huynh: Đề xuất lịch dạy thử
  @Post(':id/propose-trial-schedule')
  @Roles(UserRole.PARENT)
  async proposeTrialSchedule(
    @CurrentUser('profileId') parentId: string,
    @Param('id') id: string,
    @Body('trialSchedule') trialSchedule: string,
    @Body('trialDate') trialDate?: string,
  ) {
    return this.matchingService.proposeTrialSchedule(parentId, id, trialSchedule, trialDate);
  }

  // 8. Phụ huynh: Đánh giá buổi dạy thử (Đạt -> chốt lịch chính thức, Không đạt -> Admin xét)
  @Post(':id/evaluate-trial')
  @Roles(UserRole.PARENT)
  async evaluateTrial(
    @CurrentUser('profileId') parentId: string,
    @Param('id') id: string,
    @Body()
    body: {
      passed: boolean;
      comment?: string;
      finalSessionsPerWeek?: number;
      schedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>;
      startDate?: string;
    },
  ) {
    return this.matchingService.evaluateTrialClient(parentId, id, body);
  }

  // --- PHÍA GIA SƯ (TUTOR) ---

  // 9. Gia sư: Xem các yêu cầu được trung tâm phân công / đề xuất
  @Get('assigned')
  @Roles(UserRole.TUTOR)
  async getAssignedRequests(@CurrentUser('profileId') tutorId: string) {
    return this.matchingService.getAssignedRequestsForTutor(tutorId);
  }

  // 10. Gia sư: Nhận lớp & nộp cọc
  @Post(':id/accept-deposit')
  @Roles(UserRole.TUTOR)
  async acceptAndDeposit(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') id: string,
  ) {
    return this.matchingService.tutorAcceptAndDeposit(tutorId, id);
  }

  // 11. Gia sư: Từ chối nhận lớp
  @Post(':id/reject-assignment')
  @Roles(UserRole.TUTOR)
  async rejectAssignment(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.matchingService.tutorRejectAssignment(tutorId, id, reason);
  }

  // 12. Gia sư: Phản hồi lịch dạy thử (Đồng ý hoặc đề xuất lại)
  @Post(':id/respond-trial-schedule')
  @Roles(UserRole.TUTOR)
  async respondTrialSchedule(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') id: string,
    @Body() body: { agree: boolean; counterSchedule?: string },
  ) {
    return this.matchingService.tutorRespondTrialSchedule(tutorId, id, body);
  }

  // 13. Gia sư: Xác nhận hoàn thành buổi dạy thử
  @Post(':id/complete-trial')
  @Roles(UserRole.TUTOR)
  async completeTrial(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') id: string,
  ) {
    return this.matchingService.tutorCompleteTrial(tutorId, id);
  }

  // 14. Gia sư: Đánh giá buổi dạy thử (nhận xét học sinh)
  @Post(':id/evaluate-trial-tutor')
  @Roles(UserRole.TUTOR)
  async evaluateTrialTutor(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') id: string,
    @Body('notes') notes: string,
  ) {
    return this.matchingService.tutorEvaluateTrial(tutorId, id, notes);
  }

  // 15. Lấy danh sách lớp tuyển công khai (dành cho Gia sư tham khảo)
  @Get()
  @Roles(UserRole.TUTOR, UserRole.ADMIN, UserRole.SALES)
  async getPublishedRequests(@CurrentUser('profileId') tutorId: string) {
    return this.matchingService.getPublishedRequestsForTutors(tutorId);
  }

  // 16. Gia sư nộp đơn ứng tuyển lớp dạy
  @Post(':id/apply')
  @Roles(UserRole.TUTOR)
  async applyRequest(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') id: string,
    @Body('coverLetter') coverLetter?: string,
  ) {
    return this.matchingService.applyForRequest(tutorId, id, coverLetter);
  }
}
