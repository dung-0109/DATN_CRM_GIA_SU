import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { FinanceService } from './finance.service';
import {
  CloseClassDto,
  DisputeRefundSlipDto,
  RequestCloseClassDto,
  ResolveRefundDisputeDto,
  ResolveWarrantyDto,
  TransferRefundSlipDto,
  TutorConfirmCloseDto,
  WarrantyClaimDto,
} from './dto/finance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/finance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  // 1. Bảng đối soát số buổi học & học phí tháng theo lớp (2 bên tự thanh toán trực tiếp)
  @Get('classes/:classId/monthly-statement')
  @Roles(UserRole.ADMIN, UserRole.PARENT, UserRole.TUTOR)
  async getClassMonthlyStatement(
    @Param('classId') classId: string,
    @Query('month') month: string | undefined,
    @Query('year') year: string | undefined,
    @CurrentUser() user: any,
  ) {
    return this.financeService.getClassMonthlyStatement(
      classId,
      user,
      month ? Number(month) : undefined,
      year ? Number(year) : undefined,
    );
  }

  // 2. Gia sư: Tổng hợp đối soát số buổi & học phí tháng của tất cả lớp dạy
  @Get('tutor/monthly-summary')
  @Roles(UserRole.TUTOR)
  async getTutorMonthlySummary(
    @CurrentUser('profileId') tutorId: string,
    @Query('month') month: string | undefined,
    @Query('year') year: string | undefined,
  ) {
    return this.financeService.getMonthlySummaryByRole(
      'TUTOR',
      tutorId,
      month ? Number(month) : undefined,
      year ? Number(year) : undefined,
    );
  }

  // 3. Phụ huynh: Tổng hợp đối soát số buổi & học phí tháng của các lớp của con
  @Get('parent/monthly-summary')
  @Roles(UserRole.PARENT)
  async getParentMonthlySummary(
    @CurrentUser('profileId') parentId: string,
    @Query('month') month: string | undefined,
    @Query('year') year: string | undefined,
  ) {
    return this.financeService.getMonthlySummaryByRole(
      'PARENT',
      parentId,
      month ? Number(month) : undefined,
      year ? Number(year) : undefined,
    );
  }

  // 4. Phụ huynh Kích hoạt Bảo hành Đổi gia sư 30 ngày
  @Post('class/:classId/warranty-claim')
  @Roles(UserRole.PARENT)
  async requestWarrantyClaim(
    @CurrentUser('profileId') parentId: string,
    @Param('classId') classId: string,
    @Body() dto: WarrantyClaimDto,
  ) {
    return this.financeService.requestWarrantyClaim(parentId, classId, dto);
  }

  // 4.1. CHỈ Phụ huynh gửi yêu cầu hủy lớp (chờ Gia sư xác nhận & Admin đối soát đóng lớp CLOSED)
  @Post('class/:classId/request-close')
  @Roles(UserRole.PARENT)
  async requestCloseClass(
    @CurrentUser('role') role: string,
    @CurrentUser('profileId') profileId: string,
    @Param('classId') classId: string,
    @Body() dto: RequestCloseClassDto,
  ) {
    return this.financeService.requestCloseClass(classId, { role, profileId }, dto);
  }

  // 4.1b. Phụ huynh tự rút lại yêu cầu hủy lớp (nếu bấm nhầm khi chờ duyệt)
  @Post('class/:classId/withdraw-close-request')
  @Roles(UserRole.PARENT)
  async withdrawCloseClassRequest(
    @CurrentUser('profileId') parentId: string,
    @Param('classId') classId: string,
  ) {
    return this.financeService.withdrawCloseClassRequest(classId, parentId);
  }

  // 4.1c. Gia sư xác nhận (đồng ý hoặc phản đối) yêu cầu hủy lớp từ Phụ huynh
  @Post('class/:classId/tutor-confirm-close')
  @Roles(UserRole.TUTOR)
  async tutorConfirmCloseClass(
    @CurrentUser('profileId') tutorId: string,
    @Param('classId') classId: string,
    @Body() dto: TutorConfirmCloseDto,
  ) {
    return this.financeService.tutorConfirmCloseClass(classId, tutorId, dto);
  }

  // 4.1d. Lấy trạng thái yêu cầu hủy lớp & tóm tắt đối soát buổi học
  @Get('class/:classId/close-request-status')
  @Roles(UserRole.PARENT, UserRole.TUTOR, UserRole.ADMIN)
  async getCloseRequestStatus(
    @CurrentUser('role') role: string,
    @CurrentUser('profileId') profileId: string,
    @Param('classId') classId: string,
  ) {
    return this.financeService.getCloseRequestStatus(classId, { role, profileId });
  }

  // 4.2. Admin chủ động đóng / kết thúc lớp học (CLOSED) — kèm tùy chọn đối soát Karma & Hoàn cọc
  @Post('class/:classId/close')
  @Roles(UserRole.ADMIN)
  async closeClassByAdmin(
    @CurrentUser('sub') adminUserId: string,
    @Param('classId') classId: string,
    @Body() dto: CloseClassDto,
  ) {
    return this.financeService.closeClassByAdmin(classId, dto.reason, adminUserId, {
      faultType: dto.faultType,
      karmaPenalty: dto.karmaPenalty,
      createRefundSlip: dto.createRefundSlip,
      refundAmount: dto.refundAmount,
    });
  }

  // 5. Admin CRM Lấy danh sách yêu cầu bảo hành đổi gia sư / kết thúc lớp
  @Get('warranty-requests')
  @Roles(UserRole.ADMIN)
  async getWarrantyRequests() {
    return this.financeService.getWarrantyRequests();
  }

  // 6. Admin CRM Xử lý yêu cầu bảo hành đổi gia sư
  @Post('class/:classId/resolve-warranty')
  @Roles(UserRole.ADMIN)
  async resolveWarrantyRequest(
    @CurrentUser('sub') adminUserId: string,
    @Param('classId') classId: string,
    @Body() dto: ResolveWarrantyDto,
  ) {
    return this.financeService.resolveWarrantyRequest(classId, dto, adminUserId);
  }

  // 7. Admin xem lịch sử giao dịch cọc của lớp
  @Get('class/:classId/transactions')
  @Roles(UserRole.ADMIN)
  async getClassTransactions(@Param('classId') classId: string) {
    return this.financeService.getClassTransactions(classId);
  }

  // 8. Gia sư xem lịch sử giao dịch của mình
  @Get('tutor/transactions')
  @Roles(UserRole.TUTOR)
  async getTutorTransactions(@CurrentUser('profileId') tutorId: string) {
    return this.financeService.getTutorTransactions(tutorId);
  }

  // --- CÁC ENDPOINT QUẢN LÝ TIỀN CỌC & HOÀN CỌC CHUẨN HÓA ---

  // Admin xem toàn bộ danh sách phiếu hoàn cọc
  @Get('refund-slips')
  @Roles(UserRole.ADMIN)
  async getAllRefundSlips(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.financeService.getAllRefundSlips({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  // Gia sư xem danh sách phiếu hoàn cọc của mình
  @Get('refund-slips/my')
  @Roles(UserRole.TUTOR)
  async getTutorRefundSlips(@CurrentUser('profileId') tutorId: string) {
    return this.financeService.getTutorRefundSlips(tutorId);
  }

  // Gia sư xem các khoản cọc và trạng thái cọc
  @Get('tutor-deposits')
  @Roles(UserRole.TUTOR)
  async getTutorEscrowDeposits(@CurrentUser('profileId') tutorId: string) {
    return this.financeService.getTutorEscrowDeposits(tutorId);
  }

  // Admin xác nhận đã chuyển tiền hoàn
  @Post('refund-slips/:id/transfer')
  @Roles(UserRole.ADMIN)
  async adminConfirmTransfer(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') slipId: string,
    @Body() body: TransferRefundSlipDto,
  ) {
    return this.financeService.adminConfirmTransfer(slipId, body, adminUserId);
  }

  // Gia sư xác nhận đã nhận được tiền hoàn
  @Post('refund-slips/:id/confirm-received')
  @Roles(UserRole.TUTOR)
  async tutorConfirmReceivedRefund(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') slipId: string,
  ) {
    return this.financeService.tutorConfirmReceivedRefund(tutorId, slipId);
  }

  // Gia sư báo chưa nhận được tiền hoàn (Khiếu nại)
  @Post('refund-slips/:id/report-dispute')
  @Roles(UserRole.TUTOR)
  async tutorReportNotReceivedRefund(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') slipId: string,
    @Body() body: DisputeRefundSlipDto,
  ) {
    return this.financeService.tutorReportNotReceivedRefund(tutorId, slipId, body.reason);
  }

  // Admin xử lý khiếu nại cọc
  @Post('refund-slips/:id/resolve-dispute')
  @Roles(UserRole.ADMIN)
  async adminResolveRefundDispute(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') slipId: string,
    @Body() body: ResolveRefundDisputeDto,
  ) {
    return this.financeService.adminResolveRefundDispute(slipId, body, adminUserId);
  }

  // Trigger thủ công SLA 72h tự hoàn tất phiếu hoàn cọc (phục vụ demo trước hội đồng)
  @Post('refund-slips/trigger-auto-complete')
  @Roles(UserRole.ADMIN)
  async triggerAutoCompleteRefunds() {
    return this.financeService.autoCompleteTransferredRefundSlips();
  }
}

