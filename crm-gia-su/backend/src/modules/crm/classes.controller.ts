import { Controller, Get, Post, Body, Param, UseGuards, NotFoundException, BadRequestException } from '@nestjs/common';
import { CrmService } from './crm.service';
import { PrismaService } from '../../prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, ClassStatus, TransactionType, TransactionStatus, SessionStatus, LeaveStatus } from '@prisma/client';
import {
  findScheduleOverlap,
  normalizeDayOfWeek,
  parseTimeToMinutes,
} from '../../utils/schedule-conflict.util';

@Controller('api/v1/classes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassesController {
  constructor(
    private readonly crmService: CrmService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  async getClasses(@CurrentUser() user: any) {
    if (user.role === UserRole.PARENT) {
      return this.crmService.getParentClasses(user.profileId);
    }
    if (user.role === UserRole.TUTOR) {
      return this.crmService.getTutorClasses(user.profileId);
    }
    return this.crmService.getAllClasses();
  }

  @Get(':id')
  async getClassDetail(@Param('id') id: string) {
    const cls = await this.prisma.class.findUnique({
      where: { id, deletedAt: null },
      include: {
        student: true,
        tutor: { select: { id: true, fullName: true, ratingAvg: true, user: { select: { phone: true, email: true } } } },
        parent: { select: { id: true, fullName: true, address: true, user: { select: { phone: true, email: true } } } },
        tutorRequest: true,
        classSchedules: { where: { deletedAt: null, isActive: true } },
        sessions: {
          where: { deletedAt: null },
          orderBy: { scheduledTime: 'desc' },
        },
      },
    });

    if (!cls) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    return cls;
  }

  @Post(':id/trial-resolve')
  @Roles(UserRole.ADMIN, UserRole.SALES, UserRole.ACADEMIC)
  async resolveTrial(
    @Param('id') classId: string,
    @Body() body: { outcome: string; note?: string },
  ) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { tutor: true },
    });

    if (!targetClass) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    return this.prisma.$transaction(async (tx) => {
      let newStatus: ClassStatus = ClassStatus.TEACHING;
      let depositAction: TransactionType = TransactionType.FEE_CONFIRMED;

      if (body.outcome === 'SUCCESS') {
        newStatus = ClassStatus.TEACHING;
        depositAction = TransactionType.FEE_CONFIRMED;
      } else if (body.outcome === 'FAIL_REFUND') {
        newStatus = ClassStatus.CLOSED;
        depositAction = TransactionType.DEPOSIT_REFUNDED;
      } else {
        newStatus = ClassStatus.OPEN;
        depositAction = TransactionType.DEPOSIT_REFUNDED;
      }

      const updated = await tx.class.update({
        where: { id: classId },
        data: {
          status: newStatus,
          cancelReason: body.outcome !== 'SUCCESS' ? body.note : null,
          tutorId: newStatus === ClassStatus.OPEN ? null : targetClass.tutorId,
        },
      });

      if (newStatus === ClassStatus.CLOSED || newStatus === ClassStatus.OPEN) {
        const now = new Date();
        await tx.classSchedule.updateMany({
          where: { classId, deletedAt: null },
          data: { isActive: false, deletedAt: now },
        });
        await tx.session.updateMany({
          where: { classId, status: SessionStatus.SCHEDULED, deletedAt: null },
          data: { deletedAt: now },
        });
        await tx.tutorLeave.updateMany({
          where: { session: { classId }, status: LeaveStatus.PENDING },
          data: { status: LeaveStatus.REJECTED },
        });
        await tx.studentLeave.updateMany({
          where: { session: { classId }, status: LeaveStatus.PENDING },
          data: { status: LeaveStatus.REJECTED },
        });
      }

      if (targetClass.tutorId) {
        await tx.transaction.create({
          data: {
            tutorId: targetClass.tutorId,
            classId: targetClass.id,
            type: depositAction,
            amount: 500000,
            status: TransactionStatus.SUCCESSFUL,
            reference: `Xử lý dạy thử: ${body.outcome} - ${body.note || 'Quyết toán hợp đồng'}`,
          },
        });
      }

      return {
        message: body.outcome === 'SUCCESS' ? 'Đã chốt hợp đồng dạy chính thức thành công!' : 'Đã xử lý quyết toán lớp dạy thử.',
        class: updated,
      };
    });
  }

  @Post(':id/schedules')
  @Roles(UserRole.ADMIN, UserRole.ACADEMIC, UserRole.TUTOR)
  async setSchedules(
    @Param('id') classId: string,
    @Body() body: { schedules: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }> },
  ) {
    if (!body.schedules || !Array.isArray(body.schedules) || body.schedules.length === 0) {
      throw new BadRequestException('Danh sách lịch học không hợp lệ hoặc đang trống');
    }

    for (let i = 0; i < body.schedules.length; i++) {
      const slot = body.schedules[i];
      if (!Number.isInteger(slot.dayOfWeek) || !((slot.dayOfWeek >= 2 && slot.dayOfWeek <= 8) || (slot.dayOfWeek >= 0 && slot.dayOfWeek <= 6))) {
        throw new BadRequestException('Thứ trong tuần không hợp lệ');
      }
      const startMin = parseTimeToMinutes(slot.slotStart);
      const endMin = parseTimeToMinutes(slot.slotEnd);
      if (startMin === null || endMin === null || endMin <= startMin) {
        throw new BadRequestException(`Khung giờ học không hợp lệ (${slot.slotStart} - ${slot.slotEnd})`);
      }
      const internalDup = findScheduleOverlap(body.schedules.slice(0, i), [slot]);
      if (internalDup) {
        throw new BadRequestException(`Các ca học trong tuần tự bị trùng nhau (${internalDup})`);
      }
    }

    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
    });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (targetClass.status === ClassStatus.CLOSED) {
      throw new BadRequestException('Lớp học đã đóng, không thể thiết lập lịch học');
    }

    const [studentOtherSchedules, tutorOtherSchedules] = await Promise.all([
      this.prisma.classSchedule.findMany({
        where: {
          isActive: true,
          deletedAt: null,
          class: {
            studentId: targetClass.studentId,
            id: { not: classId },
            status: ClassStatus.TEACHING,
            deletedAt: null,
          },
        },
        include: { class: { include: { tutorRequest: { select: { subject: true } } } } },
      }),
      targetClass.tutorId
        ? this.prisma.classSchedule.findMany({
            where: {
              isActive: true,
              deletedAt: null,
              class: {
                tutorId: targetClass.tutorId,
                id: { not: classId },
                status: ClassStatus.TEACHING,
                deletedAt: null,
              },
            },
            include: { class: { include: { student: { select: { fullName: true } } } } },
          })
        : Promise.resolve([]),
    ]);

    const studentConflict = findScheduleOverlap(studentOtherSchedules, body.schedules);
    if (studentConflict) {
      throw new BadRequestException(`Lịch học bị trùng với lớp khác của học sinh (${studentConflict})`);
    }
    const tutorConflict = findScheduleOverlap(tutorOtherSchedules, body.schedules);
    if (tutorConflict) {
      throw new BadRequestException(`Lịch học bị trùng với lịch dạy lớp khác của gia sư (${tutorConflict})`);
    }

    return this.prisma.$transaction(async (tx) => {
      // Deactivate old schedules
      await tx.classSchedule.updateMany({
        where: { classId, deletedAt: null },
        data: { isActive: false, deletedAt: new Date() },
      });

      // Insert new schedules
      const created = await Promise.all(
        body.schedules.map((s) =>
          tx.classSchedule.create({
            data: {
              classId,
              dayOfWeek: s.dayOfWeek,
              slotStart: s.slotStart,
              slotEnd: s.slotEnd,
              isActive: true,
            },
          }),
        ),
      );

      return {
        message: `Đã thiết lập ${created.length} khung giờ học cố định trong tuần.`,
        schedules: created,
      };
    });
  }

  @Post(':id/generate-monthly-sessions')
  @Roles(UserRole.PARENT, UserRole.TUTOR, UserRole.ADMIN, UserRole.ACADEMIC)
  async generateMonthlySessions(
    @Param('id') classId: string,
    @Body() body: { month?: number; year?: number },
  ) {
    const now = new Date();
    const month = body.month !== undefined ? Number(body.month) : now.getMonth() + 1;
    const year = body.year !== undefined ? Number(body.year) : now.getFullYear();

    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new BadRequestException('Tháng sinh lịch không hợp lệ (1-12)');
    }
    if (!Number.isInteger(year) || year < 2020 || year > 2100) {
      throw new BadRequestException('Năm sinh lịch không hợp lệ');
    }

    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: { classSchedules: { where: { deletedAt: null, isActive: true } } },
    });

    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chỉ sinh lịch theo tháng cho lớp đang giảng dạy chính thức');
    }
    if (!targetClass.classSchedules || targetClass.classSchedules.length === 0) {
      throw new BadRequestException('Lớp chưa có thời khóa biểu cố định');
    }

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const existingSessions = await this.prisma.session.findMany({
      where: {
        classId,
        deletedAt: null,
        scheduledTime: { gte: startOfMonth, lte: endOfMonth },
      },
      select: { scheduledTime: true },
    });

    const existingDates = new Set(
      existingSessions.map((s) => new Date(s.scheduledTime).toISOString().slice(0, 10)),
    );

    const daysInMonth = new Date(year, month, 0).getDate();
    const toCreate: Array<{
      classId: string;
      scheduledTime: Date;
      status: any;
    }> = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month - 1, day, 12, 0, 0);
      const jsDay = dateObj.getDay();
      const matching = targetClass.classSchedules.filter(
        (sch) => normalizeDayOfWeek(sch.dayOfWeek) === jsDay,
      );
      for (const sch of matching) {
        const key = dateObj.toISOString().slice(0, 10);
        if (!existingDates.has(key)) {
          existingDates.add(key);
          const [hh, mm] = (sch.slotStart || '19:00').split(':').map((v) => parseInt(v, 10));
          const scheduledTime = new Date(year, month - 1, day, hh || 19, mm || 0, 0);
          toCreate.push({
            classId,
            scheduledTime,
            status: 'SCHEDULED',
          });
        }
      }
    }

    if (toCreate.length > 0) {
      await this.prisma.session.createMany({ data: toCreate });
    }

    return {
      createdCount: toCreate.length,
      month,
      year,
      message:
        toCreate.length > 0
          ? `Đã sinh thêm ${toCreate.length} buổi học cho tháng ${month}/${year}`
          : `Lịch học tháng ${month}/${year} đã được sinh đầy đủ trước đó`,
    };
  }
}
