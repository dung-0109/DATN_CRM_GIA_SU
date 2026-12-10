import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CrmService } from './crm.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/crm')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  // Lấy số liệu tổng quan dashboard (Admin, Sales, Học vụ)
  @Get('stats')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async getDashboardStats() {
    return this.crmService.getDashboardStats();
  }

  // 1. Lấy danh sách Gia sư (Sales, Học vụ, Admin)
  @Get('tutors')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async getAllTutors() {
    return this.crmService.getAllTutors();
  }

  // Lấy danh sách Phụ huynh (Admin, Sales, Học vụ)
  @Get('parents')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async getAllParents() {
    return this.crmService.getAllParents();
  }

  // 2. Cập nhật trạng thái Gia sư: ACTIVE, BANNED, PENDING_REVIEW (Admin, Sales)
  @Post('tutors/:id/status')
  @Roles(UserRole.ADMIN, UserRole.SALES)
  async updateTutorStatus(
    @Param('id') tutorId: string,
    @Body('status') status: string,
  ) {
    return this.crmService.updateTutorStatus(tutorId, status);
  }

  // 3. Lấy danh sách lớp học tổng quan (Tất cả nhân viên)
  @Get('classes')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC, UserRole.ACCOUNTANT)
  async getAllClasses() {
    return this.crmService.getAllClasses();
  }

  // 4. Kế toán/Admin quyết toán ví tiền của gia sư về 0 (duyệt chuyển khoản lương)
  @Post('tutors/:id/payout')
  @Roles(UserRole.ADMIN, UserRole.ACCOUNTANT)
  async payoutTutor(@Param('id') tutorId: string) {
    return this.crmService.payoutTutor(tutorId);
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
    @Body() body: { bankName: string; accountNumber: string; accountHolder: string },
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
    @Body('schedules') schedules: { dayOfWeek: number; slotStart: string; slotEnd: string }[],
  ) {
    return this.crmService.updateSchedules(tutorId, schedules);
  }

  // 7. Cập nhật hồ sơ cá nhân Gia sư
  @Post('tutor/profile')
  @Roles(UserRole.TUTOR)
  async updateTutorProfile(
    @CurrentUser('profileId') tutorId: string,
    @Body() body: any,
  ) {
    return this.crmService.updateTutorProfile(tutorId, body);
  }

  // 7.1. Thêm môn dạy của gia sư
  @Post('tutor/subjects')
  @Roles(UserRole.TUTOR)
  async addTutorSubject(
    @CurrentUser('profileId') tutorId: string,
    @Body() body: { subject: string; grade: string },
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

  // 8. Cập nhật hồ sơ cá nhân Phụ huynh
  @Post('parent/profile')
  @Roles(UserRole.PARENT)
  async updateParentProfile(
    @CurrentUser('profileId') parentId: string,
    @Body() body: any,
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
    @Body()
    body: {
      classId: string;
      rating?: number;
      comment?: string;
      isComplaint?: boolean;
    },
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
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async getUsers(
    @Query('role') role?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.crmService.getUsers({ role, status, search });
  }

  // Thêm tài khoản mới (UC-ADM-03)
  @Post('users')
  @Roles(UserRole.ADMIN)
  async createUser(
    @Body() body: {
      phone: string;
      fullName: string;
      email?: string;
      password?: string;
      role: string;
      address?: string;
      qualification?: string;
      occupation?: string;
    },
  ) {
    return this.crmService.createUser(body);
  }

  // Sửa thông tin tài khoản (UC-ADM-04)
  @Put('users/:id')
  @Roles(UserRole.ADMIN)
  async updateUser(
    @Param('id') userId: string,
    @Body() body: {
      fullName?: string;
      phone?: string;
      email?: string;
      role?: string;
      isActive?: boolean;
      address?: string;
      qualification?: string;
      occupation?: string;
    },
  ) {
    return this.crmService.updateUser(userId, body);
  }

  // Khóa tài khoản (Bắt buộc nhập lý do - UC-ADM-05)
  @Post('users/:id/lock')
  @Roles(UserRole.ADMIN)
  async lockUser(
    @Param('id') userId: string,
    @Body('lockReason') lockReason: string,
  ) {
    return this.crmService.lockUser(userId, lockReason);
  }

  // Mở khóa tài khoản (UC-ADM-05)
  @Post('users/:id/unlock')
  @Roles(UserRole.ADMIN)
  async unlockUser(@Param('id') userId: string) {
    return this.crmService.unlockUser(userId);
  }

  // Quản lý duyệt hồ sơ gia sư (UC-ADM-06..10)
  @Get('tutors/pending')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC)
  async getPendingTutors(@Query('status') status?: string) {
    return this.crmService.getPendingTutors(status);
  }

  @Post('tutors/:id/review')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC)
  async reviewTutor(
    @Param('id') tutorId: string,
    @Body('status') status: string,
    @Body('notes') notes?: string,
  ) {
    return this.crmService.reviewTutor(tutorId, status, notes);
  }

  // Tra cứu lớp học 360 độ
  @Get('classes/:id/full-history')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC, UserRole.SALES)
  async getClassDetailFull(@Param('id') classId: string) {
    return this.crmService.getClassDetailFull(classId);
  }

  // Quản lý đánh giá
  @Get('reviews')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC)
  async getAllReviews() {
    return this.crmService.getAllReviews();
  }

  @Post('reviews/:id/toggle-visibility')
  @Roles(UserRole.ADMIN)
  async toggleReviewVisibility(@Param('id') reviewId: string) {
    return this.crmService.toggleReviewVisibility(reviewId);
  }

  @Post('reviews/:id/respond')
  @Roles(UserRole.ADMIN)
  async respondReview(
    @Param('id') reviewId: string,
    @Body('response') response: string,
  ) {
    return this.crmService.respondReview(reviewId, response);
  }

  // Báo cáo doanh thu cọc
  @Get('stats/escrow-revenue')
  @Roles(UserRole.ADMIN, UserRole.ACCOUNTANT)
  async getEscrowRevenueStats() {
    return this.crmService.getEscrowRevenueStats();
  }
}

