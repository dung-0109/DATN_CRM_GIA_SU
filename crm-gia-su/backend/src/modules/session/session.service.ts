import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { 
  ClassStatus, 
  SessionStatus, 
} from '@prisma/client';
import { AuditLogService } from '../audit/audit.service';
import { KarmaService } from '../karma/karma.service';

@Injectable()
export class SessionService {
  constructor(
    private prisma: PrismaService,
    @Optional() private auditLog?: AuditLogService,
    @Optional() private karma?: KarmaService,
  ) {}

  async getSessionsByClass(
    classId: string,
    user?: { role: string; profileId: string },
  ) {
    if (!classId) {
      throw new BadRequestException('Thiếu mã lớp học (classId)');
    }
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      select: { id: true, parentId: true, tutorId: true, deletedAt: true },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (user && user.role !== 'ADMIN') {
      const isParentOwner = user.role === 'PARENT' && targetClass.parentId === user.profileId;
      const isTutorOwner = user.role === 'TUTOR' && targetClass.tutorId === user.profileId;
      if (!isParentOwner && !isTutorOwner) {
        throw new ForbiddenException('Bạn không có quyền xem danh sách buổi học của lớp này');
      }
    }

    return this.prisma.session.findMany({
      where: { classId, deletedAt: null },
      orderBy: { scheduledTime: 'desc' },
    });
  }

  async getDisputes() {
    const disputes = await this.prisma.session.findMany({
      where: { status: 'DISPUTED', deletedAt: null },
      include: {
        class: {
          include: {
            student: { select: { id: true, fullName: true, grade: true } },
            tutor: {
              select: {
                id: true,
                fullName: true,
                user: { select: { phone: true } },
              },
            },
            parent: {
              select: {
                id: true,
                fullName: true,
                user: { select: { phone: true } },
              },
            },
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return disputes.map((d) => ({
      ...d,
      parent: d.class.parent,
      reason: d.disputeReason,
    }));
  }

  async resolveDispute(sessionId: string, outcome: string, note: string, adminUserId?: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { class: { include: { tutor: true } } }
    });

    if (!session) throw new NotFoundException('Không tìm thấy khiếu nại');
    if (session.status !== 'DISPUTED') throw new BadRequestException('Buổi học không trong trạng thái khiếu nại');

    return this.prisma.$transaction(async (tx) => {
      const nextStatus =
        outcome === 'RESOLVED_CONFIRM'
          ? SessionStatus.CONFIRMED
          : SessionStatus.CANCELLED_BY_STUDENT;

      const mergedNotes = note?.trim()
        ? [session.tutorNotes, `[Admin phân xử: ${note.trim()}]`].filter(Boolean).join('\n')
        : session.tutorNotes;

      // Atomic conditional update tránh xử lý đúp khiếu nại
      const updateResult = await tx.session.updateMany({
        where: { id: sessionId, status: SessionStatus.DISPUTED },
        data: {
          status: nextStatus,
          disputeResolution: outcome as any,
          tutorNotes: mergedNotes,
        },
      });
      if (updateResult.count === 0) {
        throw new ConflictException('Khiếu nại buổi học này đã được xử lý trước đó');
      }

      // Khi xác nhận buổi học hợp lệ -> trừ số buổi còn lại; thua tranh chấp -> trừ -10 Karma
      if (outcome === 'RESOLVED_CONFIRM') {
        await tx.class.updateMany({
          where: { id: session.class.id, remainingSessions: { gt: 0 } },
          data: { remainingSessions: { decrement: 1 } },
        });
      } else if (session.class.tutor?.id) {
        await this.karma?.adjustKarma(
          {
            tutorId: session.class.tutor.id,
            delta: -10,
            reason: 'Thua tranh chấp buổi học sau khi Admin phân xử',
            refType: 'DISPUTE',
            refId: sessionId,
          },
          tx,
        );
      }

      const updatedSession = await tx.session.findUnique({ where: { id: sessionId } });
      await this.auditLog?.log({
        userId: adminUserId,
        action: 'SESSION_DISPUTE_RESOLVED',
        entityType: 'Session',
        entityId: sessionId,
        oldValue: { status: SessionStatus.DISPUTED },
        newValue: { status: nextStatus, outcome, note },
      });
      return { message: 'Đã giải quyết khiếu nại', session: updatedSession };
    });
  }

  async triggerAutoConfirm() {
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
    const sessions = await this.prisma.session.findMany({
      where: {
        status: SessionStatus.ATTENDED,
        deletedAt: null,
        actualEnd: { lte: fortyEightHoursAgo },
      },
      include: { class: true },
    });

    if (sessions.length === 0) return { message: 'Không có buổi học nào cần tự động duyệt', confirmedCount: 0 };

    let count = 0;
    await this.prisma.$transaction(async (tx) => {
      for (const s of sessions) {
        // Atomic conditional update tránh auto-confirm đúp với thao tác Phụ huynh
        const res = await tx.session.updateMany({
          where: { id: s.id, status: SessionStatus.ATTENDED },
          data: { status: SessionStatus.CONFIRMED },
        });
        if (res.count === 1) {
          await tx.class.updateMany({
            where: { id: s.class.id, remainingSessions: { gt: 0 } },
            data: { remainingSessions: { decrement: 1 } },
          });
          count++;
        }
      }
    });

    return { message: `Đã tự động duyệt ${count} buổi học.`, confirmedCount: count };
  }

  async recordAttendance(
    tutorId: string,
    dto: { sessionId?: string; classId: string; startTime: string; endTime: string; description?: string },
  ) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: dto.classId },
    });

    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    if (targetClass.tutorId !== tutorId) {
      throw new ForbiddenException('Bạn không phải là gia sư của lớp học này');
    }

