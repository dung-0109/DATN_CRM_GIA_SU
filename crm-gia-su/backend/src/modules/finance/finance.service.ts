import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { TransactionType, ClassStatus, NotificationType, SessionStatus, RefundStatus, RequestStatus, UserRole, WarrantyStatus } from '@prisma/client';
import { decryptText, maskIdentityNumber } from '../../common/utils/crypto.util';
import { calculateDepositAmount } from '../../common/utils/deposit.util';
import { AuditLogService } from '../audit/audit.service';
import { KarmaService } from '../karma/karma.service';
import {
  PaginationParams,
  buildPaginatedResponse,
  resolvePagination,
} from '../../common/dto/pagination.dto';

@Injectable()
export class FinanceService {
  constructor(
    private prisma: PrismaService,
    @Optional() private auditLog?: AuditLogService,
    @Optional() private karma?: KarmaService,
  ) {}

  private resolveMonthRange(month?: number, year?: number) {
    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    if (!Number.isInteger(targetMonth) || targetMonth < 1 || targetMonth > 12) {
      throw new BadRequestException('Tháng đối soát không hợp lệ (1–12)');
    }
    if (!Number.isInteger(targetYear) || targetYear < 2020 || targetYear > 2100) {
      throw new BadRequestException('Năm đối soát không hợp lệ');
    }

    const start = new Date(targetYear, targetMonth - 1, 1, 0, 0, 0, 0);
    const end = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
    return { month: targetMonth, year: targetYear, start, end };
  }

  private buildClassStatement(cls: any, sessions: any[], month: number, year: number) {
    const ratePerSession = Number(cls.hourlyRate || 0);
    const confirmedSessions = sessions.filter((s) => s.status === SessionStatus.CONFIRMED);
    const attendedPendingSessions = sessions.filter((s) => s.status === SessionStatus.ATTENDED);
    const disputedSessions = sessions.filter((s) => s.status === SessionStatus.DISPUTED);
    const cancelledSessions = sessions.filter(
      (s) =>
        s.status === SessionStatus.CANCELLED_BY_TUTOR ||
        s.status === SessionStatus.CANCELLED_BY_STUDENT,
    );
    const scheduledSessions = sessions.filter((s) => s.status === SessionStatus.SCHEDULED);

    const confirmedCount = confirmedSessions.length;
    const estimatedTuition = confirmedCount * ratePerSession;

    return {
      classId: cls.id,
      subject: cls.tutorRequest?.subject || 'Chưa rõ',
      grade: cls.tutorRequest?.grade || '',
      studentName: cls.student?.fullName || 'Chưa rõ',
      parentName: cls.parent?.fullName || 'Chưa rõ',
      tutorName: cls.tutor?.fullName || 'Chưa phân công',
      status: cls.status,
      month,
      year,
      ratePerSession,
      summary: {
        totalSessions: sessions.length,
        confirmedCount,
        attendedPendingCount: attendedPendingSessions.length,
        disputedCount: disputedSessions.length,
        cancelledCount: cancelledSessions.length,
        scheduledCount: scheduledSessions.length,
        estimatedTuition,
        paymentNote:
          'Học phí do Phụ huynh thanh toán trực tiếp cho Gia sư. Trung tâm chỉ hỗ trợ đối soát số buổi học.',
      },
      sessions: sessions.map((s) => ({
        id: s.id,
        scheduledTime: s.scheduledTime,
        actualStart: s.actualStart,
        actualEnd: s.actualEnd,
        status: s.status,
        tutorNotes: s.tutorNotes,
        parentRating: s.parentRating,
        parentFeedback: s.parentFeedback,
        sessionFee: s.status === SessionStatus.CONFIRMED ? ratePerSession : 0,
      })),
    };
  }

