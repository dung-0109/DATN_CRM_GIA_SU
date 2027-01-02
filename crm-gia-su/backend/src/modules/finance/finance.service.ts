import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { TransactionType, TransactionStatus, ClassStatus, NotificationType, SessionStatus, RefundStatus, RequestStatus, UserRole, WarrantyStatus } from '@prisma/client';
import { decryptText, maskIdentityNumber } from '../../common/utils/crypto.util';
import { calculateDepositAmount } from '../../common/utils/deposit.util';
import { getCurrentVnYearMonth, getVnMonthRange } from '../../common/utils/vn-date.util';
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
    const vnNow = getCurrentVnYearMonth();
    const targetMonth = month ?? vnNow.month;
    const targetYear = year ?? vnNow.year;

    if (!Number.isInteger(targetMonth) || targetMonth < 1 || targetMonth > 12) {
      throw new BadRequestException('Tháng đối soát không hợp lệ (1–12)');
    }
    if (!Number.isInteger(targetYear) || targetYear < 2020 || targetYear > 2100) {
      throw new BadRequestException('Năm đối soát không hợp lệ');
    }

    const { start, end } = getVnMonthRange(targetYear, targetMonth);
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
    tutorId?: string | null,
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
    const rawDeposit = Number(
      tutorRequest?.depositAmount ??
        calculateDepositAmount(Number(tutorRequest?.budgetPerSession || cleanRate), sessionsPerWeek),
    );
    const priorRefundAgg = this.prisma.refundSlip?.aggregate
      ? await this.prisma.refundSlip.aggregate({
          _sum: { amount: true },
          where: {
            classId,
            ...(tutorId ? { tutorId } : {}),
          },
        })
      : null;
    const priorRefundedAmount = Number(priorRefundAgg?._sum?.amount ?? 0);
    const baseDeposit = Math.max(0, rawDeposit - priorRefundedAmount);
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
      priorRefundedAmount,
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
      maxDepositAmount?: number;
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
      const priorRefundAgg = tx.refundSlip?.aggregate
        ? await tx.refundSlip.aggregate({
            _sum: { amount: true },
            where: {
              classId: params.classId,
              tutorId: params.tutorId,
            },
          })
        : null;
      const priorRefunded = Number(priorRefundAgg?._sum?.amount ?? 0);
      const effectiveMaxDeposit =
        params.maxDepositAmount && params.maxDepositAmount > 0
          ? Math.max(0, Math.round(params.maxDepositAmount - priorRefunded))
          : 0;
      if (params.maxDepositAmount && params.maxDepositAmount > 0 && cleanAmount > effectiveMaxDeposit) {
        throw new BadRequestException(
          priorRefunded > 0
            ? `Số tiền hoàn cọc (${cleanAmount.toLocaleString('vi-VN')} đ) vượt quá phần cọc còn lại có thể hoàn (${effectiveMaxDeposit.toLocaleString('vi-VN')} đ; đã hoàn trước đó ${priorRefunded.toLocaleString('vi-VN')} đ)`
            : `Số tiền hoàn cọc (${cleanAmount.toLocaleString('vi-VN')} đ) không được vượt quá tiền cọc gốc (${effectiveMaxDeposit.toLocaleString('vi-VN')} đ)`,
        );
      }
      const defaultBank = await tx.tutorBankAccount.findFirst({
        where: { tutorId: params.tutorId, deletedAt: null },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      });
      const plainAccountNumber = defaultBank?.accountNumberEncrypted
        ? decryptText(defaultBank.accountNumberEncrypted)
        : null;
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
          accountNumber: plainAccountNumber,
        },
      });
      await tx.transaction.create({
        data: {
          tutorId: params.tutorId,
          classId: params.classId,
          type: TransactionType.DEPOSIT_REFUNDED,
          amount: cleanAmount,
          status: 'PENDING',
          reference: `Phiếu hoàn cọc #${createdRefundSlip.id.slice(0, 8)} (${params.actionLabel} — ${params.subjectLabel})`.slice(0, 255),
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
      targetClass.tutorId,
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
        tutorRequest: {
          select: {
            id: true,
            subject: true,
            depositAmount: true,
            budgetPerSession: true,
            sessionsPerWeek: true,
            finalSessionsPerWeek: true,
          },
        },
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
    const maxDepositAmount = Number(
      targetClass.tutorRequest?.depositAmount ??
        calculateDepositAmount(
          Number(targetClass.tutorRequest?.budgetPerSession || targetClass.hourlyRate || 0),
          Number(targetClass.tutorRequest?.finalSessionsPerWeek || targetClass.tutorRequest?.sessionsPerWeek || 2),
        ),
    );

    const txResult = await this.prisma.$transaction(async (tx) => {
      const lockRes = await tx.class.updateMany({
        where: { id: classId, status: { not: ClassStatus.CLOSED }, deletedAt: null },
        data: {
          status: ClassStatus.CLOSED,
          cancelReason: `[ĐÃ KẾT THÚC LỚP] ${cleanReason}`,
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Lớp học này đã được kết thúc trước đó');
      }
      const updated = await tx.class.findUnique({ where: { id: classId } });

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
        maxDepositAmount,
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

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'CLASS_CLOSED',
      entityType: 'Class',
      entityId: classId,
      oldValue: { status: targetClass.status },
      newValue: {
        status: ClassStatus.CLOSED,
        reason: cleanReason,
        cancelledFutureSessions: txResult.cancelledFutureSessions,
        faultType: options?.faultType || 'NO_TUTOR_FAULT',
        appliedKarmaPenalty: txResult.appliedKarmaPenalty,
        refundSlipId: txResult.refundSlip?.id || null,
      },
    });

    return txResult;
  }

  // 4. Lấy danh sách các yêu cầu Đổi gia sư & Hủy lớp đang PENDING (Dành cho Admin CRM)
  async getWarrantyRequests() {
    const claims = await this.prisma.warrantyClaim.findMany({
      where: { status: WarrantyStatus.PENDING },
      include: {
        class: {
          include: {
            student: true,
            tutor: { include: { user: { select: { phone: true } } } },
            parent: { include: { user: { select: { phone: true } } } },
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
          claim.class.tutorId,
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

        const maxDepositAmount = Number(
          origReq?.depositAmount ?? calculateDepositAmount(budgetPerSession, sessionsPerWeek),
        );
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
          maxDepositAmount,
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

  // 3. Gia sư xem lịch sử cọc và trạng thái cọc (trả về contract chuẩn cho Ví cọc & Dashboard Gia sư)
  async getTutorEscrowDeposits(tutorId: string) {
    const [requests, transactions] = await Promise.all([
      this.prisma.tutorRequest.findMany({
        where: {
          deletedAt: null,
          OR: [
            { proposedTutorId: tutorId, depositPaid: true },
            { proposedTutorId: tutorId, depositReceiptUrl: { not: null } },
            { classes: { some: { tutorId, deletedAt: null } } },
            { refundSlips: { some: { tutorId } } },
          ],
        },
        include: {
          parent: {
            select: {
              fullName: true,
              user: { select: { phone: true } },
            },
          },
          refundSlips: {
            where: { tutorId },
            orderBy: { createdAt: 'desc' },
          },
          classes: {
            where: { tutorId, deletedAt: null },
            select: { id: true, status: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.transaction.findMany({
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
          class: {
            select: {
              id: true,
              tutorRequestId: true,
              parent: { select: { fullName: true } },
              tutorRequest: { select: { id: true, subject: true, grade: true, sessionsPerWeek: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const coveredRequestIds = new Set<string>();
    const coveredClassIds = new Set<string>();

    const requestRows = requests.map((req) => {
      coveredRequestIds.add(req.id);
      const cls = req.classes?.[0] || null;
      if (cls?.id) coveredClassIds.add(cls.id);

      const baseDeposit = Number(
        req.depositAmount ?? calculateDepositAmount(req.budgetPerSession, req.sessionsPerWeek || 2),
      );
      const slips = req.refundSlips || [];
      const totalRefunded = slips.reduce((sum, s) => sum + Number(s.amount || 0), 0);
      const latestSlip = slips[0] || null;
      const reqPrefix = req.id.slice(0, 8);
      const relatedTxns = transactions.filter(
        (t) =>
          (cls?.id && t.classId === cls.id) ||
          (t.reference && (t.reference.includes(req.id) || t.reference.includes(reqPrefix))),
      );
      const forfeitedTx = relatedTxns.find(
        (t) => t.type === TransactionType.FORFEITED && t.status === TransactionStatus.SUCCESSFUL,
      );
      const feeConfirmedTx = relatedTxns.find(
        (t) => t.type === TransactionType.FEE_CONFIRMED && t.status === TransactionStatus.SUCCESSFUL,
      );

      let depositStatus:
        | 'PENDING_REVIEW'
        | 'HELD'
        | 'FEE_CONFIRMED'
        | 'REFUNDED_FULL'
        | 'REFUNDED_PARTIAL'
        | 'FORFEITED' = 'HELD';
      let depositReason = 'Đang giữ cọc bảo chứng trong thời gian dạy thử';

      if (!req.depositPaid && req.depositReceiptUrl && req.proposedTutorId === tutorId && slips.length === 0 && !cls) {
        depositStatus = 'PENDING_REVIEW';
        depositReason = 'Đã gửi biên lai chuyển khoản — Đang chờ Admin xác nhận';
      } else if (totalRefunded >= baseDeposit && baseDeposit > 0) {
        depositStatus = 'REFUNDED_FULL';
        depositReason = latestSlip?.reasonNote || 'Đã lập phiếu hoàn cọc 100%';
      } else if (totalRefunded > 0) {
        depositStatus = 'REFUNDED_PARTIAL';
        depositReason = latestSlip?.reasonNote || `Hoàn một phần (${totalRefunded.toLocaleString('vi-VN')} đ)`;
      } else if (forfeitedTx) {
        depositStatus = 'FORFEITED';
        depositReason = forfeitedTx.reference || 'Trung tâm giữ cọc theo kết quả phân xử';
      } else if (cls || feeConfirmedTx || req.status === RequestStatus.MATCHED) {
        depositStatus = 'FEE_CONFIRMED';
        depositReason = 'Đã xác nhận chuyển thành phí môi giới 1 lần khi mở lớp chính thức';
      }

      const isContactUnlocked = Boolean((req.depositPaid && req.proposedTutorId === tutorId) || cls);

      return {
        id: req.id,
        requestId: req.id,
        classId: cls?.id || null,
        subject: req.subject || 'Lớp gia sư',
        grade: req.grade || '',
        sessionsPerWeek: req.finalSessionsPerWeek || req.sessionsPerWeek || 2,
        parent: {
          fullName: req.parent?.fullName || 'Phụ huynh',
          user: {
            phone: isContactUnlocked ? req.parent?.user?.phone || null : null,
          },
        },
        depositAmount: baseDeposit,
        amount: baseDeposit,
        depositStatus,
        status: depositStatus,
        depositReason,
        isContactUnlocked,
        createdAt: req.depositPaidAt || req.depositSubmittedAt || req.updatedAt || req.createdAt,
      };
    });

    // Bổ sung các giao dịch FORFEITED/FEE_CONFIRMED không còn gắn proposedTutorId trên TutorRequest (vd: bị tịch thu cọc & reset về PUBLISHED)
    const extraTxRows: any[] = [];
    for (const tx of transactions) {
      if (tx.status !== TransactionStatus.SUCCESSFUL) continue;
      if (tx.type !== TransactionType.FORFEITED) continue;
      if (tx.classId && coveredClassIds.has(tx.classId)) continue;
      const refText = tx.reference || '';
      const alreadyCovered = Array.from(coveredRequestIds).some(
        (rid) => refText.includes(rid) || refText.includes(rid.slice(0, 8)),
      );
      if (alreadyCovered) continue;

      extraTxRows.push({
        id: tx.id,
        requestId: tx.class?.tutorRequestId || null,
        classId: tx.classId || null,
        subject: tx.class?.tutorRequest?.subject || 'Khoản cọc dạy thử',
        grade: tx.class?.tutorRequest?.grade || '',
        sessionsPerWeek: tx.class?.tutorRequest?.sessionsPerWeek || 2,
        parent: {
          fullName: tx.class?.parent?.fullName || 'Phụ huynh',
          user: { phone: null },
        },
        depositAmount: Number(tx.amount || 0),
        amount: Number(tx.amount || 0),
        depositStatus: 'FORFEITED',
        status: 'FORFEITED',
        depositReason: tx.reference || 'Trung tâm giữ cọc do vi phạm quy chế dạy thử',
        isContactUnlocked: false,
        createdAt: tx.createdAt,
      });
    }

    return [...requestRows, ...extraTxRows].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  private async markRefundTransactionSuccessful(tx: any, slip: { id: string; tutorId: string; amount: any; classId?: string | null; tutorRequestId?: string | null }) {
    if (!tx?.transaction) return;
    const slipPrefix = slip.id.slice(0, 8);
    const amountNum = Number(slip.amount || 0);

    const bySlip = await tx.transaction.updateMany({
      where: {
        tutorId: slip.tutorId,
        type: TransactionType.DEPOSIT_REFUNDED,
        status: TransactionStatus.PENDING,
        reference: { contains: slipPrefix },
      },
      data: { status: TransactionStatus.SUCCESSFUL },
    });
    if (bySlip.count > 0) return;

    if (slip.tutorRequestId) {
      const byReq = await tx.transaction.updateMany({
        where: {
          tutorId: slip.tutorId,
          type: TransactionType.DEPOSIT_REFUNDED,
          status: TransactionStatus.PENDING,
          reference: { contains: slip.tutorRequestId },
        },
        data: { status: TransactionStatus.SUCCESSFUL },
      });
      if (byReq.count > 0) return;
    }

    if (slip.classId) {
      const byClass = await tx.transaction.updateMany({
        where: {
          tutorId: slip.tutorId,
          classId: slip.classId,
          type: TransactionType.DEPOSIT_REFUNDED,
          status: TransactionStatus.PENDING,
        },
        data: { status: TransactionStatus.SUCCESSFUL },
      });
      if (byClass.count > 0) return;
    }

    const existingSuccess = tx.transaction.findFirst
      ? await tx.transaction.findFirst({
          where: {
            tutorId: slip.tutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            status: TransactionStatus.SUCCESSFUL,
            OR: [
              { reference: { contains: slipPrefix } },
              ...(slip.tutorRequestId ? [{ reference: { contains: slip.tutorRequestId } }] : []),
            ],
          },
          select: { id: true },
        })
      : null;

    if (!existingSuccess && tx.transaction.create && amountNum > 0) {
      await tx.transaction.create({
        data: {
          tutorId: slip.tutorId,
          classId: slip.classId || null,
          type: TransactionType.DEPOSIT_REFUNDED,
          amount: amountNum,
          status: TransactionStatus.SUCCESSFUL,
          reference: `Hoàn cọc thành công — Phiếu #${slipPrefix}`.slice(0, 255),
        },
      });
    }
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
    if (this.prisma.notification?.create) {
      await this.prisma.notification.create({
        data: {
          userId: slip.tutorId,
          type: NotificationType.WALLET_UPDATE,
          title: `Trung tâm đã chuyển khoản hoàn cọc ${Number(slip.amount).toLocaleString('vi-VN')} đ`,
          content: `Phiếu hoàn cọc #${slip.id.slice(0, 8).toUpperCase()}${cleanTxCode ? ` (Mã GD: ${cleanTxCode})` : ''} đã được chuyển khoản. Vui lòng kiểm tra tài khoản ngân hàng và xác nhận trong vòng 72 giờ.`,
          deepLink: '/tutor/refund-slips',
        },
      });
    }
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
    if (!this.prisma.refundSlip.findMany) {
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

    const overdueSlips = await this.prisma.refundSlip.findMany({
      where: {
        status: RefundStatus.TRANSFERRED,
        autoCompleteDeadline: { lte: now },
      },
      select: { id: true, tutorId: true, amount: true, classId: true, tutorRequestId: true },
    });

    let completedCount = 0;
    for (const slip of overdueSlips) {
      const singleRes = await this.prisma.refundSlip.updateMany({
        where: {
          id: slip.id,
          status: RefundStatus.TRANSFERRED,
          autoCompleteDeadline: { lte: now },
        },
        data: {
          status: RefundStatus.COMPLETED,
          confirmedAt: now,
        },
      });
      if (singleRes.count === 0) continue;

      completedCount++;
      await this.markRefundTransactionSuccessful(this.prisma, slip);
      if (this.prisma.notification?.create) {
        await this.prisma.notification.create({
          data: {
            userId: slip.tutorId,
            type: NotificationType.WALLET_UPDATE,
            title: `Tự động hoàn tất phiếu hoàn cọc #${slip.id.slice(0, 8).toUpperCase()}`,
            content: `Sau 72 giờ kể từ khi trung tâm chuyển khoản hoàn cọc ${Number(slip.amount).toLocaleString('vi-VN')} đ không có khiếu nại, phiếu đã tự động chuyển sang Hoàn tất.`,
            deepLink: '/tutor/refund-slips',
          },
        });
      }
    }

    return {
      completedCount,
      message:
        completedCount > 0
          ? `Đã tự động hoàn tất ${completedCount} phiếu hoàn cọc quá hạn 72h.`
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

    const runWork = async (tx: any) => {
      const updateRes = await tx.refundSlip.updateMany({
        where: { id: slipId, tutorId, status: RefundStatus.TRANSFERRED },
        data: {
          status: RefundStatus.COMPLETED,
          confirmedAt: new Date(),
        },
      });
      if (updateRes.count === 0) {
        throw new ConflictException('Phiếu hoàn cọc này đã được xác nhận hoặc thay đổi trạng thái');
      }

      await this.markRefundTransactionSuccessful(tx, slip);

      if (tx.user?.findMany && tx.notification?.create) {
        const admins = await tx.user.findMany({
          where: { role: UserRole.ADMIN, isActive: true },
          select: { id: true },
        });
        for (const staff of admins) {
          await tx.notification.create({
            data: {
              userId: staff.id,
              type: NotificationType.WALLET_UPDATE,
              title: `Gia sư xác nhận đã nhận tiền hoàn cọc #${slip.id.slice(0, 8).toUpperCase()}`,
              content: `Phiếu hoàn cọc ${Number(slip.amount).toLocaleString('vi-VN')} đ đã hoàn tất đối soát.`,
              deepLink: '/admin?tab=reports&sub=refund-slips',
            },
          });
        }
      }

      return tx.refundSlip.findUnique({ where: { id: slipId } });
    };

    return this.prisma.$transaction ? this.prisma.$transaction(runWork) : runWork(this.prisma);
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

    if (this.prisma.user?.findMany && this.prisma.notification?.create) {
      const admins = await this.prisma.user.findMany({
        where: { role: UserRole.ADMIN, isActive: true },
        select: { id: true },
      });
      for (const staff of admins) {
        await this.prisma.notification.create({
          data: {
            userId: staff.id,
            type: NotificationType.DISPUTE_ALERT,
            title: `[KHIẾU NẠI HOÀN CỌC] Gia sư báo chưa nhận tiền #${slip.id.slice(0, 8).toUpperCase()}`,
            content: `Số tiền ${Number(slip.amount).toLocaleString('vi-VN')} đ. Lý do: ${reason}`.slice(0, 500),
            deepLink: '/admin?tab=reports&sub=refund-slips',
          },
        });
      }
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

    const runWork = async (tx: any) => {
      const updateRes = await tx.refundSlip.updateMany({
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

      if (nextStatus === RefundStatus.COMPLETED) {
        await this.markRefundTransactionSuccessful(tx, slip);
      }

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: slip.tutorId,
            type: NotificationType.WALLET_UPDATE,
            title:
              nextStatus === RefundStatus.COMPLETED
                ? `Đã giải quyết khiếu nại hoàn cọc #${slip.id.slice(0, 8).toUpperCase()}`
                : `Trung tâm sẽ chuyển lại phiếu hoàn cọc #${slip.id.slice(0, 8).toUpperCase()}`,
            content: dto.note
              ? `Ghi chú xử lý từ Admin: ${dto.note}`
              : nextStatus === RefundStatus.COMPLETED
                ? 'Admin đã xác minh giao dịch chuyển khoản hoàn cọc thành công và đóng khiếu nại.'
                : 'Phiếu đã được mở lại sang trạng thái Chờ chuyển khoản để trung tâm thực hiện lại.',
            deepLink: '/tutor/refund-slips',
          },
        });
      }

      return tx.refundSlip.findUnique({ where: { id: slipId } });
    };

    const updated = this.prisma.$transaction
      ? await this.prisma.$transaction(runWork)
      : await runWork(this.prisma);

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