    if (targetClass.status !== ClassStatus.TEACHING && targetClass.status !== ClassStatus.TRIAL) {
      throw new BadRequestException('Chỉ có thể điểm danh cho lớp đang học chính thức hoặc đang dạy thử');
    }

    const validateWindow = (actualStart: Date, actualEnd: Date) => {
      if (isNaN(actualStart.getTime()) || isNaN(actualEnd.getTime())) {
        throw new BadRequestException('Thời gian bắt đầu hoặc kết thúc điểm danh không hợp lệ');
      }
      if (actualEnd.getTime() <= actualStart.getTime()) {
        throw new BadRequestException('Giờ kết thúc phải sau giờ bắt đầu');
      }
      const durationMinutes = (actualEnd.getTime() - actualStart.getTime()) / (60 * 1000);
      if (durationMinutes < 30 || durationMinutes > 360) {
        throw new BadRequestException('Thời lượng buổi học điểm danh phải từ 30 phút đến 6 giờ');
      }
      if (actualStart.getTime() > Date.now() + 30 * 60 * 1000) {
        throw new BadRequestException('Không thể điểm danh trước thời gian học diễn ra hơn 30 phút');
      }
    };

    // Nếu điểm danh từ 1 ca SCHEDULED có sẵn -> cập nhật trực tiếp ca đó (tránh trùng lặp)
    if (dto.sessionId) {
      const existing = await this.prisma.session.findUnique({ where: { id: dto.sessionId } });
      if (!existing || existing.deletedAt || existing.classId !== dto.classId) {
        throw new NotFoundException('Không tìm thấy buổi học để điểm danh');
      }
      if (existing.status !== SessionStatus.SCHEDULED) {
        throw new BadRequestException('Buổi học này không ở trạng thái chờ học (SCHEDULED) để điểm danh');
      }
      if (existing.scheduledTime.getTime() > Date.now() + 30 * 60 * 1000) {
        throw new BadRequestException('Chưa đến giờ học (chỉ mở điểm danh trước giờ bắt đầu tối đa 30 phút)');
      }

      const actualStart = dto.startTime ? new Date(dto.startTime) : existing.scheduledTime;
      const actualEnd = dto.endTime
        ? new Date(dto.endTime)
        : new Date(actualStart.getTime() + 90 * 60 * 1000);
      validateWindow(actualStart, actualEnd);

      const updated = await this.prisma.session.update({
        where: { id: dto.sessionId },
        data: {
          actualStart,
          actualEnd,
          status: SessionStatus.ATTENDED,
          tutorNotes: dto.description || existing.tutorNotes || null,
        },
      });
      return {
        message: 'Đã điểm danh buổi học thành công! Chờ Phụ huynh xác nhận.',
        session: updated,
      };
    }

    if (!dto.startTime || !dto.endTime) {
      throw new BadRequestException('Vui lòng nhập đầy đủ giờ bắt đầu và kết thúc buổi học');
    }