  // Bảng đối soát số buổi học & học phí tháng của 1 lớp (kèm kiểm tra ownership chống IDOR)
  async getClassMonthlyStatement(
    classId: string,
    user: { role: string; profileId: string },
    month?: number,
    year?: number,
  ) {
    const cls = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        student: { select: { fullName: true } },
        parent: { select: { fullName: true } },
        tutor: { select: { fullName: true } },
        tutorRequest: { select: { subject: true, grade: true } },
      },
    });

    if (!cls || cls.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    if (user.role !== UserRole.ADMIN) {
      const isParentOwner = user.role === UserRole.PARENT && cls.parentId === user.profileId;
      const isTutorOwner = user.role === UserRole.TUTOR && cls.tutorId === user.profileId;
      if (!isParentOwner && !isTutorOwner) {
        throw new ForbiddenException('Bạn không có quyền xem bảng đối soát của lớp học này');
      }
    }

    const range = this.resolveMonthRange(month, year);
    const sessions = await this.prisma.session.findMany({
      where: {
        classId,
        deletedAt: null,
        scheduledTime: { gte: range.start, lte: range.end },
      },
      orderBy: { scheduledTime: 'asc' },
    });

    return this.buildClassStatement(cls, sessions, range.month, range.year);
  }

  // Tổng hợp đối soát học phí tháng cho toàn bộ lớp của Gia sư hoặc Phụ huynh
  async getMonthlySummaryByRole(
    role: 'TUTOR' | 'PARENT',
    profileId: string,
    month?: number,
    year?: number,
  ) {
    const range = this.resolveMonthRange(month, year);
    const whereClass =
      role === 'TUTOR'
        ? { tutorId: profileId, deletedAt: null }
        : { parentId: profileId, deletedAt: null };

    const classes = await this.prisma.class.findMany({
      where: whereClass,
      include: {
        student: { select: { fullName: true } },
        parent: { select: { fullName: true } },
        tutor: { select: { fullName: true } },
        tutorRequest: { select: { subject: true, grade: true } },
        sessions: {
          where: {
            deletedAt: null,
            scheduledTime: { gte: range.start, lte: range.end },
          },
          orderBy: { scheduledTime: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const items = classes.map((cls) =>
      this.buildClassStatement(cls, cls.sessions, range.month, range.year),
    );

    const totals = items.reduce(
      (acc, item) => ({
        confirmedCount: acc.confirmedCount + item.summary.confirmedCount,
        attendedPendingCount: acc.attendedPendingCount + item.summary.attendedPendingCount,
        disputedCount: acc.disputedCount + item.summary.disputedCount,
        cancelledCount: acc.cancelledCount + item.summary.cancelledCount,
        estimatedTuition: acc.estimatedTuition + item.summary.estimatedTuition,
      }),
      {
        confirmedCount: 0,
        attendedPendingCount: 0,
        disputedCount: 0,
        cancelledCount: 0,
        estimatedTuition: 0,
      },
    );

    return {
      month: range.month,
      year: range.year,
      totals,
      paymentNote:
        'Trung tâm chỉ thu phí môi giới 1 lần từ tiền cọc nhận lớp. Học phí tháng do Phụ huynh thanh toán trực tiếp cho Gia sư.',
      classes: items,
    };
  }

  // 3. Phụ huynh gửi yêu cầu Đổi gia sư mới (bỏ giới hạn 30 ngày — luồng 3 bên giống Hủy lớp)
  async requestWarrantyClaim(parentId: string, classId: string, dto: { reason: string; notes?: string }) {
    const cleanReason = dto.reason?.trim();
    if (!cleanReason) {
      throw new BadRequestException('Vui lòng nhập lý do muốn đổi gia sư');
    }

    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        student: true,
        tutor: true,
        parent: true,
        tutorRequest: { select: { subject: true, grade: true } },
      },
    });

    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    if (targetClass.parentId !== parentId) {
      throw new ForbiddenException('Bạn không sở hữu lớp học này');
    }

    if (targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chỉ có thể yêu cầu đổi gia sư cho lớp đang giảng dạy chính thức');
    }

    const existingPending = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (existingPending) {
      throw new BadRequestException('Lớp học này đang có một yêu cầu đổi gia sư / hủy lớp chờ xử lý');
    }

    const subjectLabel = targetClass.tutorRequest?.subject || 'Môn học';
    const meta = {
      kind: 'REPLACE_TUTOR' as const,
      requestedBy: 'PARENT',
      parentNote: dto.notes?.trim() || null,
      tutorDecision: 'PENDING' as const,
      tutorNote: null,
      tutorRespondedAt: null,
    };

    return this.prisma.$transaction(async (tx) => {
      const claim = await tx.warrantyClaim.create({
        data: {
          classId,
          parentId,
          oldTutorId: targetClass.tutorId,
          reason: cleanReason,
          notes: JSON.stringify(meta),
          status: WarrantyStatus.PENDING,
        },
      });

      // Thông báo cho Gia sư cũ vào xác nhận đối soát (tránh phụ huynh bấm nhầm)
      if (targetClass.tutorId) {
        await tx.notification.create({
          data: {
            userId: targetClass.tutorId,
            type: NotificationType.CLASS_UPDATE,
            title: `[XÁC NHẬN ĐỔI GIA SƯ] Phụ huynh yêu cầu đổi gia sư lớp ${subjectLabel}`,
            content: `Phụ huynh ${targetClass.parent.fullName} gửi yêu cầu đổi gia sư mới cho HS ${targetClass.student.fullName}. Lý do: ${cleanReason}. Vui lòng mở chi tiết lớp để Đồng ý bàn giao hoặc Phản đối / Giải trình.`,
            deepLink: `/tutor/classes/${classId}`,
          },
        });
      }

      // Thông báo cho Admin theo dõi
      const admins = await tx.user.findMany({
        where: { role: UserRole.ADMIN, isActive: true },
        select: { id: true },
      });

      for (const staff of admins) {
        await tx.notification.create({
          data: {
            userId: staff.id,
            type: NotificationType.DISPUTE_ALERT,
            title: `[ĐỔI GIA SƯ] Phụ huynh yêu cầu đổi gia sư lớp ${subjectLabel}`,
            content: `Phụ huynh ${targetClass.parent.fullName} yêu cầu đổi gia sư cho HS ${targetClass.student.fullName} (Gia sư hiện tại: ${targetClass.tutor?.fullName || 'Chưa rõ'}). Lý do: ${cleanReason}. Đang chờ gia sư xác nhận đối soát.`,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: parentId,
          type: NotificationType.SYSTEM,
          title: `Đã tiếp nhận yêu cầu đổi gia sư lớp ${subjectLabel}`,
          content: 'Yêu cầu đã được chuyển tới gia sư xác nhận đối soát trước khi Admin duyệt và mở ghép gia sư mới.',
        },
      });

      return {
        message: 'Đã gửi yêu cầu đổi gia sư! Yêu cầu đã chuyển tới gia sư xác nhận đối soát trước khi Admin duyệt.',
        claim,
        meta,
        class: targetClass,
      };
    });
  }

  private parseCloseClaimMeta(notes?: string | null, defaultKind: 'CLOSE_CLASS' | 'REPLACE_TUTOR' = 'CLOSE_CLASS'): {
    kind: 'CLOSE_CLASS' | 'REPLACE_TUTOR';
    requestedBy: string;
    parentNote: string | null;
    tutorDecision: 'PENDING' | 'AGREED' | 'DISPUTED';
    tutorNote: string | null;
    tutorRespondedAt: string | null;
  } {
    if (notes) {
      try {
        const parsed = JSON.parse(notes);
        if (parsed && typeof parsed === 'object' && (parsed.kind === 'CLOSE_CLASS' || parsed.kind === 'REPLACE_TUTOR')) {
          return {
            kind: parsed.kind,
            requestedBy: parsed.requestedBy || 'PARENT',
            parentNote: parsed.parentNote || null,
            tutorDecision:
              parsed.tutorDecision === 'AGREED' || parsed.tutorDecision === 'DISPUTED'
                ? parsed.tutorDecision
                : 'PENDING',
            tutorNote: parsed.tutorNote || null,
            tutorRespondedAt: parsed.tutorRespondedAt || null,
          };
        }
      } catch {
        // Legacy plain-text notes fallback
      }
    }
    return {
      kind: defaultKind,
      requestedBy: 'PARENT',
      parentNote: notes || null,
      tutorDecision: 'PENDING',
      tutorNote: null,
      tutorRespondedAt: null,
    };
  }

  private async buildClassReconciliation(
    classId: string,
    ratePerSession: number,
    tutorRequest?: { depositAmount?: any; sessionsPerWeek?: number | null; finalSessionsPerWeek?: number | null; budgetPerSession?: any } | null,
  ) {
    const sessions = await this.prisma.session.findMany({
      where: { classId, deletedAt: null },
      select: { status: true },
    });
    let confirmedCount = 0;
    let attendedCount = 0;
    let scheduledFutureCount = 0;
    for (const s of sessions) {
      if (s.status === SessionStatus.CONFIRMED) confirmedCount++;
      else if (s.status === SessionStatus.ATTENDED) attendedCount++;
      else if (s.status === SessionStatus.SCHEDULED) scheduledFutureCount++;
    }
    const cleanRate = Number(ratePerSession || 0);
    const sessionsPerWeek = Number(tutorRequest?.finalSessionsPerWeek || tutorRequest?.sessionsPerWeek || 2);
    const firstMonthTargetSessions = Math.max(1, sessionsPerWeek * 4);
    const taughtCount = confirmedCount + attendedCount;
    const baseDeposit = Number(
      tutorRequest?.depositAmount ??
        calculateDepositAmount(Number(tutorRequest?.budgetPerSession || cleanRate), sessionsPerWeek),
    );
    const isWithinFirstMonthQuota = taughtCount < firstMonthTargetSessions && baseDeposit > 0;
    const suggestedRefundAmount = isWithinFirstMonthQuota
      ? Math.round((baseDeposit * (firstMonthTargetSessions - taughtCount)) / firstMonthTargetSessions)
      : 0;

    return {
      confirmedCount,
      attendedCount,
      scheduledFutureCount,
      ratePerSession: cleanRate,
      estimatedConfirmedFee: confirmedCount * cleanRate,
      firstMonthTargetSessions,
      taughtCount,
      baseDeposit,
      isWithinFirstMonthQuota,
      suggestedRefundAmount,
    };
  }

  private async applyAdminFaultAndRefund(
    tx: any,
    params: {
      classId: string;
      tutorId?: string | null;
      tutorRequestId?: string | null;
      subjectLabel: string;
      studentName: string;
      actionLabel: string;
      reason: string;
      faultType?: 'NO_TUTOR_FAULT' | 'TUTOR_FAULT';
      karmaPenalty?: number;
      createRefundSlip?: boolean;
      refundAmount?: number;
    },
  ) {
    let createdRefundSlip: any = null;
    let appliedKarmaPenalty = 0;

    if (!params.tutorId) {
      return { createdRefundSlip, appliedKarmaPenalty };
    }

    if (params.faultType === 'TUTOR_FAULT') {
      const penalty = Math.min(15, Math.max(0, Math.round(Number(params.karmaPenalty || 0))));
      if (penalty > 0) {
        await this.karma?.adjustKarma(
          {
            tutorId: params.tutorId,
            delta: -penalty,
            reason: `${params.actionLabel} do lỗi gia sư (${params.subjectLabel} — HS: ${params.studentName}): ${params.reason}`.slice(0, 255),
            refType: 'DISPUTE',
            refId: params.classId,
          },
          tx,
        );
        appliedKarmaPenalty = penalty;
      }
      return { createdRefundSlip, appliedKarmaPenalty };
    }

    if (params.createRefundSlip && Number(params.refundAmount || 0) > 0) {
      const cleanAmount = Math.round(Number(params.refundAmount));
      const defaultBank = await tx.bankAccount.findFirst({
        where: { tutorId: params.tutorId },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      });
      createdRefundSlip = await tx.refundSlip.create({
        data: {
          tutorId: params.tutorId,
          tutorRequestId: params.tutorRequestId || null,
          classId: params.classId,
          amount: cleanAmount,
          reasonType: 'EARLY_CLASS_END_NO_FAULT',
          reasonNote: `Hoàn cọc theo tỷ lệ chưa dạy (${params.actionLabel} — ${params.subjectLabel}): ${params.reason}`.slice(0, 500),
          status: RefundStatus.PENDING_TRANSFER,
          bankName: defaultBank?.bankName || null,
          accountHolder: defaultBank?.accountHolder || null,
          accountNumber: defaultBank?.accountNumber || null,
        },
      });
    }

    return { createdRefundSlip, appliedKarmaPenalty };
  }

  // 3.1. Phụ huynh gửi yêu cầu hủy lớp (bước 1/3: chờ Gia sư xác nhận → Admin đối soát đóng lớp CLOSED)
  async requestCloseClass(
    classId: string,
    user: { role: string; profileId: string },
    dto: { reason: string; notes?: string },
  ) {
    if (user.role !== UserRole.PARENT) {
      throw new ForbiddenException('Chỉ phụ huynh mới có quyền gửi yêu cầu hủy lớp');
    }
    const cleanReason = dto.reason?.trim();
    if (!cleanReason) {
      throw new BadRequestException('Vui lòng nhập lý do muốn hủy lớp học');
    }

    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        student: true,
        tutor: true,
        parent: true,
        tutorRequest: { select: { subject: true, grade: true } },
      },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (targetClass.parentId !== user.profileId) {
      throw new ForbiddenException('Bạn không sở hữu lớp học này');
    }
    if (targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chỉ có thể gửi yêu cầu hủy đối với lớp đang giảng dạy chính thức');
    }

    const existingPending = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (existingPending) {
      throw new BadRequestException('Lớp học này đang có một yêu cầu đổi gia sư / hủy lớp chờ xử lý');
    }

    const subjectLabel = targetClass.tutorRequest?.subject || 'Môn học';
    const meta = {
      kind: 'CLOSE_CLASS',
      requestedBy: 'PARENT',
      parentNote: dto.notes?.trim() || null,
      tutorDecision: 'PENDING' as const,
      tutorNote: null,
      tutorRespondedAt: null,
    };

    return this.prisma.$transaction(async (tx) => {
      const claim = await tx.warrantyClaim.create({
        data: {
          classId,
          parentId: targetClass.parentId,
          oldTutorId: targetClass.tutorId,
          reason: `[KẾT THÚC LỚP] ${cleanReason}`,
          notes: JSON.stringify(meta),
          status: WarrantyStatus.PENDING,
        },
      });

      // Thông báo cho Gia sư vào xác nhận (tránh phụ huynh bấm nhầm)
      if (targetClass.tutorId) {
        await tx.notification.create({
          data: {
            userId: targetClass.tutorId,
            type: NotificationType.CLASS_UPDATE,
            title: `[XÁC NHẬN HỦY LỚP] Phụ huynh yêu cầu dừng lớp ${subjectLabel}`,
            content: `Phụ huynh ${targetClass.parent.fullName} gửi yêu cầu hủy lớp ${subjectLabel} (HS: ${targetClass.student.fullName}). Lý do: ${cleanReason}. Vui lòng mở chi tiết lớp để Đồng ý hoặc Phản đối.`,
            deepLink: `/tutor/classes/${classId}`,
          },
        });
      }

      // Thông báo theo dõi cho Admin
      const admins = await tx.user.findMany({
        where: { role: UserRole.ADMIN, isActive: true },
        select: { id: true },
      });
      for (const staff of admins) {
        await tx.notification.create({
          data: {
            userId: staff.id,
            type: NotificationType.DISPUTE_ALERT,
            title: `[HỦY LỚP] Phụ huynh gửi yêu cầu dừng lớp ${subjectLabel}`,
            content: `Phụ huynh ${targetClass.parent.fullName} yêu cầu hủy lớp ${subjectLabel} (HS: ${targetClass.student.fullName}). Lý do: ${cleanReason}. Đang chờ gia sư ${targetClass.tutor?.fullName || ''} xác nhận.`,
          },
        });
      }

      return {
        message: 'Đã gửi yêu cầu hủy lớp. Yêu cầu đã chuyển tới gia sư xác nhận trước khi Admin chốt đóng lớp!',
        claim,
        meta,
      };
    });
  }

  // 3.1b. Phụ huynh tự rút lại yêu cầu Hủy lớp HOẶC Đổi gia sư (nếu bấm nhầm)
  async withdrawCloseClassRequest(classId: string, parentId: string) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { tutorRequest: { select: { subject: true } }, student: { select: { fullName: true } } },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (targetClass.parentId !== parentId) {
      throw new ForbiddenException('Bạn không sở hữu lớp học này');
    }

    const pending = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (!pending) {
      throw new BadRequestException('Không tìm thấy yêu cầu hủy lớp / đổi gia sư đang chờ xử lý');
    }
    const isClose = pending.reason.startsWith('[KẾT THÚC LỚP]');
    const reqLabel = isClose ? 'hủy lớp' : 'đổi gia sư';

    return this.prisma.$transaction(async (tx) => {
      await tx.warrantyClaim.update({
        where: { id: pending.id },
        data: {
          status: WarrantyStatus.DISMISSED,
          resolutionNote: `Phụ huynh đã tự rút lại yêu cầu ${reqLabel}`,
          resolvedBy: parentId,
          resolvedAt: new Date(),
        },
      });
      if (targetClass.tutorId) {
        await tx.notification.create({
          data: {
            userId: targetClass.tutorId,
            type: NotificationType.CLASS_UPDATE,
            title: `Phụ huynh đã rút lại yêu cầu ${reqLabel} (${targetClass.tutorRequest?.subject || ''})`,
            content: `Lớp học của HS ${targetClass.student.fullName} vẫn tiếp tục hoạt động bình thường.`,
            deepLink: `/tutor/classes/${classId}`,
          },
        });
      }
      return { message: `Đã rút lại yêu cầu ${reqLabel}. Lớp học tiếp tục hoạt động bình thường!` };
    });
  }

  // 3.1c. Gia sư xác nhận (đồng ý / phản đối) yêu cầu Hủy lớp HOẶC Đổi gia sư (bước 2/3)
  async tutorConfirmCloseClass(
    classId: string,
    tutorId: string,
    dto: { agree: boolean; note?: string },
  ) {
    if (!dto.agree && !dto.note?.trim()) {
      throw new BadRequestException('Vui lòng nhập lý do phản đối hoặc giải trình (VD: phụ huynh bấm nhầm hoặc còn buổi chưa đối soát)');
    }

    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        parent: true,
        student: true,
        tutor: true,
        tutorRequest: { select: { subject: true } },
      },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (targetClass.tutorId !== tutorId) {
      throw new ForbiddenException('Bạn không phải gia sư phụ trách lớp học này');
    }

    const pending = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (!pending) {
      throw new BadRequestException('Không có yêu cầu hủy lớp hoặc đổi gia sư nào đang chờ bạn xác nhận');
    }

    const isClose = pending.reason.startsWith('[KẾT THÚC LỚP]');
    const reqLabel = isClose ? 'hủy lớp' : 'đổi gia sư';
    const tag = isClose ? 'HỦY LỚP' : 'ĐỔI GIA SƯ';
    const meta = this.parseCloseClaimMeta(pending.notes, isClose ? 'CLOSE_CLASS' : 'REPLACE_TUTOR');
    if (meta.tutorDecision !== 'PENDING') {
      throw new BadRequestException('Bạn đã phản hồi yêu cầu này trước đó');
    }

    const nextMeta = {
      ...meta,
      tutorDecision: dto.agree ? ('AGREED' as const) : ('DISPUTED' as const),
      tutorNote: dto.note?.trim() || null,
      tutorRespondedAt: new Date().toISOString(),
    };
    const subjectLabel = targetClass.tutorRequest?.subject || 'Môn học';

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.warrantyClaim.update({
        where: { id: pending.id },
        data: { notes: JSON.stringify(nextMeta) },
      });

      const admins = await tx.user.findMany({
        where: { role: UserRole.ADMIN, isActive: true },
        select: { id: true },
      });
      for (const staff of admins) {
        await tx.notification.create({
          data: {
            userId: staff.id,
            type: NotificationType.DISPUTE_ALERT,
            title: dto.agree
              ? `[${tag}] Gia sư ĐÃ ĐỒNG Ý ${reqLabel} (${subjectLabel})`
              : `[${tag} - PHẢN ĐỐI] Gia sư phản hồi yêu cầu ${reqLabel} (${subjectLabel})`,
            content: dto.agree
              ? `Gia sư ${targetClass.tutor?.fullName || ''} đã đồng ý ${reqLabel} (HS: ${targetClass.student.fullName}).${dto.note?.trim() ? ` Ghi chú: ${dto.note.trim()}.` : ''} Chờ Admin đối soát chốt cuối.`
              : `Gia sư ${targetClass.tutor?.fullName || ''} phản đối/giải trình yêu cầu ${reqLabel} (HS: ${targetClass.student.fullName}). Nội dung: ${dto.note?.trim()}.`,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: targetClass.parentId,
          type: NotificationType.CLASS_UPDATE,
          title: dto.agree
            ? `Gia sư đã đồng ý yêu cầu ${reqLabel} (${subjectLabel})`
            : `Gia sư đã phản hồi yêu cầu ${reqLabel} (${subjectLabel})`,
          content: dto.agree
            ? `Yêu cầu đang chờ Admin đối soát buổi đã dạy và xử lý chốt cuối.`
            : `Phản hồi từ gia sư: ${dto.note?.trim()}. Trung tâm sẽ liên hệ hỗ trợ hai bên.`,
        },
      });

      return {
        message: dto.agree
          ? `Đã xác nhận đồng ý ${reqLabel}. Chờ Admin đối soát và chốt chính thức!`
          : 'Đã gửi phản đối / giải trình tới Admin. Trung tâm sẽ liên hệ xác minh trước khi xử lý!',
        claim: updated,
        meta: nextMeta,
      };
    });
  }

  // 3.1d. Lấy trạng thái yêu cầu Hủy lớp / Đổi gia sư & tóm tắt đối soát của 1 lớp
  async getCloseRequestStatus(classId: string, user: { role: string; profileId: string }) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      select: {
        id: true,
        parentId: true,
        tutorId: true,
        status: true,
        hourlyRate: true,
        tutorWageRate: true,
        deletedAt: true,
        tutorRequest: {
          select: {
            depositAmount: true,
            sessionsPerWeek: true,
            finalSessionsPerWeek: true,
            budgetPerSession: true,
          },
        },
      },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (user.role === UserRole.PARENT && targetClass.parentId !== user.profileId) {
      throw new ForbiddenException('Bạn không sở hữu lớp học này');
    }
    if (user.role === UserRole.TUTOR && targetClass.tutorId !== user.profileId) {
      throw new ForbiddenException('Bạn không phụ trách lớp học này');
    }

    const pending = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
      orderBy: { createdAt: 'desc' },
    });
    const reconciliation = await this.buildClassReconciliation(
      classId,
      Number(targetClass.tutorWageRate || targetClass.hourlyRate || 0),
      targetClass.tutorRequest,
    );

    if (!pending) {
      return { hasPending: false, requestType: null, claim: null, reconciliation };
    }

    const isClose = pending.reason.startsWith('[KẾT THÚC LỚP]');
    const cleanReason = pending.reason.replace(/^\[KẾT THÚC LỚP\]\s*/i, '').trim();
    const meta = this.parseCloseClaimMeta(pending.notes, isClose ? 'CLOSE_CLASS' : 'REPLACE_TUTOR');

    return {
      hasPending: true,
      requestType: isClose ? 'CLOSE_CLASS' : 'REPLACE_TUTOR',
      claim: {
        id: pending.id,
        reason: cleanReason,
        createdAt: pending.createdAt,
        status: pending.status,
        tutorDecision: meta.tutorDecision,
        tutorNote: meta.tutorNote,
        tutorRespondedAt: meta.tutorRespondedAt,
      },
      reconciliation,
    };
  }

  // 3.2. Admin đóng / kết thúc lớp học (CLOSED) — hủy mềm buổi SCHEDULED tương lai, giữ nguyên tutorId & lịch sử, kèm tùy chọn Karma/Hoàn cọc
  async closeClassByAdmin(
    classId: string,
    reason?: string,
    adminUserId?: string,
    options?: {
      faultType?: 'NO_TUTOR_FAULT' | 'TUTOR_FAULT';
      karmaPenalty?: number;
      createRefundSlip?: boolean;
      refundAmount?: number;
    },
  ) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        parent: true,
        student: true,
        tutor: true,
        tutorRequest: { select: { id: true, subject: true } },
      },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (targetClass.status === ClassStatus.CLOSED) {
      throw new BadRequestException('Lớp học này đã được kết thúc (CLOSED) trước đó');
    }

    const cleanReason = reason?.trim() || 'Admin kết thúc lớp học theo thỏa thuận hai bên';
    const subjectLabel = targetClass.tutorRequest?.subject || 'Lớp học';

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.class.update({
        where: { id: classId },
        data: {
          status: ClassStatus.CLOSED,
          cancelReason: `[ĐÃ KẾT THÚC LỚP] ${cleanReason}`,
        },
      });

      const cancelledSessions = await tx.session.updateMany({
        where: {
          classId,
          status: SessionStatus.SCHEDULED,
          deletedAt: null,
        },
        data: { deletedAt: new Date() },
      });

      await tx.warrantyClaim.updateMany({
        where: { classId, status: WarrantyStatus.PENDING },
        data: {
          status: WarrantyStatus.DISMISSED,
          resolutionNote: `[Đã duyệt đóng lớp CLOSED] ${cleanReason}`,
          resolvedBy: adminUserId || null,
          resolvedAt: new Date(),
        },
      });

      const { createdRefundSlip, appliedKarmaPenalty } = await this.applyAdminFaultAndRefund(tx, {
        classId,
        tutorId: targetClass.tutorId,
        tutorRequestId: targetClass.tutorRequestId,
        subjectLabel,
        studentName: targetClass.student.fullName,
        actionLabel: 'Hủy lớp',
        reason: cleanReason,
        faultType: options?.faultType,
        karmaPenalty: options?.karmaPenalty,
        createRefundSlip: options?.createRefundSlip,
        refundAmount: options?.refundAmount,
      });

      const extraTutorMsg = [
        appliedKarmaPenalty > 0 ? ` Trừ -${appliedKarmaPenalty} điểm uy tín Karma.` : '',
        createdRefundSlip
          ? ` Đã tạo phiếu hoàn cọc ${Number(createdRefundSlip.amount).toLocaleString('vi-VN')} đ theo tỷ lệ chưa dạy.`
          : '',
      ].join('');

      await tx.notification.create({
        data: {
          userId: targetClass.parentId,
          type: NotificationType.CLASS_UPDATE,
          title: `Lớp ${subjectLabel} (${targetClass.student.fullName}) đã kết thúc`,
          content: `Lý do: ${cleanReason}. Đã hủy ${cancelledSessions.count} buổi học sắp tới; lịch sử các buổi đã dạy & đối soát học phí vẫn được giữ nguyên.`,
        },
      });
      if (targetClass.tutorId) {
        await tx.notification.create({
          data: {
            userId: targetClass.tutorId,
            type: NotificationType.CLASS_UPDATE,
            title: `Lớp ${subjectLabel} (${targetClass.student.fullName}) đã kết thúc`,
            content: `Lý do: ${cleanReason}. Đã hủy ${cancelledSessions.count} buổi học sắp tới; lịch sử buổi đã dạy vẫn được giữ nguyên.${extraTutorMsg}`,
          },
        });
      }

      await this.auditLog?.log({
        userId: adminUserId,
        action: 'CLASS_CLOSED',
        entityType: 'Class',
        entityId: classId,
        oldValue: { status: targetClass.status },
        newValue: {
          status: ClassStatus.CLOSED,
          reason: cleanReason,
          cancelledFutureSessions: cancelledSessions.count,
          faultType: options?.faultType || 'NO_TUTOR_FAULT',
          appliedKarmaPenalty,
          refundSlipId: createdRefundSlip?.id || null,
        },
      });

      return {
        message: `Đã kết thúc lớp học (CLOSED), hủy ${cancelledSessions.count} buổi sắp tới${
          createdRefundSlip ? ` và tạo phiếu hoàn cọc ${Number(createdRefundSlip.amount).toLocaleString('vi-VN')} đ` : ''
        }${appliedKarmaPenalty > 0 ? ` (trừ -${appliedKarmaPenalty} Karma)` : ''}!`,
        cancelledFutureSessions: cancelledSessions.count,
        refundSlip: createdRefundSlip,
        appliedKarmaPenalty,
        class: updated,
      };
    });
  }

  // 4. Lấy danh sách các yêu cầu Đổi gia sư & Hủy lớp đang PENDING (Dành cho Admin CRM)
  async getWarrantyRequests() {
    const claims = await this.prisma.warrantyClaim.findMany({
      where: { status: WarrantyStatus.PENDING },
      include: {
        class: {
          include: {
            student: true,
            tutor: true,
            parent: true,
            tutorRequest: true,
          },
        },
        oldTutor: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return Promise.all(
      claims.map(async (claim) => {
        const isCloseRequest = claim.reason.startsWith('[KẾT THÚC LỚP]');
        const cleanReason = claim.reason.replace(/^\[KẾT THÚC LỚP\]\s*/i, '').trim();
        const meta = this.parseCloseClaimMeta(claim.notes, isCloseRequest ? 'CLOSE_CLASS' : 'REPLACE_TUTOR');
        const reconciliation = await this.buildClassReconciliation(
          claim.classId,
          Number(claim.class.tutorWageRate || claim.class.hourlyRate || 0),
          claim.class.tutorRequest,
        );
        return {
          ...claim.class,
          warrantyClaimId: claim.id,
          warrantyStatus: claim.status,
          warrantyReason: cleanReason,
          warrantyNotes: meta.parentNote,
          requestType: isCloseRequest ? 'CLOSE_CLASS' : 'REPLACE_TUTOR',
          requestedByLabel: 'Phụ huynh',
          tutorDecision: meta.tutorDecision,
          tutorNote: meta.tutorNote,
          tutorRespondedAt: meta.tutorRespondedAt,
          reconciliation,
          cancelReason: cleanReason,
        };
      }),
    );
  }

  // 5. Admin CRM Xử lý yêu cầu Đổi gia sư hoặc Hủy lớp (kèm Karma & Phiếu hoàn cọc)
  async resolveWarrantyRequest(
    classId: string,
    dto: {
      action: 'REPLACE_TUTOR' | 'DISMISS' | 'CLOSE_CLASS';
      note?: string;
      faultType?: 'NO_TUTOR_FAULT' | 'TUTOR_FAULT';
      karmaPenalty?: number;
      createRefundSlip?: boolean;
      refundAmount?: number;
    },
    adminUserId?: string,
  ) {
    if (dto.action === 'CLOSE_CLASS') {
      return this.closeClassByAdmin(classId, dto.note, adminUserId, {
        faultType: dto.faultType,
        karmaPenalty: dto.karmaPenalty,
        createRefundSlip: dto.createRefundSlip,
        refundAmount: dto.refundAmount,
      });
    }
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { parent: true, student: true, tutor: true, tutorRequest: true },
    });

    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    const pendingClaim = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (!pendingClaim) {
      throw new BadRequestException('Lớp học này không có yêu cầu nào đang chờ xử lý');
    }

    if (dto.action === 'REPLACE_TUTOR' && targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chỉ có thể đổi gia sư cho lớp đang giảng dạy chính thức');
    }

    const subjectLabel = targetClass.tutorRequest?.subject || 'Môn học';
    const cleanNote = dto.note?.trim() || (dto.action === 'REPLACE_TUTOR' ? 'Admin duyệt đổi gia sư mới' : 'Hòa giải tiếp tục học');

    return this.prisma.$transaction(async (tx) => {
      if (dto.action === 'REPLACE_TUTOR') {
        const claimRes = await tx.warrantyClaim.updateMany({
          where: { id: pendingClaim.id, status: WarrantyStatus.PENDING },
          data: {
            status: WarrantyStatus.APPROVED_REPLACE,
            resolutionNote: cleanNote,
            resolvedBy: adminUserId || null,
            resolvedAt: new Date(),
          },
        });
        if (claimRes.count === 0) {
          throw new ConflictException('Yêu cầu này đã được xử lý trước đó');
        }

        // Đóng lớp cũ sang CLOSED và GIỮ NGUYÊN tutorId cũ để tách bạch lịch sử & đối soát học phí!
        const updated = await tx.class.update({
          where: { id: classId },
          data: {
            status: ClassStatus.CLOSED,
            cancelReason: `[ĐÃ ĐỔI GIA SƯ MỚI] ${cleanNote}`,
          },
        });

        // Xóa mềm các buổi tương lai của lớp cũ
        const cancelledSessions = await tx.session.updateMany({
          where: {
            classId,
            status: SessionStatus.SCHEDULED,
            deletedAt: null,
          },
          data: { deletedAt: new Date() },
        });

        // Tự động tạo TutorRequest mới (PUBLISHED) để mở ghép gia sư mới ngay trên bảng tin & điều phối!
        const origReq = targetClass.tutorRequest;
        const sessionsPerWeek = origReq?.finalSessionsPerWeek || origReq?.sessionsPerWeek || 2;
        const budgetPerSession = Number(origReq?.budgetPerSession || targetClass.hourlyRate || 200000);
        const newTutorRequest = await tx.tutorRequest.create({
          data: {
            parentId: targetClass.parentId,
            studentId: targetClass.studentId,
            subject: origReq?.subject || 'Gia sư',
            grade: origReq?.grade || targetClass.student.grade || 'Khác',
            scheduleNotes: origReq?.scheduleNotes || 'Linh hoạt theo thỏa thuận mới',
            sessionsPerWeek,
            budgetPerSession,
            depositAmount: calculateDepositAmount(budgetPerSession, sessionsPerWeek),
            tutorGenderPref: origReq?.tutorGenderPref || 'ANY',
            learningMode: origReq?.learningMode || 'OFFLINE',
            province: origReq?.province || targetClass.parent.province || null,
            district: origReq?.district || targetClass.parent.district || null,
            address: origReq?.address || targetClass.parent.address || null,
            tutorTypePref: origReq?.tutorTypePref || 'ANY',
            requirements: [
              origReq?.requirements || '',
              `[Đổi gia sư mới từ lớp #${classId.slice(0, 8)} • Lý do: ${pendingClaim.reason}]`,
            ]
              .filter(Boolean)
              .join('\n'),
            status: RequestStatus.PUBLISHED,
          },
        });

        const { createdRefundSlip, appliedKarmaPenalty } = await this.applyAdminFaultAndRefund(tx, {
          classId,
          tutorId: targetClass.tutorId,
          tutorRequestId: targetClass.tutorRequestId,
          subjectLabel,
          studentName: targetClass.student.fullName,
          actionLabel: 'Đổi gia sư mới',
          reason: cleanNote,
          faultType: dto.faultType,
          karmaPenalty: dto.karmaPenalty,
          createRefundSlip: dto.createRefundSlip,
          refundAmount: dto.refundAmount,
        });

        await tx.notification.create({
          data: {
            userId: targetClass.parentId,
            type: NotificationType.CLASS_UPDATE,
            title: `Đã phê duyệt đổi gia sư mới (${subjectLabel})`,
            content: `Lớp cũ của con ${targetClass.student.fullName} đã được chốt đóng (giữ nguyên đối soát) và trung tâm đã tạo yêu cầu tuyển gia sư mới lên bảng tin!`,
            deepLink: `/client/requests/${newTutorRequest.id}`,
          },
        });

        if (targetClass.tutorId) {
          const extraTutorMsg = [
            appliedKarmaPenalty > 0 ? ` Trừ -${appliedKarmaPenalty} điểm uy tín Karma.` : '',
            createdRefundSlip
              ? ` Đã tạo phiếu hoàn cọc ${Number(createdRefundSlip.amount).toLocaleString('vi-VN')} đ theo tỷ lệ chưa dạy.`
              : '',
          ].join('');
          await tx.notification.create({
            data: {
              userId: targetClass.tutorId,
              type: NotificationType.CLASS_UPDATE,
              title: `Lớp ${subjectLabel} (${targetClass.student.fullName}) đã chuyển sang gia sư mới`,
              content: `Admin đã phê duyệt đổi gia sư và đóng lớp cũ (hủy ${cancelledSessions.count} buổi sắp tới; lịch sử buổi đã dạy vẫn giữ nguyên).${extraTutorMsg}`,
            },
          });
        }

        await this.auditLog?.log({
          userId: adminUserId,
          action: 'WARRANTY_RESOLVED',
          entityType: 'WarrantyClaim',
          entityId: pendingClaim.id,
          oldValue: { status: WarrantyStatus.PENDING, tutorId: targetClass.tutorId },
          newValue: {
            status: WarrantyStatus.APPROVED_REPLACE,
            action: dto.action,
            note: cleanNote,
            newTutorRequestId: newTutorRequest.id,
            faultType: dto.faultType || 'NO_TUTOR_FAULT',
            appliedKarmaPenalty,
            refundSlipId: createdRefundSlip?.id || null,
          },
        });

        return {
          message: `Đã đóng lớp cũ và mở yêu cầu tuyển gia sư mới (${subjectLabel}) lên bảng tin${
            createdRefundSlip ? ` + tạo phiếu hoàn cọc ${Number(createdRefundSlip.amount).toLocaleString('vi-VN')} đ` : ''
          }${appliedKarmaPenalty > 0 ? ` (trừ -${appliedKarmaPenalty} Karma)` : ''}!`,
          class: updated,
          newTutorRequest,
          refundSlip: createdRefundSlip,
          appliedKarmaPenalty,
        };
      } else {
        const claimRes = await tx.warrantyClaim.updateMany({
          where: { id: pendingClaim.id, status: WarrantyStatus.PENDING },
          data: {
            status: WarrantyStatus.DISMISSED,
            resolutionNote: cleanNote,
            resolvedBy: adminUserId || null,
            resolvedAt: new Date(),
          },
        });
        if (claimRes.count === 0) {
          throw new ConflictException('Yêu cầu này đã được xử lý trước đó');
        }

        const notifyIds = [targetClass.parentId, targetClass.tutorId].filter(Boolean) as string[];
        for (const uid of notifyIds) {
          await tx.notification.create({
            data: {
              userId: uid,
              type: NotificationType.CLASS_UPDATE,
              title: `Lớp ${subjectLabel} (${targetClass.student.fullName}) tiếp tục hoạt động`,
              content: `Admin đã xử lý hòa giải và giữ nguyên lớp tiếp tục. Ghi chú: ${cleanNote}.`,
            },
          });
        }

        await this.auditLog?.log({
          userId: adminUserId,
          action: 'WARRANTY_RESOLVED',
          entityType: 'WarrantyClaim',
          entityId: pendingClaim.id,
          oldValue: { status: WarrantyStatus.PENDING },
          newValue: { status: WarrantyStatus.DISMISSED, action: dto.action, note: cleanNote },
        });

        return {
          message: 'Đã từ chối yêu cầu và giữ nguyên lớp học tiếp tục.',
          class: targetClass,
        };
      }
    });
  }

  async getClassTransactions(classId: string) {
    const list = await this.prisma.transaction.findMany({
      where: { classId },
      orderBy: { createdAt: 'desc' },
      include: {
        tutor: {
          select: { fullName: true, identityNumber: true },
        },
      },
    });
    return list.map((tx) => ({
      ...tx,
      tutor: tx.tutor
        ? {
            ...tx.tutor,
            identityNumber: maskIdentityNumber(tx.tutor.identityNumber),
          }
        : null,
    }));
  }

  async getTutorTransactions(tutorId: string) {
    return this.prisma.transaction.findMany({
      where: { tutorId },
      orderBy: { createdAt: 'desc' },
      include: {
        class: {
          select: { student: { select: { fullName: true } }, hourlyRate: true }
        }
      }
    });
  }

  // --- CÁC NGHIỆP VỤ QUẢN LÝ TIỀN CỌC & HOÀN CỌC CHUẨN HÓA ---

  // 1. Admin lấy tất cả phiếu hoàn cọc (kèm STK mặc định của GS đã giải mã để sinh VietQR hoàn tiền)
  async getAllRefundSlips(pagination?: PaginationParams) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(pagination);
    const [list, total] = await Promise.all([
      this.prisma.refundSlip.findMany({
        include: {
          tutor: {
            select: {
              id: true,
              fullName: true,
              user: { select: { phone: true, email: true } },
              tutorBankAccounts: { where: { isDefault: true, deletedAt: null }, take: 1 },
            },
          },
          tutorRequest: {
            select: {
              id: true,
              subject: true,
              grade: true,
              depositAmount: true,
              sessionsPerWeek: true,
              finalSessionsPerWeek: true,
              student: { select: { fullName: true } },
              parent: { select: { fullName: true, user: { select: { phone: true } } } },
            },
          },
          class: {
            select: {
              id: true,
              student: { select: { fullName: true, grade: true } },
              parent: { select: { fullName: true, user: { select: { phone: true } } } },
              tutorRequest: {
                select: {
                  id: true,
                  subject: true,
                  grade: true,
                  depositAmount: true,
                  sessionsPerWeek: true,
                  finalSessionsPerWeek: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        ...(hasPagination ? { skip, take } : {}),
      }),
      hasPagination ? this.prisma.refundSlip.count() : Promise.resolve(0),
    ]);

    const mapped = list.map((slip) => ({
      ...slip,
      tutor: slip.tutor
        ? {
            ...slip.tutor,
            tutorBankAccounts: (slip.tutor.tutorBankAccounts || []).map((acc) => ({
              ...acc,
              accountNumber: decryptText(acc.accountNumberEncrypted),
            })),
          }
        : null,
    }));
    return hasPagination ? buildPaginatedResponse(mapped, total, page, limit) : mapped;
  }

  // 2. Gia sư lấy danh sách phiếu hoàn cọc của mình
  async getTutorRefundSlips(tutorId: string) {
    return this.prisma.refundSlip.findMany({
      where: { tutorId },
      include: {
        tutorRequest: { select: { id: true, subject: true, grade: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 3. Gia sư xem lịch sử cọc và trạng thái cọc
  async getTutorEscrowDeposits(tutorId: string) {
    return this.prisma.transaction.findMany({
      where: {
        tutorId,
        type: {
          in: [
            TransactionType.DEPOSIT_HELD,
            TransactionType.DEPOSIT_REFUNDED,
            TransactionType.FEE_CONFIRMED,
            TransactionType.FORFEITED,
          ],
        },
      },
      include: {
        class: { select: { id: true, tutorRequest: { select: { subject: true, grade: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 4. Admin xác nhận đã chuyển tiền hoàn (khóa state machine: chỉ từ PENDING_TRANSFER -> TRANSFERRED)
  async adminConfirmTransfer(
    slipId: string,
    dto: { transferTxCode?: string; receiptImageUrl?: string; note?: string },
    adminUserId?: string,
  ) {
    const slip = await this.prisma.refundSlip.findUnique({ where: { id: slipId } });
    if (!slip) throw new NotFoundException('Không tìm thấy phiếu hoàn cọc');
    if (slip.status !== RefundStatus.PENDING_TRANSFER) {
      throw new BadRequestException(
        `Chỉ có thể xác nhận chuyển tiền cho phiếu ở trạng thái Chờ chuyển (hiện tại: ${slip.status})`,
      );
    }

    const cleanTxCode = dto.transferTxCode?.trim() || null;
    const updateRes = await this.prisma.refundSlip.updateMany({
      where: { id: slipId, status: RefundStatus.PENDING_TRANSFER },
      data: {
        status: RefundStatus.TRANSFERRED,
        transferTxCode: cleanTxCode,
        receiptImageUrl: dto.receiptImageUrl || null,
        reasonNote: dto.note ? `${slip.reasonNote || ''}\n[Admin chuyển tiền: ${dto.note}]` : slip.reasonNote,
        transferredAt: new Date(),
        autoCompleteDeadline: new Date(Date.now() + 72 * 3600 * 1000), // 72 giờ tự động hoàn tất
      },
    });
    if (updateRes.count === 0) {
      throw new ConflictException('Phiếu hoàn cọc này đã thay đổi trạng thái trước đó');
    }

    const updated = await this.prisma.refundSlip.findUnique({ where: { id: slipId } });
    await this.auditLog?.log({
      userId: adminUserId,
      action: 'REFUND_TRANSFERRED',
      entityType: 'RefundSlip',
      entityId: slipId,
      oldValue: { status: slip.status },
      newValue: { status: RefundStatus.TRANSFERRED, transferTxCode: cleanTxCode },
    });
    return updated;
  }

  // Cron 72h: Tự động hoàn tất phiếu hoàn cọc quá hạn xác nhận nếu gia sư không khiếu nại
  async autoCompleteTransferredRefundSlips() {
    const now = new Date();
    const res = await this.prisma.refundSlip.updateMany({
      where: {
        status: RefundStatus.TRANSFERRED,
        autoCompleteDeadline: { lte: now },
      },
      data: {
        status: RefundStatus.COMPLETED,
        confirmedAt: now,
      },
    });
    return {
      completedCount: res.count,
      message:
        res.count > 0
          ? `Đã tự động hoàn tất ${res.count} phiếu hoàn cọc quá hạn 72h.`
          : 'Không có phiếu hoàn cọc nào quá hạn 72h cần tự hoàn tất.',
    };
  }

  // 5. Gia sư xác nhận đã nhận tiền hoàn (chỉ từ TRANSFERRED -> COMPLETED)
  async tutorConfirmReceivedRefund(tutorId: string, slipId: string) {
    const slip = await this.prisma.refundSlip.findFirst({ where: { id: slipId, tutorId } });
    if (!slip) throw new NotFoundException('Không tìm thấy phiếu hoàn cọc của bạn');
    if (slip.status !== RefundStatus.TRANSFERRED) {
      throw new BadRequestException(
        'Chỉ có thể xác nhận đã nhận tiền khi Admin đã chuyển khoản (trạng thái TRANSFERRED)',
      );
    }

    const updateRes = await this.prisma.refundSlip.updateMany({
      where: { id: slipId, tutorId, status: RefundStatus.TRANSFERRED },
      data: {
        status: RefundStatus.COMPLETED,
        confirmedAt: new Date(),
      },
    });
    if (updateRes.count === 0) {
      throw new ConflictException('Phiếu hoàn cọc này đã được xác nhận hoặc thay đổi trạng thái');
    }

    return this.prisma.refundSlip.findUnique({ where: { id: slipId } });
  }

  // 6. Gia sư báo chưa nhận tiền hoàn (chỉ từ TRANSFERRED -> DISPUTED)
  async tutorReportNotReceivedRefund(tutorId: string, slipId: string, reason: string) {
    const slip = await this.prisma.refundSlip.findFirst({ where: { id: slipId, tutorId } });
    if (!slip) throw new NotFoundException('Không tìm thấy phiếu hoàn cọc của bạn');
    if (slip.status !== RefundStatus.TRANSFERRED) {
      throw new BadRequestException(
        'Chỉ có thể khiếu nại khi phiếu đang ở trạng thái Đã chuyển khoản (TRANSFERRED)',
      );
    }

    const updateRes = await this.prisma.refundSlip.updateMany({
      where: { id: slipId, tutorId, status: RefundStatus.TRANSFERRED },
      data: {
        status: RefundStatus.DISPUTED,
        disputedAt: new Date(),
        disputeNote: reason,
      },
    });
    if (updateRes.count === 0) {
      throw new ConflictException('Phiếu hoàn cọc này đã thay đổi trạng thái');
    }

    return this.prisma.refundSlip.findUnique({ where: { id: slipId } });
  }

  // 7. Admin xử lý khiếu nại cọc (chỉ từ DISPUTED -> COMPLETED hoặc PENDING_TRANSFER)
  async adminResolveRefundDispute(
    slipId: string,
    dto: { resolution: string; note?: string },
    adminUserId?: string,
  ) {
    const slip = await this.prisma.refundSlip.findUnique({ where: { id: slipId } });
    if (!slip) throw new NotFoundException('Không tìm thấy phiếu hoàn cọc');
    if (slip.status !== RefundStatus.DISPUTED) {
      throw new BadRequestException('Chỉ có thể giải quyết khiếu nại cho phiếu đang ở trạng thái DISPUTED');
    }

    const nextStatus =
      dto.resolution === 'RESOLVED' ? RefundStatus.COMPLETED : RefundStatus.PENDING_TRANSFER;

    const updateRes = await this.prisma.refundSlip.updateMany({
      where: { id: slipId, status: RefundStatus.DISPUTED },
      data: {
        status: nextStatus,
        ...(nextStatus === RefundStatus.COMPLETED ? { confirmedAt: new Date() } : {}),
        reasonNote: `${slip.reasonNote || ''}\n[Xử lý khiếu nại: ${dto.note || dto.resolution}]`,
      },
    });
    if (updateRes.count === 0) {
      throw new ConflictException('Khiếu nại phiếu hoàn cọc này đã được xử lý trước đó');
    }

    const updated = await this.prisma.refundSlip.findUnique({ where: { id: slipId } });
    await this.auditLog?.log({
      userId: adminUserId,
      action: 'REFUND_DISPUTE_RESOLVED',
      entityType: 'RefundSlip',
      entityId: slipId,
      oldValue: { status: slip.status },
      newValue: { status: nextStatus, resolution: dto.resolution, note: dto.note || null },
    });
    return updated;
  }
}

