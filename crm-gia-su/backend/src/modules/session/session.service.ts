import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { 
  ClassStatus, 
  NotificationType,
  SessionStatus,
  UserRole,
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
      orderBy: { scheduledTime: 'asc' },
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
    if (outcome !== 'RESOLVED_CONFIRM' && outcome !== 'RESOLVED_CANCEL') {
      throw new BadRequestException(
        'Kết quả giải quyết khiếu nại chỉ chấp nhận RESOLVED_CONFIRM hoặc RESOLVED_CANCEL',
      );
    }

    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { class: { include: { tutor: true, tutorRequest: { select: { subject: true } } } } },
    });

    if (!session || session.deletedAt) throw new NotFoundException('Không tìm thấy khiếu nại');
    if (session.status !== SessionStatus.DISPUTED) {
      throw new BadRequestException('Buổi học không trong trạng thái khiếu nại');
    }

    const updatedSession = await this.prisma.$transaction(async (tx) => {
      const nextStatus =
        outcome === 'RESOLVED_CONFIRM'
          ? SessionStatus.CONFIRMED
          : SessionStatus.CANCELLED_BY_TUTOR;

      const mergedNotes = note?.trim()
        ? [session.tutorNotes, `[Admin phân xử: ${note.trim()}]`].filter(Boolean).join('\n')
        : session.tutorNotes;

      // Atomic conditional update tránh xử lý đúp khiếu nại
      const updateResult = await tx.session.updateMany({
        where: { id: sessionId, status: SessionStatus.DISPUTED, deletedAt: null },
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

      const subjectLabel = session.class.tutorRequest?.subject || 'Lớp học';
      const verdictText =
        outcome === 'RESOLVED_CONFIRM'
          ? 'Công nhận buổi học hợp lệ (tính vào đối soát tháng)'
          : 'Hủy buổi học do lỗi gia sư (không tính vào đối soát tháng)';
      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: session.class.parentId,
            type: NotificationType.DISPUTE_ALERT,
            title: `Admin đã phân xử khiếu nại buổi học (${subjectLabel})`,
            content: `Kết quả: ${verdictText}.${note?.trim() ? ` Ghi chú: ${note.trim()}` : ''}`,
            deepLink: '/client/attendance',
          },
        });
        if (session.class.tutorId) {
          await tx.notification.create({
            data: {
              userId: session.class.tutorId,
              type: NotificationType.DISPUTE_ALERT,
              title: `Admin đã phân xử khiếu nại buổi học (${subjectLabel})`,
              content: `Kết quả: ${verdictText}.${outcome === 'RESOLVED_CANCEL' ? ' Hệ thống đã trừ -10 điểm Karma.' : ''}${note?.trim() ? ` Ghi chú: ${note.trim()}` : ''}`,
              deepLink: '/tutor/attendance',
            },
          });
        }
      }

      return tx.session.findUnique({ where: { id: sessionId } });
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'SESSION_DISPUTE_RESOLVED',
      entityType: 'Session',
      entityId: sessionId,
      oldValue: { status: SessionStatus.DISPUTED },
      newValue: { status: updatedSession?.status, outcome, note: note?.trim() || null },
    });
    return { message: 'Đã giải quyết khiếu nại', session: updatedSession };
  }

  async triggerAutoConfirm() {
    const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
    const sessions = await this.prisma.session.findMany({
      where: {
        status: SessionStatus.ATTENDED,
        deletedAt: null,
        class: { deletedAt: null },
        actualEnd: { lte: fortyEightHoursAgo },
        updatedAt: { lte: fortyEightHoursAgo },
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
      include: {
        tutorRequest: { select: { subject: true } },
        classSchedules: {
          where: { deletedAt: null, isActive: true },
          select: { dayOfWeek: true, slotStart: true, slotEnd: true },
        },
      },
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
      const nowMs = Date.now();
      if (actualStart.getTime() > nowMs + 30 * 60 * 1000) {
        throw new BadRequestException('Không thể điểm danh trước thời gian học diễn ra hơn 30 phút');
      }
      if (actualEnd.getTime() > nowMs + 30 * 60 * 1000) {
        throw new BadRequestException('Chưa tới thời gian kết thúc buổi học để xác nhận hoàn thành');
      }
      const maxBackdateMs = 48 * 60 * 60 * 1000; // Tối đa 2 ngày (48 giờ) sau giờ học kết thúc
      if (nowMs - actualEnd.getTime() > maxBackdateMs) {
        throw new BadRequestException(
          'Chỉ được phép điểm danh bổ sung trong vòng tối đa 2 ngày (48 giờ) kể từ khi buổi học kết thúc',
        );
      }
      if (targetClass.createdAt && actualStart.getTime() < targetClass.createdAt.getTime() - 60 * 60 * 1000) {
        throw new BadRequestException('Thời gian điểm danh không thể trước ngày lớp học được mở');
      }
    };

    const subjectLabel = targetClass.tutorRequest?.subject || 'Lớp học';

    const getScheduledDurationMinutes = (scheduledTime: Date, schedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>): number => {
      if (!schedules || schedules.length === 0) return 90;
      const vn = new Date(scheduledTime.getTime() + 7 * 60 * 60 * 1000);
      const jsDay = vn.getUTCDay();
      const hh = String(vn.getUTCHours()).padStart(2, '0');
      const mi = String(vn.getUTCMinutes()).padStart(2, '0');
      const hm = `${hh}:${mi}`;
      const matchDay = (d: number) => (d === 8 || d === 0 ? jsDay === 0 : d === jsDay + 1);
      const matched =
        schedules.find((s) => matchDay(s.dayOfWeek) && s.slotStart === hm) ||
        schedules.find((s) => matchDay(s.dayOfWeek));
      if (matched?.slotStart && matched?.slotEnd) {
        const [sh, sm] = matched.slotStart.split(':').map(Number);
        const [eh, em] = matched.slotEnd.split(':').map(Number);
        const diff = eh * 60 + em - (sh * 60 + sm);
        if (diff >= 30 && diff <= 360) return diff;
      }
      return 90;
    };

    // Nếu điểm danh từ 1 ca SCHEDULED có sẵn -> atomic update tránh race với đơn nghỉ/điểm danh đúp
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

      const schedDurMins = getScheduledDurationMinutes(existing.scheduledTime, (targetClass as any).classSchedules);
      const scheduledEndMs = existing.scheduledTime.getTime() + schedDurMins * 60 * 1000;
      const maxBackdateMs = 48 * 60 * 60 * 1000;
      if (Date.now() - scheduledEndMs > maxBackdateMs) {
        throw new BadRequestException(
          'Buổi học theo lịch này đã quá hạn điểm danh bổ sung (tối đa 48 giờ kể từ khi buổi học kết thúc)',
        );
      }

      const actualStart = dto.startTime ? new Date(dto.startTime) : existing.scheduledTime;
      const actualEnd = dto.endTime
        ? new Date(dto.endTime)
        : new Date(actualStart.getTime() + schedDurMins * 60 * 1000);
      validateWindow(actualStart, actualEnd);

      if (Math.abs(actualStart.getTime() - existing.scheduledTime.getTime()) > 24 * 60 * 60 * 1000) {
        throw new BadRequestException(
          'Giờ điểm danh thực tế không được lệch quá 24 giờ so với thời gian dự kiến của buổi học',
        );
      }

      const runScheduled = async (tx: any) => {
        if (tx.session.updateMany) {
          const lock = await tx.session.updateMany({
            where: { id: dto.sessionId, classId: dto.classId, status: SessionStatus.SCHEDULED, deletedAt: null },
            data: {
              actualStart,
              actualEnd,
              status: SessionStatus.ATTENDED,
              tutorNotes: dto.description || existing.tutorNotes || null,
            },
          });
          if (lock.count === 0) {
            throw new ConflictException('Buổi học này đã được điểm danh hoặc thay đổi trạng thái trước đó');
          }
        } else {
          await tx.session.update({
            where: { id: dto.sessionId },
            data: {
              actualStart,
              actualEnd,
              status: SessionStatus.ATTENDED,
              tutorNotes: dto.description || existing.tutorNotes || null,
            },
          });
        }

        // Tự động đóng các đơn xin nghỉ còn PENDING gắn với ca học vừa được điểm danh (tránh treo PENDING vĩnh viễn)
        if (tx.tutorLeave?.updateMany) {
          await tx.tutorLeave.updateMany({
            where: { sessionId: dto.sessionId, status: 'PENDING' },
            data: { status: 'REJECTED' },
          });
        }
        if (tx.studentLeave?.updateMany) {
          await tx.studentLeave.updateMany({
            where: { sessionId: dto.sessionId, status: 'PENDING' },
            data: { status: 'REJECTED' },
          });
        }

        if (tx.notification?.create) {
          await tx.notification.create({
            data: {
              userId: targetClass.parentId,
              type: NotificationType.SESSION_CONFIRM_REQUEST,
              title: `Gia sư đã điểm danh buổi học (${subjectLabel})`,
              content: 'Vui lòng kiểm tra nhật ký bài học và xác nhận hoàn thành trong vòng 48 giờ.',
              deepLink: '/client/attendance',
            },
          });
        }

        return tx.session.findUnique({ where: { id: dto.sessionId } });
      };

      const updated = this.prisma.$transaction
        ? await this.prisma.$transaction(runScheduled)
        : await runScheduled(this.prisma);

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

    const runAdhoc = async (tx: any) => {
      // Kiểm tra giao khoảng thực tế [startA, endA) ∩ [startB, endB) trong cửa sổ ±6 giờ
      const windowStart = new Date(actualStart.getTime() - 6 * 60 * 60 * 1000);
      const windowEnd = new Date(actualEnd.getTime() + 6 * 60 * 60 * 1000);
      const candidates = tx.session.findMany
        ? await tx.session.findMany({
            where: {
              deletedAt: null,
              status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED, SessionStatus.DISPUTED] },
              scheduledTime: { gte: windowStart, lte: windowEnd },
              class: {
                deletedAt: null,
                OR: [
                  { id: dto.classId },
                  { tutorId },
                  { studentId: targetClass.studentId },
                ],
              },
            },
            include: {
              class: {
                select: {
                  classSchedules: {
                    where: { deletedAt: null, isActive: true },
                    select: { dayOfWeek: true, slotStart: true, slotEnd: true },
                  },
                },
              },
            },
          })
        : (await tx.session.findFirst({
            where: {
              deletedAt: null,
              status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED, SessionStatus.DISPUTED] },
              scheduledTime: { gte: windowStart, lte: windowEnd },
              class: {
                deletedAt: null,
                OR: [
                  { id: dto.classId },
                  { tutorId },
                  { studentId: targetClass.studentId },
                ],
              },
            },
          }))
            ? [
                await tx.session.findFirst({
                  where: {
                    deletedAt: null,
                    status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED, SessionStatus.DISPUTED] },
                    scheduledTime: { gte: windowStart, lte: windowEnd },
                  },
                }),
              ].filter(Boolean)
            : [];

      const hasOverlap = candidates.some((existingSess: any) => {
        const sStart = new Date(existingSess.actualStart || existingSess.scheduledTime).getTime();
        const sDurMins = getScheduledDurationMinutes(
          new Date(existingSess.scheduledTime),
          existingSess.class?.classSchedules,
        );
        const sEnd = existingSess.actualEnd
          ? new Date(existingSess.actualEnd).getTime()
          : sStart + sDurMins * 60 * 1000;
        return actualStart.getTime() < sEnd && actualEnd.getTime() > sStart;
      });

      if (hasOverlap) {
        throw new BadRequestException('Đã tồn tại lịch học hoặc bản ghi điểm danh trùng khung giờ này');
      }

      const session = await tx.session.create({
        data: {
          classId: dto.classId,
          scheduledTime: actualStart,
          actualStart,
          actualEnd,
          status: SessionStatus.ATTENDED,
          tutorNotes: dto.description || null,
        },
      });

      // Đồng bộ remainingSessions cho buổi phát sinh (khi phụ huynh xác nhận sẽ trừ lại 1, không ăn lẹm ca tương lai)
      if (tx.class?.update) {
        await tx.class.update({
          where: { id: dto.classId },
          data: { remainingSessions: { increment: 1 } },
        });
      }

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: targetClass.parentId,
            type: NotificationType.SESSION_CONFIRM_REQUEST,
            title: `Gia sư đã ghi nhận buổi học (${subjectLabel})`,
            content: 'Vui lòng kiểm tra nhật ký bài học và xác nhận hoàn thành trong vòng 48 giờ.',
            deepLink: '/client/attendance',
          },
        });
      }

      return session;
    };

    const session = this.prisma.$transaction
      ? await this.prisma.$transaction(runAdhoc)
      : await runAdhoc(this.prisma);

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

    if (!session || session.deletedAt || !session.class || session.class.deletedAt) {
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

    if (this.prisma.notification?.create) {
      if (session.class.tutorId) {
        await this.prisma.notification.create({
          data: {
            userId: session.class.tutorId,
            type: NotificationType.DISPUTE_ALERT,
            title: 'Phụ huynh đã gửi khiếu nại buổi học',
            content: `Lý do: ${dto.reason.trim()}. Quản trị viên sẽ xác minh và phân xử.`,
            deepLink: '/tutor/attendance',
          },
        });
      }
      if (this.prisma.user?.findMany) {
        const admins = await this.prisma.user.findMany({
          where: { role: UserRole.ADMIN, isActive: true },
          select: { id: true },
        });
        for (const admin of admins) {
          await this.prisma.notification.create({
            data: {
              userId: admin.id,
              type: NotificationType.DISPUTE_ALERT,
              title: '[KHIẾU NẠI CA DẠY] Phụ huynh gửi khiếu nại buổi học',
              content: `Lý do: ${dto.reason.trim()}`,
              deepLink: '/admin?tab=disputes&sub=disputes',
            },
          });
        }
      }
    }

    return {
      message: 'Đã gửi khiếu nại buổi học tới Quản trị viên để giải quyết!',
      session: updated,
    };
  }
}
