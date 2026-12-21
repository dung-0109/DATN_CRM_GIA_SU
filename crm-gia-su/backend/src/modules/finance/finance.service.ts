import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { TransactionType, ClassStatus, NotificationType, SessionStatus, RefundStatus, UserRole, WarrantyStatus } from '@prisma/client';
import { decryptText, maskIdentityNumber } from '../../common/utils/crypto.util';
import { AuditLogService } from '../audit/audit.service';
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

  // 3. Phụ huynh Kích hoạt Bảo hành Đổi gia sư 30 ngày (lưu chuẩn bảng WarrantyClaim)
  async requestWarrantyClaim(parentId: string, classId: string, dto: { reason: string; notes?: string }) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        student: true,
        tutor: true,
        parent: true,
      },
    });

    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    if (targetClass.parentId !== parentId) {
      throw new ForbiddenException('Bạn không sở hữu lớp học này');
    }

    if (targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chính sách bảo hành đổi gia sư chỉ áp dụng cho lớp học chính thức');
    }

    // Kiểm tra thời hạn bảo hành 30 ngày kể từ ngày mở lớp
    const ageDays = (Date.now() - new Date(targetClass.createdAt).getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays > 30) {
      throw new BadRequestException('Lớp học đã quá thời hạn bảo hành đổi gia sư 30 ngày');
    }

    const existingPending = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (existingPending) {
      throw new BadRequestException('Lớp học này đang có một yêu cầu bảo hành chờ xử lý');
    }

    return this.prisma.$transaction(async (tx) => {
      const claim = await tx.warrantyClaim.create({
        data: {
          classId,
          parentId,
          oldTutorId: targetClass.tutorId,
          reason: dto.reason.trim(),
          notes: dto.notes?.trim() || null,
          status: WarrantyStatus.PENDING,
        },
      });

      // Tạo thông báo khẩn cấp cho Admin
      const admins = await tx.user.findMany({
        where: { role: UserRole.ADMIN, isActive: true },
        select: { id: true },
      });

      for (const staff of admins) {
        await tx.notification.create({
          data: {
            userId: staff.id,
            type: NotificationType.DISPUTE_ALERT,
            title: `🛡️ [BẢO HÀNH 30 NGÀY] Yêu cầu đổi gia sư lớp #${classId.slice(0, 8)}`,
            content: `Phụ huynh ${targetClass.parent.fullName} yêu cầu đổi gia sư cho học sinh ${targetClass.student.fullName} (Gia sư hiện tại: ${targetClass.tutor?.fullName || 'Chưa rõ'}). Lý do: ${dto.reason}. Số buổi còn lại bảo lưu: ${targetClass.remainingSessions} buổi.`,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: parentId,
          type: NotificationType.SYSTEM,
          title: '🛡️ Đã tiếp nhận yêu cầu bảo hành đổi gia sư',
          content: 'Hệ thống đã tiếp nhận yêu cầu bảo hành 30 ngày của bạn. Quản trị viên sẽ liên hệ trong vòng 24h để điều phối gia sư thay thế miễn phí.',
        },
      });

      return {
        message: 'Đã gửi yêu cầu bảo hành đổi gia sư thành công! Quản trị viên sẽ liên hệ trong 24h.',
        claim,
        class: targetClass,
      };
    });
  }

  // 4. Lấy danh sách các yêu cầu bảo hành đổi gia sư (Dành cho Admin CRM)
  async getWarrantyRequests() {
    const claims = await this.prisma.warrantyClaim.findMany({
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

    // Giữ tương thích ngược với cấu trúc UI Admin hiện có
    return claims.map((claim) => ({
      ...claim.class,
      warrantyClaimId: claim.id,
      warrantyStatus: claim.status,
      warrantyReason: claim.reason,
      warrantyNotes: claim.notes,
      cancelReason: `[BẢO HÀNH ĐỔI GIA SƯ 30 NGÀY] Lý do: ${claim.reason}. Ghi chú: ${claim.notes || 'Không có'}`,
    }));
  }

  // 5. Admin CRM Xử lý yêu cầu bảo hành đổi gia sư
  async resolveWarrantyRequest(
    classId: string,
    dto: { action: 'REPLACE_TUTOR' | 'DISMISS'; note?: string },
    adminUserId?: string,
  ) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { parent: true, student: true, tutor: true },
    });

    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    const pendingClaim = await this.prisma.warrantyClaim.findFirst({
      where: { classId, status: WarrantyStatus.PENDING },
    });
    if (!pendingClaim) {
      throw new BadRequestException('Lớp học này không có yêu cầu bảo hành nào đang chờ xử lý');
    }

    if (dto.action === 'REPLACE_TUTOR' && targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chỉ có thể đổi gia sư cho lớp đang giảng dạy chính thức');
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.action === 'REPLACE_TUTOR') {
        const claimRes = await tx.warrantyClaim.updateMany({
          where: { id: pendingClaim.id, status: WarrantyStatus.PENDING },
          data: {
            status: WarrantyStatus.APPROVED_REPLACE,
            resolutionNote: dto.note?.trim() || 'Phê duyệt đổi gia sư mới',
            resolvedBy: adminUserId || null,
            resolvedAt: new Date(),
          },
        });
        if (claimRes.count === 0) {
          throw new ConflictException('Yêu cầu bảo hành này đã được xử lý trước đó');
        }

        const updated = await tx.class.update({
          where: { id: classId },
          data: {
            tutorId: null,
            status: ClassStatus.OPEN,
            cancelReason: `Đã kích hoạt đổi gia sư mới theo chính sách bảo hành. Bảo lưu ${targetClass.remainingSessions} buổi học. Ghi chú: ${dto.note || ''}`,
          },
        });

        // Xóa mềm các buổi học tương lai chưa diễn ra của gia sư cũ (không hard-delete!)
        await tx.session.updateMany({
          where: {
            classId,
            status: SessionStatus.SCHEDULED,
            deletedAt: null,
          },
          data: { deletedAt: new Date() },
        });

        await tx.notification.create({
          data: {
            userId: targetClass.parentId,
            type: NotificationType.CLASS_UPDATE,
            title: '✅ Đã phê duyệt đổi gia sư mới',
            content: `Lớp học của con ${targetClass.student.fullName} đã được mở lại tuyển gia sư mới với số buổi bảo lưu là ${targetClass.remainingSessions} buổi.`,
          },
        });

        await this.auditLog?.log({
          userId: adminUserId,
          action: 'WARRANTY_RESOLVED',
          entityType: 'WarrantyClaim',
          entityId: pendingClaim.id,
          oldValue: { status: WarrantyStatus.PENDING, tutorId: targetClass.tutorId },
          newValue: { status: WarrantyStatus.APPROVED_REPLACE, action: dto.action, note: dto.note || null },
        });

        return {
          message: 'Đã phê duyệt đổi gia sư mới, lớp học đã được mở lại để matching gia sư khác!',
          class: updated,
        };
      } else {
        const claimRes = await tx.warrantyClaim.updateMany({
          where: { id: pendingClaim.id, status: WarrantyStatus.PENDING },
          data: {
            status: WarrantyStatus.DISMISSED,
            resolutionNote: dto.note?.trim() || 'Hòa giải tiếp tục học',
            resolvedBy: adminUserId || null,
            resolvedAt: new Date(),
          },
        });
        if (claimRes.count === 0) {
          throw new ConflictException('Yêu cầu bảo hành này đã được xử lý trước đó');
        }

        await this.auditLog?.log({
          userId: adminUserId,
          action: 'WARRANTY_RESOLVED',
          entityType: 'WarrantyClaim',
          entityId: pendingClaim.id,
          oldValue: { status: WarrantyStatus.PENDING },
          newValue: { status: WarrantyStatus.DISMISSED, action: dto.action, note: dto.note || null },
        });

        return {
          message: 'Đã xử lý hoàn tất yêu cầu bảo hành.',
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
          tutorRequest: { select: { id: true, subject: true, grade: true } },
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
    dto: { transferTxCode: string; receiptImageUrl?: string; note?: string },
    adminUserId?: string,
  ) {
    const slip = await this.prisma.refundSlip.findUnique({ where: { id: slipId } });
    if (!slip) throw new NotFoundException('Không tìm thấy phiếu hoàn cọc');
    if (slip.status !== RefundStatus.PENDING_TRANSFER) {
      throw new BadRequestException(
        `Chỉ có thể xác nhận chuyển tiền cho phiếu ở trạng thái Chờ chuyển (hiện tại: ${slip.status})`,
      );
    }

    const updateRes = await this.prisma.refundSlip.updateMany({
      where: { id: slipId, status: RefundStatus.PENDING_TRANSFER },
      data: {
        status: RefundStatus.TRANSFERRED,
        transferTxCode: dto.transferTxCode,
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
      newValue: { status: RefundStatus.TRANSFERRED, transferTxCode: dto.transferTxCode },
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

