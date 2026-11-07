import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RequestStatus, ApplicationStatus, ClassStatus, TransactionType, TransactionStatus, RefundStatus } from '@prisma/client';

@Injectable()
export class MatchingService {
  constructor(private prisma: PrismaService) {}

  // 1. Admin lấy danh sách tất cả yêu cầu tìm gia sư
  async findAllRequests() {
    return this.prisma.tutorRequest.findMany({
      where: { deletedAt: null },
      include: {
        parent: { select: { fullName: true, user: { select: { phone: true } } } },
        student: { select: { fullName: true, grade: true } },
        proposedTutor: {
          select: {
            id: true,
            fullName: true,
            qualification: true,
            occupation: true,
            ratingAvg: true,
            user: { select: { phone: true, email: true } },
          },
        },
        classApplications: {
          select: {
            id: true,
            status: true,
            tutorId: true,
            coverLetter: true,
            tutor: { select: { fullName: true, qualification: true, ratingAvg: true } },
          },
        },
        refundSlips: true,
        classes: { select: { id: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 2. Thuật toán gợi ý Gia sư phù hợp (Smart Matching)
  async suggestTutors(requestId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
      include: { classApplications: true },
    });

    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu tìm gia sư');

    // Lấy tất cả gia sư có trạng thái ACTIVE
    const tutors = await this.prisma.tutor.findMany({
      where: { status: 'ACTIVE', deletedAt: null },
      include: {
        tutorSubjects: { where: { deletedAt: null } },
        classes: { include: { sessions: true } },
        user: { select: { phone: true, email: true } },
      },
    });

    // Đánh giá điểm phù hợp (Match Score)
    const scoredTutors = tutors.map((tutor) => {
      let score = 50; // Điểm cơ sở

      // 1. Trùng khớp môn học và khối lớp (+40 điểm)
      const matchSubject = tutor.tutorSubjects.some(
        (ts) => ts.subject.toLowerCase() === request.subject.toLowerCase() &&
                ts.grade.toLowerCase() === request.grade.toLowerCase(),
      );
      if (matchSubject) score += 40;

      // 2. Điểm học vị / chuyên môn
      if (tutor.qualification?.toLowerCase().includes('sư phạm') || tutor.occupation?.toLowerCase().includes('giáo viên')) {
        score += 25;
      } else if (tutor.qualification?.toLowerCase().includes('đại học')) {
        score += 15;
      }

      // 3. Số sao đánh giá (ratingAvg * 5 điểm)
      score += Math.round(Number(tutor.ratingAvg) * 5);

      // 4. Số lớp đã hoàn thành
      const completedClasses = tutor.classes.filter((c) => c.status === ClassStatus.TEACHING).length;
      score += Math.min(completedClasses * 5, 20);

      const hasApplied = request.classApplications.some((a) => a.tutorId === tutor.id);

      return {
        tutorId: tutor.id,
        tutorName: tutor.fullName,
        gender: tutor.gender,
        tutorType: tutor.tutorType,
        qualification: tutor.qualification,
        occupation: tutor.occupation,
        ratingAvg: Number(tutor.ratingAvg),
        matchScore: score,
        hasApplied,
        subjects: tutor.tutorSubjects.map((s) => `${s.subject} (${s.grade})`),
      };
    });

    // Sắp xếp giảm dần theo Match Score
    return scoredTutors.sort((a, b) => b.matchScore - a.matchScore);
  }

  // 3. Admin gán / đề xuất Gia sư cho yêu cầu
  async proposeTutor(requestId: string, tutorId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED || request.status === RequestStatus.CANCELLED) {
      throw new BadRequestException('Lớp học đã đóng hoặc đã được ghép gia sư');
    }

    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) throw new NotFoundException('Không tìm thấy thông tin gia sư');

    const depositAmount = request.depositAmount || Number(request.sessionsPerWeek * 250000);

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: tutorId,
        depositAmount,
        status: RequestStatus.CONSULTING, // Chờ phụ huynh duyệt đề xuất
      },
      include: {
        proposedTutor: { select: { fullName: true, qualification: true, ratingAvg: true } },
      },
    });
  }

  // 4. Client tạo yêu cầu tìm gia sư
  async createRequest(parentId: string, dto: any) {
    const student = await this.prisma.student.findFirst({
      where: { id: dto.studentId, parentId, deletedAt: null },
    });
    if (!student) {
      throw new BadRequestException('Học sinh không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }

    const sessionsPerWeek = Number(dto.sessionsPerWeek || 2);
    const depositAmount = sessionsPerWeek * 250000;

    return this.prisma.tutorRequest.create({
      data: {
        parentId,
        studentId: dto.studentId,
        subject: dto.subject,
        grade: dto.grade,
        scheduleNotes: dto.scheduleNotes,
        sessionsPerWeek,
        budgetPerSession: dto.budgetPerSession,
        depositAmount,
        tutorGenderPref: dto.tutorGenderPref || 'ANY',
        learningMode: dto.learningMode || 'OFFLINE',
        address: dto.address,
        tutorTypePref: dto.tutorTypePref || 'ANY',
        requirements: dto.requirements,
        status: RequestStatus.NEW,
      },
      include: {
        student: { select: { fullName: true, grade: true } },
      },
    });
  }

  // 5. Client xem danh sách yêu cầu của mình
  async findMyRequests(parentId: string) {
    return this.prisma.tutorRequest.findMany({
      where: { parentId, deletedAt: null },
      include: {
        student: { select: { fullName: true, grade: true } },
        proposedTutor: {
          select: {
            id: true,
            fullName: true,
            gender: true,
            dateOfBirth: true,
            tutorType: true,
            qualification: true,
            occupation: true,
            ratingAvg: true,
            user: { select: { phone: true, email: true } },
            tutorSubjects: { select: { subject: true, grade: true } },
            _count: { select: { classes: true, reviews: true } },
          },
        },
        classes: {
          where: { deletedAt: null },
          include: {
            tutor: { select: { fullName: true } },
            sessions: { where: { deletedAt: null }, orderBy: { scheduledTime: 'asc' } },
          },
        },
        refundSlips: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 6. Client chỉnh sửa yêu cầu (khi chưa ghép gia sư)
  async updateRequest(parentId: string, requestId: string, dto: any) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) {
      throw new NotFoundException('Yêu cầu không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }
    if (request.proposedTutorId || request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã được ghép gia sư, không thể chỉnh sửa');
    }

    const sessionsPerWeek = dto.sessionsPerWeek ? Number(dto.sessionsPerWeek) : request.sessionsPerWeek;
    const depositAmount = sessionsPerWeek * 250000;

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        subject: dto.subject ?? request.subject,
        grade: dto.grade ?? request.grade,
        scheduleNotes: dto.scheduleNotes ?? request.scheduleNotes,
        sessionsPerWeek,
        budgetPerSession: dto.budgetPerSession ? Number(dto.budgetPerSession) : request.budgetPerSession,
        depositAmount,
        tutorGenderPref: dto.tutorGenderPref ?? request.tutorGenderPref,
        learningMode: dto.learningMode ?? request.learningMode,
        address: dto.address ?? request.address,
        tutorTypePref: dto.tutorTypePref ?? request.tutorTypePref,
        requirements: dto.requirements ?? request.requirements,
      },
      include: {
        student: { select: { fullName: true, grade: true } },
      },
    });
  }

  // 7. Client hủy yêu cầu
  async cancelRequest(parentId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) {
      throw new NotFoundException('Yêu cầu không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã chốt chính thức, vui lòng liên hệ trung tâm để xử lý dừng lớp');
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: { status: RequestStatus.CANCELLED },
    });
  }

  // 8. Client duyệt gia sư được ghép: Đồng ý
  async approveProposedTutor(parentId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
      include: { proposedTutor: true },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (!request.proposedTutorId) {
      throw new BadRequestException('Hiện chưa có gia sư nào được đề xuất cho yêu cầu này');
    }

    return {
      message: `Bạn đã đồng ý gia sư ${request.proposedTutor?.fullName}. Trung tâm đã gửi thông báo để gia sư nộp cọc nhận lớp.`,
      request,
    };
  }

  // 9. Client từ chối gia sư được ghép $\rightarrow$ Admin ghép lại
  async rejectProposedTutor(parentId: string, requestId: string, reason?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: null,
        status: RequestStatus.NEW,
        requirements: request.requirements ? `${request.requirements}\n[Từ chối GS trước: ${reason || 'Không phù hợp'}]` : `[Từ chối GS trước: ${reason || 'Không phù hợp'}]`,
      },
    });
  }

  // 10. Client đề xuất lịch dạy thử
  async proposeTrialSchedule(parentId: string, requestId: string, trialSchedule: string, trialDate?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa hoàn thành nộp cọc, chưa thể chốt lịch dạy thử');
    }

    let parsedDate = trialDate ? new Date(trialDate) : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    if (isNaN(parsedDate.getTime())) {
      parsedDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleClient: trialSchedule,
        trialDate: parsedDate,
      },
    });
  }

  // 11. Client đánh giá buổi dạy thử (Đạt / Không đạt & Chốt lịch chính thức)
  async evaluateTrialClient(
    parentId: string,
    requestId: string,
    dto: { passed: boolean; comment?: string; finalSessionsPerWeek?: number },
  ) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
      include: { proposedTutor: true },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');

    return this.prisma.$transaction(async (tx) => {
      if (dto.passed) {
        // THỬ ĐẠT
        const originalSessions = request.sessionsPerWeek;
        const finalSessions = dto.finalSessionsPerWeek ? Number(dto.finalSessionsPerWeek) : originalSessions;

        // Nếu giảm số buổi $\rightarrow$ Tự động hoàn cọc chênh lệch
        if (finalSessions < originalSessions && request.proposedTutorId) {
          const baseDeposit = Number(request.depositAmount || originalSessions * 250000);
          const refundAmount = (baseDeposit * (originalSessions - finalSessions)) / originalSessions;

          await tx.refundSlip.create({
            data: {
              tutorId: request.proposedTutorId,
              tutorRequestId: requestId,
              amount: refundAmount,
              reasonType: 'REDUCE_SESSIONS',
              reasonNote: `Phụ huynh chốt giảm từ ${originalSessions} buổi xuống ${finalSessions} buổi/tuần sau dạy thử đạt`,
              status: RefundStatus.PENDING_TRANSFER,
            },
          });
        }

        // Tạo Lớp Học chính thức
        const officialClass = await tx.class.create({
          data: {
            tutorRequestId: requestId,
            parentId: request.parentId,
            studentId: request.studentId,
            tutorId: request.proposedTutorId,
            hourlyRate: request.budgetPerSession,
            tutorWageRate: request.budgetPerSession,
            remainingSessions: finalSessions * 4,
            status: ClassStatus.TEACHING,
          },
        });

        // Ghi nhận cọc chuyển thành phí trung tâm
        if (request.proposedTutorId) {
          await tx.transaction.create({
            data: {
              tutorId: request.proposedTutorId,
              classId: officialClass.id,
              type: TransactionType.FEE_CONFIRMED,
              amount: finalSessions * 250000,
              status: TransactionStatus.SUCCESSFUL,
              reference: `Dạy thử đạt: Tiền cọc chuyển thành doanh thu phí môi giới trung tâm lớp ${officialClass.id}`,
            },
          });
        }

        // Cập nhật Yêu cầu sang MATCHED
        await tx.tutorRequest.update({
          where: { id: requestId },
          data: {
            status: RequestStatus.MATCHED,
            clientTrialPassed: true,
            clientTrialFeedback: dto.comment || 'Đạt yêu cầu',
            finalSessionsPerWeek: finalSessions,
          },
        });

        return {
          message: 'Buổi dạy thử ĐẠT! Lớp học chính thức đã được kích hoạt thành công.',
          class: officialClass,
        };
      } else {
        // THỬ KHÔNG ĐẠT $\rightarrow$ Chuyển Admin xét kết quả
        await tx.tutorRequest.update({
          where: { id: requestId },
          data: {
            clientTrialPassed: false,
            clientTrialFeedback: dto.comment || 'Không đạt yêu cầu',
          },
        });

        return {
          message: 'Đã ghi nhận đánh giá của bạn. Trung tâm sẽ kiểm tra đối soát và đề xuất gia sư khác cho bạn trong thời gian sớm nhất!',
        };
      }
    });
  }

  // 12. Admin xét kết quả dạy thử (Khi thử không đạt)
  async adminVerdictTrial(
    requestId: string,
    dto: { verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT'; note?: string },
  ) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');

    return this.prisma.$transaction(async (tx) => {
      const depositAmount = Number(request.depositAmount || request.sessionsPerWeek * 250000);

      if (dto.verdict === 'FAILED_NO_FAULT' && request.proposedTutorId) {
        // Hoàn cọc 100% $\rightarrow$ Tạo phiếu hoàn cọc
        await tx.refundSlip.create({
          data: {
            tutorId: request.proposedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'TRIAL_FAIL_NO_FAULT',
            reasonNote: dto.note || 'Dạy thử không đạt, không do lỗi của gia sư (Hoàn 100% cọc)',
            status: RefundStatus.PENDING_TRANSFER,
          },
        });

        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `Phiếu hoàn cọc 100% yêu cầu ${requestId}: Không do lỗi gia sư`,
          },
        });
      } else if (dto.verdict === 'FAILED_TUTOR_FAULT' && request.proposedTutorId) {
        // Giữ cọc do lỗi gia sư
        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.FORFEITED,
            amount: depositAmount,
            status: TransactionStatus.SUCCESSFUL,
            reference: `Tịch thu cọc do lỗi gia sư: ${dto.note || 'Vi phạm tác phong / chuyên môn kém'}`,
          },
        });
      }

      // Cập nhật kết luận và mở lại yêu cầu để ghép gia sư mới
      await tx.tutorRequest.update({
        where: { id: requestId },
        data: {
          adminTrialVerdict: dto.verdict,
          adminTrialNote: dto.note || null,
          proposedTutorId: null,
          depositPaid: false,
          trialCompleted: false,
          clientTrialPassed: null,
          status: RequestStatus.NEW, // Sẵn sàng để Admin ghép lại người khác
        },
      });

      return {
        message: 'Đã hoàn tất xét kết quả dạy thử và xử lý cọc. Yêu cầu đã sẵn sàng để ghép gia sư mới!',
      };
    });
  }

  // 13. Admin ghép lại gia sư khác cho yêu cầu
  async rematchRequest(requestId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: null,
        depositPaid: false,
        trialCompleted: false,
        clientTrialPassed: null,
        status: RequestStatus.NEW,
      },
    });
  }

  // 14. Gia sư: Xem các yêu cầu được đề xuất / thông báo nộp cọc
  async getAssignedRequestsForTutor(tutorId: string) {
    const requests = await this.prisma.tutorRequest.findMany({
      where: {
        proposedTutorId: tutorId,
        deletedAt: null,
      },
      include: {
        student: { select: { fullName: true, grade: true, school: true } },
        parent: {
          select: {
            fullName: true,
            district: true,
            province: true,
            user: { select: { phone: true } },
            address: true,
          },
        },
        refundSlips: { where: { tutorId } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // BẢO MẬT: Nếu chưa nộp cọc (depositPaid == false), ẩn SĐT và địa chỉ nhà chi tiết!
    return requests.map((req) => {
      const isPaid = req.depositPaid;
      return {
        ...req,
        parent: {
          fullName: req.parent.fullName,
          district: req.parent.district,
          province: req.parent.province,
          // Chỉ mở khóa sau khi nộp cọc thành công
          phone: isPaid ? req.parent.user?.phone : '*** (Mở sau khi nộp cọc)',
          address: isPaid ? req.parent.address : '*** (Mở sau khi nộp cọc)',
        },
      };
    });
  }

  // 15. Gia sư: Nhận lớp & Nộp cọc
  async tutorAcceptAndDeposit(tutorId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId },
      include: { parent: { include: { user: true } } },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu được phân công cho bạn');

    const depositAmount = Number(request.depositAmount || request.sessionsPerWeek * 250000);

    return this.prisma.$transaction(async (tx) => {
      // Đánh dấu nộp cọc thành công
      const updated = await tx.tutorRequest.update({
        where: { id: requestId },
        data: {
          depositPaid: true,
          depositPaidAt: new Date(),
        },
      });

      // Ghi log giao dịch nộp cọc
      await tx.transaction.create({
        data: {
          tutorId,
          type: TransactionType.DEPOSIT_HELD,
          amount: depositAmount,
          status: TransactionStatus.SUCCESSFUL,
          reference: `Gia sư nộp cọc cam kết nhận yêu cầu ${requestId}`,
        },
      });

      return {
        message: 'Nộp cọc thành công! Hệ thống đã mở khóa thông tin liên hệ phụ huynh.',
        parentContact: {
          fullName: request.parent.fullName,
          phone: request.parent.user?.phone,
          address: request.parent.address,
        },
        request: updated,
      };
    });
  }

  // 16. Gia sư: Từ chối nhận lớp
  async tutorRejectAssignment(tutorId: string, requestId: string, reason?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu phân công');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: null,
        status: RequestStatus.NEW,
        requirements: request.requirements ? `${request.requirements}\n[Gia sư từ chối: ${reason || 'Bận việc riêng'}]` : `[Gia sư từ chối: ${reason || 'Bận việc riêng'}]`,
      },
    });
  }

  // 17. Gia sư: Phản hồi lịch dạy thử (Đồng ý hoặc đề xuất lại)
  async tutorRespondTrialSchedule(tutorId: string, requestId: string, dto: { agree: boolean; counterSchedule?: string }) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleTutor: dto.agree ? 'Đồng ý' : (dto.counterSchedule || 'Đề xuất đổi lịch'),
      },
    });
  }

  // 18. Gia sư: Xác nhận hoàn thành buổi dạy thử
  async tutorCompleteTrial(tutorId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialCompleted: true,
        trialCompletedAt: new Date(),
      },
    });
  }

  // 19. Gia sư: Đánh giá buổi dạy thử
  async tutorEvaluateTrial(tutorId: string, requestId: string, notes: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        tutorTrialNotes: notes,
      },
    });
  }

  // 20. Gia sư nộp đơn ứng tuyển lớp (nếu xem danh sách tự do)
  async applyForRequest(tutorId: string, requestId: string, coverLetter?: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');

    const existing = await this.prisma.classApplication.findUnique({
      where: { tutorRequestId_tutorId: { tutorRequestId: requestId, tutorId } },
    });
    if (existing) throw new BadRequestException('Bạn đã nộp đơn ứng tuyển cho yêu cầu này');

    return this.prisma.classApplication.create({
      data: {
        tutorRequestId: requestId,
        tutorId,
        coverLetter,
        status: ApplicationStatus.PENDING,
      },
    });
  }

  // 21. Lấy danh sách lớp tuyển công khai (dành cho gia sư tham khảo)
  async getPublishedRequestsForTutors(tutorId?: string) {
    return this.prisma.tutorRequest.findMany({
      where: {
        deletedAt: null,
        status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING] },
      },
      include: {
        student: { select: { fullName: true, grade: true } },
        parent: { select: { fullName: true, district: true, province: true } },
        classApplications: { select: { tutorId: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
