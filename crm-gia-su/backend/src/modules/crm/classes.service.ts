import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CrmService } from './crm.service';
import { UserRole, ClassStatus, SessionStatus } from '@prisma/client';
import {
  findScheduleOverlap,
  isValidVnDayOfWeek,
  normalizeDayOfWeek,
  parseTimeToMinutes,
} from '../../common/utils/schedule-conflict.util';

export interface ScheduleSlotInput {
  dayOfWeek: number;
  slotStart: string;
  slotEnd: string;
}

@Injectable()
export class ClassesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crmService: CrmService,
  ) {}

  async getClasses(user: { role: string; profileId: string }) {
    if (user.role === UserRole.PARENT) {
      return this.crmService.getParentClasses(user.profileId);
    }
    if (user.role === UserRole.TUTOR) {
      return this.crmService.getTutorClasses(user.profileId);
    }
    return this.crmService.getAllClasses();
  }

  async getClassDetail(id: string, user: { role: string; profileId: string }) {
    const cls = await this.prisma.class.findUnique({
      where: { id, deletedAt: null },
      include: {
        student: true,
        tutor: {
          select: {
            id: true,
            fullName: true,
            ratingAvg: true,
            qualification: true,
            user: { select: { phone: true, email: true } },
          },
        },
        parent: {
          select: {
            id: true,
            fullName: true,
            address: true,
            user: { select: { phone: true, email: true } },
          },
        },
        tutorRequest: true,
        classSchedules: { where: { deletedAt: null, isActive: true }, orderBy: { dayOfWeek: 'asc' } },
        sessions: {
          where: { deletedAt: null },
          orderBy: { scheduledTime: 'desc' },
        },
      },
    });

    if (!cls) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }

    if (user.role !== UserRole.ADMIN) {
      const isParentOwner = user.role === UserRole.PARENT && cls.parentId === user.profileId;
      const isTutorOwner = user.role === UserRole.TUTOR && cls.tutorId === user.profileId;
      if (!isParentOwner && !isTutorOwner) {
        throw new ForbiddenException('Bạn không có quyền xem thông tin lớp học này');
      }
    }

    return cls;
  }

  async setSchedules(
    classId: string,
    schedules: ScheduleSlotInput[],
    user: { role: string; profileId: string },
  ) {
    if (!schedules || !Array.isArray(schedules) || schedules.length === 0) {
      throw new BadRequestException('Danh sách lịch học không hợp lệ hoặc đang trống');
    }

    for (let i = 0; i < schedules.length; i++) {
      const slot = schedules[i];
      if (!isValidVnDayOfWeek(slot.dayOfWeek)) {
        throw new BadRequestException(
          `Thứ trong tuần không hợp lệ (${slot.dayOfWeek}). Vui lòng dùng chuẩn VN: 2–7 (Thứ 2–7), 8 (Chủ Nhật).`,
        );
      }
      const startMin = parseTimeToMinutes(slot.slotStart);
      const endMin = parseTimeToMinutes(slot.slotEnd);
      if (startMin === null || endMin === null || endMin <= startMin) {
        throw new BadRequestException(
          `Khung giờ học không hợp lệ (${slot.slotStart} - ${slot.slotEnd})`,
        );
      }
      const internalDup = findScheduleOverlap(schedules.slice(0, i), [slot]);
      if (internalDup) {
        throw new BadRequestException(`Các ca học trong tuần tự bị trùng nhau (${internalDup})`);
      }
    }

    const targetClass = await this.prisma.class.findUnique({ where: { id: classId } });
    if (!targetClass || targetClass.deletedAt) {
      throw new NotFoundException('Không tìm thấy lớp học');
    }
    if (user.role === UserRole.TUTOR && targetClass.tutorId !== user.profileId) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa lịch học của lớp này');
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

    const studentConflict = findScheduleOverlap(studentOtherSchedules, schedules);
    if (studentConflict) {
      throw new BadRequestException(
        `Lịch học bị trùng với lớp khác của học sinh (${studentConflict})`,
      );
    }
    const tutorConflict = findScheduleOverlap(tutorOtherSchedules, schedules);
    if (tutorConflict) {
      throw new BadRequestException(
        `Lịch học bị trùng với lịch dạy lớp khác của gia sư (${tutorConflict})`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.classSchedule.updateMany({
        where: { classId, deletedAt: null },
        data: { isActive: false, deletedAt: new Date() },
      });

      const created = await Promise.all(
        schedules.map((s) =>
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

  async generateMonthlySessions(
    classId: string,
    body: { month?: number; year?: number },
    user: { role: string; profileId: string },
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
    if (user.role !== UserRole.ADMIN) {
      const isParentOwner =
        user.role === UserRole.PARENT && targetClass.parentId === user.profileId;
      const isTutorOwner =
        user.role === UserRole.TUTOR && targetClass.tutorId === user.profileId;
      if (!isParentOwner && !isTutorOwner) {
        throw new ForbiddenException('Bạn không có quyền sinh lịch buổi học cho lớp này');
      }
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
      status: SessionStatus;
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
            status: SessionStatus.SCHEDULED,
          });
        }
      }
    }

    if (toCreate.length > 0) {
      await this.prisma.$transaction([
        this.prisma.session.createMany({ data: toCreate }),
        this.prisma.class.update({
          where: { id: classId },
          data: { remainingSessions: { increment: toCreate.length } },
        }),
      ]);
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
