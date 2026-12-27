import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CrmService } from './crm.service';
import {
  AddBankAccountDto,
  AddTutorSubjectDto,
  CreateParentReviewDto,
  CreateUserDto,
  LockUserDto,
  RespondReviewDto,
  ReviewTutorChangeRequestDto,
  ReviewTutorDto,
  UpdateDepositBankConfigDto,
  UpdateParentProfileDto,
  UpdateSchedulesDto,
  UpdateTutorProfileDto,
  UpdateTutorStatusDto,
  UpdateUserDto,
} from './dto/crm.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/crm')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  // Lấy số liệu tổng quan dashboard (Admin)
  @Get('stats')
  @Roles(UserRole.ADMIN)
  async getDashboardStats() {
    return this.crmService.getDashboardStats();
  }

  // 1. Lấy danh sách Gia sư (Admin)
  @Get('tutors')
  @Roles(UserRole.ADMIN)
  async getAllTutors(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.crmService.getAllTutors({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  // Lấy danh sách Phụ huynh (Admin)
  @Get('parents')
  @Roles(UserRole.ADMIN)
  async getAllParents() {
    return this.crmService.getAllParents();
  }

  // 2. Cập nhật trạng thái Gia sư: ACTIVE, BANNED, PENDING_REVIEW (Admin)
  @Post('tutors/:id/status')
  @Roles(UserRole.ADMIN)
  async updateTutorStatus(
    @Param('id') tutorId: string,
    @Body() body: UpdateTutorStatusDto,
  ) {
    return this.crmService.updateTutorStatus(tutorId, body.status);
  }

  // 3. Lấy danh sách lớp học tổng quan (Admin)
  @Get('classes')
  @Roles(UserRole.ADMIN)
  async getAllClasses(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.crmService.getAllClasses({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  // 5. Ngân hàng Gia sư (TUTOR role)
  @Get('tutor/bank-accounts')
  @Roles(UserRole.TUTOR)
  async getBankAccounts(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.getBankAccounts(tutorId);
  }

  @Post('tutor/bank-accounts')
  @Roles(UserRole.TUTOR)
  async addBankAccount(
    @CurrentUser('profileId') tutorId: string,
    @Body() body: AddBankAccountDto,
  ) {
    return this.crmService.addBankAccount(tutorId, body);
  }

  @Delete('tutor/bank-accounts/:id')
  @Roles(UserRole.TUTOR)
  async deleteBankAccount(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') accountId: string,
  ) {
    return this.crmService.deleteBankAccount(tutorId, accountId);
  }

  // 6. Lịch rảnh Gia sư (TUTOR role)
  @Get('tutor/schedules')
  @Roles(UserRole.TUTOR)
  async getSchedules(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.getSchedules(tutorId);
  }

  @Post('tutor/schedules')
  @Roles(UserRole.TUTOR)
  async updateSchedules(
    @CurrentUser('profileId') tutorId: string,
    @Body() body: UpdateSchedulesDto,
  ) {
    return this.crmService.updateSchedules(tutorId, body.schedules);
  }

  // 7. Cập nhật hồ sơ cá nhân Gia sư
  @Post('tutor/profile')
  @Roles(UserRole.TUTOR)
  async updateTutorProfile(
    @CurrentUser('profileId') tutorId: string,
    @Body() body: UpdateTutorProfileDto,
  ) {
    return this.crmService.updateTutorProfile(tutorId, body);
  }

  // 7.1. Thêm môn dạy của gia sư
  @Post('tutor/subjects')
  @Roles(UserRole.TUTOR)
  async addTutorSubject(
    @CurrentUser('profileId') tutorId: string,
    @Body() body: AddTutorSubjectDto,
  ) {
    return this.crmService.addTutorSubject(tutorId, body.subject, body.grade);
  }

  // 7.2. Xóa môn dạy của gia sư
  @Delete('tutor/subjects/:id')
  @Roles(UserRole.TUTOR)
  async deleteTutorSubject(
    @CurrentUser('profileId') tutorId: string,
    @Param('id') subjectId: string,
  ) {
    return this.crmService.deleteTutorSubject(tutorId, subjectId);
  }

  // 7.3. Gửi yêu cầu duyệt hồ sơ năng lực KYC cho Admin
  @Post('tutor/request-approval')
  @Roles(UserRole.TUTOR)
  async requestTutorApproval(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.requestTutorApproval(tutorId);
  }

  // 7.4. Gia sư xem lịch sử phiên bản & bản nháp chưa gửi duyệt của mình
  @Get('tutor/change-requests')
  @Roles(UserRole.TUTOR)
  async getMyChangeRequests(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.getTutorChangeRequests(tutorId, true);
  }

  // 7.5. Gia sư tự rút lại yêu cầu đang chờ duyệt (KYC lần đầu hoặc yêu cầu sửa hồ sơ) để chỉnh sửa lại
  @Post('tutor/change-requests/:reqId/withdraw')
  @Roles(UserRole.TUTOR)
  async withdrawMyChangeRequest(
    @CurrentUser('profileId') tutorId: string,
    @Param('reqId') reqId: string,
  ) {
    return this.crmService.withdrawTutorChangeRequest(tutorId, reqId);
  }

  // 7.6. Gia sư hủy bản nháp thay đổi chưa gửi duyệt (khôi phục về hồ sơ đã duyệt)
  @Delete('tutor/change-requests/:reqId')
  @Roles(UserRole.TUTOR)
  async discardMyDraftChangeRequest(
    @CurrentUser('profileId') tutorId: string,
    @Param('reqId') reqId: string,
  ) {
    return this.crmService.discardDraftChangeRequest(tutorId, reqId);
  }

  // 8. Cập nhật hồ sơ cá nhân Phụ huynh
  @Post('parent/profile')
  @Roles(UserRole.PARENT)
  async updateParentProfile(
    @CurrentUser('profileId') parentId: string,
    @Body() body: UpdateParentProfileDto,
  ) {
    return this.crmService.updateParentProfile(parentId, body);
  }

  // 9. Lấy hồ sơ cá nhân Gia sư
  @Get('tutor/profile')
  @Roles(UserRole.TUTOR)
  async getTutorProfile(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.getTutorProfile(tutorId);
  }

  // 10. Lấy hồ sơ cá nhân Phụ huynh
  @Get('parent/profile')
  @Roles(UserRole.PARENT)
  async getParentProfile(@CurrentUser('profileId') parentId: string) {
    return this.crmService.getParentProfile(parentId);
  }

  // 11. Thống kê số liệu cho Phụ huynh
  @Get('parent/stats')
  @Roles(UserRole.PARENT)
  async getParentStats(@CurrentUser('profileId') parentId: string) {
    return this.crmService.getParentStats(parentId);
  }

  // 12. Lấy danh sách lớp học của Phụ huynh
  @Get('parent/classes')
  @Roles(UserRole.PARENT)
  async getParentClasses(@CurrentUser('profileId') parentId: string) {
    return this.crmService.getParentClasses(parentId);
  }

  // 12.1. Phụ huynh gửi đánh giá hoặc khiếu nại lớp học / gia sư (UC_C3)
  @Post('parent/reviews')
  @Roles(UserRole.PARENT)
  async createParentReview(
    @CurrentUser('profileId') parentId: string,
    @Body() body: CreateParentReviewDto,
  ) {
    return this.crmService.createParentReview(parentId, body);
  }

  // 12.2. Phụ huynh xem lại đánh giá và khiếu nại đã gửi
  @Get('parent/reviews')
  @Roles(UserRole.PARENT)
  async getParentReviews(@CurrentUser('profileId') parentId: string) {
    return this.crmService.getParentReviews(parentId);
  }

  // 13. Lấy danh sách lớp học của Gia sư
  @Get('tutor/classes')
  @Roles(UserRole.TUTOR)
  async getTutorClasses(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.getTutorClasses(tutorId);
  }

  // 14. Lấy danh sách đánh giá của Gia sư
  @Get('tutor/reviews')
  @Roles(UserRole.TUTOR)
  async getTutorReviews(@CurrentUser('profileId') tutorId: string) {
    return this.crmService.getTutorReviews(tutorId);
  }

  // --- CÁC ENDPOINT ADMIN CHUẨN HÓA THEO UC ---

  // Quản lý người dùng (UC-ADM-01..05)
  @Get('users')
  @Roles(UserRole.ADMIN)
  async getUsers(
    @Query('role') role?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.crmService.getUsers({
      role,
      status,
      search,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  // Thêm tài khoản mới (UC-ADM-03)
  @Post('users')
  @Roles(UserRole.ADMIN)
  async createUser(@Body() body: CreateUserDto) {
    return this.crmService.createUser(body);
  }

  // Sửa thông tin tài khoản (UC-ADM-04)
  @Put('users/:id')
  @Roles(UserRole.ADMIN)
  async updateUser(
    @Param('id') userId: string,
    @Body() body: UpdateUserDto,
  ) {
    return this.crmService.updateUser(userId, body);
  }

  // Khóa tài khoản (Bắt buộc nhập lý do - UC-ADM-05)
  @Post('users/:id/lock')
  @Roles(UserRole.ADMIN)
  async lockUser(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') userId: string,
    @Body() body: LockUserDto,
  ) {
    return this.crmService.lockUser(userId, body.lockReason, adminUserId);
  }

  // Mở khóa tài khoản (UC-ADM-05)
  @Post('users/:id/unlock')
  @Roles(UserRole.ADMIN)
  async unlockUser(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') userId: string,
  ) {
    return this.crmService.unlockUser(userId, adminUserId);
  }

  // Quản lý duyệt hồ sơ gia sư (UC-ADM-06..10)
  @Get('tutors/pending')
  @Roles(UserRole.ADMIN)
  async getPendingTutors(@Query('status') status?: string) {
    return this.crmService.getPendingTutors(status);
  }

  @Get('tutors/:id/detail')
  @Roles(UserRole.ADMIN)
  async getTutorDetailForAdmin(@Param('id') tutorId: string) {
    return this.crmService.getTutorDetailForAdmin(tutorId);
  }

  @Post('tutors/:id/review')
  @Roles(UserRole.ADMIN)
  async reviewTutor(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') tutorId: string,
    @Body() body: ReviewTutorDto,
  ) {
    return this.crmService.reviewTutor(tutorId, body.status, body.notes, adminUserId, body.sections);
  }

  // Lịch sử phiên bản & duyệt yêu cầu chỉnh sửa hồ sơ (Maker-Checker) — ẩn bản nháp chưa gửi duyệt
  @Get('tutors/:id/change-requests')
  @Roles(UserRole.ADMIN)
  async getTutorChangeRequests(@Param('id') tutorId: string) {
    return this.crmService.getTutorChangeRequests(tutorId, false);
  }

  @Post('tutors/:id/change-requests/:reqId/review')
  @Roles(UserRole.ADMIN)
  async reviewTutorChangeRequest(
    @CurrentUser('sub') adminUserId: string,
    @Param('id') tutorId: string,
    @Param('reqId') reqId: string,
    @Body() body: ReviewTutorChangeRequestDto,
  ) {
    return this.crmService.reviewTutorChangeRequest(
      tutorId,
      reqId,
      body.decision,
      body.note,
      adminUserId,
    );
  }

  // Tra cứu lớp học 360 độ
  @Get('classes/:id/full-history')
  @Roles(UserRole.ADMIN)
  async getClassDetailFull(@Param('id') classId: string) {
    return this.crmService.getClassDetailFull(classId);
  }

  // Quản lý đánh giá
  @Get('reviews')
  @Roles(UserRole.ADMIN)
  async getAllReviews(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.crmService.getAllReviews({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Post('reviews/:id/toggle-visibility')
  @Roles(UserRole.ADMIN)
  async toggleReviewVisibility(@Param('id') reviewId: string) {
    return this.crmService.toggleReviewVisibility(reviewId);
  }

  @Post('reviews/:id/toggle-featured')
  @Roles(UserRole.ADMIN)
  async toggleReviewFeatured(@Param('id') reviewId: string) {
    return this.crmService.toggleReviewFeatured(reviewId);
  }

  @Post('reviews/:id/respond')
  @Roles(UserRole.ADMIN)
  async respondReview(
    @Param('id') reviewId: string,
    @Body() body: RespondReviewDto,
  ) {
    return this.crmService.respondReview(reviewId, body.response);
  }

  // Báo cáo doanh thu cọc
  @Get('stats/escrow-revenue')
  @Roles(UserRole.ADMIN)
  async getEscrowRevenueStats() {
    return this.crmService.getEscrowRevenueStats();
  }

  // Sổ chi tiết giao dịch ký quỹ (Admin)
  @Get('transactions')
  @Roles(UserRole.ADMIN)
  async getAdminTransactions() {
    return this.crmService.getAdminTransactions();
  }

  // Cấu hình tài khoản ngân hàng nhận cọc (Admin cấu hình, Gia sư & PH xem để nộp cọc)
  @Get('deposit-bank-config')
  @Roles(UserRole.ADMIN, UserRole.TUTOR, UserRole.PARENT)
  async getDepositBankConfig() {
    return this.crmService.getDepositBankConfig();
  }

  @Put('deposit-bank-config')
  @Roles(UserRole.ADMIN)
  async updateDepositBankConfig(
    @CurrentUser('sub') adminUserId: string,
    @Body() body: UpdateDepositBankConfigDto,
  ) {
    return this.crmService.updateDepositBankConfig(body, adminUserId);
  }

  // USP 4: Cảnh báo sớm sức khỏe lớp học (Xanh / Vàng / Đỏ)
  @Get('stats/class-health')
  @Roles(UserRole.ADMIN)
  async getClassHealthStats() {
    return this.crmService.getClassHealthStats();
  }
}

@Controller('api/v1/crm/public')
export class PublicCrmController {
  constructor(private readonly crmService: CrmService) {}

  @Get('reviews')
  async getPublicFeaturedReviews(@Query('limit') limit?: string) {
    return this.crmService.getPublicFeaturedReviews(limit ? Number(limit) : 6);
  }
}

