import { Injectable, BadRequestException, ForbiddenException, NotFoundException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { Prisma, RequestStatus, ApplicationStatus, ClassStatus, TransactionType, TransactionStatus, RefundStatus, NotificationType, UserRole } from '@prisma/client';
import {
  findScheduleOverlap,
  findSlotListOverlap,
  isValidVnDayOfWeek,
  normalizeDayOfWeek,
  parseScheduleNotesSlots,
  parseScheduleNotesSlotsWithShifts,
  parseTimeToMinutes,
  SimpleScheduleSlot,
} from '../../common/utils/schedule-conflict.util';
import { AuditLogService } from '../audit/audit.service';
import { KarmaService } from '../karma/karma.service';
import {
  PaginationParams,
  buildPaginatedResponse,
  resolvePagination,
} from '../../common/dto/pagination.dto';
import { calculateDepositAmount } from '../../common/utils/deposit.util';
import { decryptText } from '../../common/utils/crypto.util';

@Injectable()
export class MatchingService {
  constructor(
    private prisma: PrismaService,
    @Optional() private auditLog?: AuditLogService,
    @Optional() private karma?: KarmaService,
  ) {}

  private async getActiveTutorSchedules(tutorId: string, excludeClassId?: string) {
    return this.prisma.classSchedule.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        class: {
          tutorId,
          status: ClassStatus.TEACHING,
          deletedAt: null,
          ...(excludeClassId ? { id: { not: excludeClassId } } : {}),
        },
      },
      include: {
        class: {
          include: {
            tutorRequest: { select: { subject: true } },
            student: { select: { fullName: true } },
          },
        },
      },
    });
  }

  private async getActiveStudentSchedules(studentId: string, excludeClassId?: string) {
    return this.prisma.classSchedule.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        class: {
          studentId,
          status: ClassStatus.TEACHING,
          deletedAt: null,
          ...(excludeClassId ? { id: { not: excludeClassId } } : {}),
        },
      },
      include: {
        class: {
          include: {
            tutorRequest: { select: { subject: true } },
            tutor: { select: { fullName: true } },
          },
        },
      },
    });
  }

  // 1. Admin lấy danh sách tất cả yêu cầu tìm gia sư (ẩn các bản nháp DRAFT của phụ huynh)
  async findAllRequests(pagination?: PaginationParams) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(pagination);
    const where = { deletedAt: null, status: { not: RequestStatus.DRAFT } };
    const [list, total] = await Promise.all([
      this.prisma.tutorRequest.findMany({
        where,
        include: {
          parent: { select: { fullName: true, user: { select: { phone: true } } } },
          student: { select: { fullName: true, grade: true } },
          proposedTutor: {
            select: {
              id: true,
              fullName: true,
              qualification: true,
              occupation: true,
              ratingAvg: true,
              user: { select: { phone: true, email: true } },
            },
          },
          classApplications: {
            select: {
              id: true,
              status: true,
              tutorId: true,
              coverLetter: true,
              tutor: { select: { fullName: true, qualification: true, ratingAvg: true } },
            },
          },
          refundSlips: true,
          classes: { select: { id: true, status: true } },
        },
        orderBy: { createdAt: 'desc' },
        ...(hasPagination ? { skip, take } : {}),
      }),
      hasPagination ? this.prisma.tutorRequest.count({ where }) : Promise.resolve(0),
    ]);
    return hasPagination ? buildPaginatedResponse(list, total, page, limit) : list;
  }

  async findRequestById(id: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id, deletedAt: null },
      include: {
        parent: {
          select: {
            fullName: true,
            district: true,
            province: true,
            user: { select: { phone: true, email: true } },
          },
        },
        student: { select: { fullName: true, grade: true, gender: true } },
        proposedTutor: {
          select: {
            id: true,
            fullName: true,
            qualification: true,
            occupation: true,
            tutorType: true,
            ratingAvg: true,
            karmaScore: true,
            user: { select: { phone: true, email: true } },
          },
        },
        classApplications: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            status: true,
            tutorId: true,
            coverLetter: true,
            createdAt: true,
            tutor: {
              select: {
                id: true,
                fullName: true,
                qualification: true,
                tutorType: true,
                ratingAvg: true,
                karmaScore: true,
              },
            },
          },
        },
        refundSlips: true,
        classes: { select: { id: true, status: true } },
        trialAssignments: {
          orderBy: { createdAt: 'desc' },
          include: {
            tutor: { select: { id: true, fullName: true, qualification: true } },
          },
        },
      },
    });
    if (!request) {
      throw new NotFoundException('Không tìm thấy yêu cầu tìm gia sư');
    }
    return request;
  }

  // 2. Thuật toán gợi ý Gia sư đa tiêu chí có giải thích (USP 1: Explainable Smart Matching - thang 100)
  async suggestTutors(requestId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
      include: {
        classApplications: true,
        parent: { select: { district: true, province: true } },
      },
    });

    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu tìm gia sư');

    // Chỉ chấm điểm & trả về các gia sư ĐÃ CHỦ ĐỘNG ỨNG TUYỂN cho yêu cầu này (không tự đề xuất người ngoài)
    const activeApplications = (request.classApplications || []).filter(
      (a) => !a.deletedAt && a.status !== ApplicationStatus.REJECTED,
    );
    const appliedTutorIds = Array.from(new Set(activeApplications.map((a) => a.tutorId)));
    if (appliedTutorIds.length === 0) {
      return [];
    }

    const tutors = await this.prisma.tutor.findMany({
      where: {
        id: { in: appliedTutorIds },
        status: 'ACTIVE',
        approvalStatus: 'APPROVED',
        deletedAt: null,
        user: { isActive: true, deletedAt: null },
      },
      include: {
        tutorSubjects: { where: { deletedAt: null } },
        tutorSchedules: { where: { isActive: true, deletedAt: null } },
        trialAssignments: { select: { clientPassed: true } },
        classes: {
          where: { deletedAt: null, status: ClassStatus.TEACHING },
          include: {
            classSchedules: { where: { isActive: true, deletedAt: null } },
            tutorRequest: { select: { subject: true } },
          },
        },
        user: { select: { phone: true, email: true } },
      },
    });

    const explicitSlots = parseScheduleNotesSlots(request.scheduleNotes);
    const effectiveDistrict = (request.district || request.parent?.district || '').trim();
    const effectiveProvince = (request.province || request.parent?.province || '').trim();
    const reqDistrict = effectiveDistrict.toLowerCase();
    const reqProvince = effectiveProvince.toLowerCase();
    const isOnline = (request.learningMode || '').toUpperCase() === 'ONLINE';
    const genderPref = (request.tutorGenderPref || 'ANY').toUpperCase();
    const typePref = (request.tutorTypePref || 'ANY').toUpperCase();

    const normalizeGender = (g?: string | null) => {
      const val = (g || '').trim().toLowerCase();
      if (val === 'male' || val === 'nam') return 'MALE';
      if (val === 'female' || val === 'nữ' || val === 'nu') return 'FEMALE';
      return 'OTHER';
    };

    const requestedSubjects = String(request.subject || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const effectiveRequestedSubjects =
      requestedSubjects.length > 0 ? requestedSubjects : [String(request.subject || '').trim()];

    // Chấm điểm thang 100 theo 5 tiêu chí minh bạch
    const scoredTutors = tutors.map((tutor) => {
      const warnings: string[] = [];

      // Tiêu chí 1: Môn học & Khối lớp (30 điểm — hỗ trợ cả 1 môn lẫn nhiều môn gộp phân tách bằng dấu phẩy)
      const exactMatchedSubjects: string[] = [];
      const subjectOnlyMatched: string[] = [];
      const missingSubjects: string[] = [];
      let totalSubjectWeight = 0;

      for (const reqSubj of effectiveRequestedSubjects) {
        const reqSubjLower = reqSubj.toLowerCase();
        const isExact = tutor.tutorSubjects.some(
          (ts) =>
            ts.subject.toLowerCase() === reqSubjLower &&
            ts.grade.toLowerCase() === request.grade.toLowerCase(),
        );
        if (isExact) {
          exactMatchedSubjects.push(reqSubj);
          totalSubjectWeight += 1;
          continue;
        }
        const isSubjOnly = tutor.tutorSubjects.some(
          (ts) => ts.subject.toLowerCase() === reqSubjLower,
        );
        if (isSubjOnly) {
          subjectOnlyMatched.push(reqSubj);
          totalSubjectWeight += 0.6;
        } else {
          missingSubjects.push(reqSubj);
        }
      }

      const subjectScore = Math.round((totalSubjectWeight / effectiveRequestedSubjects.length) * 30);
      let subjectNote: string;
      if (effectiveRequestedSubjects.length === 1) {
        subjectNote =
          exactMatchedSubjects.length === 1
            ? `Khớp chính xác ${request.subject} (${request.grade})`
            : subjectOnlyMatched.length === 1
              ? `Cùng môn ${request.subject} nhưng khác khối lớp`
              : `Chưa đăng ký môn ${request.subject}`;
        if (subjectScore === 0) warnings.push(`Chưa đăng ký đúng môn ${request.subject}`);
      } else {
        const totalMatched = exactMatchedSubjects.length + subjectOnlyMatched.length;
        if (exactMatchedSubjects.length === effectiveRequestedSubjects.length) {
          subjectNote = `Khớp đủ ${exactMatchedSubjects.length}/${effectiveRequestedSubjects.length} môn: ${effectiveRequestedSubjects.join(', ')} (${request.grade})`;
        } else if (totalMatched > 0) {
          const matchedNames = [...exactMatchedSubjects, ...subjectOnlyMatched].join(', ');
          subjectNote =
            missingSubjects.length > 0
              ? `Khớp ${totalMatched}/${effectiveRequestedSubjects.length} môn (${matchedNames}); thiếu: ${missingSubjects.join(', ')}`
              : `Khớp đủ ${totalMatched}/${effectiveRequestedSubjects.length} môn (${matchedNames}) — một số môn khác khối lớp`;
        } else {
          subjectNote = `Chưa đăng ký các môn yêu cầu (${effectiveRequestedSubjects.join(', ')})`;
        }
        if (missingSubjects.length > 0) {
          warnings.push(`Chưa đăng ký môn ${missingSubjects.join(', ')}`);
        }
      }

      // Tiêu chí 2: Khớp lịch rảnh & Không xung đột lớp đang dạy (25 điểm)
      const activeClasses = (tutor.classes || []).filter((c) => c.status === ClassStatus.TEACHING);
      const activeTutorSchedules = activeClasses.flatMap((c) =>
        (c.classSchedules || []).map((sch) => ({ ...sch, class: c })),
      );
      const conflictNote =
        explicitSlots.length > 0 ? findScheduleOverlap(activeTutorSchedules, explicitSlots) : null;

      let scheduleScore = 15;
      let scheduleNote = 'Không xung đột với lớp đang dạy';
      if (conflictNote) {
        scheduleScore = 0;
        scheduleNote = conflictNote;
        warnings.push(conflictNote);
      } else if (explicitSlots.length > 0 && (tutor.tutorSchedules || []).length > 0) {
        const coveredSlots = explicitSlots.filter((reqSlot) => {
          const reqDay = normalizeDayOfWeek(reqSlot.dayOfWeek);
          const reqStart = parseTimeToMinutes(reqSlot.slotStart);
          const reqEnd = parseTimeToMinutes(reqSlot.slotEnd);
          return (tutor.tutorSchedules || []).some(
            (free) =>
              normalizeDayOfWeek(free.dayOfWeek) === reqDay &&
              parseTimeToMinutes(free.slotStart) <= reqStart &&
              parseTimeToMinutes(free.slotEnd) >= reqEnd,
          );
        });
        if (coveredSlots.length === explicitSlots.length) {
          scheduleScore = 25;
          scheduleNote = `Khớp toàn bộ ${explicitSlots.length}/${explicitSlots.length} ca học yêu cầu`;
        } else if (coveredSlots.length > 0) {
          scheduleScore = 20;
          scheduleNote = `Khớp ${coveredSlots.length}/${explicitSlots.length} ca rảnh đăng ký`;
        } else {
          scheduleScore = 12;
          scheduleNote = 'Không trùng lớp nhưng chưa khớp giờ rảnh đăng ký';
        }
      }

      // Tiêu chí 3: Khu vực & Hình thức dạy (15% / 15 điểm)
      const pub = (tutor.publicProfile as any) || {};
      const tutorProvince = String(pub.province || '').trim().toLowerCase();
      const tutorAddress = String(pub.currentAddress || '').trim().toLowerCase();
      const teachingAreas: string[] = Array.isArray(pub.teachingAreas)
        ? pub.teachingAreas.map((a: any) => String(a).toLowerCase())
        : [];
      const hasDeclaredArea = Boolean(tutorProvince) || teachingAreas.length > 0;

      let areaScore = 10;
      let areaNote = 'Chưa khai báo khu vực dạy';
      if (isOnline) {
        areaScore = 15;
        areaNote = 'Lớp Online — không giới hạn khoảng cách';
      } else if (
        reqDistrict &&
        reqDistrict !== 'chưa cập nhật' &&
        (teachingAreas.some((a) => a.includes(reqDistrict) || reqDistrict.includes(a)) ||
          (tutorAddress && tutorAddress.includes(reqDistrict)))
      ) {
        areaScore = 15;
        areaNote = `Nhận dạy trực tiếp tại ${effectiveDistrict}`;
      } else if (
        reqProvince &&
        reqProvince !== 'chưa cập nhật' &&
        ((tutorProvince && (tutorProvince.includes(reqProvince) || reqProvince.includes(tutorProvince))) ||
          teachingAreas.some((a) => a.includes(reqProvince)))
      ) {
        areaScore = 12;
        areaNote = `Cùng tỉnh/thành phố ${effectiveProvince}`;
      } else if (hasDeclaredArea && reqProvince && reqProvince !== 'chưa cập nhật') {
        areaScore = 6;
        areaNote = `Khác khu vực ưu tiên (${effectiveProvince}${pub.province ? ` • GS: ${pub.province}` : ''})`;
        warnings.push(`Khác khu vực ${effectiveProvince}`);
      } else if (hasDeclaredArea && reqDistrict && reqDistrict !== 'chưa cập nhật') {
        areaScore = 6;
        areaNote = `Khác quận/huyện ưu tiên (${effectiveDistrict})`;
        warnings.push(`Khác khu vực ${effectiveDistrict}`);
      }

      // Tiêu chí 4: Giới tính, Loại gia sư & Trình độ (15 điểm)
      const genderMatched = genderPref === 'ANY' || normalizeGender(tutor.gender) === genderPref;
      if (!genderMatched) warnings.push('Khác giới tính phụ huynh mong muốn');

      const typeMatched = typePref === 'ANY' || tutor.tutorType === typePref;
      if (!typeMatched) warnings.push('Khác loại gia sư ưu tiên (GV/SV)');

      const qualText = `${tutor.qualification || ''} ${tutor.occupation || ''}`.toLowerCase();
      const qualScore =
        qualText.includes('sư phạm') || qualText.includes('giáo viên') || qualText.includes('thạc sĩ')
          ? 5
          : qualText.includes('đại học') || qualText.includes('sinh viên')
            ? 4
            : 2;
      const preferenceScore = (genderMatched ? 5 : 0) + (typeMatched ? 5 : 0) + qualScore;
      const preferenceNote = [
        genderMatched ? 'Đúng giới tính' : 'Lệch giới tính',
        typeMatched ? 'Đúng loại GS' : 'Lệch loại GS',
        tutor.qualification || 'Đã duyệt KYC',
      ].join(' • ');

      // Tiêu chí 5: Uy tín, Điểm Karma & Tỉ lệ đậu dạy thử (15 điểm)
      const ratingAvg = Number(tutor.ratingAvg || 5);
      const karmaScore = Number(tutor.karmaScore ?? 100);
      const gradedTrials = (tutor.trialAssignments || []).filter((ta: any) => ta.clientPassed !== null);
      const passedTrials = gradedTrials.filter((ta: any) => ta.clientPassed === true).length;
      const trialPassRate =
        gradedTrials.length > 0 ? Math.round((passedTrials / gradedTrials.length) * 100) : null;

      const ratingPts = Math.round((Math.min(5, Math.max(0, ratingAvg)) / 5) * 6);
      const karmaPts = Math.round((Math.min(120, Math.max(0, karmaScore)) / 120) * 5);
      const trialPts = trialPassRate !== null ? Math.round((trialPassRate / 100) * 4) : 2;
      const reliabilityScore = Math.min(15, ratingPts + karmaPts + trialPts);
      const reliabilityNote = `Rating ${ratingAvg.toFixed(1)}★ • Karma ${karmaScore}${
        trialPassRate !== null ? ` • Đậu thử ${trialPassRate}% (${passedTrials}/${gradedTrials.length})` : ' • Chưa có lịch sử dạy thử'
      }`;
      if (karmaScore < 60) warnings.push(`Điểm tín nhiệm Karma thấp (${karmaScore})`);
      if (karmaScore < 40) warnings.push('Cảnh báo: Gia sư dưới ngưỡng uy tín (40 điểm)');

      const matchScore = Math.min(
        100,
        Math.max(0, subjectScore + scheduleScore + areaScore + preferenceScore + reliabilityScore),
      );
      const matchLevel =
        matchScore >= 85
          ? 'EXCELLENT'
          : matchScore >= 70
            ? 'GOOD'
            : matchScore >= 50
              ? 'FAIR'
              : 'LOW';

      const hasApplied = activeApplications.some((a) => a.tutorId === tutor.id);

      return {
        tutorId: tutor.id,
        tutorName: tutor.fullName,
        gender: tutor.gender,
        tutorType: tutor.tutorType,
        qualification: tutor.qualification,
        occupation: tutor.occupation,
        ratingAvg,
        karmaScore,
        isVerifiedBadge: karmaScore >= 110,
        trialPassRate,
        matchScore,
        matchLevel,
        hasApplied,
        hasScheduleConflict: Boolean(conflictNote),
        conflictNote,
        subjects: tutor.tutorSubjects.map((s) => `${s.subject} (${s.grade})`),
        scoreBreakdown: [
          { key: 'subject', label: 'Môn học & Khối lớp', score: subjectScore, maxScore: 30, weightPercent: 30, note: subjectNote },
          { key: 'schedule', label: 'Lịch rảnh & Xung đột lịch', score: scheduleScore, maxScore: 25, weightPercent: 25, note: scheduleNote },
          { key: 'area', label: 'Khu vực & Hình thức dạy', score: areaScore, maxScore: 15, weightPercent: 15, note: areaNote },
          { key: 'preference', label: 'Yêu cầu cá nhân & Bằng cấp', score: preferenceScore, maxScore: 15, weightPercent: 15, note: preferenceNote },
          { key: 'reliability', label: 'Uy tín, Karma & Đậu dạy thử', score: reliabilityScore, maxScore: 15, weightPercent: 15, note: reliabilityNote },
        ],
        warnings,
      };
    });

    // Ưu tiên: Đã ứng tuyển -> Không trùng lịch -> Không dưới ngưỡng Karma 40 -> Tổng điểm phù hợp
    return scoredTutors.sort(
      (a, b) =>
        (b.hasApplied ? 1 : 0) - (a.hasApplied ? 1 : 0) ||
        (a.hasScheduleConflict ? 1 : 0) - (b.hasScheduleConflict ? 1 : 0) ||
        (a.karmaScore < 40 ? 1 : 0) - (b.karmaScore < 40 ? 1 : 0) ||
        b.matchScore - a.matchScore,
    );
  }

  // Đổi Date sang chuỗi YYYY-MM-DD theo múi giờ Việt Nam (UTC+7) để tránh lệch ngày do UTC
  private toVnDateKey(value: Date | string): string {
    const d = typeof value === 'string' ? new Date(value) : value;
    const vn = new Date(d.getTime() + 7 * 60 * 60 * 1000);
    const y = vn.getUTCFullYear();
    const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
    const day = String(vn.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // Tạo Date theo giờ Việt Nam (UTC+7) từ 'YYYY-MM-DD' và tùy chọn 'HH:mm'
  private parseVnDateTime(isoDate: string, hhmm?: string | null): Date {
    const datePart = String(isoDate).split('T')[0];
    const timePart = hhmm && /^([01]\d|2[0-3]):[0-5]\d$/.test(hhmm) ? `${hhmm}:00` : '00:00:00';
    return new Date(`${datePart}T${timePart}+07:00`);
  }

  // Thời điểm kết thúc buổi dạy thử (ưu tiên trialEndTime, fallback trialStartTime/trialDate)
  private getTrialEndDateTime(request: {
    trialDate?: Date | null;
    trialStartTime?: string | null;
    trialEndTime?: string | null;
  }): Date | null {
    if (!request.trialDate) return null;
    const dateKey = this.toVnDateKey(request.trialDate);
    const timeStr = request.trialEndTime?.trim() || request.trialStartTime?.trim();
    if (timeStr && /^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) {
      return this.parseVnDateTime(dateKey, timeStr);
    }
    return request.trialDate;
  }

  // 2.1. Admin duyệt đăng yêu cầu lên Bảng tin lớp tuyển cho gia sư tự ứng tuyển
  async publishRequest(requestId: string, adminUserId?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.PUBLISHED) {
      throw new BadRequestException('Yêu cầu này đã được đăng lên Bảng tin rồi');
    }
    if (request.status !== RequestStatus.NEW) {
      throw new BadRequestException('Chỉ có thể duyệt đăng bảng tin đối với yêu cầu mới (chưa ghép gia sư)');
    }

    const updated = await this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        status: RequestStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });
    await this.auditLog?.log({
      userId: adminUserId,
      action: 'TUTOR_REQUEST_PUBLISHED',
      entityType: 'TutorRequest',
      entityId: requestId,
      oldValue: { status: request.status },
      newValue: { status: RequestStatus.PUBLISHED },
    });
    return {
      message: 'Đã duyệt đăng yêu cầu lên Bảng tin lớp tuyển. Gia sư đã có thể xem và ứng tuyển.',
      request: updated,
    };
  }

  // 2.2. Admin gỡ yêu cầu khỏi Bảng tin lớp tuyển
  async unpublishRequest(requestId: string, adminUserId?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status !== RequestStatus.PUBLISHED) {
      throw new BadRequestException('Yêu cầu hiện không ở trạng thái đang đăng bảng tin');
    }
    if (request.proposedTutorId) {
      throw new BadRequestException('Yêu cầu đã có gia sư đề xuất, không thể gỡ về trạng thái mới');
    }

    const updated = await this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        status: RequestStatus.NEW,
        publishedAt: null,
      },
    });
    await this.auditLog?.log({
      userId: adminUserId,
      action: 'TUTOR_REQUEST_UNPUBLISHED',
      entityType: 'TutorRequest',
      entityId: requestId,
      oldValue: { status: request.status },
      newValue: { status: RequestStatus.NEW },
    });
    return {
      message: 'Đã gỡ yêu cầu khỏi Bảng tin lớp tuyển.',
      request: updated,
    };
  }

  // 2.3. Admin từ chối yêu cầu tìm gia sư (bắt buộc nhập lý do, tự hoàn cọc nếu đã cọc, gửi thông báo PH)
  async rejectRequestByAdmin(requestId: string, reason: string, adminUserId?: string) {
    const cleanReason = (reason || '').trim();
    if (!cleanReason) {
      throw new BadRequestException('Vui lòng nhập lý do từ chối yêu cầu');
    }
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã chốt chính thức, không thể từ chối yêu cầu');
    }
    if (request.status === RequestStatus.CANCELLED) {
      throw new BadRequestException('Yêu cầu này đã được hủy hoặc từ chối trước đó');
    }

    const txResult = await this.prisma.$transaction(async (tx) => {
      const mergedRequirements = request.requirements
        ? `${request.requirements}\n[Admin từ chối: ${cleanReason}]`
        : `[Admin từ chối: ${cleanReason}]`;

      // Atomic conditional update chống bấm đúp tạo 2 phiếu hoàn cọc
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          status: { notIn: [RequestStatus.MATCHED, RequestStatus.CANCELLED] },
        },
        data: {
          status: RequestStatus.CANCELLED,
          depositPaid: false,
          depositReceiptUrl: null,
          depositSubmittedAt: null,
          requirements: mergedRequirements,
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Yêu cầu đã thay đổi trạng thái hoặc đã bị từ chối trước đó');
      }

      let refundCreated = false;
      if (request.depositPaid && request.proposedTutorId) {
        const depositAmount = Number(request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek));
        const defaultBank = tx.tutorBankAccount?.findFirst
          ? await tx.tutorBankAccount.findFirst({
              where: { tutorId: request.proposedTutorId, deletedAt: null },
              orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
            })
          : null;
        const plainAccountNumber = defaultBank?.accountNumberEncrypted
          ? decryptText(defaultBank.accountNumberEncrypted)
          : null;
        const slip = await tx.refundSlip.create({
          data: {
            tutorId: request.proposedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'ADMIN_REJECTED_REQUEST',
            reasonNote: `Admin từ chối yêu cầu sau khi gia sư đã nộp cọc: ${cleanReason}`,
            status: RefundStatus.PENDING_TRANSFER,
            bankName: defaultBank?.bankName || null,
            accountHolder: defaultBank?.accountHolder || null,
            accountNumber: plainAccountNumber,
          },
        });
        const slipTag = slip?.id ? `Phiếu #${String(slip.id).slice(0, 8)} — ` : '';
        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `${slipTag}Tự động hoàn cọc 100% do Admin từ chối YC ${requestId}`.slice(0, 255),
          },
        });
        await tx.notification.create({
          data: {
            userId: request.proposedTutorId,
            type: NotificationType.WALLET_UPDATE,
            title: 'Yêu cầu lớp học đã đóng — Tự động hoàn cọc 100%',
            content: `Trung tâm đã đóng yêu cầu môn ${request.subject} (${request.grade}). Phiếu hoàn cọc ${depositAmount.toLocaleString()} đ đã được tạo chờ chuyển khoản.`,
            deepLink: '/tutor/refund-slips',
          },
        });
        refundCreated = true;
      }

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });

      await tx.notification.create({
        data: {
          userId: request.parentId,
          type: NotificationType.CLASS_UPDATE,
          title: `Yêu cầu tìm gia sư môn ${request.subject} bị từ chối`,
          content: `Lý do: ${cleanReason}. Bạn có thể tạo lại yêu cầu mới với thông tin phù hợp hơn.`,
          deepLink: `/client/requests?detailId=${requestId}`,
        },
      });

      return {
        message: refundCreated
          ? 'Đã từ chối yêu cầu và tự động tạo phiếu hoàn cọc 100% cho gia sư.'
          : 'Đã từ chối yêu cầu và gửi thông báo cho phụ huynh.',
        refundCreated,
        request: updated,
      };
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'TUTOR_REQUEST_REJECTED',
      entityType: 'TutorRequest',
      entityId: requestId,
      oldValue: { status: request.status },
      newValue: { status: RequestStatus.CANCELLED, reason: cleanReason, refundCreated: txResult.refundCreated },
    });

    return txResult;
  }

  // 3. Admin gán / đề xuất Gia sư cho yêu cầu
  async proposeTutor(requestId: string, tutorId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
      include: { classApplications: { where: { deletedAt: null } } },
    });
    if (!request || request.deletedAt) throw new NotFoundException('Yêu cầu không tồn tại');
    if (
      request.status === RequestStatus.MATCHED ||
      request.status === RequestStatus.CANCELLED ||
      request.status === RequestStatus.DRAFT
    ) {
      throw new BadRequestException('Yêu cầu đã đóng, đã chốt lớp hoặc đang ở trạng thái bản nháp');
    }
    if (request.depositPaid && request.proposedTutorId) {
      throw new BadRequestException(
        'Gia sư hiện tại đã nộp cọc cho yêu cầu này. Vui lòng dùng chức năng Ghép lại (Rematch) hoặc Phân xử trước khi đề xuất gia sư khác.',
      );
    }
    if (!request.depositPaid && request.depositReceiptUrl && request.proposedTutorId) {
      throw new BadRequestException(
        'Gia sư hiện tại đã tải biên lai nộp cọc đang chờ đối soát. Vui lòng duyệt hoặc từ chối bill trước khi đổi gia sư.',
      );
    }
    if (request.proposedTutorId && request.clientApprovedAt) {
      throw new BadRequestException(
        'Phụ huynh đã duyệt gia sư hiện tại và đang chờ gia sư nộp cọc. Vui lòng dùng chức năng Ghép lại (Rematch) nếu muốn đổi sang gia sư khác.',
      );
    }

    const hasApplied = (request.classApplications || []).some(
      (a) => a.tutorId === tutorId && a.status !== ApplicationStatus.REJECTED,
    );
    if (!hasApplied) {
      throw new BadRequestException(
        'Chỉ có thể chọn ghép từ danh sách gia sư đã chủ động ứng tuyển cho yêu cầu này.',
      );
    }

    const tutor = await this.prisma.tutor.findFirst({
      where: { id: tutorId, deletedAt: null },
      include: { user: { select: { isActive: true, deletedAt: true } } },
    });
    if (!tutor || tutor.user?.deletedAt) throw new NotFoundException('Không tìm thấy thông tin gia sư');
    if (tutor.status === 'BANNED' || tutor.approvalStatus !== 'APPROVED' || tutor.user?.isActive === false) {
      throw new BadRequestException('Gia sư này chưa được duyệt hồ sơ hoặc đang bị khóa, không thể đề xuất nhận lớp');
    }
    if ((tutor.karmaScore ?? 100) < 40) {
      throw new BadRequestException(
        `Gia sư ${tutor.fullName} có điểm tín nhiệm Karma ${tutor.karmaScore}/150 (< 40), tạm khóa nhận lớp mới.`,
      );
    }

    // Kiểm tra trùng lịch dạy nếu yêu cầu đã có khung giờ cụ thể
    const explicitSlots = parseScheduleNotesSlots(request.scheduleNotes);
    if (explicitSlots.length > 0) {
      const tutorSchedules = await this.getActiveTutorSchedules(tutorId);
      const conflict = findScheduleOverlap(tutorSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Gia sư ${tutor.fullName} bị trùng lịch: ${conflict}`);
      }
    }

    const depositAmount = request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek);

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: tutorId,
        clientApprovedAt: null,
        depositPaid: false,
        depositPaidAt: null,
        depositReceiptUrl: null,
        depositSubmittedAt: null,
        depositRejectReason: null,
        trialScheduleClient: null,
        trialScheduleTutor: null,
        trialDate: null,
        trialStartTime: null,
        trialEndTime: null,
        trialCompleted: false,
        trialCompletedAt: null,
        tutorTrialNotes: null,
        clientTrialPassed: null,
        clientTrialFeedback: null,
        proposedOfficialSchedules: Prisma.DbNull,
        proposedStartDate: null,
        tutorOfficialAccepted: null,
        tutorOfficialNote: null,
        adminTrialVerdict: null,
        adminTrialNote: null,
        finalSessionsPerWeek: null,
        depositAmount,
        status: RequestStatus.CONSULTING, // Chờ phụ huynh duyệt đề xuất
      },
      include: {
        proposedTutor: { select: { fullName: true, qualification: true, ratingAvg: true } },
      },
    });
  }

  // 4. Client tạo yêu cầu tìm gia sư
  private async findStudentOpenRequestConflict(
    studentId: string,
    candidateScheduleNotes?: string | null,
    excludeRequestId?: string,
  ): Promise<string | null> {
    const candidateSlots = parseScheduleNotesSlotsWithShifts(candidateScheduleNotes);
    if (candidateSlots.length === 0) return null;

    const openRequests = await this.prisma.tutorRequest.findMany({
      where: {
        studentId,
        deletedAt: null,
        status: { in: [RequestStatus.NEW, RequestStatus.PUBLISHED, RequestStatus.CONSULTING] },
        ...(excludeRequestId ? { id: { not: excludeRequestId } } : {}),
      },
      select: { id: true, subject: true, grade: true, scheduleNotes: true },
    });

    for (const r of openRequests) {
      const reqSlots = parseScheduleNotesSlotsWithShifts(r.scheduleNotes);
      if (reqSlots.length === 0) continue;
      const overlap = findSlotListOverlap(
        reqSlots,
        candidateSlots,
        `yêu cầu đang mở môn ${r.subject} (${r.grade})`,
      );
      if (overlap) return overlap;
    }

    return null;
  }

  async createRequest(parentId: string, dto: any) {
    const student = await this.prisma.student.findFirst({
      where: { id: dto.studentId, parentId, deletedAt: null },
    });
    if (!student) {
      throw new BadRequestException('Học sinh không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }

    const isDraft = Boolean(dto.isDraft);

    const normalizedSubject = String(dto.subject || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
    if (!normalizedSubject) {
      throw new BadRequestException('Vui lòng chọn hoặc nhập ít nhất 1 môn học cần kèm');
    }
    if (normalizedSubject.length > 100) {
      throw new BadRequestException('Tổng độ dài tên các môn học không vượt quá 100 ký tự');
    }
    const toSubjectKey = (raw: string) =>
      Array.from(
        new Set(
          String(raw || '')
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean),
        ),
      )
        .sort()
        .join('|');

    // Chặn gửi trùng yêu cầu đang mở cùng Học sinh & cùng tập Môn học (bỏ qua khi chỉ lưu nháp)
    if (!isDraft) {
      const openReqs = await this.prisma.tutorRequest.findMany({
        where: {
          parentId,
          studentId: dto.studentId,
          deletedAt: null,
          status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING, RequestStatus.PUBLISHED] },
        },
        select: { id: true, subject: true },
      });
      const candidateKey = toSubjectKey(normalizedSubject);
      const duplicateOpenReq = openReqs.find((r) => toSubjectKey(r.subject) === candidateKey);
      if (duplicateOpenReq) {
        throw new BadRequestException(
          `Bé ${student.fullName} đang có một yêu cầu tìm gia sư môn ${normalizedSubject} chưa hoàn tất. Vui lòng theo dõi hoặc chỉnh sửa yêu cầu cũ.`,
        );
      }
    }

    // Kiểm tra khung giờ rõ ràng trong scheduleNotes hợp lệ (end > start) & trùng lịch học của học sinh
    const explicitSlots = parseScheduleNotesSlots(dto.scheduleNotes);
    for (const s of explicitSlots) {
      const sMin = parseTimeToMinutes(s.slotStart);
      const eMin = parseTimeToMinutes(s.slotEnd);
      if (sMin === null || eMin === null || eMin <= sMin) {
        throw new BadRequestException(
          `Khung giờ học không hợp lệ (${s.slotStart} - ${s.slotEnd}): giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.`,
        );
      }
    }
    if (explicitSlots.length > 0) {
      const studentSchedules = await this.getActiveStudentSchedules(dto.studentId);
      const conflict = findScheduleOverlap(studentSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Lịch rảnh của Bé ${student.fullName} bị trùng: ${conflict}`);
      }
    }
    if (!isDraft) {
      const openReqConflict = await this.findStudentOpenRequestConflict(dto.studentId, dto.scheduleNotes);
      if (openReqConflict) {
        throw new BadRequestException(
          `Lịch rảnh của Bé ${student.fullName} bị trùng: ${openReqConflict}. Vui lòng chọn khung giờ khác.`,
        );
      }
    }

    const sessionsPerWeek = Number(dto.sessionsPerWeek || 2);
    const depositAmount = calculateDepositAmount(dto.budgetPerSession, sessionsPerWeek);
    const parentProfile = await this.prisma.parent.findUnique({
      where: { id: parentId },
      select: { province: true, district: true },
    });

    return this.prisma.tutorRequest.create({
      data: {
        parentId,
        studentId: dto.studentId,
        subject: normalizedSubject,
        grade: dto.grade,
        scheduleNotes: dto.scheduleNotes,
        sessionsPerWeek,
        budgetPerSession: dto.budgetPerSession,
        depositAmount,
        tutorGenderPref: dto.tutorGenderPref || 'ANY',
        learningMode: dto.learningMode || 'OFFLINE',
        province: dto.province?.trim() || (parentProfile?.province && parentProfile.province !== 'Chưa cập nhật' ? parentProfile.province : null),
        district: dto.district?.trim() || (parentProfile?.district && parentProfile.district !== 'Chưa cập nhật' ? parentProfile.district : null),
        address: dto.address,
        tutorTypePref: dto.tutorTypePref || 'ANY',
        requirements: dto.requirements,
        status: isDraft ? RequestStatus.DRAFT : RequestStatus.NEW,
      },
      include: {
        student: { select: { fullName: true, grade: true } },
      },
    });
  }

  // 4.1. Client gửi bản nháp chờ Admin duyệt đăng (DRAFT -> NEW)
  async submitDraftRequest(parentId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
      include: { student: { select: { fullName: true, grade: true, deletedAt: true } } },
    });
    if (!request) {
      throw new NotFoundException('Không tìm thấy yêu cầu tìm gia sư');
    }
    if (request.student?.deletedAt) {
      throw new BadRequestException('Hồ sơ học sinh gắn với bản nháp này đã bị xóa, không thể gửi duyệt');
    }
    if (request.status !== RequestStatus.DRAFT) {
      throw new BadRequestException('Chỉ có thể gửi duyệt đối với yêu cầu đang ở trạng thái Bản nháp');
    }

    const toSubjectKey = (raw: string) =>
      Array.from(
        new Set(
          String(raw || '')
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean),
        ),
      )
        .sort()
        .join('|');

    const openReqs = await this.prisma.tutorRequest.findMany({
      where: {
        parentId,
        studentId: request.studentId,
        id: { not: request.id },
        deletedAt: null,
        status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING, RequestStatus.PUBLISHED] },
      },
      select: { id: true, subject: true },
    });
    const candidateKey = toSubjectKey(request.subject);
    const duplicateOpenReq = openReqs.find((r) => toSubjectKey(r.subject) === candidateKey);
    if (duplicateOpenReq) {
      throw new BadRequestException(
        `Bé ${request.student?.fullName || ''} đang có một yêu cầu tìm gia sư môn ${request.subject} chưa hoàn tất.`,
      );
    }

    const explicitSlots = parseScheduleNotesSlots(request.scheduleNotes);
    if (explicitSlots.length > 0) {
      const studentSchedules = await this.getActiveStudentSchedules(request.studentId);
      const conflict = findScheduleOverlap(studentSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Lịch rảnh bị trùng với lớp hiện tại của bé (${conflict})`);
      }
    }

    const openReqConflict = await this.findStudentOpenRequestConflict(
      request.studentId,
      request.scheduleNotes,
      request.id,
    );
    if (openReqConflict) {
      throw new BadRequestException(
        `Lịch rảnh của bé bị trùng: ${openReqConflict}. Vui lòng chỉnh sửa bản nháp sang khung giờ khác.`,
      );
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: { status: RequestStatus.NEW },
      include: { student: { select: { fullName: true, grade: true } } },
    });
  }

  // 5. Client xem danh sách yêu cầu của mình
  async findMyRequests(parentId: string) {
    const requests = await this.prisma.tutorRequest.findMany({
      where: { parentId, deletedAt: null },
      include: {
        student: { select: { id: true, fullName: true, grade: true } },
        proposedTutor: {
          select: {
            id: true,
            fullName: true,
            gender: true,
            dateOfBirth: true,
            tutorType: true,
            qualification: true,
            occupation: true,
            publicProfile: true,
            certificatesJson: true,
            ratingAvg: true,
            approvalStatus: true,
            user: { select: { phone: true, email: true } },
            tutorSubjects: { where: { deletedAt: null }, select: { subject: true, grade: true } },
            tutorSchedules: {
              where: { deletedAt: null, isActive: true },
              select: { dayOfWeek: true, slotStart: true, slotEnd: true },
              orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }],
            },
            reviews: {
              where: { status: 'VISIBLE' },
              orderBy: { createdAt: 'desc' },
              take: 3,
              select: {
                id: true,
                rating: true,
                comment: true,
                createdAt: true,
                parent: { select: { fullName: true } },
              },
            },
            _count: { select: { classes: true, reviews: true } },
          },
        },
        classApplications: {
          where: { deletedAt: null },
          select: {
            id: true,
            status: true,
            coverLetter: true,
            tutor: {
              select: {
                id: true,
                fullName: true,
                qualification: true,
                publicProfile: true,
                ratingAvg: true,
                tutorType: true,
              },
            },
          },
        },
        classes: {
          where: { deletedAt: null },
          include: {
            tutor: { select: { id: true, fullName: true, ratingAvg: true } },
            classSchedules: { where: { deletedAt: null, isActive: true } },
            sessions: { where: { deletedAt: null }, orderBy: { scheduledTime: 'asc' } },
          },
        },
        refundSlips: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return requests.map((req) => {
      // Ẩn hoàn toàn thông tin tiền cọc / phiếu hoàn cọc giữa Admin và Gia sư khỏi payload phía Phụ huynh
      const {
        depositAmount: _omitDepositAmount,
        depositReceiptUrl: _omitDepositReceiptUrl,
        depositSubmittedAt: _omitDepositSubmittedAt,
        depositRejectReason: _omitDepositRejectReason,
        refundSlips: _omitRefundSlips,
        ...safeReq
      } = req;

      if (!req.proposedTutor) return safeReq;
      const pt = req.proposedTutor;
      const pub = (pt.publicProfile as any) || {};
      const certs = (pt.certificatesJson as any) || {};
      const toSafeCredUrl = (rawUrl: string) => {
        const base = String(rawUrl).split('/').pop() || '';
        return base ? `/api/v1/uploads/public-credential/${pt.id}/${base}` : '';
      };
      const rawDeg: string[] = Array.isArray(certs.degreeDocs)
        ? certs.degreeDocs.filter(Boolean)
        : certs.degree
          ? [certs.degree]
          : [];
      const rawTeach: string[] = Array.isArray(certs.teachingDocs) ? certs.teachingDocs.filter(Boolean) : [];
      const safePub = { ...pub };
      if (!req.depositPaid) {
        delete safePub.currentAddress;
      }

      const { certificatesJson: _omitCerts, ...ptRest } = pt;
      return {
        ...safeReq,
        proposedTutor: {
          ...ptRest,
          publicProfile: safePub,
          credentialDocs: {
            degreeDocs: rawDeg.map(toSafeCredUrl).filter(Boolean),
            teachingDocs: rawTeach.map(toSafeCredUrl).filter(Boolean),
          },
          user: req.depositPaid
            ? pt.user
            : { phone: null, email: null },
        },
      };
    });
  }

  // 6. Client chỉnh sửa yêu cầu (khi chưa ghép gia sư)
  async updateRequest(parentId: string, requestId: string, dto: any) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
      include: { student: { select: { deletedAt: true } } },
    });
    if (!request) {
      throw new NotFoundException('Yêu cầu không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }
    if (request.student?.deletedAt) {
      throw new BadRequestException('Hồ sơ học sinh gắn với yêu cầu này đã bị xóa, không thể chỉnh sửa');
    }
    if (request.status !== RequestStatus.DRAFT) {
      throw new BadRequestException('Chỉ có thể chỉnh sửa yêu cầu khi đang ở trạng thái Lưu nháp (DRAFT)');
    }

    const nextScheduleNotes = dto.scheduleNotes ?? request.scheduleNotes;
    const explicitSlots = parseScheduleNotesSlots(nextScheduleNotes);
    for (const s of explicitSlots) {
      const sMin = parseTimeToMinutes(s.slotStart);
      const eMin = parseTimeToMinutes(s.slotEnd);
      if (sMin === null || eMin === null || eMin <= sMin) {
        throw new BadRequestException(
          `Khung giờ học không hợp lệ (${s.slotStart} - ${s.slotEnd}): giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.`,
        );
      }
    }
    if (explicitSlots.length > 0) {
      const studentSchedules = await this.getActiveStudentSchedules(request.studentId);
      const conflict = findScheduleOverlap(studentSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Lịch học mới bị trùng với lớp hiện tại của học sinh (${conflict})`);
      }
    }

    const sessionsPerWeek = dto.sessionsPerWeek ? Number(dto.sessionsPerWeek) : request.sessionsPerWeek;
    const budgetPerSession = dto.budgetPerSession ? Number(dto.budgetPerSession) : Number(request.budgetPerSession);
    const depositAmount = calculateDepositAmount(budgetPerSession, sessionsPerWeek);

    let nextSubject = request.subject;
    if (dto.subject !== undefined) {
      const normalized = String(dto.subject || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .join(', ');
      if (!normalized) {
        throw new BadRequestException('Vui lòng chọn hoặc nhập ít nhất 1 môn học cần kèm');
      }
      if (normalized.length > 100) {
        throw new BadRequestException('Tổng độ dài tên các môn học không vượt quá 100 ký tự');
      }
      nextSubject = normalized;
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        subject: nextSubject,
        grade: dto.grade ?? request.grade,
        scheduleNotes: dto.scheduleNotes ?? request.scheduleNotes,
        sessionsPerWeek,
        budgetPerSession: dto.budgetPerSession ? Number(dto.budgetPerSession) : request.budgetPerSession,
        depositAmount,
        tutorGenderPref: dto.tutorGenderPref ?? request.tutorGenderPref,
        learningMode: dto.learningMode ?? request.learningMode,
        province: dto.province !== undefined ? (dto.province?.trim() || null) : request.province,
        district: dto.district !== undefined ? (dto.district?.trim() || null) : request.district,
        address: dto.address ?? request.address,
        tutorTypePref: dto.tutorTypePref ?? request.tutorTypePref,
        requirements: dto.requirements ?? request.requirements,
      },
      include: {
        student: { select: { fullName: true, grade: true } },
      },
    });
  }

  // 7. Client hủy yêu cầu (tự động hoàn cọc 100% nếu gia sư đã nộp cọc)
  async cancelRequest(parentId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) {
      throw new NotFoundException('Yêu cầu không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã chốt chính thức, vui lòng liên hệ trung tâm để xử lý dừng lớp');
    }
    if (request.status === RequestStatus.CANCELLED) {
      throw new BadRequestException('Yêu cầu này đã được hủy trước đó');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          parentId,
          status: { notIn: [RequestStatus.MATCHED, RequestStatus.CANCELLED] },
        },
        data: {
          status: RequestStatus.CANCELLED,
          depositPaid: false,
          depositReceiptUrl: null,
          depositSubmittedAt: null,
        },
      });
      if (updatedRes.count === 0) {
        throw new ConflictException('Yêu cầu đã thay đổi trạng thái, không thể hủy lúc này');
      }

      let refundCreated = false;
      if (request.depositPaid && request.proposedTutorId) {
        const depositAmount = Number(request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek));
        const defaultBank = tx.tutorBankAccount?.findFirst
          ? await tx.tutorBankAccount.findFirst({
              where: { tutorId: request.proposedTutorId, deletedAt: null },
              orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
            })
          : null;
        const plainAccountNumber = defaultBank?.accountNumberEncrypted
          ? decryptText(defaultBank.accountNumberEncrypted)
          : null;
        const slip = await tx.refundSlip.create({
          data: {
            tutorId: request.proposedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'PARENT_CANCELLED_AFTER_DEPOSIT',
            reasonNote: 'Phụ huynh hủy yêu cầu tìm gia sư sau khi gia sư đã nộp cọc (Hoàn 100% cọc)',
            status: RefundStatus.PENDING_TRANSFER,
            bankName: defaultBank?.bankName || null,
            accountHolder: defaultBank?.accountHolder || null,
            accountNumber: plainAccountNumber,
          },
        });
        const slipTag = slip?.id ? `Phiếu #${String(slip.id).slice(0, 8)} — ` : '';
        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `${slipTag}Tự động tạo phiếu hoàn cọc 100% do phụ huynh hủy yêu cầu ${requestId}`.slice(0, 255),
          },
        });
        await tx.notification.create({
          data: {
            userId: request.proposedTutorId,
            type: NotificationType.WALLET_UPDATE,
            title: 'Phụ huynh đã hủy lớp — Tự động hoàn cọc 100%',
            content: `Yêu cầu môn ${request.subject} (${request.grade}) đã bị phụ huynh hủy. Hệ thống đã tự động tạo phiếu hoàn cọc ${depositAmount.toLocaleString()} đ chờ Admin chuyển khoản.`,
            deepLink: '/tutor/refund-slips',
          },
        });
        refundCreated = true;
      }

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });
      return {
        ...updated,
        refundCreated,
        message: 'Đã hủy yêu cầu tìm gia sư thành công.',
      };
    });
  }

  // 8. Client duyệt gia sư được ghép: Đồng ý
  async approveProposedTutor(parentId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
      include: { proposedTutor: true },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status !== RequestStatus.CONSULTING) {
      throw new BadRequestException('Yêu cầu không ở trạng thái chờ duyệt gia sư đề xuất');
    }
    if (!request.proposedTutorId) {
      throw new BadRequestException('Hiện chưa có gia sư nào được đề xuất cho yêu cầu này');
    }

    const updated = await this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        clientApprovedAt: request.clientApprovedAt ?? new Date(),
      },
      include: { proposedTutor: true },
    });

    return {
      message: `Bạn đã đồng ý gia sư ${request.proposedTutor?.fullName}. Trung tâm đã gửi thông báo để gia sư xác nhận nhận lớp.`,
      request: updated,
    };
  }

  // 9. Client từ chối gia sư được ghép -> Admin ghép lại
  async rejectProposedTutor(parentId: string, requestId: string, reason?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status !== RequestStatus.CONSULTING || !request.proposedTutorId) {
      throw new BadRequestException('Chỉ có thể từ chối đổi gia sư khi yêu cầu đang có gia sư được đề xuất');
    }
    if (request.depositPaid) {
      throw new BadRequestException('Gia sư đã xác nhận nhận lớp cho yêu cầu này. Vui lòng trao đổi lịch dạy thử hoặc đánh giá sau buổi thử.');
    }
    if (request.depositReceiptUrl) {
      throw new BadRequestException('Gia sư đã tải biên lai nộp cọc đang chờ trung tâm đối soát. Vui lòng liên hệ trung tâm nếu muốn đổi gia sư.');
    }

    const rejectedTutorId = request.proposedTutorId;
    return this.prisma.$transaction(async (tx) => {
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          parentId,
          status: RequestStatus.CONSULTING,
          proposedTutorId: rejectedTutorId,
          depositPaid: false,
          depositReceiptUrl: null,
          deletedAt: null,
        },
        data: {
          proposedTutorId: null,
          clientApprovedAt: null,
          depositReceiptUrl: null,
          depositSubmittedAt: null,
          depositRejectReason: null,
          trialScheduleClient: null,
          trialScheduleTutor: null,
          trialDate: null,
          trialStartTime: null,
          trialEndTime: null,
          trialCompleted: false,
          trialCompletedAt: null,
          tutorTrialNotes: null,
          clientTrialPassed: null,
          clientTrialFeedback: null,
          proposedOfficialSchedules: Prisma.DbNull,
          proposedStartDate: null,
          tutorOfficialAccepted: null,
          tutorOfficialNote: null,
          adminTrialVerdict: null,
          adminTrialNote: null,
          finalSessionsPerWeek: null,
          status: RequestStatus.PUBLISHED,
          requirements: request.requirements ? `${request.requirements}\n[Từ chối GS trước: ${reason || 'Không phù hợp'}]` : `[Từ chối GS trước: ${reason || 'Không phù hợp'}]`,
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Yêu cầu đã thay đổi trạng thái hoặc gia sư vừa nộp biên lai cọc');
      }
      await tx.classApplication.updateMany({
        where: { tutorRequestId: requestId, tutorId: rejectedTutorId },
        data: { status: ApplicationStatus.REJECTED },
      });
      return tx.tutorRequest.findUnique({ where: { id: requestId } });
    });
  }

  // 10. Client đề xuất lịch dạy thử (có giờ bắt đầu - kết thúc riêng)
  async proposeTrialSchedule(
    parentId: string,
    requestId: string,
    trialSchedule: string,
    trialDate?: string,
    trialStartTime?: string,
    trialEndTime?: string,
  ) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa hoàn tất xác nhận nhận lớp, chưa thể chốt lịch dạy thử');
    }
    if (request.trialScheduleTutor === 'Đồng ý') {
      throw new BadRequestException('Lịch dạy thử đã được hai bên thống nhất, không thể đề xuất đổi lại');
    }
    if (!trialSchedule || !trialSchedule.trim()) {
      throw new BadRequestException('Vui lòng nhập hoặc chọn khung giờ đề xuất dạy thử');
    }

    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    const cleanStart = trialStartTime?.trim() || null;
    let cleanEnd = trialEndTime?.trim() || null;
    if (cleanStart && !timeRegex.test(cleanStart)) {
      throw new BadRequestException('Giờ bắt đầu dạy thử phải theo định dạng HH:mm');
    }
    if (cleanEnd && !timeRegex.test(cleanEnd)) {
      throw new BadRequestException('Giờ kết thúc dạy thử phải theo định dạng HH:mm');
    }
    // Tự động tính giờ kết thúc theo thời lượng buổi học nếu chưa truyền
    if (cleanStart && !cleanEnd) {
      const durMatch = (request.scheduleNotes || '').match(/Thời lượng:\s*(\d+)\s*phút/i);
      const durMins = durMatch ? Math.min(360, Math.max(30, parseInt(durMatch[1], 10))) : 90;
      const totalEnd = Math.min(23 * 60 + 55, parseTimeToMinutes(cleanStart) + durMins);
      cleanEnd = `${String(Math.floor(totalEnd / 60)).padStart(2, '0')}:${String(totalEnd % 60).padStart(2, '0')}`;
    }
    if (cleanStart && cleanEnd && parseTimeToMinutes(cleanEnd) <= parseTimeToMinutes(cleanStart)) {
      throw new BadRequestException('Giờ kết thúc dạy thử phải sau giờ bắt đầu');
    }

    let parsedDate: Date;
    if (trialDate) {
      const datePart = String(trialDate).split('T')[0];
      const explicitDate = this.parseVnDateTime(datePart, cleanStart || '00:00');
      if (isNaN(explicitDate.getTime())) {
        throw new BadRequestException('Ngày dạy thử không hợp lệ');
      }
      if (cleanStart) {
        if (explicitDate.getTime() < Date.now() - 15 * 60 * 1000) {
          throw new BadRequestException('Không thể đề xuất ngày giờ dạy thử trong quá khứ');
        }
      } else {
        const todayVnKey = this.toVnDateKey(new Date());
        if (datePart < todayVnKey) {
          throw new BadRequestException('Không thể đề xuất ngày dạy thử trong quá khứ');
        }
      }
      parsedDate = explicitDate;
    } else {
      parsedDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    }

    // Ràng buộc lịch dạy thử nằm trong các ca rảnh phụ huynh đã đăng ký (nếu không phải chế độ thỏa thuận linh hoạt)
    const isFlexibleSchedule = /Thỏa thuận linh hoạt/i.test(request.scheduleNotes || '');
    if (!isFlexibleSchedule) {
      const registeredSlots = parseScheduleNotesSlotsWithShifts(request.scheduleNotes);
      if (registeredSlots.length > 0) {
        const dateKey = this.toVnDateKey(parsedDate);
        const [yy, mm, dd] = dateKey.split('-').map(Number);
        const trialJsDay = new Date(Date.UTC(yy, mm - 1, dd, 12, 0, 0)).getUTCDay();
        const matchingDaySlots = registeredSlots.filter(
          (slot) => normalizeDayOfWeek(slot.dayOfWeek) === trialJsDay,
        );
        if (matchingDaySlots.length === 0) {
          throw new BadRequestException(
            'Ngày dạy thử đề xuất phải nằm trong các ngày rảnh bạn đã đăng ký trong yêu cầu tìm gia sư.',
          );
        }
        if (cleanStart && cleanEnd) {
          const sMin = parseTimeToMinutes(cleanStart);
          const eMin = parseTimeToMinutes(cleanEnd);
          const fitsWindow = matchingDaySlots.some(
            (slot) =>
              sMin >= parseTimeToMinutes(slot.slotStart) &&
              eMin <= parseTimeToMinutes(slot.slotEnd),
          );
          if (!fitsWindow) {
            const allowedStr = matchingDaySlots
              .map((s) => `${s.slotStart}–${s.slotEnd}`)
              .join(', ');
            throw new BadRequestException(
              `Khung giờ dạy thử (${cleanStart}–${cleanEnd}) phải nằm trong ca rảnh đã đăng ký (${allowedStr}).`,
            );
          }
        }
      }
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleClient: trialSchedule.trim(),
        trialScheduleTutor: null, // Reset phản hồi cũ nếu phụ huynh đề xuất lịch mới
        trialDate: parsedDate,
        trialStartTime: cleanStart,
        trialEndTime: cleanEnd,
      },
    });
  }

  // 10.1. Phụ huynh đồng ý lịch dạy thử do gia sư đề xuất đổi -> chốt lịch 2 chiều ngay (trialScheduleTutor = 'Đồng ý')
  async acceptTutorTrialSchedule(parentId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status !== RequestStatus.CONSULTING) {
      throw new BadRequestException('Yêu cầu không ở trạng thái sắp xếp lịch dạy thử');
    }
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa hoàn tất xác nhận nhận lớp, chưa thể chốt lịch dạy thử');
    }
    const counterText = request.trialScheduleTutor?.trim();
    if (!counterText || counterText === 'Đồng ý') {
      throw new BadRequestException('Gia sư chưa gửi lịch đề xuất đổi để bạn xác nhận');
    }

    // Cố gắng trích xuất giờ HH:mm và ngày dd/mm/yyyy (nếu gia sư có ghi trong đề xuất đổi lịch)
    const timeMatches = counterText.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/g) || [];
    const parsedStart = timeMatches[0]
      ? timeMatches[0].padStart(5, '0')
      : request.trialStartTime;
    let parsedEnd = timeMatches[1]
      ? timeMatches[1].padStart(5, '0')
      : (timeMatches[0] ? null : request.trialEndTime);

    if (parsedStart && !parsedEnd) {
      const durMatch = (request.scheduleNotes || '').match(/Thời lượng:\s*(\d+)\s*phút/i);
      const durMins = durMatch ? Math.min(360, Math.max(30, parseInt(durMatch[1], 10))) : 90;
      const totalEnd = Math.min(23 * 60 + 55, (parseTimeToMinutes(parsedStart) ?? 0) + durMins);
      parsedEnd = `${String(Math.floor(totalEnd / 60)).padStart(2, '0')}:${String(totalEnd % 60).padStart(2, '0')}`;
    }
    if (parsedStart && parsedEnd) {
      const sMin = parseTimeToMinutes(parsedStart);
      const eMin = parseTimeToMinutes(parsedEnd);
      if (sMin === null || eMin === null || eMin <= sMin) {
        throw new BadRequestException(
          `Khung giờ đề xuất đổi của gia sư không hợp lệ (${parsedStart} - ${parsedEnd}). Vui lòng đề xuất lại lịch dạy thử hợp lệ.`,
        );
      }
    }

    let nextTrialDate = request.trialDate;
    const dmyMatch = counterText.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
    if (dmyMatch) {
      const dayNum = parseInt(dmyMatch[1], 10);
      const monthNum = parseInt(dmyMatch[2], 10);
      const yearNum = dmyMatch[3] ? parseInt(dmyMatch[3], 10) : new Date().getFullYear();
      const checkUtc = new Date(Date.UTC(yearNum, monthNum - 1, dayNum));
      if (
        monthNum < 1 ||
        monthNum > 12 ||
        dayNum < 1 ||
        dayNum > 31 ||
        checkUtc.getUTCFullYear() !== yearNum ||
        checkUtc.getUTCMonth() !== monthNum - 1 ||
        checkUtc.getUTCDate() !== dayNum
      ) {
        throw new BadRequestException(
          `Ngày dạy thử trong đề xuất của gia sư không tồn tại (${dmyMatch[0]}). Vui lòng đề xuất lại lịch hợp lệ.`,
        );
      }
      const dd = String(dayNum).padStart(2, '0');
      const mm = String(monthNum).padStart(2, '0');
      const candidate = this.parseVnDateTime(`${yearNum}-${mm}-${dd}`, parsedStart || '00:00');
      if (!isNaN(candidate.getTime())) {
        nextTrialDate = candidate;
      }
    } else if (nextTrialDate && parsedStart) {
      const dateKey = this.toVnDateKey(nextTrialDate);
      const candidate = this.parseVnDateTime(dateKey, parsedStart);
      if (!isNaN(candidate.getTime())) {
        nextTrialDate = candidate;
      }
    }

    if (nextTrialDate) {
      const todayKey = this.toVnDateKey(new Date());
      const trialKey = this.toVnDateKey(nextTrialDate);
      if (trialKey < todayKey) {
        throw new BadRequestException(
          'Ngày dạy thử đề xuất của gia sư đã ở trong quá khứ. Vui lòng trao đổi và chọn lịch mới.',
        );
      }
      if (parsedStart && parsedEnd && nextTrialDate.getTime() < Date.now() - 15 * 60 * 1000) {
        throw new BadRequestException(
          'Khung giờ dạy thử đề xuất của gia sư đã qua. Vui lòng đề xuất lịch dạy thử mới.',
        );
      }
      if (parsedStart && parsedEnd) {
        const jsDay = new Date(`${trialKey}T12:00:00Z`).getUTCDay();
        const vnDay = jsDay === 0 ? 8 : jsDay + 1;
        const trialSlot = [{ dayOfWeek: vnDay, slotStart: parsedStart, slotEnd: parsedEnd }];
        const [studentSchedules, tutorSchedules] = await Promise.all([
          this.getActiveStudentSchedules(request.studentId),
          request.proposedTutorId ? this.getActiveTutorSchedules(request.proposedTutorId) : Promise.resolve([]),
        ]);
        const stuConflict = findScheduleOverlap(studentSchedules, trialSlot);
        if (stuConflict) {
          throw new BadRequestException(`Lịch dạy thử bị trùng với lớp hiện tại của học sinh (${stuConflict})`);
        }
        const tutConflict = findScheduleOverlap(tutorSchedules, trialSlot);
        if (tutConflict) {
          throw new BadRequestException(`Lịch dạy thử bị trùng với lớp đang dạy của gia sư (${tutConflict})`);
        }
      }
    }

    const updated = await this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleClient: counterText,
        trialScheduleTutor: 'Đồng ý',
        ...(nextTrialDate ? { trialDate: nextTrialDate } : {}),
        ...(parsedStart ? { trialStartTime: parsedStart } : {}),
        ...(parsedEnd ? { trialEndTime: parsedEnd } : {}),
      },
    });

    if (request.proposedTutorId && this.prisma.notification?.create) {
      await this.prisma.notification.create({
        data: {
          userId: request.proposedTutorId,
          type: NotificationType.CLASS_UPDATE,
          title: `Phụ huynh đã đồng ý lịch dạy thử (${request.subject})`,
          content: `Lịch dạy thử đã chốt theo đề xuất của bạn: ${counterText}.`,
          deepLink: `/tutor/trials?detailId=${requestId}`,
        },
      });
    }

    return {
      message: 'Đã chốt lịch dạy thử theo đề xuất của gia sư!',
      request: updated,
    };
  }

  // 11. Client đánh giá buổi dạy thử (Đạt -> gửi đề xuất chốt lớp 2 chiều chờ Gia sư xác nhận; Không đạt -> Admin xét)
  async evaluateTrialClient(
    parentId: string,
    requestId: string,
    dto: {
      passed: boolean;
      comment?: string;
      finalSessionsPerWeek?: number;
      schedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>;
      startDate?: string;
    },
  ) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
      include: { proposedTutor: true, student: { select: { fullName: true } } },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Yêu cầu này đã được chốt thành lớp học chính thức');
    }
    if (request.status !== RequestStatus.CONSULTING) {
      throw new BadRequestException('Yêu cầu không ở trạng thái đang dạy thử để đánh giá');
    }
    if (request.clientTrialPassed !== null && request.clientTrialPassed !== undefined) {
      throw new BadRequestException('Bạn đã gửi đánh giá buổi dạy thử cho yêu cầu này rồi');
    }
    if (request.tutorOfficialAccepted !== null && request.tutorOfficialAccepted !== undefined) {
      throw new BadRequestException('Gia sư đã phản hồi kết quả chốt lớp cho yêu cầu này, không thể đánh giá lại');
    }
    if (!request.proposedTutorId) {
      throw new BadRequestException('Yêu cầu chưa có gia sư được phân công');
    }
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa hoàn tất xác nhận nhận lớp, chưa thể đánh giá kết quả dạy thử');
    }
    if (!request.trialCompleted) {
      const trialEndAt = this.getTrialEndDateTime(request);
      const hasTrialTimePassed =
        request.trialScheduleTutor === 'Đồng ý' &&
        trialEndAt !== null &&
        Date.now() >= trialEndAt.getTime();
      if (!hasTrialTimePassed) {
        if (request.trialScheduleTutor !== 'Đồng ý') {
          throw new BadRequestException('Lịch dạy thử chưa được gia sư đồng ý, chưa thể đánh giá kết quả');
        }
        if (trialEndAt) {
          const dateStr = this.toVnDateKey(trialEndAt).split('-').reverse().join('/');
          const timeStr = request.trialEndTime || request.trialStartTime;
          const atText = timeStr ? `${timeStr} ngày ${dateStr}` : `ngày ${dateStr}`;
          throw new BadRequestException(
            `Chưa qua giờ dạy thử (${atText}). Vui lòng chờ gia sư xác nhận hoặc quay lại sau khi buổi dạy thử kết thúc.`,
          );
        }
        throw new BadRequestException('Gia sư chưa xác nhận hoàn thành buổi dạy thử, chưa thể đánh giá kết quả');
      }
    }
    const assignedTutorId = request.proposedTutorId;

    if (dto.passed) {
      const originalSessions = request.sessionsPerWeek;
      const requestedFinal = dto.finalSessionsPerWeek ? Number(dto.finalSessionsPerWeek) : originalSessions;
      if (requestedFinal < 1 || requestedFinal > originalSessions) {
        throw new BadRequestException(`Số buổi chốt chính thức phải từ 1 đến ${originalSessions} buổi/tuần`);
      }

      // Kiểm tra ngày bắt đầu học chính thức phải SAU ngày dạy thử (#6)
      let startDateObj: Date | null = null;
      if (dto.startDate) {
        const startKey = String(dto.startDate).split('T')[0];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(startKey)) {
          throw new BadRequestException('Ngày bắt đầu học chính thức không hợp lệ');
        }
        if (request.trialDate) {
          const trialKey = this.toVnDateKey(request.trialDate);
          if (startKey <= trialKey) {
            throw new BadRequestException(
              `Ngày bắt đầu học chính thức phải sau ngày dạy thử (${trialKey.split('-').reverse().join('/')}).`,
            );
          }
        }
        startDateObj = this.parseVnDateTime(startKey, '00:00');
      }

      // Kiểm tra lịch cố định chuẩn VN (2-7, 8=CN; slotEnd > slotStart; số khung giờ phải khớp đúng finalSessionsPerWeek)
      const rawSchedules = Array.isArray(dto.schedules) ? dto.schedules : [];
      if (rawSchedules.length === 0) {
        throw new BadRequestException('Vui lòng chọn đầy đủ khung giờ học cố định trong tuần để chốt lớp');
      }
      if (rawSchedules.length !== requestedFinal) {
        throw new BadRequestException(
          `Số khung giờ học cố định (${rawSchedules.length} buổi) phải khớp đúng số buổi chốt chính thức (${requestedFinal} buổi/tuần).`,
        );
      }
      const validSchedules: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }> = [];
      for (const s of rawSchedules) {
        if (!isValidVnDayOfWeek(s.dayOfWeek)) {
          throw new BadRequestException(
            `Thứ trong tuần không hợp lệ (${s.dayOfWeek}). Vui lòng dùng chuẩn VN: 2–7 (Thứ 2–7), 8 (Chủ Nhật).`,
          );
        }
        const slotStart = (s.slotStart || '19:30').trim();
        const slotEnd = (s.slotEnd || '21:00').trim();
        const startMin = parseTimeToMinutes(slotStart);
        const endMin = parseTimeToMinutes(slotEnd);
        if (startMin === null || endMin === null || endMin <= startMin) {
          throw new BadRequestException(`Khung giờ học không hợp lệ (${slotStart} - ${slotEnd})`);
        }
        validSchedules.push({ dayOfWeek: s.dayOfWeek, slotStart, slotEnd });
      }
      if (validSchedules.length > 0) {
        for (let i = 1; i < validSchedules.length; i++) {
          const selfOverlap = findSlotListOverlap(validSchedules.slice(0, i), [validSchedules[i]]);
          if (selfOverlap) {
            throw new BadRequestException(`Các buổi học cố định trong tuần tự bị trùng giờ nhau (${selfOverlap})`);
          }
        }
        const [studentSchedules, tutorSchedules] = await Promise.all([
          this.getActiveStudentSchedules(request.studentId),
          this.getActiveTutorSchedules(assignedTutorId),
        ]);
        const studentConflict = findScheduleOverlap(studentSchedules, validSchedules);
        if (studentConflict) {
          throw new BadRequestException(`Lịch học cố định vừa chọn bị trùng với lớp khác của học sinh (${studentConflict})`);
        }
        const tutorConflict = findScheduleOverlap(tutorSchedules, validSchedules);
        if (tutorConflict) {
          throw new BadRequestException(`Lịch học cố định vừa chọn bị trùng với lớp dạy khác của gia sư (${tutorConflict})`);
        }
      }

      return this.prisma.$transaction(async (tx) => {
        const updated = await tx.tutorRequest.update({
          where: { id: requestId },
          data: {
            ...(request.trialCompleted
              ? {}
              : {
                  trialCompleted: true,
                  trialCompletedAt: request.trialCompletedAt ?? new Date(),
                }),
            clientTrialPassed: true,
            clientTrialFeedback: dto.comment || 'Đạt yêu cầu',
            finalSessionsPerWeek: requestedFinal,
            proposedOfficialSchedules: validSchedules,
            proposedStartDate: startDateObj,
            tutorOfficialAccepted: null,
            tutorOfficialNote: null,
          },
        });

        await tx.notification.create({
          data: {
            userId: assignedTutorId,
            type: NotificationType.CLASS_UPDATE,
            title: `Phụ huynh đã chốt lớp ${request.subject} — Chờ bạn xác nhận`,
            content: `Phụ huynh đã đánh giá dạy thử ĐẠT và gửi lịch học chính thức (${requestedFinal} buổi/tuần). Vui lòng xác nhận đồng ý dạy tiếp để kích hoạt lớp học.`,
            deepLink: `/tutor/trials?detailId=${requestId}`,
          },
        });

        return {
          message:
            'Đã gửi đề xuất chốt lớp chính thức tới gia sư. Lớp học sẽ chính thức mở ngay khi gia sư xác nhận đồng ý dạy tiếp!',
          pendingTutorConfirmation: true,
          request: updated,
        };
      });
    } else {
      // THỬ KHÔNG ĐẠT -> Chuyển Admin xét kết quả
      await this.prisma.tutorRequest.update({
        where: { id: requestId },
        data: {
          clientTrialPassed: false,
          clientTrialFeedback: dto.comment || 'Không đạt yêu cầu',
          proposedOfficialSchedules: Prisma.DbNull,
          proposedStartDate: null,
          tutorOfficialAccepted: null,
          tutorOfficialNote: null,
        },
      });

      return {
        message: 'Đã ghi nhận đánh giá của bạn. Trung tâm sẽ kiểm tra đối soát và đề xuất gia sư khác cho bạn trong thời gian sớm nhất!',
      };
    }
  }

  // 11.1. Gia sư xác nhận đồng ý dạy tiếp & mở lớp chính thức (chốt lớp 2 chiều)
  async tutorRespondOfficialClass(
    tutorId: string,
    requestId: string,
    dto: { accept: boolean; note?: string },
  ) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
      include: { parent: true, student: { select: { fullName: true } } },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu phân công');
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học chính thức đã được mở trước đó');
    }
    if (!request.depositPaid || !request.trialCompleted) {
      throw new BadRequestException('Yêu cầu chưa hoàn thành nộp cọc hoặc buổi dạy thử');
    }
    if (request.clientTrialPassed !== true) {
      throw new BadRequestException('Phụ huynh chưa xác nhận dạy thử ĐẠT và gửi đề xuất chốt lớp');
    }
    if (request.tutorOfficialAccepted === false) {
      throw new BadRequestException(
        'Bạn đã từ chối nhận lớp chính thức trước đó. Yêu cầu đang chờ Quản trị viên phân xử cọc và ghép gia sư khác.',
      );
    }

    if (!dto.accept) {
      const updated = await this.prisma.$transaction(async (tx) => {
        await tx.classApplication.updateMany({
          where: { tutorRequestId: requestId, tutorId },
          data: { status: ApplicationStatus.REJECTED },
        });
        const res = await tx.tutorRequest.update({
          where: { id: requestId },
          data: {
            tutorOfficialAccepted: false,
            tutorOfficialNote: dto.note?.trim() || 'Gia sư chưa thể sắp xếp lịch dạy chính thức',
          },
        });
        await tx.notification.create({
          data: {
            userId: request.parentId,
            type: NotificationType.CLASS_UPDATE,
            title: `Gia sư chưa thể nhận lớp chính thức (${request.subject})`,
            content: `Lý do: ${dto.note?.trim() || 'Chưa thể sắp xếp lịch phù hợp'}. Trung tâm sẽ phân xử và hỗ trợ ghép gia sư mới cho gia đình.`,
            deepLink: `/client/requests?detailId=${requestId}`,
          },
        });
        if (tx.user?.findMany) {
          const admins = await tx.user.findMany({
            where: { role: UserRole.ADMIN, isActive: true },
            select: { id: true },
          });
          for (const admin of admins) {
            await tx.notification.create({
              data: {
                userId: admin.id,
                type: NotificationType.DISPUTE_ALERT,
                title: `[CHỜ PHÂN XỬ CỌC] Gia sư từ chối nhận lớp chính thức (${request.subject})`,
                content: `Sau khi phụ huynh đánh giá dạy thử ĐẠT, gia sư đã từ chối nhận lớp chính thức (Lý do: ${dto.note?.trim() || 'Không nêu rõ'}). Vui lòng vào chi tiết yêu cầu để phân xử hoàn cọc hoặc giữ cọc/trừ Karma.`,
                deepLink: `/admin/requests/${requestId}`,
              },
            });
          }
        }
        return res;
      });
      return {
        message: 'Đã ghi nhận bạn chưa thể nhận lớp chính thức. Quản trị viên sẽ xem xét lý do để phân xử tiền cọc và ghép gia sư khác.',
        accepted: false,
        request: updated,
      };
    }

    return this.prisma.$transaction(async (tx) => {
      // Atomic guard chống bấm đúp mở 2 lớp chính thức (chặn cả trường hợp đã từ chối trước đó)
      const lockReq = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          status: { not: RequestStatus.MATCHED },
          clientTrialPassed: true,
          tutorOfficialAccepted: null,
          proposedTutorId: tutorId,
        },
        data: {
          status: RequestStatus.MATCHED,
          tutorOfficialAccepted: true,
          tutorOfficialNote: dto.note?.trim() || null,
        },
      });
      if (lockReq.count === 0) {
        throw new ConflictException('Yêu cầu này đã được chốt lớp trước đó hoặc không còn hợp lệ');
      }

      const originalSessions = request.sessionsPerWeek;
      const finalSessions = request.finalSessionsPerWeek || originalSessions;

      const officialClass = await tx.class.create({
        data: {
          tutorRequestId: requestId,
          parentId: request.parentId,
          studentId: request.studentId,
          tutorId,
          hourlyRate: request.budgetPerSession,
          tutorWageRate: request.budgetPerSession,
          remainingSessions: finalSessions * 4,
          status: ClassStatus.TEACHING,
        },
      });

      // Nếu giảm số buổi -> Tự động lập phiếu hoàn cọc chênh lệch + ghi nhận Transaction PENDING + thông báo
      if (finalSessions < originalSessions) {
        const baseDeposit = Number(
          request.depositAmount || calculateDepositAmount(request.budgetPerSession, originalSessions),
        );
        const refundAmount = Math.round(
          (baseDeposit * (originalSessions - finalSessions)) / originalSessions,
        );
        if (refundAmount > 0) {
          const defaultBank = await tx.tutorBankAccount.findFirst({
            where: { tutorId, deletedAt: null },
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
          });
          const plainAccountNumber = defaultBank?.accountNumberEncrypted
            ? decryptText(defaultBank.accountNumberEncrypted)
            : null;
          const slip = await tx.refundSlip.create({
            data: {
              tutorId,
              tutorRequestId: requestId,
              classId: officialClass.id,
              amount: refundAmount,
              reasonType: 'REDUCE_SESSIONS',
              reasonNote: `Phụ huynh chốt giảm từ ${originalSessions} buổi xuống ${finalSessions} buổi/tuần sau dạy thử đạt`,
              status: RefundStatus.PENDING_TRANSFER,
              bankName: defaultBank?.bankName || null,
              accountHolder: defaultBank?.accountHolder || null,
              accountNumber: plainAccountNumber,
            },
          });
          await tx.transaction.create({
            data: {
              tutorId,
              classId: officialClass.id,
              type: TransactionType.DEPOSIT_REFUNDED,
              amount: refundAmount,
              status: TransactionStatus.PENDING,
              reference: `Hoàn cọc chênh lệch giảm buổi — Phiếu #${slip.id.slice(0, 8)} (YC ${requestId})`.slice(0, 255),
            },
          });
          await tx.notification.create({
            data: {
              userId: tutorId,
              type: NotificationType.WALLET_UPDATE,
              title: `Tạo phiếu hoàn cọc chênh lệch ${refundAmount.toLocaleString('vi-VN')} đ`,
              content: `Do phụ huynh chốt giảm từ ${originalSessions} xuống ${finalSessions} buổi/tuần, hệ thống đã tự động tạo phiếu hoàn cọc #${slip.id.slice(0, 8).toUpperCase()} chờ Admin chuyển khoản.`,
              deepLink: '/tutor/refund-slips',
            },
          });
        }
      }

      const savedSchedules = Array.isArray(request.proposedOfficialSchedules)
        ? (request.proposedOfficialSchedules as Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>)
        : [];
      const validSchedules = savedSchedules.filter(
        (s) => Number.isInteger(s.dayOfWeek) && ((s.dayOfWeek >= 2 && s.dayOfWeek <= 8) || (s.dayOfWeek >= 0 && s.dayOfWeek <= 6)),
      );

      if (validSchedules.length > 0) {
        const formattedSlots = validSchedules.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          slotStart: s.slotStart || '19:30',
          slotEnd: s.slotEnd || '21:00',
        }));
        const [studentSchedules, tutorSchedules] = await Promise.all([
          this.getActiveStudentSchedules(request.studentId),
          this.getActiveTutorSchedules(tutorId),
        ]);
        const studentConflict = findScheduleOverlap(studentSchedules, formattedSlots);
        if (studentConflict) {
          throw new BadRequestException(`Lịch học cố định bị trùng với lớp khác của học sinh (${studentConflict})`);
        }
        const tutorConflict = findScheduleOverlap(tutorSchedules, formattedSlots);
        if (tutorConflict) {
          throw new BadRequestException(`Lịch học cố định bị trùng với lớp dạy khác của gia sư (${tutorConflict})`);
        }

        await Promise.all(
          validSchedules.map((s) =>
            tx.classSchedule.create({
              data: {
                classId: officialClass.id,
                dayOfWeek: s.dayOfWeek,
                slotStart: s.slotStart || '19:30',
                slotEnd: s.slotEnd || '21:00',
                isActive: true,
              },
            }),
          ),
        );

        const startKey = request.proposedStartDate
          ? this.toVnDateKey(request.proposedStartDate)
          : this.toVnDateKey(new Date());
        const [sy, sm, sd] = startKey.split('-').map((n) => parseInt(n, 10));
        // Chỉ sinh các buổi học trong đúng tháng dương lịch của ngày bắt đầu (tháng nào sinh buổi tháng đó)
        // Dùng Date UTC để tăng từng ngày chính xác không bị ảnh hưởng DST/múi giờ
        let dayCursor = new Date(Date.UTC(sy, sm - 1, sd, 12, 0, 0));

        let createdCount = 0;
        while (dayCursor.getUTCFullYear() === sy && dayCursor.getUTCMonth() === sm - 1) {
          const jsDay = dayCursor.getUTCDay();
          const matchedScheds = validSchedules.filter((s) => normalizeDayOfWeek(s.dayOfWeek) === jsDay);
          if (matchedScheds.length > 0) {
            const yy = dayCursor.getUTCFullYear();
            const mm = String(dayCursor.getUTCMonth() + 1).padStart(2, '0');
            const dd = String(dayCursor.getUTCDate()).padStart(2, '0');
            for (const matchedSched of matchedScheds) {
              const schedTime = this.parseVnDateTime(`${yy}-${mm}-${dd}`, matchedSched.slotStart || '19:30');
              await tx.session.create({
                data: {
                  classId: officialClass.id,
                  scheduledTime: schedTime,
                  status: 'SCHEDULED',
                },
              });
              createdCount++;
            }
          }
          dayCursor = new Date(dayCursor.getTime() + 24 * 60 * 60 * 1000);
        }

        // Đồng bộ số buổi còn lại đúng theo số buổi thực tế đã sinh trong tháng
        await tx.class.update({
          where: { id: officialClass.id },
          data: { remainingSessions: createdCount },
        });
      }

      // Ghi nhận cọc chuyển thành phí trung tâm
      await tx.transaction.create({
        data: {
          tutorId,
          classId: officialClass.id,
          type: TransactionType.FEE_CONFIRMED,
          amount: calculateDepositAmount(request.budgetPerSession, finalSessions),
          status: TransactionStatus.SUCCESSFUL,
          reference: `Dạy thử đạt: chuyển cọc thành phí môi giới lớp ${officialClass.id}`.slice(0, 255),
        },
      });

      // Lưu lịch sử dạy thử & cộng +5 Karma cho gia sư (USP 2)
      await tx.trialAssignment?.create({
        data: {
          tutorRequestId: requestId,
          tutorId,
          depositAmount: request.depositAmount,
          depositPaid: request.depositPaid,
          depositPaidAt: request.depositPaidAt,
          trialDate: request.trialDate,
          trialCompleted: true,
          clientPassed: true,
          clientFeedback: request.clientTrialFeedback || 'Đạt yêu cầu',
          tutorNotes: request.tutorTrialNotes,
        },
      });
      await this.karma?.adjustKarma(
        {
          tutorId,
          delta: 5,
          reason: `Dạy thử ĐẠT và nhận lớp chính thức môn ${request.subject} (${request.grade})`,
          refType: 'TRIAL',
          refId: requestId,
        },
        tx,
      );

      await tx.notification.create({
        data: {
          userId: request.parentId,
          type: NotificationType.CLASS_UPDATE,
          title: `Gia sư đã xác nhận nhận lớp ${request.subject}!`,
          content: `Lớp học chính thức cho bé ${request.student?.fullName || ''} đã được kích hoạt cùng thời khóa biểu.`,
          deepLink: `/client/classes`,
        },
      });

      return {
        message: 'Chúc mừng! Bạn đã xác nhận nhận lớp chính thức. Thời khóa biểu đã được kích hoạt.',
        accepted: true,
        class: officialClass,
      };
    });
  }

  // 12. Admin phân xử cọc & kết quả dạy thử (khi PH đánh giá KHÔNG ĐẠT HOẶC gia sư từ chối chốt lớp chính thức)
  async adminVerdictTrial(
    requestId: string,
    dto: { verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT'; note?: string },
    adminUserId?: string,
  ) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request || request.deletedAt) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status !== RequestStatus.CONSULTING || !request.proposedTutorId) {
      throw new BadRequestException('Yêu cầu không ở trạng thái đang xử lý dạy thử để phân xử');
    }
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa nộp cọc cho yêu cầu này, không thể phân xử cọc dạy thử');
    }
    const isTrialFailed = request.clientTrialPassed === false;
    const isOfficialRejectedByTutor = request.tutorOfficialAccepted === false;
    if (!isTrialFailed && !isOfficialRejectedByTutor) {
      throw new BadRequestException(
        'Chỉ có thể phân xử cọc khi Phụ huynh đã đánh giá dạy thử KHÔNG ĐẠT hoặc Gia sư từ chối nhận lớp chính thức',
      );
    }

    const assignedTutorId = request.proposedTutorId;
    const depositAmount = Number(
      request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek),
    );
    const contextLabel = isOfficialRejectedByTutor
      ? 'Gia sư từ chối nhận lớp chính thức sau dạy thử'
      : 'Dạy thử không đạt';

    const result = await this.prisma.$transaction(async (tx) => {
      // Atomic conditional update: khóa & mở lại yêu cầu trước để tránh gọi đúp tạo 2 phiếu hoàn cọc/tịch thu cọc
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          status: RequestStatus.CONSULTING,
          proposedTutorId: assignedTutorId,
          depositPaid: true,
          OR: [{ clientTrialPassed: false }, { tutorOfficialAccepted: false }],
        },
        data: {
          adminTrialVerdict: null,
          adminTrialNote: null,
          proposedTutorId: null,
          clientApprovedAt: null,
          depositPaid: false,
          depositPaidAt: null,
          depositReceiptUrl: null,
          depositSubmittedAt: null,
          depositRejectReason: null,
          trialScheduleClient: null,
          trialScheduleTutor: null,
          trialDate: null,
          trialStartTime: null,
          trialEndTime: null,
          trialCompleted: false,
          trialCompletedAt: null,
          tutorTrialNotes: null,
          clientTrialPassed: null,
          clientTrialFeedback: null,
          proposedOfficialSchedules: Prisma.DbNull,
          proposedStartDate: null,
          tutorOfficialAccepted: null,
          tutorOfficialNote: null,
          finalSessionsPerWeek: null,
          status: RequestStatus.PUBLISHED, // Tự mở lại bảng tin & giữ các ứng viên dự phòng còn lại
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Kết quả dạy thử của yêu cầu này đã được phân xử trước đó');
      }

      await tx.classApplication.updateMany({
        where: { tutorRequestId: requestId, tutorId: assignedTutorId },
        data: { status: ApplicationStatus.REJECTED },
      });

      if (dto.verdict === 'FAILED_NO_FAULT') {
        // Hoàn cọc 100% -> Tạo phiếu hoàn cọc kèm thông tin ngân hàng mặc định của GS
        const defaultBank = tx.tutorBankAccount?.findFirst
          ? await tx.tutorBankAccount.findFirst({
              where: { tutorId: assignedTutorId, deletedAt: null },
              orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
            })
          : null;
        const plainAccountNumber = defaultBank?.accountNumberEncrypted
          ? decryptText(defaultBank.accountNumberEncrypted)
          : null;
        const slip = await tx.refundSlip.create({
          data: {
            tutorId: assignedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: isOfficialRejectedByTutor ? 'OFFICIAL_REJECT_NO_FAULT' : 'TRIAL_FAIL_NO_FAULT',
            reasonNote: dto.note || `${contextLabel}, không do lỗi của gia sư (Hoàn 100% cọc)`,
            status: RefundStatus.PENDING_TRANSFER,
            bankName: defaultBank?.bankName || null,
            accountHolder: defaultBank?.accountHolder || null,
            accountNumber: plainAccountNumber,
          },
        });

        await tx.transaction.create({
          data: {
            tutorId: assignedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `Phiếu hoàn cọc #${slip.id.slice(0, 8)} (100% YC ${requestId}): Không do lỗi gia sư`.slice(0, 255),
          },
        });

        if (tx.notification?.create) {
          await tx.notification.create({
            data: {
              userId: assignedTutorId,
              type: NotificationType.WALLET_UPDATE,
              title: `Kết quả phân xử: Hoàn 100% cọc (${request.subject})`,
              content: `Admin đã phân xử không do lỗi gia sư và lập phiếu hoàn cọc #${slip.id.slice(0, 8).toUpperCase()} (${depositAmount.toLocaleString('vi-VN')} đ).${dto.note ? ` Ghi chú: ${dto.note}` : ''}`,
              deepLink: '/tutor/refund-slips',
            },
          });
        }
      } else if (dto.verdict === 'FAILED_TUTOR_FAULT') {
        // Giữ cọc do lỗi gia sư + trừ 15 Karma (USP 2)
        await tx.transaction.create({
          data: {
            tutorId: assignedTutorId,
            type: TransactionType.FORFEITED,
            amount: depositAmount,
            status: TransactionStatus.SUCCESSFUL,
            reference: `Tịch thu cọc YC ${requestId} (${contextLabel} do lỗi gia sư): ${dto.note || 'Vi phạm cam kết'}`.slice(0, 255),
          },
        });
        await this.karma?.adjustKarma(
          {
            tutorId: assignedTutorId,
            delta: -15,
            reason: `${contextLabel} do lỗi gia sư (${request.subject})`.slice(0, 255),
            refType: 'TRIAL',
            refId: requestId,
          },
          tx,
        );

        if (tx.notification?.create) {
          await tx.notification.create({
            data: {
              userId: assignedTutorId,
              type: NotificationType.DISPUTE_ALERT,
              title: `Kết quả phân xử: Giữ cọc & trừ -15 Karma (${request.subject})`,
              content: `Admin xác định lỗi từ phía gia sư (${contextLabel}).${dto.note ? ` Lý do: ${dto.note}` : ''}`,
              deepLink: '/tutor/transactions',
            },
          });
        }
      }

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: request.parentId,
            type: NotificationType.CLASS_UPDATE,
            title: `Đã xử lý đối soát và mở lại tuyển gia sư (${request.subject})`,
            content: 'Trung tâm đã hoàn tất phân xử với gia sư trước và mở lại yêu cầu trên bảng tin để ghép gia sư mới cho gia đình.',
            deepLink: `/client/requests?detailId=${requestId}`,
          },
        });
      }

      await tx.trialAssignment?.create({
        data: {
          tutorRequestId: requestId,
          tutorId: assignedTutorId,
          depositAmount,
          depositPaid: request.depositPaid,
          depositPaidAt: request.depositPaidAt,
          trialDate: request.trialDate,
          trialCompleted: request.trialCompleted,
          clientPassed: isOfficialRejectedByTutor ? true : false,
          clientFeedback: request.clientTrialFeedback,
          tutorNotes: isOfficialRejectedByTutor
            ? [request.tutorTrialNotes, request.tutorOfficialNote ? `[Từ chối chốt lớp: ${request.tutorOfficialNote}]` : null].filter(Boolean).join('\n')
            : request.tutorTrialNotes,
          adminVerdict: dto.verdict,
          adminNote: dto.note || null,
        },
      });

      return {
        message: 'Đã hoàn tất phân xử và xử lý cọc. Yêu cầu đã mở lại bảng tin để ghép gia sư mới!',
      };
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'TRIAL_VERDICT',
      entityType: 'TutorRequest',
      entityId: requestId,
      oldValue: {
        tutorId: assignedTutorId,
        depositPaid: request.depositPaid,
        trigger: isOfficialRejectedByTutor ? 'TUTOR_REJECTED_OFFICIAL' : 'CLIENT_TRIAL_FAILED',
      },
      newValue: { verdict: dto.verdict, note: dto.note || null },
    });

    return result;
  }

  // 13. Admin ghép lại gia sư khác cho yêu cầu (tự động hoàn cọc nếu GS cũ đã nộp cọc; chặn bỏ qua bước Phân xử)
  async rematchRequest(requestId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request || request.deletedAt) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã chốt chính thức, không thể ghép lại tại bước yêu cầu');
    }
    if (request.status === RequestStatus.CANCELLED || request.status === RequestStatus.DRAFT) {
      throw new BadRequestException('Không thể ghép lại yêu cầu đã hủy hoặc đang ở trạng thái bản nháp');
    }
    if (request.depositPaid && (request.clientTrialPassed === false || request.tutorOfficialAccepted === false)) {
      throw new BadRequestException(
        'Yêu cầu này đang chờ Admin phân xử cọc (hoàn cọc hay giữ cọc/trừ Karma). Vui lòng dùng chức năng Phân xử thay vì Rematch trực tiếp.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // Atomic conditional update chống bấm đúp rematch tạo 2 phiếu hoàn cọc
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          status: { notIn: [RequestStatus.MATCHED, RequestStatus.CANCELLED, RequestStatus.DRAFT] },
          ...(request.depositPaid
            ? { depositPaid: true, proposedTutorId: request.proposedTutorId }
            : {}),
        },
        data: {
          proposedTutorId: null,
          clientApprovedAt: null,
          depositPaid: false,
          depositPaidAt: null,
          depositReceiptUrl: null,
          depositSubmittedAt: null,
          depositRejectReason: null,
          trialScheduleClient: null,
          trialScheduleTutor: null,
          trialDate: null,
          trialStartTime: null,
          trialEndTime: null,
          trialCompleted: false,
          trialCompletedAt: null,
          tutorTrialNotes: null,
          clientTrialPassed: null,
          clientTrialFeedback: null,
          proposedOfficialSchedules: Prisma.DbNull,
          proposedStartDate: null,
          tutorOfficialAccepted: null,
          tutorOfficialNote: null,
          adminTrialVerdict: null,
          adminTrialNote: null,
          finalSessionsPerWeek: null,
          status: RequestStatus.PUBLISHED,
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Yêu cầu này đã được ghép lại hoặc thay đổi trạng thái trước đó');
      }

      let refundCreated = false;
      if (request.depositPaid && request.proposedTutorId) {
        const depositAmount = Number(request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek));
        const defaultBank = tx.tutorBankAccount?.findFirst
          ? await tx.tutorBankAccount.findFirst({
              where: { tutorId: request.proposedTutorId, deletedAt: null },
              orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
            })
          : null;
        const plainAccountNumber = defaultBank?.accountNumberEncrypted
          ? decryptText(defaultBank.accountNumberEncrypted)
          : null;
        const slip = await tx.refundSlip.create({
          data: {
            tutorId: request.proposedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'ADMIN_REMATCH_AFTER_DEPOSIT',
            reasonNote: 'Admin đổi sang ghép gia sư khác sau khi gia sư cũ đã nộp cọc (Hoàn 100% cọc)',
            status: RefundStatus.PENDING_TRANSFER,
            bankName: defaultBank?.bankName || null,
            accountHolder: defaultBank?.accountHolder || null,
            accountNumber: plainAccountNumber,
          },
        });
        const slipTag = slip?.id ? `Phiếu #${String(slip.id).slice(0, 8)} — ` : '';
        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `${slipTag}Tự động tạo phiếu hoàn cọc 100% do Admin ghép lại yêu cầu ${requestId}`.slice(0, 255),
          },
        });
        await tx.notification.create({
          data: {
            userId: request.proposedTutorId,
            type: NotificationType.WALLET_UPDATE,
            title: 'Lớp đã được chuyển ghép lại — Tự động hoàn cọc 100%',
            content: `Admin đã mở lại yêu cầu môn ${request.subject} (${request.grade}) để ghép gia sư khác. Hệ thống đã tự động tạo phiếu hoàn cọc ${depositAmount.toLocaleString()} đ chờ chuyển khoản.`,
            deepLink: '/tutor/refund-slips',
          },
        });
        refundCreated = true;
      }

      if (request.proposedTutorId) {
        await tx.classApplication.updateMany({
          where: { tutorRequestId: requestId, tutorId: request.proposedTutorId },
          data: { status: ApplicationStatus.REJECTED },
        });
      }

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });
      return { ...updated, refundCreated };
    });
  }

  // 14. Gia sư: Xem các yêu cầu được đề xuất / thông báo nộp cọc
  async getAssignedRequestsForTutor(tutorId: string) {
    const requests = await this.prisma.tutorRequest.findMany({
      where: {
        proposedTutorId: tutorId,
        deletedAt: null,
      },
      include: {
        student: { select: { fullName: true, grade: true, school: true } },
        parent: {
          select: {
            fullName: true,
            district: true,
            province: true,
            user: { select: { phone: true } },
            address: true,
          },
        },
        refundSlips: { where: { tutorId } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // BẢO MẬT: Nếu chưa nộp cọc (depositPaid == false), ẩn SĐT và địa chỉ nhà chi tiết (kể cả req.address)!
    return requests.map((req) => {
      const isPaid = req.depositPaid;
      return {
        ...req,
        address: isPaid ? req.address : null,
        parent: {
          fullName: req.parent.fullName,
          district: req.parent.district,
          province: req.parent.province,
          // Chỉ mở khóa sau khi nộp cọc thành công
          phone: isPaid ? req.parent.user?.phone : '*** (Mở sau khi nộp cọc)',
          address: isPaid ? req.parent.address : '*** (Mở sau khi nộp cọc)',
        },
      };
    });
  }

  // 15. Gia sư: Nhận lớp & Nộp cọc
  async tutorAcceptAndDeposit(tutorId: string, requestId: string, receiptUrl?: string) {
    const cleanReceiptUrl = String(receiptUrl || '').trim();
    if (!cleanReceiptUrl || !cleanReceiptUrl.startsWith('/api/v1/uploads/deposit-receipt/')) {
      throw new BadRequestException('Vui lòng tải lên ảnh bill chuyển khoản nộp cọc trước khi xác nhận');
    }
    const receiptFilename = cleanReceiptUrl.split('/').pop() || '';
    if (!receiptFilename.startsWith(`${tutorId}_`)) {
      throw new ForbiddenException('Ảnh bill nộp cọc không thuộc quyền sở hữu của bạn');
    }

    const [request, tutor] = await Promise.all([
      this.prisma.tutorRequest.findFirst({
        where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
        include: { parent: { include: { user: true } } },
      }),
      this.prisma.tutor.findUnique({
        where: { id: tutorId },
        select: { status: true, approvalStatus: true, karmaScore: true, fullName: true },
      }),
    ]);
    if (!tutor || tutor.status === 'BANNED') {
      throw new BadRequestException('Tài khoản gia sư đang bị khóa, không thể nhận lớp');
    }
    if (tutor.approvalStatus !== 'APPROVED') {
      throw new BadRequestException('Hồ sơ gia sư chưa được Admin duyệt, chưa thể nhận lớp và nộp cọc');
    }
    if ((tutor.karmaScore ?? 100) < 40) {
      throw new BadRequestException(
        `Điểm tín nhiệm Karma của bạn đang ở mức ${tutor.karmaScore}/150 (dưới ngưỡng tối thiểu 40), tạm khóa quyền nhận lớp mới.`,
      );
    }
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu được phân công cho bạn');
    if (request.status === RequestStatus.CANCELLED || request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Yêu cầu này đã đóng hoặc đã hoàn tất chốt lớp');
    }
    if (!request.clientApprovedAt) {
      throw new BadRequestException('Phụ huynh chưa duyệt hồ sơ đề xuất của bạn');
    }
    if (request.depositPaid) {
      throw new BadRequestException('Yêu cầu này đã được xác nhận nộp cọc rồi');
    }
    if (request.depositReceiptUrl) {
      throw new ConflictException('Biên lai cọc của bạn đang chờ Admin đối soát, vui lòng không gửi trùng');
    }

    const explicitSlots = parseScheduleNotesSlots(request.scheduleNotes);
    if (explicitSlots.length > 0) {
      const tutorSchedules = await this.getActiveTutorSchedules(tutorId);
      const conflict = findScheduleOverlap(tutorSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Không thể nhận lớp vì lịch lớp này trùng với lịch bạn đang dạy (${conflict})`);
      }
    }

    const depositAmount = Number(request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek));

    return this.prisma.$transaction(async (tx) => {
      // Atomic conditional update chống bấm đúp nộp bill cọc tạo 2 giao dịch PENDING
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          proposedTutorId: tutorId,
          depositPaid: false,
          depositReceiptUrl: null,
          clientApprovedAt: { not: null },
          status: { notIn: [RequestStatus.CANCELLED, RequestStatus.MATCHED] },
        },
        data: {
          depositReceiptUrl: cleanReceiptUrl,
          depositSubmittedAt: new Date(),
          depositRejectReason: null,
        },
      });

      if (lockRes.count === 0) {
        throw new ConflictException('Biên lai cọc đã được gửi trước đó hoặc yêu cầu đã thay đổi trạng thái');
      }

      await tx.transaction.create({
        data: {
          tutorId,
          type: TransactionType.DEPOSIT_HELD,
          amount: depositAmount,
          status: TransactionStatus.PENDING,
          reference: `Chờ duyệt bill nộp cọc yêu cầu ${requestId}`.slice(0, 255),
        },
      });

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });
      return {
        message: 'Đã gửi ảnh bill nộp cọc! Vui lòng chờ Admin xác nhận để mở khóa SĐT & địa chỉ phụ huynh.',
        pendingVerification: true,
        request: updated,
      };
    });
  }

  // Admin: Xác nhận đã nhận tiền cọc từ bill chuyển khoản -> mở khóa SĐT & địa chỉ phụ huynh
  async adminConfirmDeposit(requestId: string, adminUserId?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, deletedAt: null },
      include: { parent: { include: { user: true } } },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu tìm gia sư');
    if (request.status === RequestStatus.CANCELLED || request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Yêu cầu này đã hủy hoặc đã chốt lớp chính thức, không thể xác nhận cọc');
    }
    if (!request.proposedTutorId) {
      throw new BadRequestException('Yêu cầu chưa có gia sư được ghép');
    }
    if (request.depositPaid) {
      throw new ConflictException('Tiền cọc của yêu cầu này đã được xác nhận trước đó');
    }
    if (!request.depositReceiptUrl) {
      throw new BadRequestException('Gia sư chưa tải ảnh bill nộp cọc cho yêu cầu này');
    }

    const tutorId = request.proposedTutorId;
    const depositAmount = Number(request.depositAmount || calculateDepositAmount(request.budgetPerSession, request.sessionsPerWeek));

    const result = await this.prisma.$transaction(async (tx) => {
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          proposedTutorId: tutorId,
          depositPaid: false,
          depositReceiptUrl: { not: null },
        },
        data: {
          depositPaid: true,
          depositPaidAt: new Date(),
          depositRejectReason: null,
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Trạng thái cọc đã được xử lý trước đó');
      }

      const pendingTx = await tx.transaction.findFirst({
        where: {
          tutorId,
          type: TransactionType.DEPOSIT_HELD,
          status: TransactionStatus.PENDING,
          reference: { contains: requestId },
        },
        orderBy: { createdAt: 'desc' },
      });
      if (pendingTx) {
        await tx.transaction.update({
          where: { id: pendingTx.id },
          data: {
            status: TransactionStatus.SUCCESSFUL,
            reference: `Đã xác nhận bill cọc cam kết yêu cầu ${requestId}`.slice(0, 255),
          },
        });
      } else {
        await tx.transaction.create({
          data: {
            tutorId,
            type: TransactionType.DEPOSIT_HELD,
            amount: depositAmount,
            status: TransactionStatus.SUCCESSFUL,
            reference: `Đã xác nhận bill cọc cam kết yêu cầu ${requestId}`.slice(0, 255),
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: tutorId,
          type: NotificationType.WALLET_UPDATE,
          title: `Đã xác nhận tiền cọc (${request.subject})`,
          content: `Admin đã đối soát và xác nhận khoản cọc ${depositAmount.toLocaleString('vi-VN')} đ. Thông tin liên hệ phụ huynh đã được mở khóa!`,
          deepLink: `/tutor/trials`,
        },
      });

      await tx.notification.create({
        data: {
          userId: request.parentId,
          type: NotificationType.CLASS_UPDATE,
          title: `Gia sư đã xác nhận nhận lớp (${request.subject})`,
          content: `Gia sư đã hoàn tất thủ tục nhận lớp. Gia đình có thể đề xuất lịch buổi dạy thử ngay bây giờ!`,
          deepLink: `/client/requests/${requestId}`,
        },
      });

      return tx.tutorRequest.findUnique({ where: { id: requestId } });
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'DEPOSIT_CONFIRM',
      entityType: 'TutorRequest',
      entityId: requestId,
      oldValue: { depositPaid: false, depositReceiptUrl: request.depositReceiptUrl },
      newValue: { depositPaid: true, amount: depositAmount },
    });

    return {
      message: 'Đã xác nhận tiền cọc thành công và mở khóa liên hệ phụ huynh cho gia sư!',
      request: result,
    };
  }

  // Admin: Từ chối ảnh bill cọc (yêu cầu gia sư gửi lại)
  async adminRejectDeposit(requestId: string, reason: string, adminUserId?: string) {
    const trimmedReason = String(reason || '').trim();
    if (!trimmedReason) {
      throw new BadRequestException('Vui lòng nhập lý do từ chối biên lai nộp cọc');
    }
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu tìm gia sư');
    if (request.depositPaid) {
      throw new BadRequestException('Tiền cọc đã được xác nhận, không thể từ chối bill');
    }
    if (!request.depositReceiptUrl) {
      throw new BadRequestException('Không có ảnh bill cọc nào đang chờ đối soát');
    }

    const tutorId = request.proposedTutorId;
    const oldReceiptUrl = request.depositReceiptUrl;

    const updated = await this.prisma.$transaction(async (tx) => {
      const res = await tx.tutorRequest.update({
        where: { id: requestId },
        data: {
          depositReceiptUrl: null,
          depositSubmittedAt: null,
          depositRejectReason: trimmedReason,
        },
      });

      if (tutorId) {
        await tx.transaction.updateMany({
          where: {
            tutorId,
            type: TransactionType.DEPOSIT_HELD,
            status: TransactionStatus.PENDING,
            reference: { contains: requestId },
          },
          data: {
            status: TransactionStatus.FAILED,
            reference: `Từ chối bill cọc (${requestId}): ${trimmedReason}`.slice(0, 255),
          },
        });
        await tx.notification.create({
          data: {
            userId: tutorId,
            type: NotificationType.WALLET_UPDATE,
            title: `Chưa xác nhận được biên lai nộp cọc (${request.subject})`,
            content: `Lý do: ${trimmedReason}. Vui lòng kiểm tra lại và gửi lại ảnh bill chuyển khoản.`,
            deepLink: `/tutor/trials`,
          },
        });
      }

      return res;
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'DEPOSIT_REJECT',
      entityType: 'TutorRequest',
      entityId: requestId,
      oldValue: { depositReceiptUrl: oldReceiptUrl },
      newValue: { depositRejectReason: trimmedReason },
    });

    return {
      message: 'Đã từ chối biên lai nộp cọc và thông báo cho gia sư gửi lại.',
      request: updated,
    };
  }

  // 16. Gia sư: Từ chối nhận lớp (chặn khi đã nộp cọc hoặc đã chốt lớp; trừ -10 Karma nếu từ chối sau khi phụ huynh đã duyệt)
  async tutorRejectAssignment(tutorId: string, requestId: string, reason?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu phân công');
    if (request.status === RequestStatus.MATCHED || request.status === RequestStatus.CANCELLED) {
      throw new BadRequestException('Yêu cầu này đã chốt lớp hoặc đã hủy, không thể từ chối phân công');
    }
    if (request.depositPaid) {
      throw new BadRequestException(
        'Bạn đã nộp cọc cho yêu cầu này, không thể tự hủy nhận lớp. Vui lòng liên hệ trung tâm để xử lý.',
      );
    }
    if (request.depositReceiptUrl) {
      throw new BadRequestException(
        'Bạn đã tải biên lai nộp cọc đang chờ trung tâm đối soát, không thể tự hủy nhận lớp lúc này.',
      );
    }

    const hadParentApproval = Boolean(request.clientApprovedAt);

    return this.prisma.$transaction(async (tx) => {
      // Atomic guard chống bấm đúp trừ Karma 2 lần và chống race với việc duyệt/tải bill cọc
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          proposedTutorId: tutorId,
          depositPaid: false,
          depositReceiptUrl: null,
          status: { notIn: [RequestStatus.MATCHED, RequestStatus.CANCELLED] },
          deletedAt: null,
        },
        data: {
          proposedTutorId: null,
          clientApprovedAt: null,
          depositReceiptUrl: null,
          depositSubmittedAt: null,
          depositRejectReason: null,
          trialScheduleClient: null,
          trialScheduleTutor: null,
          trialDate: null,
          trialStartTime: null,
          trialEndTime: null,
          trialCompleted: false,
          trialCompletedAt: null,
          tutorTrialNotes: null,
          clientTrialPassed: null,
          clientTrialFeedback: null,
          proposedOfficialSchedules: Prisma.DbNull,
          proposedStartDate: null,
          tutorOfficialAccepted: null,
          tutorOfficialNote: null,
          adminTrialVerdict: null,
          adminTrialNote: null,
          finalSessionsPerWeek: null,
          status: RequestStatus.PUBLISHED,
          requirements: request.requirements ? `${request.requirements}\n[Gia sư từ chối: ${reason || 'Bận việc riêng'}]` : `[Gia sư từ chối: ${reason || 'Bận việc riêng'}]`,
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Phân công này đã được xử lý hoặc thay đổi trạng thái trước đó');
      }

      await tx.classApplication.updateMany({
        where: { tutorRequestId: requestId, tutorId },
        data: { status: ApplicationStatus.REJECTED },
      });

      // Quy tắc 4.1: Gia sư từ chối nhận lớp sau khi phụ huynh đã duyệt chọn (chưa nộp cọc) -> trừ -10 Karma
      if (hadParentApproval) {
        await this.karma?.adjustKarma(
          {
            tutorId,
            delta: -10,
            reason: `Từ chối nhận lớp ${request.subject} sau khi phụ huynh đã duyệt chọn`,
            refType: 'TRIAL',
            refId: requestId,
          },
          tx,
        );
      }

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });

      if (tx.notification?.create) {
        await tx.notification.create({
          data: {
            userId: request.parentId,
            type: NotificationType.CLASS_UPDATE,
            title: `Gia sư đã từ chối nhận lớp (${request.subject})`,
            content: `Lý do: ${reason || 'Bận việc riêng'}. Yêu cầu của gia đình đã tự động mở lại bảng tin để ghép gia sư mới phù hợp hơn.`,
            deepLink: `/client/requests?detailId=${requestId}`,
          },
        });
      }

      return updated;
    });
  }

  // 17. Gia sư: Phản hồi lịch dạy thử (Đồng ý hoặc đề xuất lại)
  async tutorRespondTrialSchedule(tutorId: string, requestId: string, dto: { agree: boolean; counterSchedule?: string }) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');
    if (!request.depositPaid) {
      throw new BadRequestException('Cọc chưa được xác nhận nên chưa thể phản hồi lịch dạy thử');
    }
    if (!request.trialScheduleClient && !request.trialDate) {
      throw new BadRequestException('Phụ huynh chưa đề xuất lịch dạy thử nên chưa thể đồng ý hoặc đổi lịch');
    }
    if (request.trialScheduleTutor === 'Đồng ý') {
      throw new BadRequestException('Bạn đã đồng ý lịch dạy thử này rồi, không thể đổi lại');
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleTutor: dto.agree ? 'Đồng ý' : (dto.counterSchedule || 'Đề xuất đổi lịch'),
      },
    });
  }

  // 18. Gia sư: Xác nhận hoàn thành buổi dạy thử (chỉ khi đã nộp cọc, đã chốt lịch & đã tới ngày/giờ dạy thử)
  async tutorCompleteTrial(tutorId: string, requestId: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');
    if (request.status !== RequestStatus.CONSULTING) {
      throw new BadRequestException('Yêu cầu không ở trạng thái đang dạy thử');
    }
    if (!request.depositPaid) {
      throw new BadRequestException('Bạn chưa nộp cọc nhận lớp nên chưa thể xác nhận hoàn thành buổi dạy thử');
    }
    if (request.trialCompleted) {
      throw new BadRequestException('Buổi dạy thử đã được xác nhận hoàn thành trước đó');
    }
    if (request.clientTrialPassed !== null) {
      throw new BadRequestException('Phụ huynh đã đánh giá kết quả buổi dạy thử này rồi');
    }
    if (request.trialScheduleTutor !== 'Đồng ý') {
      throw new BadRequestException('Vui lòng đồng ý chốt lịch dạy thử trước khi xác nhận hoàn thành buổi dạy');
    }
    if (request.trialDate) {
      const trialTime = request.trialDate.getTime();
      if (Date.now() < trialTime) {
        const dateStr = this.toVnDateKey(request.trialDate).split('-').reverse().join('/');
        const timeStr = request.trialStartTime ? `${request.trialStartTime} ngày ` : 'ngày ';
        throw new BadRequestException(
          `Chưa đến thời gian dạy thử (${timeStr}${dateStr}). Bạn chỉ có thể xác nhận sau khi buổi dạy thử diễn ra.`,
        );
      }
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialCompleted: true,
        trialCompletedAt: new Date(),
      },
    });
  }

  // 19. Gia sư: Đánh giá buổi dạy thử
  async tutorEvaluateTrial(tutorId: string, requestId: string, notes: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');
    if (request.status !== RequestStatus.CONSULTING && request.status !== RequestStatus.MATCHED) {
      throw new BadRequestException('Yêu cầu này không còn hoạt động để gửi nhận xét dạy thử');
    }
    if (!request.depositPaid) {
      throw new BadRequestException('Bạn chưa hoàn tất nộp cọc nhận lớp nên chưa thể gửi nhận xét buổi dạy thử');
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        tutorTrialNotes: notes,
      },
    });
  }

  private evaluateScheduleConflictFromContext(
    candidateSlots: SimpleScheduleSlot[],
    context: {
      activeSchedules: any[];
      inProgressRequests: any[];
      activeApplications: any[];
    },
    excludeRequestId?: string,
  ): string | null {
    if (candidateSlots.length === 0) return null;

    // 1. Trùng với lớp đang dạy chính thức (ClassSchedule)
    const teachingConflict = findScheduleOverlap(context.activeSchedules, candidateSlots);
    if (teachingConflict) {
      return `Trùng với lớp bạn đang dạy (${teachingConflict})`;
    }

    // 2. Trùng với lớp đang chờ nộp cọc / dạy thử / chờ chốt lớp chính thức
    for (const r of context.inProgressRequests) {
      if (excludeRequestId && r.id === excludeRequestId) continue;
      let reqSlots: SimpleScheduleSlot[] = [];
      if (Array.isArray(r.proposedOfficialSchedules) && r.proposedOfficialSchedules.length > 0) {
        reqSlots = (r.proposedOfficialSchedules as any[])
          .filter((s) => s && s.dayOfWeek && s.slotStart && s.slotEnd)
          .map((s) => ({
            dayOfWeek: Number(s.dayOfWeek),
            slotStart: String(s.slotStart),
            slotEnd: String(s.slotEnd),
          }));
      }
      if (reqSlots.length === 0) {
        reqSlots = parseScheduleNotesSlotsWithShifts(r.scheduleNotes);
      }
      if (reqSlots.length === 0) continue;
      const overlap = findSlotListOverlap(
        reqSlots,
        candidateSlots,
        `lớp đang nhận/dạy thử ${r.subject} ${r.grade}`,
      );
      if (overlap) return overlap;
    }

    // 3. Trùng với đơn ứng tuyển khác đang chờ duyệt (PENDING / SHORTLISTED / SELECTED_FOR_TRIAL)
    for (const app of context.activeApplications) {
      const r = app.tutorRequest;
      if (!r || (excludeRequestId && r.id === excludeRequestId)) continue;
      const appSlots = parseScheduleNotesSlotsWithShifts(r.scheduleNotes);
      if (appSlots.length === 0) continue;
      const overlap = findSlotListOverlap(
        appSlots,
        candidateSlots,
        `đơn ứng tuyển đang xét ${r.subject} ${r.grade}`,
      );
      if (overlap) return overlap;
    }

    return null;
  }

  private async loadTutorConflictContext(tutorId: string, excludeRequestId?: string) {
    const [activeSchedules, inProgressRequests, activeApplications] = await Promise.all([
      this.getActiveTutorSchedules(tutorId),
      this.prisma.tutorRequest.findMany({
        where: {
          proposedTutorId: tutorId,
          deletedAt: null,
          status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING, RequestStatus.PUBLISHED] },
          ...(excludeRequestId ? { id: { not: excludeRequestId } } : {}),
        },
        select: { id: true, subject: true, grade: true, scheduleNotes: true, proposedOfficialSchedules: true },
      }),
      this.prisma.classApplication.findMany({
        where: {
          tutorId,
          deletedAt: null,
          status: {
            in: [
              ApplicationStatus.PENDING,
              ApplicationStatus.SHORTLISTED,
              ApplicationStatus.SELECTED_FOR_TRIAL,
            ],
          },
          ...(excludeRequestId ? { tutorRequestId: { not: excludeRequestId } } : {}),
          tutorRequest: {
            deletedAt: null,
            status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING, RequestStatus.PUBLISHED] },
          },
        },
        select: {
          tutorRequest: {
            select: { id: true, subject: true, grade: true, scheduleNotes: true },
          },
        },
      }),
    ]);
    return { activeSchedules, inProgressRequests, activeApplications };
  }

  // Helper dùng chung: Kiểm tra trùng lịch khi gia sư ứng tuyển (lớp đang dạy + lớp chờ cọc/dạy thử + đơn PENDING đang xét)
  private async findApplicationScheduleConflict(
    tutorId: string,
    candidateScheduleNotes?: string | null,
    excludeRequestId?: string,
  ): Promise<string | null> {
    const candidateSlots = parseScheduleNotesSlotsWithShifts(candidateScheduleNotes);
    if (candidateSlots.length === 0) return null;

    const context = await this.loadTutorConflictContext(tutorId, excludeRequestId);
    return this.evaluateScheduleConflictFromContext(candidateSlots, context, excludeRequestId);
  }

  // 20. Gia sư nộp đơn ứng tuyển lớp (chống trùng lịch lớp đang dạy, lớp chờ cọc/dạy thử & đơn PENDING)
  async applyForRequest(tutorId: string, requestId: string, coverLetter?: string) {
    const [request, tutor] = await Promise.all([
      this.prisma.tutorRequest.findFirst({
        where: { id: requestId, deletedAt: null },
      }),
      this.prisma.tutor.findUnique({
        where: { id: tutorId },
        select: { status: true, approvalStatus: true, karmaScore: true },
      }),
    ]);
    if (!tutor || tutor.status === 'BANNED') {
      throw new BadRequestException('Tài khoản gia sư đang bị khóa, không thể ứng tuyển');
    }
    if (tutor.approvalStatus !== 'APPROVED') {
      throw new BadRequestException('Hồ sơ gia sư cần được Admin duyệt trước khi ứng tuyển nhận lớp');
    }
    if ((tutor.karmaScore ?? 100) < 40) {
      throw new BadRequestException(
        `Điểm tín nhiệm Karma của bạn đang ở mức ${tutor.karmaScore}/150 (dưới ngưỡng tối thiểu 40), tạm khóa quyền ứng tuyển lớp mới.`,
      );
    }
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');
    if (request.status === RequestStatus.NEW) {
      throw new BadRequestException('Yêu cầu này chưa được Admin duyệt đăng lên Bảng tin lớp tuyển');
    }
    if (request.status !== RequestStatus.PUBLISHED) {
      throw new BadRequestException('Yêu cầu này đã đóng hoặc đang trong quá trình ghép gia sư, không thể ứng tuyển');
    }

    const existing = await this.prisma.classApplication.findUnique({
      where: { tutorRequestId_tutorId: { tutorRequestId: requestId, tutorId } },
    });
    if (existing) throw new BadRequestException('Bạn đã nộp đơn ứng tuyển cho yêu cầu này');

    const conflict = await this.findApplicationScheduleConflict(
      tutorId,
      request.scheduleNotes,
      requestId,
    );
    if (conflict) {
      throw new BadRequestException(`Không thể ứng tuyển do trùng lịch: ${conflict}`);
    }

    return this.prisma.classApplication.create({
      data: {
        tutorRequestId: requestId,
        tutorId,
        coverLetter,
        status: ApplicationStatus.PENDING,
      },
    });
  }

  // 21. Lấy danh sách lớp tuyển công khai (chỉ hiển thị các yêu cầu ĐÃ được Admin duyệt đăng PUBLISHED)
  async getPublishedRequestsForTutors(tutorId?: string) {
    const list = await this.prisma.tutorRequest.findMany({
      where: {
        deletedAt: null,
        status: RequestStatus.PUBLISHED,
      },
      select: {
        id: true,
        subject: true,
        grade: true,
        scheduleNotes: true,
        sessionsPerWeek: true,
        budgetPerSession: true,
        depositAmount: true,
        tutorGenderPref: true,
        learningMode: true,
        province: true,
        district: true,
        tutorTypePref: true,
        requirements: true,
        status: true,
        createdAt: true,
        student: { select: { grade: true } },
        parent: { select: { district: true, province: true } },
        classApplications: { select: { tutorId: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const normalizeReqLocation = (req: any) => ({
      ...req,
      province: req.province || req.parent?.province || null,
      district: req.district || req.parent?.district || null,
    });

    if (!tutorId) {
      return list.map(({ classApplications, ...req }) => ({
        ...normalizeReqLocation(req),
        hasApplied: false,
        conflictReason: null as string | null,
      }));
    }

    // Prefetch 1 lần lịch dạy & đơn đang mở của gia sư để loại bỏ N+1 query (3N+1 -> 4)
    const parsedSlotsByReqId = new Map<string, SimpleScheduleSlot[]>();
    let needsConflictCheck = false;
    for (const req of list) {
      const hasApplied = req.classApplications.some((a) => a.tutorId === tutorId);
      if (!hasApplied) {
        const slots = parseScheduleNotesSlotsWithShifts(req.scheduleNotes);
        parsedSlotsByReqId.set(req.id, slots);
        if (slots.length > 0) needsConflictCheck = true;
      }
    }

    const conflictContext = needsConflictCheck
      ? await this.loadTutorConflictContext(tutorId)
      : null;

    return list.map(({ classApplications, ...req }) => {
      const hasApplied = classApplications.some((a) => a.tutorId === tutorId);
      const conflictReason =
        hasApplied || !conflictContext
          ? null
          : this.evaluateScheduleConflictFromContext(
              parsedSlotsByReqId.get(req.id) || [],
              conflictContext,
              req.id,
            );
      return {
        ...normalizeReqLocation(req),
        hasApplied,
        conflictReason,
      };
    });
  }

  // 22. Gia sư: Xem danh sách đơn ứng tuyển đã gửi (bao gồm đang chờ duyệt / đã chọn / từ chối)
  async getMyApplications(tutorId: string) {
    const apps = await this.prisma.classApplication.findMany({
      where: {
        tutorId,
        deletedAt: null,
        tutorRequest: { deletedAt: null },
      },
      include: {
        tutorRequest: {
          select: {
            id: true,
            subject: true,
            grade: true,
            scheduleNotes: true,
            sessionsPerWeek: true,
            budgetPerSession: true,
            depositAmount: true,
            learningMode: true,
            province: true,
            district: true,
            tutorTypePref: true,
            tutorGenderPref: true,
            requirements: true,
            status: true,
            proposedTutorId: true,
            createdAt: true,
            student: { select: { grade: true } },
            parent: { select: { district: true, province: true } },
          },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });
    return apps.map((app) => ({
      ...app,
      tutorRequest: app.tutorRequest
        ? {
            ...app.tutorRequest,
            province: app.tutorRequest.province || app.tutorRequest.parent?.province || null,
            district: app.tutorRequest.district || app.tutorRequest.parent?.district || null,
          }
        : null,
    }));
  }
}
