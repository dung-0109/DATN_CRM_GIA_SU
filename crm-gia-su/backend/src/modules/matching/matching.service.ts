import { Injectable, BadRequestException, NotFoundException, ConflictException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RequestStatus, ApplicationStatus, ClassStatus, TransactionType, TransactionStatus, RefundStatus, NotificationType } from '@prisma/client';
import {
  findScheduleOverlap,
  normalizeDayOfWeek,
  parseScheduleNotesSlots,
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

  // 1. Admin lấy danh sách tất cả yêu cầu tìm gia sư
  async findAllRequests(pagination?: PaginationParams) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(pagination);
    const where = { deletedAt: null };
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

    // Lấy tất cả gia sư có trạng thái ACTIVE và ĐÃ ĐƯỢC DUYỆT (APPROVED)
    const tutors = await this.prisma.tutor.findMany({
      where: { status: 'ACTIVE', approvalStatus: 'APPROVED', deletedAt: null },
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
    const reqDistrict = (request.parent?.district || '').trim().toLowerCase();
    const reqProvince = (request.parent?.province || '').trim().toLowerCase();
    const isOnline = (request.learningMode || '').toUpperCase() === 'ONLINE';
    const genderPref = (request.tutorGenderPref || 'ANY').toUpperCase();
    const typePref = (request.tutorTypePref || 'ANY').toUpperCase();

    const normalizeGender = (g?: string | null) => {
      const val = (g || '').trim().toLowerCase();
      if (val === 'male' || val === 'nam') return 'MALE';
      if (val === 'female' || val === 'nữ' || val === 'nu') return 'FEMALE';
      return 'OTHER';
    };

    // Chấm điểm thang 100 theo 5 tiêu chí minh bạch
    const scoredTutors = tutors.map((tutor) => {
      const warnings: string[] = [];

      // Tiêu chí 1: Môn học & Khối lớp (30 điểm)
      const exactSubjectMatch = tutor.tutorSubjects.some(
        (ts) =>
          ts.subject.toLowerCase() === request.subject.toLowerCase() &&
          ts.grade.toLowerCase() === request.grade.toLowerCase(),
      );
      const subjectOnlyMatch =
        !exactSubjectMatch &&
        tutor.tutorSubjects.some(
          (ts) => ts.subject.toLowerCase() === request.subject.toLowerCase(),
        );
      const subjectScore = exactSubjectMatch ? 30 : subjectOnlyMatch ? 18 : 0;
      const subjectNote = exactSubjectMatch
        ? `Khớp chính xác ${request.subject} (${request.grade})`
        : subjectOnlyMatch
          ? `Cùng môn ${request.subject} nhưng khác khối lớp`
          : `Chưa đăng ký môn ${request.subject}`;
      if (subjectScore === 0) warnings.push(`Chưa đăng ký đúng môn ${request.subject}`);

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

      // Tiêu chí 3: Khu vực & Hình thức dạy (15 điểm)
      const pub = (tutor.publicProfile as any) || {};
      const teachingAreas: string[] = Array.isArray(pub.teachingAreas)
        ? pub.teachingAreas.map((a: any) => String(a).toLowerCase())
        : [];
      let areaScore = 10;
      let areaNote = 'Chưa khai báo khu vực dạy chi tiết';
      if (isOnline) {
        areaScore = 15;
        areaNote = 'Lớp Online — không giới hạn khoảng cách';
      } else if (reqDistrict && reqDistrict !== 'chưa cập nhật' && teachingAreas.some((a) => a.includes(reqDistrict))) {
        areaScore = 15;
        areaNote = `Nhận dạy trực tiếp tại ${request.parent?.district}`;
      } else if (reqProvince && reqProvince !== 'chưa cập nhật' && teachingAreas.some((a) => a.includes(reqProvince))) {
        areaScore = 10;
        areaNote = `Cùng tỉnh/thành phố ${request.parent?.province}`;
      } else if (teachingAreas.length > 0 && reqDistrict && reqDistrict !== 'chưa cập nhật') {
        areaScore = 6;
        areaNote = `Khác quận/huyện ưu tiên (${request.parent?.district})`;
        warnings.push(`Khác khu vực ${request.parent?.district}`);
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

      const hasApplied = request.classApplications.some((a) => a.tutorId === tutor.id);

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
          { key: 'subject', label: 'Môn học & Khối lớp', score: subjectScore, maxScore: 30, note: subjectNote },
          { key: 'schedule', label: 'Lịch rảnh & Xung đột lịch', score: scheduleScore, maxScore: 25, note: scheduleNote },
          { key: 'area', label: 'Khu vực & Hình thức dạy', score: areaScore, maxScore: 15, note: areaNote },
          { key: 'preference', label: 'Yêu cầu cá nhân & Bằng cấp', score: preferenceScore, maxScore: 15, note: preferenceNote },
          { key: 'reliability', label: 'Uy tín, Karma & Đậu dạy thử', score: reliabilityScore, maxScore: 15, note: reliabilityNote },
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

  // 3. Admin gán / đề xuất Gia sư cho yêu cầu
  async proposeTutor(requestId: string, tutorId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED || request.status === RequestStatus.CANCELLED) {
      throw new BadRequestException('Lớp học đã đóng hoặc đã được ghép gia sư');
    }
    if (request.depositPaid && request.proposedTutorId) {
      throw new BadRequestException(
        'Gia sư hiện tại đã nộp cọc cho yêu cầu này. Vui lòng dùng chức năng Ghép lại (Rematch) để hoàn cọc trước khi đề xuất gia sư khác.',
      );
    }

    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) throw new NotFoundException('Không tìm thấy thông tin gia sư');
    if (tutor.status === 'BANNED' || tutor.approvalStatus !== 'APPROVED') {
      throw new BadRequestException('Gia sư này chưa được duyệt hồ sơ hoặc đang bị khóa, không thể đề xuất nhận lớp');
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

    const depositAmount = request.depositAmount || Number(request.sessionsPerWeek * 250000);

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: tutorId,
        clientApprovedAt: null,
        depositPaid: false,
        depositPaidAt: null,
        trialScheduleClient: null,
        trialScheduleTutor: null,
        trialDate: null,
        trialCompleted: false,
        trialCompletedAt: null,
        tutorTrialNotes: null,
        clientTrialPassed: null,
        clientTrialFeedback: null,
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
  async createRequest(parentId: string, dto: any) {
    const student = await this.prisma.student.findFirst({
      where: { id: dto.studentId, parentId, deletedAt: null },
    });
    if (!student) {
      throw new BadRequestException('Học sinh không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }

    // Chặn gửi trùng yêu cầu đang mở cùng Học sinh & cùng Môn học
    const duplicateOpenReq = await this.prisma.tutorRequest.findFirst({
      where: {
        parentId,
        studentId: dto.studentId,
        deletedAt: null,
        status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING] },
        subject: { equals: (dto.subject || '').trim(), mode: 'insensitive' },
      },
    });
    if (duplicateOpenReq) {
      throw new BadRequestException(
        `Bé ${student.fullName} đang có một yêu cầu tìm gia sư môn ${dto.subject} chưa hoàn tất. Vui lòng theo dõi hoặc chỉnh sửa yêu cầu cũ.`,
      );
    }

    // Kiểm tra trùng lịch học của chính học sinh nếu có khung giờ cụ thể
    const explicitSlots = parseScheduleNotesSlots(dto.scheduleNotes);
    if (explicitSlots.length > 0) {
      const studentSchedules = await this.getActiveStudentSchedules(dto.studentId);
      const conflict = findScheduleOverlap(studentSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Lịch rảnh của Bé ${student.fullName} bị trùng: ${conflict}`);
      }
    }

    const sessionsPerWeek = Number(dto.sessionsPerWeek || 2);
    const depositAmount = sessionsPerWeek * 250000;

    return this.prisma.tutorRequest.create({
      data: {
        parentId,
        studentId: dto.studentId,
        subject: dto.subject,
        grade: dto.grade,
        scheduleNotes: dto.scheduleNotes,
        sessionsPerWeek,
        budgetPerSession: dto.budgetPerSession,
        depositAmount,
        tutorGenderPref: dto.tutorGenderPref || 'ANY',
        learningMode: dto.learningMode || 'OFFLINE',
        address: dto.address,
        tutorTypePref: dto.tutorTypePref || 'ANY',
        requirements: dto.requirements,
        status: RequestStatus.NEW,
      },
      include: {
        student: { select: { fullName: true, grade: true } },
      },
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
            ratingAvg: true,
            approvalStatus: true,
            user: { select: { phone: true, email: true } },
            tutorSubjects: { where: { deletedAt: null }, select: { subject: true, grade: true, isVerified: true } },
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
      if (!req.proposedTutor) return req;
      return {
        ...req,
        proposedTutor: {
          ...req.proposedTutor,
          user: req.depositPaid
            ? req.proposedTutor.user
            : { phone: null, email: null },
        },
      };
    });
  }

  // 6. Client chỉnh sửa yêu cầu (khi chưa ghép gia sư)
  async updateRequest(parentId: string, requestId: string, dto: any) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) {
      throw new NotFoundException('Yêu cầu không tồn tại hoặc không thuộc quyền quản lý của bạn');
    }
    if (request.proposedTutorId || request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã được ghép gia sư, không thể chỉnh sửa');
    }

    const nextScheduleNotes = dto.scheduleNotes ?? request.scheduleNotes;
    const explicitSlots = parseScheduleNotesSlots(nextScheduleNotes);
    if (explicitSlots.length > 0) {
      const studentSchedules = await this.getActiveStudentSchedules(request.studentId);
      const conflict = findScheduleOverlap(studentSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Lịch học mới bị trùng với lớp hiện tại của học sinh (${conflict})`);
      }
    }

    const sessionsPerWeek = dto.sessionsPerWeek ? Number(dto.sessionsPerWeek) : request.sessionsPerWeek;
    const depositAmount = sessionsPerWeek * 250000;

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        subject: dto.subject ?? request.subject,
        grade: dto.grade ?? request.grade,
        scheduleNotes: dto.scheduleNotes ?? request.scheduleNotes,
        sessionsPerWeek,
        budgetPerSession: dto.budgetPerSession ? Number(dto.budgetPerSession) : request.budgetPerSession,
        depositAmount,
        tutorGenderPref: dto.tutorGenderPref ?? request.tutorGenderPref,
        learningMode: dto.learningMode ?? request.learningMode,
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
        },
      });
      if (updatedRes.count === 0) {
        throw new ConflictException('Yêu cầu đã thay đổi trạng thái, không thể hủy lúc này');
      }

      let refundCreated = false;
      if (request.depositPaid && request.proposedTutorId) {
        const depositAmount = Number(request.depositAmount || request.sessionsPerWeek * 250000);
        await tx.refundSlip.create({
          data: {
            tutorId: request.proposedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'PARENT_CANCELLED_AFTER_DEPOSIT',
            reasonNote: 'Phụ huynh hủy yêu cầu tìm gia sư sau khi gia sư đã nộp cọc (Hoàn 100% cọc)',
            status: RefundStatus.PENDING_TRANSFER,
          },
        });
        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `Tự động tạo phiếu hoàn cọc 100% do phụ huynh hủy yêu cầu ${requestId}`.slice(0, 255),
          },
        });
        await tx.notification.create({
          data: {
            userId: request.proposedTutorId,
            type: NotificationType.WALLET_UPDATE,
            title: 'Phụ huynh đã hủy lớp — Tự động hoàn cọc 100%',
            content: `Yêu cầu môn ${request.subject} (${request.grade}) đã bị phụ huynh hủy. Hệ thống đã tự động tạo phiếu hoàn cọc ${depositAmount.toLocaleString()} đ chờ Admin chuyển khoản.`,
          },
        });
        refundCreated = true;
      }

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });
      return {
        ...updated,
        refundCreated,
        message: refundCreated
          ? 'Đã hủy yêu cầu và tự động tạo phiếu hoàn cọc 100% cho gia sư.'
          : 'Đã hủy yêu cầu tìm gia sư thành công.',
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
      message: `Bạn đã đồng ý gia sư ${request.proposedTutor?.fullName}. Trung tâm đã gửi thông báo để gia sư nộp cọc nhận lớp.`,
      request: updated,
    };
  }

  // 9. Client từ chối gia sư được ghép -> Admin ghép lại
  async rejectProposedTutor(parentId: string, requestId: string, reason?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.depositPaid) {
      throw new BadRequestException('Gia sư đã nộp cọc cho yêu cầu này. Vui lòng trao đổi lịch dạy thử hoặc đánh giá sau buổi thử.');
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: null,
        clientApprovedAt: null,
        trialScheduleClient: null,
        trialScheduleTutor: null,
        trialDate: null,
        status: RequestStatus.NEW,
        requirements: request.requirements ? `${request.requirements}\n[Từ chối GS trước: ${reason || 'Không phù hợp'}]` : `[Từ chối GS trước: ${reason || 'Không phù hợp'}]`,
      },
    });
  }

  // 10. Client đề xuất lịch dạy thử
  async proposeTrialSchedule(parentId: string, requestId: string, trialSchedule: string, trialDate?: string) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, parentId, deletedAt: null },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa hoàn thành nộp cọc, chưa thể chốt lịch dạy thử');
    }
    if (!trialSchedule || !trialSchedule.trim()) {
      throw new BadRequestException('Vui lòng nhập hoặc chọn khung giờ đề xuất dạy thử');
    }

    if (trialDate) {
      const explicitDate = new Date(trialDate);
      if (isNaN(explicitDate.getTime())) {
        throw new BadRequestException('Ngày dạy thử không hợp lệ');
      }
      if (explicitDate.getTime() < Date.now() - 60 * 60 * 1000) {
        throw new BadRequestException('Không thể đề xuất ngày dạy thử trong quá khứ');
      }
    }

    const parsedDate = trialDate ? new Date(trialDate) : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleClient: trialSchedule.trim(),
        trialScheduleTutor: null, // Reset phản hồi cũ nếu phụ huynh đề xuất lịch mới
        trialDate: parsedDate,
      },
    });
  }

  // 11. Client đánh giá buổi dạy thử (Đạt / Không đạt & Chốt lịch chính thức)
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
      include: { proposedTutor: true },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Yêu cầu này đã được chốt thành lớp học chính thức');
    }
    if (!request.proposedTutorId) {
      throw new BadRequestException('Yêu cầu chưa có gia sư được phân công');
    }
    if (!request.depositPaid) {
      throw new BadRequestException('Gia sư chưa nộp cọc nhận lớp, chưa thể đánh giá kết quả dạy thử');
    }
    if (!request.trialCompleted) {
      throw new BadRequestException('Gia sư chưa xác nhận hoàn thành buổi dạy thử, chưa thể đánh giá kết quả');
    }
    const assignedTutorId = request.proposedTutorId;

    return this.prisma.$transaction(async (tx) => {
      if (dto.passed) {
        // Atomic guard tránh bấm đúp tạo 2 lớp chính thức
        const lockReq = await tx.tutorRequest.updateMany({
          where: {
            id: requestId,
            status: { not: RequestStatus.MATCHED },
            depositPaid: true,
            trialCompleted: true,
          },
          data: { status: RequestStatus.MATCHED },
        });
        if (lockReq.count === 0) {
          throw new ConflictException('Yêu cầu này đã được chốt lớp trước đó hoặc chưa đủ điều kiện dạy thử');
        }

        // THỬ ĐẠT
        const originalSessions = request.sessionsPerWeek;
        const requestedFinal = dto.finalSessionsPerWeek ? Number(dto.finalSessionsPerWeek) : originalSessions;
        if (requestedFinal < 1 || requestedFinal > originalSessions) {
          throw new BadRequestException(`Số buổi chốt chính thức phải từ 1 đến ${originalSessions} buổi/tuần`);
        }
        const finalSessions = requestedFinal;

        // Nếu giảm số buổi -> Tự động hoàn cọc chênh lệch
        if (finalSessions < originalSessions && request.proposedTutorId) {
          const baseDeposit = Number(request.depositAmount || originalSessions * 250000);
          const refundAmount = (baseDeposit * (originalSessions - finalSessions)) / originalSessions;

          await tx.refundSlip.create({
            data: {
              tutorId: request.proposedTutorId,
              tutorRequestId: requestId,
              amount: refundAmount,
              reasonType: 'REDUCE_SESSIONS',
              reasonNote: `Phụ huynh chốt giảm từ ${originalSessions} buổi xuống ${finalSessions} buổi/tuần sau dạy thử đạt`,
              status: RefundStatus.PENDING_TRANSFER,
            },
          });
        }

        // Tạo Lớp Học chính thức
        const officialClass = await tx.class.create({
          data: {
            tutorRequestId: requestId,
            parentId: request.parentId,
            studentId: request.studentId,
            tutorId: request.proposedTutorId,
            hourlyRate: request.budgetPerSession,
            tutorWageRate: request.budgetPerSession,
            remainingSessions: finalSessions * 4,
            status: ClassStatus.TEACHING,
          },
        });

        // Tạo Thời khóa biểu chính thức & các buổi học đầu tiên nếu phụ huynh chọn lịch
        const validSchedules = (dto.schedules || []).filter(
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
            this.getActiveTutorSchedules(assignedTutorId),
          ]);
          const studentConflict = findScheduleOverlap(studentSchedules, formattedSlots);
          if (studentConflict) {
            throw new BadRequestException(`Lịch học cố định vừa chọn bị trùng với lớp khác của học sinh (${studentConflict})`);
          }
          const tutorConflict = findScheduleOverlap(tutorSchedules, formattedSlots);
          if (tutorConflict) {
            throw new BadRequestException(`Lịch học cố định vừa chọn bị trùng với lớp dạy khác của gia sư (${tutorConflict})`);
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

          const mappedDays = Array.from(
            new Set(
              validSchedules.map((s) => {
                if (s.dayOfWeek === 8 || s.dayOfWeek === 0) return 0; // Chủ nhật (JS getDay() = 0)
                if (s.dayOfWeek >= 2 && s.dayOfWeek <= 7) return s.dayOfWeek - 1;
                return s.dayOfWeek;
              }),
            ),
          );

          if (mappedDays.length > 0) {
            const sessionsToCreate = finalSessions * 4;
            const start = dto.startDate ? new Date(dto.startDate) : new Date();
            const cursor = isNaN(start.getTime()) ? new Date() : start;
            cursor.setHours(0, 0, 0, 0);

            let createdCount = 0;
            let guardDays = 0;
            while (createdCount < sessionsToCreate && guardDays < 180) {
              const jsDay = cursor.getDay();
              const matchedSched = validSchedules.find((s) => {
                const mapped = s.dayOfWeek === 8 || s.dayOfWeek === 0 ? 0 : s.dayOfWeek >= 2 && s.dayOfWeek <= 7 ? s.dayOfWeek - 1 : s.dayOfWeek;
                return mapped === jsDay;
              });
              if (matchedSched) {
                const [hh, mm] = (matchedSched.slotStart || '19:30').split(':').map((n) => parseInt(n, 10) || 0);
                const schedTime = new Date(cursor);
                schedTime.setHours(hh, mm, 0, 0);
                await tx.session.create({
                  data: {
                    classId: officialClass.id,
                    scheduledTime: schedTime,
                    status: 'SCHEDULED',
                  },
                });
                createdCount++;
              }
              cursor.setDate(cursor.getDate() + 1);
              guardDays++;
            }
          }
        }

        // Ghi nhận cọc chuyển thành phí trung tâm
        if (request.proposedTutorId) {
          await tx.transaction.create({
            data: {
              tutorId: request.proposedTutorId,
              classId: officialClass.id,
              type: TransactionType.FEE_CONFIRMED,
              amount: finalSessions * 250000,
              status: TransactionStatus.SUCCESSFUL,
              reference: `Dạy thử đạt: chuyển cọc thành phí môi giới lớp ${officialClass.id}`.slice(0, 255),
            },
          });
        }

        // Cập nhật Yêu cầu sang MATCHED
        await tx.tutorRequest.update({
          where: { id: requestId },
          data: {
            status: RequestStatus.MATCHED,
            clientTrialPassed: true,
            clientTrialFeedback: dto.comment || 'Đạt yêu cầu',
            finalSessionsPerWeek: finalSessions,
          },
        });

        // Lưu lịch sử dạy thử & cộng +5 Karma cho gia sư (USP 2)
        if (request.proposedTutorId) {
          await tx.trialAssignment?.create({
            data: {
              tutorRequestId: requestId,
              tutorId: request.proposedTutorId,
              depositAmount: request.depositAmount,
              depositPaid: request.depositPaid,
              depositPaidAt: request.depositPaidAt,
              trialDate: request.trialDate,
              trialCompleted: true,
              clientPassed: true,
              clientFeedback: dto.comment || 'Đạt yêu cầu',
              tutorNotes: request.tutorTrialNotes,
            },
          });
          await this.karma?.adjustKarma(
            {
              tutorId: request.proposedTutorId,
              delta: 5,
              reason: `Dạy thử ĐẠT môn ${request.subject} (${request.grade})`,
              refType: 'TRIAL',
              refId: requestId,
            },
            tx,
          );
        }

        return {
          message: 'Buổi dạy thử ĐẠT! Lớp học chính thức đã được kích hoạt thành công.',
          class: officialClass,
        };
      } else {
        // THỬ KHÔNG ĐẠT -> Chuyển Admin xét kết quả
        await tx.tutorRequest.update({
          where: { id: requestId },
          data: {
            clientTrialPassed: false,
            clientTrialFeedback: dto.comment || 'Không đạt yêu cầu',
          },
        });

        return {
          message: 'Đã ghi nhận đánh giá của bạn. Trung tâm sẽ kiểm tra đối soát và đề xuất gia sư khác cho bạn trong thời gian sớm nhất!',
        };
      }
    });
  }

  // 12. Admin xét kết quả dạy thử (Khi thử không đạt - khóa state machine & chống bấm đúp)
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
    if (request.clientTrialPassed !== false) {
      throw new BadRequestException(
        'Chỉ có thể phân xử cọc khi Phụ huynh đã đánh giá buổi dạy thử KHÔNG ĐẠT',
      );
    }

    const assignedTutorId = request.proposedTutorId;
    const depositAmount = Number(request.depositAmount || request.sessionsPerWeek * 250000);

    return this.prisma.$transaction(async (tx) => {
      // Atomic conditional update: khóa & mở lại yêu cầu trước để tránh gọi đúp tạo 2 phiếu hoàn cọc/tịch thu cọc
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          status: RequestStatus.CONSULTING,
          proposedTutorId: assignedTutorId,
          depositPaid: true,
          clientTrialPassed: false,
        },
        data: {
          adminTrialVerdict: dto.verdict,
          adminTrialNote: dto.note || null,
          proposedTutorId: null,
          clientApprovedAt: null,
          depositPaid: false,
          depositPaidAt: null,
          trialScheduleClient: null,
          trialScheduleTutor: null,
          trialDate: null,
          trialCompleted: false,
          trialCompletedAt: null,
          tutorTrialNotes: null,
          clientTrialPassed: null,
          clientTrialFeedback: null,
          finalSessionsPerWeek: null,
          status: RequestStatus.NEW, // Sẵn sàng để Admin ghép lại người khác
        },
      });
      if (lockRes.count === 0) {
        throw new ConflictException('Kết quả dạy thử của yêu cầu này đã được phân xử trước đó');
      }

      if (dto.verdict === 'FAILED_NO_FAULT') {
        // Hoàn cọc 100% -> Tạo phiếu hoàn cọc
        await tx.refundSlip.create({
          data: {
            tutorId: assignedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'TRIAL_FAIL_NO_FAULT',
            reasonNote: dto.note || 'Dạy thử không đạt, không do lỗi của gia sư (Hoàn 100% cọc)',
            status: RefundStatus.PENDING_TRANSFER,
          },
        });

        await tx.transaction.create({
          data: {
            tutorId: assignedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `Phiếu hoàn cọc 100% yêu cầu ${requestId}: Không do lỗi gia sư`.slice(0, 255),
          },
        });
      } else if (dto.verdict === 'FAILED_TUTOR_FAULT') {
        // Giữ cọc do lỗi gia sư + trừ 15 Karma (USP 2)
        await tx.transaction.create({
          data: {
            tutorId: assignedTutorId,
            type: TransactionType.FORFEITED,
            amount: depositAmount,
            status: TransactionStatus.SUCCESSFUL,
            reference: `Tịch thu cọc do lỗi gia sư: ${dto.note || 'Vi phạm tác phong / chuyên môn kém'}`.slice(0, 255),
          },
        });
        await this.karma?.adjustKarma(
          {
            tutorId: assignedTutorId,
            delta: -15,
            reason: `Dạy thử không đạt do lỗi gia sư (${request.subject})`,
            refType: 'TRIAL',
            refId: requestId,
          },
          tx,
        );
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
          clientPassed: false,
          clientFeedback: request.clientTrialFeedback,
          tutorNotes: request.tutorTrialNotes,
          adminVerdict: dto.verdict,
          adminNote: dto.note || null,
        },
      });

      await this.auditLog?.log({
        userId: adminUserId,
        action: 'TRIAL_VERDICT',
        entityType: 'TutorRequest',
        entityId: requestId,
        oldValue: { tutorId: assignedTutorId, depositPaid: request.depositPaid },
        newValue: { verdict: dto.verdict, note: dto.note || null },
      });

      return {
        message: 'Đã hoàn tất xét kết quả dạy thử và xử lý cọc. Yêu cầu đã sẵn sàng để ghép gia sư mới!',
      };
    });
  }

  // 13. Admin ghép lại gia sư khác cho yêu cầu (tự động hoàn cọc nếu GS cũ đã nộp cọc)
  async rematchRequest(requestId: string) {
    const request = await this.prisma.tutorRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new NotFoundException('Yêu cầu không tồn tại');
    if (request.status === RequestStatus.MATCHED) {
      throw new BadRequestException('Lớp học đã chốt chính thức, không thể ghép lại tại bước yêu cầu');
    }

    return this.prisma.$transaction(async (tx) => {
      let refundCreated = false;
      if (request.depositPaid && request.proposedTutorId) {
        const depositAmount = Number(request.depositAmount || request.sessionsPerWeek * 250000);
        await tx.refundSlip.create({
          data: {
            tutorId: request.proposedTutorId,
            tutorRequestId: requestId,
            amount: depositAmount,
            reasonType: 'ADMIN_REMATCH_AFTER_DEPOSIT',
            reasonNote: 'Admin đổi sang ghép gia sư khác sau khi gia sư cũ đã nộp cọc (Hoàn 100% cọc)',
            status: RefundStatus.PENDING_TRANSFER,
          },
        });
        await tx.transaction.create({
          data: {
            tutorId: request.proposedTutorId,
            type: TransactionType.DEPOSIT_REFUNDED,
            amount: depositAmount,
            status: TransactionStatus.PENDING,
            reference: `Tự động tạo phiếu hoàn cọc 100% do Admin ghép lại yêu cầu ${requestId}`.slice(0, 255),
          },
        });
        await tx.notification.create({
          data: {
            userId: request.proposedTutorId,
            type: NotificationType.WALLET_UPDATE,
            title: 'Lớp đã được chuyển ghép lại — Tự động hoàn cọc 100%',
            content: `Admin đã mở lại yêu cầu môn ${request.subject} (${request.grade}) để ghép gia sư khác. Hệ thống đã tự động tạo phiếu hoàn cọc ${depositAmount.toLocaleString()} đ chờ chuyển khoản.`,
          },
        });
        refundCreated = true;
      }

      const updated = await tx.tutorRequest.update({
        where: { id: requestId },
        data: {
          proposedTutorId: null,
          clientApprovedAt: null,
          depositPaid: false,
          depositPaidAt: null,
          trialScheduleClient: null,
          trialScheduleTutor: null,
          trialDate: null,
          trialCompleted: false,
          trialCompletedAt: null,
          tutorTrialNotes: null,
          clientTrialPassed: null,
          clientTrialFeedback: null,
          finalSessionsPerWeek: null,
          status: RequestStatus.NEW,
        },
      });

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

    // BẢO MẬT: Nếu chưa nộp cọc (depositPaid == false), ẩn SĐT và địa chỉ nhà chi tiết!
    return requests.map((req) => {
      const isPaid = req.depositPaid;
      return {
        ...req,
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
  async tutorAcceptAndDeposit(tutorId: string, requestId: string) {
    const [request, tutor] = await Promise.all([
      this.prisma.tutorRequest.findFirst({
        where: { id: requestId, proposedTutorId: tutorId, deletedAt: null },
        include: { parent: { include: { user: true } } },
      }),
      this.prisma.tutor.findUnique({
        where: { id: tutorId },
        select: { status: true, approvalStatus: true, karmaScore: true },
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
        `Điểm tín nhiệm Karma của bạn đang ở mức ${tutor.karmaScore}/100 (dưới ngưỡng tối thiểu 40), tạm khóa quyền nhận lớp mới.`,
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
      throw new BadRequestException('Bạn đã nộp cọc cho yêu cầu này rồi');
    }

    const explicitSlots = parseScheduleNotesSlots(request.scheduleNotes);
    if (explicitSlots.length > 0) {
      const tutorSchedules = await this.getActiveTutorSchedules(tutorId);
      const conflict = findScheduleOverlap(tutorSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Không thể nhận lớp vì lịch lớp này trùng với lịch bạn đang dạy (${conflict})`);
      }
    }

    const depositAmount = Number(request.depositAmount || request.sessionsPerWeek * 250000);

    return this.prisma.$transaction(async (tx) => {
      // Atomic conditional update chống bấm đúp nộp cọc tạo 2 giao dịch DEPOSIT_HELD
      const lockRes = await tx.tutorRequest.updateMany({
        where: {
          id: requestId,
          proposedTutorId: tutorId,
          depositPaid: false,
          clientApprovedAt: { not: null },
          status: { notIn: [RequestStatus.CANCELLED, RequestStatus.MATCHED] },
        },
        data: {
          depositPaid: true,
          depositPaidAt: new Date(),
        },
      });

      if (lockRes.count === 0) {
        throw new ConflictException('Yêu cầu này đã được nộp cọc trước đó hoặc đã thay đổi trạng thái');
      }

      // Ghi log giao dịch nộp cọc
      await tx.transaction.create({
        data: {
          tutorId,
          type: TransactionType.DEPOSIT_HELD,
          amount: depositAmount,
          status: TransactionStatus.SUCCESSFUL,
          reference: `Gia sư nộp cọc cam kết nhận yêu cầu ${requestId}`.slice(0, 255),
        },
      });

      const updated = await tx.tutorRequest.findUnique({ where: { id: requestId } });
      return {
        message: 'Nộp cọc thành công! Hệ thống đã mở khóa thông tin liên hệ phụ huynh.',
        parentContact: {
          fullName: request.parent.fullName,
          phone: request.parent.user?.phone,
          address: request.parent.address,
        },
        request: updated,
      };
    });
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

    if (request.clientApprovedAt) {
      await this.karma?.adjustKarma({
        tutorId,
        delta: -10,
        reason: `Từ chối nhận lớp sau khi phụ huynh đã duyệt (${request.subject})`,
        refType: 'TRIAL',
        refId: requestId,
      });
    }

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        proposedTutorId: null,
        clientApprovedAt: null,
        trialScheduleClient: null,
        trialScheduleTutor: null,
        trialDate: null,
        status: RequestStatus.NEW,
        requirements: request.requirements ? `${request.requirements}\n[Gia sư từ chối: ${reason || 'Bận việc riêng'}]` : `[Gia sư từ chối: ${reason || 'Bận việc riêng'}]`,
      },
    });
  }

  // 17. Gia sư: Phản hồi lịch dạy thử (Đồng ý hoặc đề xuất lại)
  async tutorRespondTrialSchedule(tutorId: string, requestId: string, dto: { agree: boolean; counterSchedule?: string }) {
    const request = await this.prisma.tutorRequest.findFirst({
      where: { id: requestId, proposedTutorId: tutorId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        trialScheduleTutor: dto.agree ? 'Đồng ý' : (dto.counterSchedule || 'Đề xuất đổi lịch'),
      },
    });
  }

  // 18. Gia sư: Xác nhận hoàn thành buổi dạy thử (chỉ khi đã nộp cọc & đang ở trạng thái CONSULTING)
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
      where: { id: requestId, proposedTutorId: tutorId },
    });
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');

    return this.prisma.tutorRequest.update({
      where: { id: requestId },
      data: {
        tutorTrialNotes: notes,
      },
    });
  }

  // 20. Gia sư nộp đơn ứng tuyển lớp (nếu xem danh sách tự do)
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
        `Điểm tín nhiệm Karma của bạn đang ở mức ${tutor.karmaScore}/100 (dưới ngưỡng tối thiểu 40), tạm khóa quyền ứng tuyển lớp mới.`,
      );
    }
    if (!request) throw new NotFoundException('Không tìm thấy yêu cầu');
    if (request.status !== RequestStatus.NEW && request.status !== RequestStatus.CONSULTING) {
      throw new BadRequestException('Yêu cầu này đã đóng hoặc đã ghép gia sư, không thể ứng tuyển');
    }

    const existing = await this.prisma.classApplication.findUnique({
      where: { tutorRequestId_tutorId: { tutorRequestId: requestId, tutorId } },
    });
    if (existing) throw new BadRequestException('Bạn đã nộp đơn ứng tuyển cho yêu cầu này');

    const explicitSlots = parseScheduleNotesSlots(request.scheduleNotes);
    if (explicitSlots.length > 0) {
      const tutorSchedules = await this.getActiveTutorSchedules(tutorId);
      const conflict = findScheduleOverlap(tutorSchedules, explicitSlots);
      if (conflict) {
        throw new BadRequestException(`Lịch học dự kiến của lớp bị trùng với lớp bạn đang dạy (${conflict})`);
      }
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

  // 21. Lấy danh sách lớp tuyển công khai (ẩn địa chỉ nhà chi tiết & họ tên PH/HS chống lộ PII trước cọc)
  async getPublishedRequestsForTutors(tutorId?: string) {
    const list = await this.prisma.tutorRequest.findMany({
      where: {
        deletedAt: null,
        status: { in: [RequestStatus.NEW, RequestStatus.CONSULTING] },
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
    return list.map(({ classApplications, ...req }) => ({
      ...req,
      hasApplied: Boolean(tutorId && classApplications.some((a) => a.tutorId === tutorId)),
    }));
  }
}
