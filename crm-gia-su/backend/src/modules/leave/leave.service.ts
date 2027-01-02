import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RequestTutorLeaveDto } from './dto/request-tutor-leave.dto';
import { RequestStudentLeaveDto } from './dto/request-student-leave.dto';
import { LeaveStatus, SessionStatus, ClassStatus, NotificationType } from '@prisma/client';
import { KarmaService } from '../karma/karma.service';

@Injectable()
export class LeaveService {
  constructor(
    private prisma: PrismaService,
    @Optional() private karma?: KarmaService,
  ) {}

  private formatVnDate(date: Date): string {
    const vn = new Date(date.getTime() + 7 * 60 * 60 * 1000);
    const d = String(vn.getUTCDate()).padStart(2, '0');
    const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
    const y = vn.getUTCFullYear();
    return `${d}/${m}/${y}`;
  }

  private async validateLeaveAndMakeupConflict(
    client: any,
    session: {
      id: string;
      classId: string;
      scheduledTime: Date;
      class: { studentId: string; tutorId: string | null; status: ClassStatus };
    },
    proposedTimeRaw?: string | Date | null,
    excludeLeaveId?: string,
  ): Promise<Date | null> {
    if (session.class.status !== ClassStatus.TEACHING && session.class.status !== ClassStatus.TRIAL) {
      throw new BadRequestException('Lớp học đã kết thúc hoặc tạm ngưng, không thể xin nghỉ / học bù');
    }

    const [pendingTutorLeave, pendingStudentLeave] = await Promise.all([
      client.tutorLeave.findFirst({
        where: {
          sessionId: session.id,
          status: LeaveStatus.PENDING,
          ...(excludeLeaveId ? { id: { not: excludeLeaveId } } : {}),
        },
      }),
      client.studentLeave.findFirst({
        where: {
          sessionId: session.id,
          status: LeaveStatus.PENDING,
          ...(excludeLeaveId ? { id: { not: excludeLeaveId } } : {}),
        },
      }),
    ]);

    if (pendingTutorLeave || pendingStudentLeave) {
      throw new BadRequestException('Buổi học này đang có đơn xin nghỉ chờ duyệt, không thể gửi trùng đơn');
    }

    if (!proposedTimeRaw) {
      // Cho phép nghỉ hẳn không dạy bù
      return null;
    }

    const makeupDate = new Date(proposedTimeRaw);
    if (isNaN(makeupDate.getTime())) {
      throw new BadRequestException('Thời gian học bù đề xuất không hợp lệ');
    }
    if (makeupDate.getTime() <= Date.now()) {
      throw new BadRequestException('Thời gian học bù phải nằm ở tương lai');
    }

    const windowStart = new Date(makeupDate.getTime() - 90 * 60 * 1000);
    const windowEnd = new Date(makeupDate.getTime() + 90 * 60 * 1000);

    const studentConflict = await client.session.findFirst({
      where: {
        id: { not: session.id },
        deletedAt: null,
        status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED, SessionStatus.DISPUTED] },
        scheduledTime: { gt: windowStart, lt: windowEnd },
        class: {
          deletedAt: null,
          studentId: session.class.studentId,
          status: { in: [ClassStatus.TEACHING, ClassStatus.TRIAL] },
        },
      },
      include: { class: { include: { tutorRequest: { select: { subject: true } } } } },
    });

    if (studentConflict) {
      throw new BadRequestException(
        `Giờ học bù đề xuất bị trùng với lịch học môn ${studentConflict.class.tutorRequest?.subject || 'khác'} của học sinh`,
      );
    }

    if (session.class.tutorId) {
      const tutorConflict = await client.session.findFirst({
        where: {
          id: { not: session.id },
          deletedAt: null,
          status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED, SessionStatus.DISPUTED] },
          scheduledTime: { gt: windowStart, lt: windowEnd },
          class: {
            deletedAt: null,
            tutorId: session.class.tutorId,
            status: { in: [ClassStatus.TEACHING, ClassStatus.TRIAL] },
          },
        },
        include: { class: { include: { student: { select: { fullName: true } } } } },
      });

      if (tutorConflict) {
        throw new BadRequestException(
          `Giờ dạy bù đề xuất bị trùng với lịch dạy của học sinh ${tutorConflict.class.student?.fullName || 'khác'}`,
        );
      }
    }

    return makeupDate;
  }

  async requestTutorLeave(tutorId: string, dto: RequestTutorLeaveDto) {
    const runWork = async (tx: any) => {
      const session = await tx.session.findUnique({
        where: { id: dto.sessionId },
        include: { class: { include: { tutorRequest: { select: { subject: true } } } } },
      });

      if (!session || session.deletedAt || !session.class || session.class.deletedAt) {
        throw new NotFoundException('Không tìm thấy buổi học');
      }

      if (session.class.tutorId !== tutorId) {
        throw new ForbiddenException('Bạn không phải Gia sư đảm nhận lớp học này');
      }

      if (session.status !== SessionStatus.SCHEDULED) {
        throw new BadRequestException('Chỉ có thể xin nghỉ cho buổi học ở trạng thái SCHEDULED');
      }

      const requestTime = new Date();
      const sessionTime = new Date(session.scheduledTime);
      if (sessionTime.getTime() <= requestTime.getTime()) {
        throw new BadRequestException('Không thể xin nghỉ cho buổi học đã qua hoặc đang diễn ra');
      }

      const makeupDate = await this.validateLeaveAndMakeupConflict(
        tx,
        session,
        dto.rescheduleSuggested,
      );

      // Kiểm tra báo trước 24 giờ
      const diffHours = (sessionTime.getTime() - requestTime.getTime()) / (1000 * 60 * 60);
      const isLateLeave = diffHours < 24;

      const created = await tx.tutorLeave.create({
        data: {
          sessionId: dto.sessionId,
          tutorId,
          requestTime,
          reason: dto.reason,
          status: LeaveStatus.PENDING,
          rescheduleSuggested: makeupDate,
          isLateLeave,
        },
      });

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: session.class.parentId,
            type: NotificationType.LEAVE_APPROVAL,
            title: `Gia sư xin nghỉ buổi học (${session.class.tutorRequest?.subject || 'Lớp học'})`,
            content: `Buổi ngày ${this.formatVnDate(sessionTime)}. Lý do: ${dto.reason}.${makeupDate ? ` Đề xuất dạy bù: ${this.formatVnDate(makeupDate)}.` : ' (Không đề xuất dạy bù)'}`,
            deepLink: '/client/leaves',
          },
        });
      }

      return created;
    };

    return this.prisma.$transaction ? this.prisma.$transaction(runWork) : runWork(this.prisma);
  }

  async approveTutorLeave(parentId: string, leaveId: string) {
    const leave = await this.prisma.tutorLeave.findUnique({
      where: { id: leaveId },
      include: {
        session: {
          include: { class: { include: { tutorRequest: { select: { subject: true } } } } },
        },
      },
    });

    if (!leave || !leave.session || leave.session.deletedAt || !leave.session.class || leave.session.class.deletedAt) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ của Gia sư');
    }

    if (leave.session.class.parentId !== parentId) {
      throw new ForbiddenException('Lớp học này không thuộc quyền sở hữu của bạn');
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Đơn xin nghỉ này đã được xử lý trước đó');
    }
    if (leave.session.status !== SessionStatus.SCHEDULED) {
      throw new BadRequestException('Buổi học gốc không còn ở trạng thái SCHEDULED để duyệt nghỉ');
    }

    return this.prisma.$transaction(async (tx) => {
      // Luôn kiểm tra trạng thái lớp & trùng lịch (kể cả đơn nghỉ không dạy bù)
      await this.validateLeaveAndMakeupConflict(
        tx,
        leave.session,
        leave.rescheduleSuggested,
        leaveId,
      );

      // 1. Atomic conditional update tránh duyệt đúp đơn nghỉ
      const approveRes = await tx.tutorLeave.updateMany({
        where: { id: leaveId, status: LeaveStatus.PENDING },
        data: {
          status: LeaveStatus.APPROVED,
          parentApprovedAt: new Date(),
        },
      });
      if (approveRes.count === 0) {
        throw new ConflictException('Đơn xin nghỉ này đã được xử lý trước đó');
      }
      const updatedLeave = await tx.tutorLeave.findUnique({ where: { id: leaveId } });

      // 2. Atomic conditional update chuyển buổi học gốc sang CANCELLED_BY_TUTOR (chống race với điểm danh)
      if (tx.session.updateMany) {
        const sessRes = await tx.session.updateMany({
          where: { id: leave.sessionId, status: SessionStatus.SCHEDULED, deletedAt: null },
          data: { status: SessionStatus.CANCELLED_BY_TUTOR },
        });
        if (sessRes.count === 0) {
          throw new ConflictException('Buổi học gốc đã thay đổi trạng thái (đã điểm danh hoặc đã hủy)');
        }
      } else {
        await tx.session.update({
          where: { id: leave.sessionId },
          data: { status: SessionStatus.CANCELLED_BY_TUTOR },
        });
      }

      // 3. Tự động tạo buổi dạy bù mới ở trạng thái SCHEDULED (hoặc giảm remainingSessions nếu nghỉ không bù)
      if (leave.rescheduleSuggested) {
        await tx.session.create({
          data: {
            classId: leave.session.classId,
            scheduledTime: leave.rescheduleSuggested,
            status: SessionStatus.SCHEDULED,
            tutorNotes: `Dạy bù cho buổi học ngày ${this.formatVnDate(leave.session.scheduledTime)} bị huỷ do Gia sư nghỉ`,
          },
        });
      } else if (tx.class?.updateMany) {
        await tx.class.updateMany({
          where: { id: leave.session.classId, remainingSessions: { gt: 0 } },
          data: { remainingSessions: { decrement: 1 } },
        });
      }

      // 4. Báo nghỉ muộn < 24h -> trừ -5 điểm tín nhiệm Karma (USP 2)
      if (leave.isLateLeave) {
        await this.karma?.adjustKarma(
          {
            tutorId: leave.tutorId,
            delta: -5,
            reason: 'Báo nghỉ dạy muộn dưới 24 giờ trước buổi học',
            refType: 'LEAVE',
            refId: leaveId,
          },
          tx,
        );
      }

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: leave.tutorId,
            type: NotificationType.LEAVE_APPROVAL,
            title: `Phụ huynh đã duyệt đơn xin nghỉ (${leave.session.class.tutorRequest?.subject || 'Lớp học'})`,
            content: leave.rescheduleSuggested
              ? `Buổi ngày ${this.formatVnDate(leave.session.scheduledTime)} đã chuyển sang dạy bù ngày ${this.formatVnDate(leave.rescheduleSuggested)}.`
              : `Đơn xin nghỉ buổi ngày ${this.formatVnDate(leave.session.scheduledTime)} đã được phụ huynh đồng ý.`,
            deepLink: '/tutor/leaves',
          },
        });
      }

      return {
        message: leave.rescheduleSuggested
          ? 'Đã duyệt đơn nghỉ học của Gia sư và tự động lên lịch học bù mới!'
          : 'Đã duyệt đơn nghỉ học (không dạy bù) của Gia sư!',
        leave: updatedLeave,
      };
    });
  }

  async rejectTutorLeave(parentId: string, leaveId: string) {
    const leave = await this.prisma.tutorLeave.findUnique({
      where: { id: leaveId },
      include: { session: { include: { class: { include: { tutorRequest: { select: { subject: true } } } } } } },
    });
    if (!leave || !leave.session || leave.session.deletedAt || !leave.session.class || leave.session.class.deletedAt) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ của Gia sư');
    }
    if (leave.session.class.parentId !== parentId) {
      throw new ForbiddenException('Lớp học này không thuộc quyền sở hữu của bạn');
    }
    const res = await this.prisma.tutorLeave.updateMany({
      where: { id: leaveId, status: LeaveStatus.PENDING },
      data: { status: LeaveStatus.REJECTED },
    });
    if (res.count === 0) {
      throw new ConflictException('Đơn xin nghỉ này đã được xử lý trước đó');
    }
    const updatedLeave = await this.prisma.tutorLeave.findUnique({ where: { id: leaveId } });
    if (this.prisma.notification?.create) {
      await this.prisma.notification.create({
        data: {
          userId: leave.tutorId,
          type: NotificationType.LEAVE_APPROVAL,
          title: `Phụ huynh chưa đồng ý đơn xin nghỉ (${leave.session.class.tutorRequest?.subject || 'Lớp học'})`,
          content: `Đơn xin nghỉ buổi ngày ${this.formatVnDate(leave.session.scheduledTime)} bị từ chối. Vui lòng trao đổi lại với gia đình.`,
          deepLink: '/tutor/leaves',
        },
      });
    }
    return {
      message: 'Đã từ chối đơn xin nghỉ học của Gia sư.',
      leave: updatedLeave,
    };
  }

  async requestStudentLeave(parentId: string, dto: RequestStudentLeaveDto) {
    const runWork = async (tx: any) => {
      const session = await tx.session.findUnique({
        where: { id: dto.sessionId },
        include: { class: { include: { tutorRequest: { select: { subject: true } } } } },
      });

      if (!session || session.deletedAt || !session.class || session.class.deletedAt) {
        throw new NotFoundException('Không tìm thấy buổi học');
      }

      if (session.class.parentId !== parentId) {
        throw new ForbiddenException('Lớp học này không thuộc quyền quản trị của bạn');
      }

      if (session.status !== SessionStatus.SCHEDULED) {
        throw new BadRequestException('Chỉ có thể xin nghỉ cho buổi học ở trạng thái SCHEDULED');
      }

      const requestTime = new Date();
      const sessionTime = new Date(session.scheduledTime);
      if (sessionTime.getTime() <= requestTime.getTime()) {
        throw new BadRequestException('Không thể xin nghỉ cho buổi học đã qua hoặc đang diễn ra');
      }

      const makeupDate = await this.validateLeaveAndMakeupConflict(
        tx,
        session,
        dto.rescheduledTo,
      );

      // Kiểm tra báo trước 4 giờ (chỉ gắn nhắc nhở, không trừ buổi/phí)
      const diffHours = (sessionTime.getTime() - requestTime.getTime()) / (1000 * 60 * 60);
      const isLateLeave = diffHours < 4;

      const created = await tx.studentLeave.create({
        data: {
          sessionId: dto.sessionId,
          studentId: session.class.studentId,
          requestTime,
          reason: dto.reason,
          status: LeaveStatus.PENDING,
          parentApprovedAt: requestTime,
          isLateLeave,
          rescheduledTo: makeupDate,
        },
      });

      if (session.class.tutorId && tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: session.class.tutorId,
            type: NotificationType.LEAVE_APPROVAL,
            title: `Học sinh xin nghỉ buổi học (${session.class.tutorRequest?.subject || 'Lớp học'})`,
            content: `Buổi ngày ${this.formatVnDate(sessionTime)}. Lý do: ${dto.reason}.${makeupDate ? ` Đề xuất học bù: ${this.formatVnDate(makeupDate)}.` : ' (Không đề xuất học bù)'}`,
            deepLink: '/tutor/leaves',
          },
        });
      }

      return created;
    };

    return this.prisma.$transaction ? this.prisma.$transaction(runWork) : runWork(this.prisma);
  }

  async approveStudentLeave(tutorId: string, leaveId: string) {
    const leave = await this.prisma.studentLeave.findUnique({
      where: { id: leaveId },
      include: {
        session: {
          include: { class: { include: { tutorRequest: { select: { subject: true } } } } },
        },
      },
    });

    if (!leave || !leave.session || leave.session.deletedAt || !leave.session.class || leave.session.class.deletedAt) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ học của Học sinh');
    }

    if (leave.session.class.tutorId !== tutorId) {
      throw new ForbiddenException('Bạn không phải Gia sư đảm nhận lớp học này');
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Đơn xin nghỉ học này đã được xử lý trước đó');
    }
    if (leave.session.status !== SessionStatus.SCHEDULED) {
      throw new BadRequestException('Buổi học gốc không còn ở trạng thái SCHEDULED để duyệt nghỉ');
    }

    return this.prisma.$transaction(async (tx) => {
      // Luôn kiểm tra trạng thái lớp & trùng lịch (kể cả đơn nghỉ không học bù)
      await this.validateLeaveAndMakeupConflict(
        tx,
        leave.session,
        leave.rescheduledTo,
        leaveId,
      );

      // 1. Atomic conditional update tránh duyệt đúp đơn nghỉ học sinh
      const approveRes = await tx.studentLeave.updateMany({
        where: { id: leaveId, status: LeaveStatus.PENDING },
        data: { status: LeaveStatus.APPROVED },
      });
      if (approveRes.count === 0) {
        throw new ConflictException('Đơn xin nghỉ học này đã được xử lý trước đó');
      }
      const updatedLeave = await tx.studentLeave.findUnique({ where: { id: leaveId } });

      // 2. Atomic conditional update chuyển buổi học hiện tại sang CANCELLED_BY_STUDENT
      if (tx.session.updateMany) {
        const sessRes = await tx.session.updateMany({
          where: { id: leave.sessionId, status: SessionStatus.SCHEDULED, deletedAt: null },
          data: { status: SessionStatus.CANCELLED_BY_STUDENT },
        });
        if (sessRes.count === 0) {
          throw new ConflictException('Buổi học gốc đã thay đổi trạng thái (đã điểm danh hoặc đã hủy)');
        }
      } else {
        await tx.session.update({
          where: { id: leave.sessionId },
          data: { status: SessionStatus.CANCELLED_BY_STUDENT },
        });
      }

      // 3. Tự động tạo buổi dạy bù mới ở trạng thái SCHEDULED (hoặc giảm remainingSessions nếu nghỉ không bù)
      if (leave.rescheduledTo) {
        await tx.session.create({
          data: {
            classId: leave.session.classId,
            scheduledTime: leave.rescheduledTo,
            status: SessionStatus.SCHEDULED,
            tutorNotes: `Dạy bù cho buổi học ngày ${this.formatVnDate(leave.session.scheduledTime)} bị huỷ do Học sinh nghỉ`,
          },
        });
      } else if (tx.class?.updateMany) {
        await tx.class.updateMany({
          where: { id: leave.session.classId, remainingSessions: { gt: 0 } },
          data: { remainingSessions: { decrement: 1 } },
        });
      }

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: leave.session.class.parentId,
            type: NotificationType.LEAVE_APPROVAL,
            title: `Gia sư đã duyệt đơn xin nghỉ (${leave.session.class.tutorRequest?.subject || 'Lớp học'})`,
            content: leave.rescheduledTo
              ? `Buổi ngày ${this.formatVnDate(leave.session.scheduledTime)} đã được xếp lịch học bù ngày ${this.formatVnDate(leave.rescheduledTo)}.`
              : `Đơn xin nghỉ buổi ngày ${this.formatVnDate(leave.session.scheduledTime)} đã được gia sư xác nhận.`,
            deepLink: '/client/leaves',
          },
        });
      }

      return {
        message: leave.rescheduledTo
          ? 'Đã phê duyệt lịch học bù của Học sinh thành công!'
          : 'Đã duyệt đơn nghỉ học (không học bù) của Học sinh!',
        leave: updatedLeave,
      };
    });
  }

  async rejectStudentLeave(tutorId: string, leaveId: string) {
    const leave = await this.prisma.studentLeave.findUnique({
      where: { id: leaveId },
      include: { session: { include: { class: { include: { tutorRequest: { select: { subject: true } } } } } } },
    });
    if (!leave || !leave.session || leave.session.deletedAt || !leave.session.class || leave.session.class.deletedAt) {
      throw new NotFoundException('Không tìm thấy đơn xin nghỉ học của Học sinh');
    }
    if (leave.session.class.tutorId !== tutorId) {
      throw new ForbiddenException('Bạn không phải Gia sư đảm nhận lớp học này');
    }
    const res = await this.prisma.studentLeave.updateMany({
      where: { id: leaveId, status: LeaveStatus.PENDING },
      data: { status: LeaveStatus.REJECTED },
    });
    if (res.count === 0) {
      throw new ConflictException('Đơn xin nghỉ học này đã được xử lý trước đó');
    }
    const updatedLeave = await this.prisma.studentLeave.findUnique({ where: { id: leaveId } });
    if (this.prisma.notification?.create) {
      await this.prisma.notification.create({
        data: {
          userId: leave.session.class.parentId,
          type: NotificationType.LEAVE_APPROVAL,
          title: `Gia sư chưa đồng ý đơn xin nghỉ (${leave.session.class.tutorRequest?.subject || 'Lớp học'})`,
          content: `Đơn xin nghỉ buổi ngày ${this.formatVnDate(leave.session.scheduledTime)} bị gia sư từ chối. Vui lòng trao đổi lại lịch học bù.`,
          deepLink: '/client/leaves',
        },
      });
    }
    return {
      message: 'Đã từ chối đơn xin nghỉ học của Học sinh.',
      leave: updatedLeave,
    };
  }

  async findAllLeaves(profileId: string, role: string, profileType: string) {
    const sessionInclude = {
      include: {
        class: {
          select: {
            id: true,
            status: true,
            student: { select: { fullName: true } },
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
      },
    };

    if (profileType === 'PARENT' || role === 'PARENT') {
      const tutorLeaves = await this.prisma.tutorLeave.findMany({
        where: {
          session: {
            class: { parentId: profileId },
          },
        },
        include: {
          tutor: { select: { fullName: true } },
          session: sessionInclude,
        },
        orderBy: { createdAt: 'desc' },
      });

      const studentLeaves = await this.prisma.studentLeave.findMany({
        where: {
          session: {
            class: { parentId: profileId },
          },
        },
        include: {
          student: { select: { fullName: true } },
          session: sessionInclude,
        },
        orderBy: { createdAt: 'desc' },
      });

      return { tutorLeaves, studentLeaves };
    }

    if (profileType === 'TUTOR' || role === 'TUTOR') {
      const tutorLeaves = await this.prisma.tutorLeave.findMany({
        where: { tutorId: profileId },
        include: {
          tutor: { select: { fullName: true } },
          session: sessionInclude,
        },
        orderBy: { createdAt: 'desc' },
      });

      const studentLeaves = await this.prisma.studentLeave.findMany({
        where: {
          session: {
            class: { tutorId: profileId },
          },
        },
        include: {
          student: { select: { fullName: true } },
          session: sessionInclude,
        },
        orderBy: { createdAt: 'desc' },
      });

      return { tutorLeaves, studentLeaves };
    }

    return { tutorLeaves: [], studentLeaves: [] };
  }
}