    const actualStart = new Date(dto.startTime);
    const actualEnd = new Date(dto.endTime);
    validateWindow(actualStart, actualEnd);

    const overlapStart = new Date(actualStart.getTime() - 60 * 60 * 1000);
    const overlapEnd = new Date(actualEnd.getTime() + 60 * 60 * 1000);
    const duplicate = await this.prisma.session.findFirst({
      where: {
        classId: dto.classId,
        deletedAt: null,
        status: { in: [SessionStatus.ATTENDED, SessionStatus.CONFIRMED] },
        scheduledTime: { gte: overlapStart, lte: overlapEnd },
      },
    });
    if (duplicate) {
      throw new BadRequestException('Đã tồn tại bản ghi điểm danh trùng khung giờ này cho lớp học');
    }

    const session = await this.prisma.session.create({
      data: {
        classId: dto.classId,
        scheduledTime: actualStart,
        actualStart,
        actualEnd,
        status: SessionStatus.ATTENDED,
        tutorNotes: dto.description || null,
      },
    });

    return {
      message: 'Ghi nhận điểm danh buổi học thành công! Chờ Phụ huynh phê duyệt.',
      session,
    };
  }

  async parentConfirmSession(parentId: string, sessionId: string, dto: { rating?: number; feedback?: string }) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { class: { include: { tutor: true } } },
    });

    if (!session) {
      throw new NotFoundException('Không tìm thấy buổi học');
    }

    if (session.class.parentId !== parentId) {
      throw new ForbiddenException('Bạn không có quyền thao tác trên buổi học này');
    }

    if (session.status !== 'ATTENDED') {
      throw new BadRequestException('Buổi học chưa ở trạng thái chờ duyệt hoặc đã được xác nhận.');
    }

    return this.prisma.$transaction(async (tx) => {
      // Atomic conditional update chống race condition khi bấm đúp xác nhận buổi học
      const updateResult = await tx.session.updateMany({
        where: { id: sessionId, status: SessionStatus.ATTENDED },
        data: {
          status: SessionStatus.CONFIRMED,
          parentRating: dto.rating ? Number(dto.rating) : null,
          parentFeedback: dto.feedback || null,
        },
      });

      if (updateResult.count === 0) {
        throw new ConflictException('Buổi học đã được xác nhận hoặc không còn ở trạng thái chờ duyệt.');
      }

      // Trừ số buổi còn lại (không cộng ví lương; học phí do 2 bên tự thanh toán theo bảng đối soát tháng)
      await tx.class.updateMany({
        where: { id: session.classId, remainingSessions: { gt: 0 } },
        data: { remainingSessions: { decrement: 1 } },
      });

      const updatedSession = await tx.session.findUnique({ where: { id: sessionId } });
      return {
        message: 'Đã xác nhận hoàn thành buổi học! Buổi học đã được ghi nhận vào bảng đối soát tháng.',
        session: updatedSession,
      };
    });
  }

  async parentDisputeSession(parentId: string, sessionId: string, dto: { reason: string }) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { class: true },
    });

    if (!session || session.deletedAt) {
      throw new NotFoundException('Không tìm thấy buổi học');
    }

    if (session.class.parentId !== parentId) {
      throw new ForbiddenException('Bạn không có quyền thao tác trên buổi học này');
    }

    if (!dto?.reason || !dto.reason.trim()) {
      throw new BadRequestException('Vui lòng nhập lý do khiếu nại buổi học');
    }

    if (session.status !== SessionStatus.ATTENDED) {
      throw new BadRequestException(
        'Chỉ có thể khiếu nại buổi học đang chờ xác nhận (ATTENDED). Không thể khiếu nại buổi đã chốt hoặc chưa diễn ra.',
      );
    }

    const updatedResult = await this.prisma.session.updateMany({
      where: { id: sessionId, status: SessionStatus.ATTENDED },
      data: {
        status: SessionStatus.DISPUTED,
        disputeReason: dto.reason.trim(),
      },
    });
    if (updatedResult.count === 0) {
      throw new ConflictException('Buổi học đã thay đổi trạng thái, không thể gửi khiếu nại.');
    }

    const updated = await this.prisma.session.findUnique({ where: { id: sessionId } });
    return {
      message: 'Đã gửi khiếu nại buổi học tới Quản trị viên để giải quyết!',
      session: updated,
    };
  }
}
