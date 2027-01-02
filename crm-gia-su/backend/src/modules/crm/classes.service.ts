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
import {
  getCurrentVnYearMonth,
  getVnMonthRange,
  parseVnDateTime,
  toVnDateKey,
} from '../../common/utils/vn-date.util';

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
          orderBy: { scheduledTime: 'asc' },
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

    // Lọc bỏ PII nhạy cảm theo đúng vai trò người gọi (tránh rò rỉ dữ liệu chéo giữa Phụ huynh & Gia sư)
    if (user.role === UserRole.TUTOR) {
      const sanitized: any = { ...cls };
      if (cls.status === ClassStatus.DEPOSIT) {
        if (sanitized.parent && typeof sanitized.parent === 'object') {
          sanitized.parent = {
            ...sanitized.parent,
            address: '*** (Mở sau khi nộp cọc)',
            user: sanitized.parent.user
              ? { phone: '*** (Mở sau khi nộp cọc)', email: null }
              : undefined,
          };
        }
        if (sanitized.tutorRequest && typeof sanitized.tutorRequest === 'object') {
          sanitized.tutorRequest = { ...sanitized.tutorRequest, address: null };
        }
      }
      return sanitized;
    }

    if (user.role === UserRole.PARENT && (cls as any).tutorRequest) {
      const {
        depositAmount: _da,
        depositReceiptUrl: _dru,
        depositSubmittedAt: _dsa,
        depositRejectReason: _drr,
        adminTrialNote: _atn,
        adminTrialVerdict: _atv,
        tutorTrialNotes: _ttn,
        tutorOfficialNote: _ton,
        ...safeReq
      } = (cls as any).tutorRequest;
      return { ...cls, tutorRequest: safeReq };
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
    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Chỉ Quản trị viên mới có quyền thiết lập hoặc chỉnh sửa thời khóa biểu cố định của lớp',
      );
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
    const vnNow = getCurrentVnYearMonth();
    const month = body.month !== undefined ? Number(body.month) : vnNow.month;
    const year = body.year !== undefined ? Number(body.year) : vnNow.year;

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
    if (year !== vnNow.year || month !== vnNow.month) {
      throw new BadRequestException(
        `Chỉ được sinh lịch cho tháng hiện tại (${vnNow.month}/${vnNow.year}), không cho phép sinh cho tháng quá khứ hoặc tháng tương lai.`,
      );
    }
    if (targetClass.status !== ClassStatus.TEACHING) {
      throw new BadRequestException('Chỉ sinh lịch theo tháng cho lớp đang giảng dạy chính thức');
    }
    if (!targetClass.classSchedules || targetClass.classSchedules.length === 0) {
      throw new BadRequestException('Lớp chưa có thời khóa biểu cố định');
    }

    const { start: startOfMonth, end: endOfMonth, daysInMonth } = getVnMonthRange(year, month);
    const mmStr = String(month).padStart(2, '0');

    const createdCount = await this.prisma.$transaction(async (tx) => {
      // Khóa dòng Class trong transaction để chặn 2 request sinh lịch đồng thời tạo 2× Session trùng
      if (typeof (tx as any).$queryRaw === 'function') {
        await (tx as any).$queryRaw`SELECT id FROM "classes" WHERE id = ${classId} FOR UPDATE`;
      }

      const existingSessions = await tx.session.findMany({
        where: {
          classId,
          deletedAt: null,
          scheduledTime: { gte: startOfMonth, lte: endOfMonth },
        },
        select: { scheduledTime: true },
      });

      const formatVnSlotKey = (dt: Date) => {
        const vn = new Date(dt.getTime() + 7 * 60 * 60 * 1000);
        const hh = String(vn.getUTCHours()).padStart(2, '0');
        const mi = String(vn.getUTCMinutes()).padStart(2, '0');
        return `${toVnDateKey(dt)}_${hh}:${mi}`;
      };

      const existingKeys = new Set(
        existingSessions.map((s) => formatVnSlotKey(new Date(s.scheduledTime))),
      );

      const toCreate: Array<{
        classId: string;
        scheduledTime: Date;
        status: SessionStatus;
      }> = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const ddStr = String(day).padStart(2, '0');
        const dateKey = `${year}-${mmStr}-${ddStr}`;
        // Bỏ qua các ngày đã qua trong tháng hiện tại (giờ VN)
        if (dateKey < vnNow.todayKey) continue;

        const jsDay = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
        const matching = targetClass.classSchedules.filter(
          (sch) => normalizeDayOfWeek(sch.dayOfWeek) === jsDay,
        );
        for (const sch of matching) {
          const [rawH, rawM] = (sch.slotStart || '19:00').split(':').map((v) => parseInt(v, 10));
          const hh = Number.isNaN(rawH) ? 19 : Math.min(23, Math.max(0, rawH));
          const mi = Number.isNaN(rawM) ? 0 : Math.min(59, Math.max(0, rawM));
          const hhStr = String(hh).padStart(2, '0');
          const miStr = String(mi).padStart(2, '0');
          const slotKey = `${dateKey}_${hhStr}:${miStr}`;
          if (!existingKeys.has(slotKey)) {
            existingKeys.add(slotKey);
            const scheduledTime = parseVnDateTime(dateKey, `${hhStr}:${miStr}`);
            toCreate.push({
              classId,
              scheduledTime,
              status: SessionStatus.SCHEDULED,
            });
          }
        }
      }

      if (toCreate.length > 0) {
        await tx.session.createMany({ data: toCreate });
        await tx.class.update({
          where: { id: classId },
          data: { remainingSessions: { increment: toCreate.length } },
        });
      }
      return toCreate.length;
    });

    return {
      createdCount,
      month,
      year,
      message:
        createdCount > 0
          ? `Đã sinh thêm ${createdCount} buổi học cho tháng ${month}/${year}`
          : `Lịch học tháng ${month}/${year} đã được sinh đầy đủ trước đó`,
    };
  }
}
