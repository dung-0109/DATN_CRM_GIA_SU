import { Injectable, BadRequestException, NotFoundException, ForbiddenException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RequestTutorLeaveDto } from './dto/request-tutor-leave.dto';
import { RequestStudentLeaveDto } from './dto/request-student-leave.dto';
import { LeaveStatus, SessionStatus, ClassStatus } from '@prisma/client';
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
        status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED] },
        scheduledTime: { gt: windowStart, lt: windowEnd },
        class: {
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
          status: { in: [SessionStatus.SCHEDULED, SessionStatus.ATTENDED, SessionStatus.CONFIRMED] },
          scheduledTime: { gt: windowStart, lt: windowEnd },
          class: {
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
    const session = await this.prisma.session.findUnique({
      where: { id: dto.sessionId },
      include: { class: true },
    });

    if (!session) {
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
      this.prisma,
      session,
      dto.rescheduleSuggested,
    );

    // Kiểm tra báo trước 24 giờ
    const diffHours = (sessionTime.getTime() - requestTime.getTime()) / (1000 * 60 * 60);
    const isLateLeave = diffHours < 24;

    return this.prisma.tutorLeave.create({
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
  }

  async approveTutorLeave(parentId: string, leaveId: string) {
    const leave = await this.prisma.tutorLeave.findUnique({
      where: { id: leaveId },
      include: {
        session: {
          include: { class: true },
        },
      },
    });

    if (!leave) {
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
      if (leave.rescheduleSuggested) {
        await this.validateLeaveAndMakeupConflict(
          tx,
          leave.session,
          leave.rescheduleSuggested,
          leaveId,
        );
      }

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

      // 2. Chuyển buổi học hiện tại sang trạng thái CANCELLED_BY_TUTOR
      await tx.session.update({
        where: { id: leave.sessionId },
        data: { status: SessionStatus.CANCELLED_BY_TUTOR },
      });

      // 3. Tự động tạo buổi dạy bù mới ở trạng thái SCHEDULED
      if (leave.rescheduleSuggested) {
        await tx.session.create({
          data: {
            classId: leave.session.classId,
            scheduledTime: leave.rescheduleSuggested,
            status: SessionStatus.SCHEDULED,
            tutorNotes: `Dạy bù cho buổi học ngày ${this.formatVnDate(leave.session.scheduledTime)} bị huỷ do Gia sư nghỉ`,
          },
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
      include: { session: { include: { class: true } } },
    });
    if (!leave) {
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
    return {
      message: 'Đã từ chối đơn xin nghỉ học của Gia sư.',
      leave: updatedLeave,
    };
  }

  async requestStudentLeave(parentId: string, dto: RequestStudentLeaveDto) {
    const session = await this.prisma.session.findUnique({
      where: { id: dto.sessionId },
      include: { class: true },
    });

    if (!session) {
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
      this.prisma,
      session,
      dto.rescheduledTo,
    );

    // Kiểm tra báo trước 4 giờ
    const diffHours = (sessionTime.getTime() - requestTime.getTime()) / (1000 * 60 * 60);
    const isLateLeave = diffHours < 4;

    return this.prisma.studentLeave.create({
      data: {
        sessionId: dto.sessionId,
        studentId: session.class.studentId,
        requestTime,
        reason: dto.reason,
        status: LeaveStatus.PENDING,
        parentApproved: true,
        parentApprovedAt: requestTime,
        isLateLeave,
        rescheduledTo: makeupDate,
      },
    });
  }

  async approveStudentLeave(tutorId: string, leaveId: string) {
    const leave = await this.prisma.studentLeave.findUnique({
      where: { id: leaveId },
      include: {
        session: {
          include: { class: true },
        },
      },
    });

    if (!leave) {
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
      if (leave.rescheduledTo) {
        await this.validateLeaveAndMakeupConflict(
          tx,
          leave.session,
          leave.rescheduledTo,
          leaveId,
        );
      }

      // 1. Atomic conditional update tránh duyệt đúp đơn nghỉ học sinh
      const approveRes = await tx.studentLeave.updateMany({
        where: { id: leaveId, status: LeaveStatus.PENDING },
        data: { status: LeaveStatus.APPROVED },
      });
      if (approveRes.count === 0) {
        throw new ConflictException('Đơn xin nghỉ học này đã được xử lý trước đó');
      }
      const updatedLeave = await tx.studentLeave.findUnique({ where: { id: leaveId } });

      // 2. Chuyển buổi học hiện tại sang trạng thái CANCELLED_BY_STUDENT
      await tx.session.update({
        where: { id: leave.sessionId },
        data: { status: SessionStatus.CANCELLED_BY_STUDENT },
      });

      // 3. Tự động tạo buổi dạy bù mới ở trạng thái SCHEDULED
      if (leave.rescheduledTo) {
        await tx.session.create({
          data: {
            classId: leave.session.classId,
            scheduledTime: leave.rescheduledTo,
            status: SessionStatus.SCHEDULED,
            tutorNotes: `Dạy bù cho buổi học ngày ${this.formatVnDate(leave.session.scheduledTime)} bị huỷ do Học sinh nghỉ`,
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
      include: { session: { include: { class: true } } },
    });
    if (!leave) {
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
