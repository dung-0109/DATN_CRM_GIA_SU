import { Injectable, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ApprovalStatus, ClassStatus, NotificationType, ProfileChangeStatus, RequestStatus, ReviewStatus, SessionStatus, TransactionStatus, TransactionType, TutorStatus, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import {
  decryptText,
  encryptText,
  maskAccountNumber,
  maskIdentityNumber,
} from '../../common/utils/crypto.util';
import { AuditLogService } from '../audit/audit.service';
import { KarmaService } from '../karma/karma.service';
import {
  PaginationParams,
  buildPaginatedResponse,
  resolvePagination,
} from '../../common/dto/pagination.dto';
import {
  findScheduleOverlap,
  isValidVnDayOfWeek,
  parseTimeToMinutes,
} from '../../common/utils/schedule-conflict.util';

@Injectable()
export class CrmService {
  constructor(
    private prisma: PrismaService,
    @Optional() private auditLog?: AuditLogService,
    @Optional() private karma?: KarmaService,
  ) {}

  async getDashboardStats() {
    const [revenueAgg, earlyEndRefundAgg, activeClasses, activeTutors, matchedRequests] =
      await Promise.all([
        this.prisma.transaction.aggregate({
          _sum: { amount: true },
          where: {
            type: { in: [TransactionType.FEE_CONFIRMED, TransactionType.FORFEITED] },
            status: TransactionStatus.SUCCESSFUL,
          },
        }),
        this.prisma.refundSlip?.aggregate
          ? this.prisma.refundSlip.aggregate({
              _sum: { amount: true },
              where: {
                reasonType: 'EARLY_CLASS_END_NO_FAULT',
                status: 'COMPLETED',
              },
            })
          : Promise.resolve({ _sum: { amount: 0 } }),
        this.prisma.class.count({
          where: { status: ClassStatus.TEACHING, deletedAt: null },
        }),
        this.prisma.tutor.count({
          where: { status: 'ACTIVE', deletedAt: null, user: { isActive: true, deletedAt: null } },
        }),
        this.prisma.tutorRequest.findMany({
          where: { status: RequestStatus.MATCHED, deletedAt: null },
          select: { createdAt: true, updatedAt: true },
        }),
      ]);

    const timeToMatchHours =
      matchedRequests.length > 0
        ? matchedRequests.reduce(
            (sum, r) =>
              sum +
              (r.updatedAt.getTime() - r.createdAt.getTime()) / (1000 * 60 * 60),
            0,
          ) / matchedRequests.length
        : null;

    const grossRevenue = Number(revenueAgg._sum.amount ?? 0);
    const earlyEndRefunded = Number(earlyEndRefundAgg?._sum?.amount ?? 0);

    return {
      totalRevenue: Math.max(0, grossRevenue - earlyEndRefunded),
      activeClasses,
      activeTutors,
      timeToMatchHours: timeToMatchHours !== null ? Math.round(timeToMatchHours * 10) / 10 : null,
      tutorChangeRate: null as number | null,
    };
  }

  async getAllTutors(pagination?: PaginationParams) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(pagination);
    const where = { deletedAt: null };
    const [list, total] = await Promise.all([
      this.prisma.tutor.findMany({
        where,
        include: {
          user: { select: { id: true, phone: true, email: true, isActive: true, lockReason: true } },
          tutorBankAccounts: { where: { isDefault: true, deletedAt: null } },
          _count: { select: { classes: { where: { deletedAt: null } }, reviews: true } },
        },
        orderBy: { createdAt: 'desc' },
        ...(hasPagination ? { skip, take } : {}),
      }),
      hasPagination ? this.prisma.tutor.count({ where }) : Promise.resolve(0),
    ]);

    const mapped = list.map((t) => ({
      ...t,
      identityNumber: maskIdentityNumber(t.identityNumber),
      tutorBankAccounts: t.tutorBankAccounts.map((acc) => ({
        ...acc,
        accountNumberEncrypted: maskAccountNumber(acc.accountNumberEncrypted),
      })),
    }));
    return hasPagination ? buildPaginatedResponse(mapped, total, page, limit) : mapped;
  }

  async getAllParents() {
    return this.prisma.parent.findMany({
      include: {
        user: { select: { id: true, phone: true, email: true, isActive: true, lockReason: true } },
        _count: {
          select: {
            students: { where: { deletedAt: null } },
            classes: { where: { deletedAt: null } },
            tutorRequests: { where: { deletedAt: null } },
          },
        },
      },
      orderBy: { user: { createdAt: 'desc' } },
    });
  }

  async updateTutorStatus(tutorId: string, status: TutorStatus) {
    const tutor = await this.prisma.tutor.findUnique({
      where: { id: tutorId },
      include: { user: { select: { isActive: true, deletedAt: true } } },
    });
    if (!tutor || tutor.deletedAt || tutor.user?.deletedAt) {
      throw new NotFoundException('Không tìm thấy hồ sơ Gia sư');
    }
    if (status === TutorStatus.ACTIVE) {
      if (tutor.approvalStatus !== ApprovalStatus.APPROVED) {
        throw new BadRequestException('Không thể kích hoạt gia sư chưa được duyệt hồ sơ KYC');
      }
      if (tutor.user && tutor.user.isActive === false) {
        throw new BadRequestException('Tài khoản người dùng đang bị khóa. Vui lòng mở khóa tài khoản trước.');
      }
    }
    return this.prisma.$transaction(async (tx) => {
      if (status === TutorStatus.BANNED && tutor.user?.isActive !== false) {
        await tx.user.update({
          where: { id: tutorId },
          data: { isActive: false, lockReason: 'Khóa trạng thái gia sư (BANNED)' },
        });
      }
      return tx.tutor.update({
        where: { id: tutorId },
        data: { status },
      });
    });
  }

  async getAllClasses(pagination?: PaginationParams) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(pagination);
    const where = { deletedAt: null };
    const [list, total] = await Promise.all([
      this.prisma.class.findMany({
        where,
        include: {
          parent: { select: { fullName: true, user: { select: { phone: true } } } },
          student: { select: { fullName: true, grade: true } },
          tutor: { select: { fullName: true, user: { select: { phone: true } } } },
          tutorRequest: { select: { subject: true, grade: true, learningMode: true, sessionsPerWeek: true } },
          classSchedules: {
            where: { isActive: true, deletedAt: null },
            select: { dayOfWeek: true, slotStart: true, slotEnd: true },
            orderBy: { dayOfWeek: 'asc' },
          },
          _count: { select: { sessions: { where: { deletedAt: null } } } },
        },
        orderBy: { createdAt: 'desc' },
        ...(hasPagination ? { skip, take } : {}),
      }),
      hasPagination ? this.prisma.class.count({ where }) : Promise.resolve(0),
    ]);
    return hasPagination ? buildPaginatedResponse(list, total, page, limit) : list;
  }

  async getBankAccounts(tutorId: string) {
    const list = await this.prisma.tutorBankAccount.findMany({
      where: { tutorId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
    return list.map((acc) => ({
      id: acc.id,
      tutorId: acc.tutorId,
      bankName: acc.bankName,
      accountHolder: acc.accountHolder,
      accountNumber: decryptText(acc.accountNumberEncrypted),
      isDefault: acc.isDefault,
    }));
  }

  async addBankAccount(tutorId: string, data: { bankName: string; accountNumber: string; accountHolder: string }) {
    const count = await this.prisma.tutorBankAccount.count({
      where: { tutorId, deletedAt: null },
    });
    if (count >= 3) {
      throw new BadRequestException('Tối đa chỉ được liên kết 3 tài khoản ngân hàng.');
    }
    const encryptedNumber = encryptText(data.accountNumber);
    const created = await this.prisma.tutorBankAccount.create({
      data: {
        tutorId,
        bankName: data.bankName,
        accountNumberEncrypted: encryptedNumber,
        accountHolder: data.accountHolder,
        isDefault: count === 0,
      },
    });
    // Không trả ciphertext accountNumberEncrypted ra API response
    return {
      id: created.id,
      tutorId: created.tutorId,
      bankName: created.bankName,
      accountHolder: created.accountHolder,
      accountNumber: maskAccountNumber(created.accountNumberEncrypted),
      isDefault: created.isDefault,
      createdAt: created.createdAt,
    };
  }

  async deleteBankAccount(tutorId: string, accountId: string) {
    const acc = await this.prisma.tutorBankAccount.findFirst({
      where: { id: accountId, tutorId, deletedAt: null },
    });
    if (!acc) {
      throw new NotFoundException('Không tìm thấy tài khoản ngân hàng');
    }
    // Soft-delete để giữ lịch sử đối soát hoàn cọc; nếu xóa tài khoản mặc định thì tự động chọn tài khoản còn lại làm mặc định
    return this.prisma.$transaction(async (tx) => {
      const deleted = await tx.tutorBankAccount.update({
        where: { id: accountId },
        data: { deletedAt: new Date(), deletedBy: tutorId, isDefault: false },
      });
      if (acc.isDefault) {
        const nextDefault = await tx.tutorBankAccount.findFirst({
          where: { tutorId, deletedAt: null, id: { not: accountId } },
          orderBy: { createdAt: 'desc' },
        });
        if (nextDefault) {
          await tx.tutorBankAccount.update({
            where: { id: nextDefault.id },
            data: { isDefault: true },
          });
        }
      }
      return deleted;
    });
  }

  async getSchedules(tutorId: string) {
    return this.prisma.tutorSchedule.findMany({
      where: { tutorId, deletedAt: null, isActive: true },
      orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }],
    });
  }

  async updateSchedules(tutorId: string, schedules: { dayOfWeek: number; slotStart: string; slotEnd: string }[]) {
    await this.assertNotLockedByPending(tutorId);

    const normalized = (schedules || [])
      .map((s) => ({
        dayOfWeek: Number(s.dayOfWeek),
        slotStart: String(s.slotStart || '').trim(),
        slotEnd: String(s.slotEnd || '').trim(),
      }))
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.slotStart.localeCompare(b.slotStart));

    if (normalized.length > 0) {
      for (const s of normalized) {
        if (!isValidVnDayOfWeek(s.dayOfWeek)) {
          throw new BadRequestException(
            `Thứ trong tuần không hợp lệ (${s.dayOfWeek}). Vui lòng dùng chuẩn VN: 2–7 (Thứ 2–7), 8 (Chủ Nhật).`,
          );
        }
        const startMin = parseTimeToMinutes(s.slotStart);
        const endMin = parseTimeToMinutes(s.slotEnd);
        if (endMin <= startMin) {
          throw new BadRequestException(
            `Khung giờ (${s.slotStart} - ${s.slotEnd}) không hợp lệ: giờ kết thúc phải sau giờ bắt đầu.`,
          );
        }
      }
      const internalOverlap = findScheduleOverlap([], normalized);
      if (internalOverlap) {
        throw new BadRequestException(internalOverlap);
      }
    }

    const tutor = await this.loadFullTutorForSnapshot(tutorId);
    if (!tutor) {
      throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    }

    const baseSnap = this.buildFullTutorSnapshot(tutor);
    if (tutor.approvalStatus === ApprovalStatus.APPROVED) {
      const draft = await this.upsertDraftChangeRequest(tutorId, baseSnap, { schedules: normalized });
      return {
        schedules: normalized,
        draftSaved: true,
        draftChangeRequest: draft,
        message: draft
          ? `Đã lưu lịch rảnh vào bản nháp v${draft.version} (chưa gửi duyệt).`
          : 'Lịch rảnh giống bản đã duyệt.',
      };
    }

    const saved = await this.prisma.$transaction(async (tx) => {
      await tx.tutorSchedule.deleteMany({
        where: { tutorId },
      });

      if (normalized.length > 0) {
        await tx.tutorSchedule.createMany({
          data: normalized.map((s) => ({
            tutorId,
            dayOfWeek: s.dayOfWeek,
            slotStart: s.slotStart,
            slotEnd: s.slotEnd,
            isActive: true,
          })),
        });
      }

      return tx.tutorSchedule.findMany({
        where: { tutorId },
        orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }],
      });
    });

    await this.upsertDraftChangeRequest(tutorId, baseSnap, { schedules: normalized });
    return saved;
  }

  private normalizeSubjectsList(subjects?: Array<{ subject: string; grade: string }>) {
    if (!Array.isArray(subjects)) return [];
    const seen = new Set<string>();
    const out: Array<{ subject: string; grade: string }> = [];
    for (const s of subjects) {
      const subject = String(s?.subject || '').trim();
      const grade = String(s?.grade || '').trim();
      if (!subject || !grade) continue;
      const key = `${subject}||${grade}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ subject, grade });
    }
    return out.sort((a, b) => a.subject.localeCompare(b.subject, 'vi') || a.grade.localeCompare(b.grade, 'vi'));
  }

  private normalizeSchedulesList(schedules?: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }>) {
    if (!Array.isArray(schedules)) return [];
    const seen = new Set<string>();
    const out: Array<{ dayOfWeek: number; slotStart: string; slotEnd: string }> = [];
    for (const s of schedules) {
      const dayOfWeek = Number(s?.dayOfWeek);
      const slotStart = String(s?.slotStart || '').trim();
      const slotEnd = String(s?.slotEnd || '').trim();
      if (!Number.isInteger(dayOfWeek) || !slotStart || !slotEnd) continue;
      const key = `${dayOfWeek}|${slotStart}-${slotEnd}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ dayOfWeek, slotStart, slotEnd });
    }
    return out.sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.slotStart.localeCompare(b.slotStart));
  }

  private buildFullTutorSnapshot(tutor: any, emailOverride?: string): Record<string, any> {
    const pub = (tutor?.publicProfile as any) || {};
    const certs = (tutor?.certificatesJson as any) || {};
    const dob = tutor?.dateOfBirth ? new Date(tutor.dateOfBirth).toISOString().split('T')[0] : '';
    const teachingModes = Array.isArray(pub.teachingModes) ? [...pub.teachingModes].sort() : [];
    const teachingAreas = Array.isArray(pub.teachingAreas)
      ? Array.from(new Set(pub.teachingAreas.map((a: any) => String(a || '').trim()).filter(Boolean))).sort()
      : [];
    const degreeDocs = Array.isArray(certs.degreeDocs)
      ? certs.degreeDocs.filter(Boolean)
      : certs.degree
        ? [certs.degree]
        : [];
    const teachingDocs = Array.isArray(certs.teachingDocs) ? certs.teachingDocs.filter(Boolean) : [];
    const subjects = this.normalizeSubjectsList(tutor?.tutorSubjects || []);
    const schedules = this.normalizeSchedulesList(tutor?.tutorSchedules || []);
    return {
      fullName: (tutor?.fullName || '').trim(),
      gender: (tutor?.gender || '').trim(),
      dateOfBirth: dob,
      email: (emailOverride ?? tutor?.user?.email ?? '').trim().toLowerCase(),
      identityNumber:
        tutor?.identityNumber && tutor.identityNumber !== 'Chưa cập nhật' ? String(tutor.identityNumber).trim() : '',
      hometown: (pub.hometown || '').trim(),
      voiceAccent: (pub.voiceAccent || '').trim(),
      province: (pub.province || '').trim(),
      teachingAreas,
      currentAddress: (pub.currentAddress || '').trim(),
      tutorType: tutor?.tutorType || 'STUDENT',
      qualification: (tutor?.qualification || '').trim(),
      occupation: (tutor?.occupation || '').trim(),
      experience: (pub.experience || pub.bio || '').trim(),
      achievements: (pub.achievements || '').trim(),
      university: (pub.university || '').trim(),
      studentYear: (pub.studentYear || '').trim(),
      graduationYear: (pub.graduationYear || '').trim(),
      major: (pub.major || '').trim(),
      educationLevel: (pub.educationLevel || '').trim(),
      workplace: (pub.workplace || '').trim(),
      teachingModes,
      subjects,
      schedules,
      avatarUrl: pub.avatarUrl || '',
      idFront: certs.idFront || '',
      degreeDocs,
      teachingDocs,
    };
  }

  private getChangedFullFields(oldSnap: Record<string, any>, newSnap: Record<string, any>): string[] {
    const keys = [
      'fullName',
      'gender',
      'dateOfBirth',
      'email',
      'identityNumber',
      'hometown',
      'voiceAccent',
      'province',
      'teachingAreas',
      'currentAddress',
      'tutorType',
      'qualification',
      'occupation',
      'experience',
      'achievements',
      'university',
      'studentYear',
      'graduationYear',
      'major',
      'educationLevel',
      'workplace',
      'teachingModes',
      'subjects',
      'schedules',
      'avatarUrl',
      'idFront',
      'degreeDocs',
      'teachingDocs',
    ];
    return keys.filter((k) => JSON.stringify(oldSnap?.[k] ?? '') !== JSON.stringify(newSnap?.[k] ?? ''));
  }

  private async loadFullTutorForSnapshot(tutorId: string) {
    return this.prisma.tutor.findUnique({
      where: { id: tutorId },
      include: {
        user: { select: { phone: true, email: true } },
        tutorSubjects: { where: { deletedAt: null }, orderBy: { createdAt: 'asc' } },
        tutorSchedules: { where: { deletedAt: null, isActive: true }, orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }] },
      },
    });
  }

  private async assertNotLockedByPending(tutorId: string) {
    const pendingReq = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { tutorId, status: ProfileChangeStatus.PENDING },
      orderBy: { version: 'desc' },
    });
    if (pendingReq) {
      throw new BadRequestException(
        `Hồ sơ (v${pendingReq.version}) đang chờ Admin duyệt nên tạm khóa chỉnh sửa. Vui lòng bấm "Rút lại yêu cầu" trước khi sửa tiếp.`,
      );
    }
  }

  // Cách 1 (Option A): Mọi thay đổi đều gộp vào duy nhất 1 bản nháp APPLIED (chưa gửi duyệt)
  private async upsertDraftChangeRequest(
    tutorId: string,
    baseSnap: Record<string, any>,
    patch: Record<string, any>,
  ) {
    const latestRow = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { tutorId },
      orderBy: { version: 'desc' },
    });

    if (latestRow && latestRow.status === ProfileChangeStatus.APPLIED) {
      const baseOld = { ...baseSnap, ...((latestRow.oldSnapshot as any) || {}) };
      const mergedNew = {
        ...baseSnap,
        ...((latestRow.newSnapshot as any) || {}),
        ...patch,
      };
      const mergedChanged = this.getChangedFullFields(baseOld, mergedNew);
      if (mergedChanged.length === 0) {
        await this.prisma.tutorProfileChangeRequest.delete({ where: { id: latestRow.id } });
        return null;
      }
      return this.prisma.tutorProfileChangeRequest.update({
        where: { id: latestRow.id },
        data: {
          changedFields: mergedChanged,
          oldSnapshot: baseOld,
          newSnapshot: mergedNew,
          reviewNote: 'Bản nháp thay đổi (chưa gửi duyệt)',
          reviewedAt: null,
        },
      });
    }

    const nextSnap = { ...baseSnap, ...patch };
    const changed = this.getChangedFullFields(baseSnap, nextSnap);
    if (changed.length === 0) return null;

    return this.prisma.tutorProfileChangeRequest.create({
      data: {
        tutorId,
        version: (latestRow?.version || 0) + 1,
        status: ProfileChangeStatus.APPLIED,
        changedFields: changed,
        oldSnapshot: baseSnap,
        newSnapshot: nextSnap,
        reviewNote: 'Bản nháp thay đổi (chưa gửi duyệt)',
      },
    });
  }

  async getTutorDetailForAdmin(tutorId: string) {
    const tutor = await this.prisma.tutor.findFirst({
      where: { id: tutorId, deletedAt: null },
      include: {
        user: {
          select: {
            id: true,
            phone: true,
            email: true,
            isActive: true,
            lockReason: true,
            createdAt: true,
          },
        },
        tutorSubjects: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'asc' },
        },
        tutorSchedules: {
          where: { deletedAt: null, isActive: true },
          orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }],
        },
        changeRequests: {
          where: { status: { not: ProfileChangeStatus.APPLIED } },
          orderBy: { version: 'desc' },
        },
        classes: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 15,
          include: {
            student: { select: { fullName: true, grade: true } },
            parent: { select: { fullName: true } },
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 15,
          include: {
            parent: { select: { fullName: true } },
            class: {
              select: {
                id: true,
                tutorRequest: { select: { subject: true, grade: true } },
              },
            },
          },
        },
        _count: {
          select: { classes: { where: { deletedAt: null } }, reviews: true },
        },
      },
    });
    if (!tutor) {
      throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    }
    return tutor;
  }

  async getTutorChangeRequests(tutorId: string, includeDrafts = true) {
    return this.prisma.tutorProfileChangeRequest.findMany({
      where: includeDrafts
        ? { tutorId }
        : { tutorId, status: { not: ProfileChangeStatus.APPLIED } },
      orderBy: { version: 'desc' },
    });
  }

  async discardDraftChangeRequest(tutorId: string, reqId: string) {
    const draft = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { id: reqId, tutorId },
    });
    if (!draft) {
      throw new NotFoundException('Không tìm thấy bản nháp cần hủy');
    }
    if (draft.status !== ProfileChangeStatus.APPLIED) {
      throw new BadRequestException('Chỉ có thể hủy bản nháp chưa gửi duyệt');
    }
    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    if (tutor.approvalStatus !== ApprovalStatus.APPROVED) {
      throw new BadRequestException('Hồ sơ chưa duyệt KYC lần đầu không thể hủy bản nháp theo cách này');
    }
    await this.prisma.tutorProfileChangeRequest.delete({ where: { id: reqId } });
    return { message: `Đã hủy bản nháp v${draft.version} và khôi phục về hồ sơ đã duyệt.` };
  }

  async withdrawTutorChangeRequest(tutorId: string, reqId: string) {
    const changeReq = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { id: reqId, tutorId },
    });
    if (!changeReq) {
      throw new NotFoundException('Không tìm thấy yêu cầu đang chờ duyệt');
    }
    if (changeReq.status !== ProfileChangeStatus.PENDING) {
      throw new BadRequestException('Chỉ có thể rút lại yêu cầu đang ở trạng thái Chờ duyệt');
    }

    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ gia sư');

    const result = await this.prisma.$transaction(async (tx) => {
      // Cả hồ sơ đã duyệt và chưa duyệt đều hạ chính vX từ PENDING về bản nháp APPLIED để gia sư sửa tiếp & gửi lại đúng vX
      const updatedReq = await tx.tutorProfileChangeRequest.update({
        where: { id: reqId },
        data: {
          status: ProfileChangeStatus.APPLIED,
          reviewNote: 'Bản nháp thay đổi (chưa gửi duyệt)',
          reviewedAt: null,
        },
      });
      if (tutor.approvalStatus !== ApprovalStatus.APPROVED) {
        await tx.tutor.update({
          where: { id: tutorId },
          data: {
            approvalStatus: ApprovalStatus.NEED_UPDATE,
            approvalNotes: 'Gia sư đã rút lại hồ sơ chờ duyệt để chỉnh sửa bổ sung.',
          },
        });
      }
      return {
        changeRequest: updatedReq,
        message: `Đã rút lại yêu cầu (v${changeReq.version}) về bản nháp. Bạn có thể chỉnh sửa và gửi duyệt lại!`,
      };
    });

    await this.auditLog?.log({
      userId: tutorId,
      action: 'TUTOR_PROFILE_CHANGE_WITHDRAW',
      entityType: 'TutorProfileChangeRequest',
      entityId: reqId,
      oldValue: { status: ProfileChangeStatus.PENDING, version: changeReq.version },
      newValue: { status: result.changeRequest.status },
    });

    return result;
  }

  async reviewTutorChangeRequest(
    tutorId: string,
    reqId: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string,
    adminUserId?: string,
  ) {
    if (decision !== 'APPROVED' && decision !== 'REJECTED') {
      throw new BadRequestException('Quyết định phải là APPROVED hoặc REJECTED');
    }
    if (decision === 'REJECTED' && (!note || !note.trim())) {
      throw new BadRequestException('Vui lòng nhập lý do từ chối yêu cầu chỉnh sửa');
    }

    const changeReq = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { id: reqId, tutorId },
    });
    if (!changeReq) {
      throw new NotFoundException('Không tìm thấy yêu cầu chỉnh sửa hồ sơ');
    }
    if (changeReq.status !== ProfileChangeStatus.PENDING) {
      throw new BadRequestException('Yêu cầu chỉnh sửa này đã được xử lý trước đó');
    }

    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ gia sư');

    const newSnap = (changeReq.newSnapshot as any) || {};
    const reviewedAt = new Date();

    const result = await this.prisma.$transaction(async (tx) => {
      if (decision === 'APPROVED') {
        const existingPub = (tutor.publicProfile as any) || {};
        const existingCerts = (tutor.certificatesJson as any) || {};
        const degreeDocs = Array.isArray(newSnap.degreeDocs) ? newSnap.degreeDocs.filter(Boolean) : [];
        const teachingDocs = Array.isArray(newSnap.teachingDocs) ? newSnap.teachingDocs.filter(Boolean) : [];

        // Cập nhật email nếu có trong snapshot và không trùng user khác
        if (newSnap.email !== undefined) {
          const cleanEmail = String(newSnap.email || '').trim().toLowerCase();
          if (cleanEmail) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
              throw new BadRequestException(`Email "${cleanEmail}" không đúng định dạng`);
            }
            const dupEmail = await tx.user.findFirst({
              where: { email: cleanEmail, id: { not: tutorId } },
            });
            if (dupEmail) {
              throw new BadRequestException(`Email "${cleanEmail}" đã được sử dụng bởi tài khoản khác`);
            }
          }
          await tx.user.update({
            where: { id: tutorId },
            data: { email: cleanEmail || null },
          });
        }

        // Chuẩn bị CCCD nếu có thay đổi trong snapshot
        const nextIdData: Record<string, any> = {};
        if (newSnap.identityNumber !== undefined) {
          const cleanedId = String(newSnap.identityNumber || '').replace(/\s+/g, '').trim();
          if (cleanedId && cleanedId !== 'Chưa cập nhật' && /^(\d{9}|\d{12})$/.test(cleanedId)) {
            const hash = crypto.createHash('sha256').update(cleanedId).digest('hex');
            const dupId = await tx.tutor.findFirst({
              where: { identityNumberHash: hash, id: { not: tutorId }, deletedAt: null },
            });
            if (dupId) {
              throw new BadRequestException('Số CCCD/CMND trong yêu cầu đã được sử dụng cho hồ sơ khác');
            }
            nextIdData.identityNumber = cleanedId;
            nextIdData.identityNumberHash = hash;
          }
        }

        // Chuẩn bị ngày sinh nếu có trong snapshot
        let nextDob: Date | undefined;
        if (newSnap.dateOfBirth) {
          const parsedDob = new Date(newSnap.dateOfBirth);
          if (!isNaN(parsedDob.getTime())) nextDob = parsedDob;
        }

        await tx.tutor.update({
          where: { id: tutorId },
          data: {
            fullName: newSnap.fullName || tutor.fullName,
            gender: newSnap.gender || tutor.gender,
            ...(nextDob ? { dateOfBirth: nextDob } : {}),
            ...nextIdData,
            tutorType:
              newSnap.tutorType === 'TEACHER'
                ? 'TEACHER'
                : newSnap.tutorType === 'STUDENT'
                  ? 'STUDENT'
                  : tutor.tutorType,
            qualification: newSnap.qualification ?? tutor.qualification,
            occupation: newSnap.occupation ?? tutor.occupation,
            approvalStatus: ApprovalStatus.APPROVED,
            approvalNotes: null,
            publicProfile: {
              ...existingPub,
              hometown: newSnap.hometown ?? existingPub.hometown,
              voiceAccent: newSnap.voiceAccent ?? existingPub.voiceAccent,
              province: newSnap.province ?? existingPub.province,
              teachingAreas: Array.isArray(newSnap.teachingAreas)
                ? newSnap.teachingAreas
                : existingPub.teachingAreas,
              currentAddress: newSnap.currentAddress ?? existingPub.currentAddress,
              experience: newSnap.experience ?? existingPub.experience,
              bio: newSnap.experience ?? existingPub.bio,
              achievements: newSnap.achievements ?? existingPub.achievements,
              teachingModes: Array.isArray(newSnap.teachingModes)
                ? newSnap.teachingModes
                : existingPub.teachingModes,
              avatarUrl: newSnap.avatarUrl ?? existingPub.avatarUrl,
              university: newSnap.university ?? existingPub.university,
              studentYear: newSnap.studentYear || undefined,
              graduationYear: newSnap.graduationYear || undefined,
              major: newSnap.major ?? existingPub.major,
              educationLevel: newSnap.educationLevel ?? existingPub.educationLevel,
              workplace: newSnap.workplace || undefined,
              kycNeedUpdateSections: [],
            },
            certificatesJson: {
              ...existingCerts,
              idFront: newSnap.idFront ?? existingCerts.idFront,
              degreeDocs,
              degree: degreeDocs[0] || '',
              teachingDocs,
            },
          },
        });

        // Áp dụng Môn dạy từ snapshot (nếu có)
        if (Array.isArray(newSnap.subjects)) {
          const normSubjects = this.normalizeSubjectsList(newSnap.subjects);
          await tx.tutorSubject.deleteMany({ where: { tutorId } });
          if (normSubjects.length > 0) {
            await tx.tutorSubject.createMany({
              data: normSubjects.map((s) => ({
                tutorId,
                subject: s.subject,
                grade: s.grade,
              })),
            });
          }
        }

        // Áp dụng Lịch rảnh từ snapshot (nếu có)
        if (Array.isArray(newSnap.schedules)) {
          const normSchedules = this.normalizeSchedulesList(newSnap.schedules);
          await tx.tutorSchedule.deleteMany({ where: { tutorId } });
          if (normSchedules.length > 0) {
            await tx.tutorSchedule.createMany({
              data: normSchedules.map((s) => ({
                tutorId,
                dayOfWeek: s.dayOfWeek,
                slotStart: s.slotStart,
                slotEnd: s.slotEnd,
                isActive: true,
              })),
            });
          }
        }
      }

      const updatedReq = await tx.tutorProfileChangeRequest.update({
        where: { id: reqId },
        data: {
          status: decision === 'APPROVED' ? ProfileChangeStatus.APPROVED : ProfileChangeStatus.REJECTED,
          reviewNote: note?.trim() || null,
          reviewedById: adminUserId || null,
          reviewedAt,
        },
      });

      await tx.notification.create({
        data: {
          userId: tutorId,
          type: NotificationType.SYSTEM,
          title:
            decision === 'APPROVED'
              ? `Đã duyệt yêu cầu cập nhật hồ sơ v${changeReq.version}`
              : `Từ chối yêu cầu cập nhật hồ sơ v${changeReq.version}`,
          content:
            decision === 'APPROVED'
              ? `Admin đã phê duyệt phiên bản hồ sơ v${changeReq.version}. Thông tin mới đã được áp dụng công khai.`
              : `Admin chưa duyệt yêu cầu cập nhật v${changeReq.version}. Lý do: ${note?.trim()}. Hồ sơ đã xác thực cũ vẫn được giữ nguyên.`,
        },
      });

      return updatedReq;
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: decision === 'APPROVED' ? 'TUTOR_CHANGE_APPROVE' : 'TUTOR_CHANGE_REJECT',
      entityType: 'TutorProfileChangeRequest',
      entityId: reqId,
      oldValue: changeReq.oldSnapshot,
      newValue: { decision, version: changeReq.version, note: note?.trim() || null },
    });

    return {
      message:
        decision === 'APPROVED'
          ? `Đã phê duyệt và áp dụng bản cập nhật v${changeReq.version}!`
          : `Đã từ chối bản cập nhật v${changeReq.version} (hồ sơ cũ vẫn giữ nguyên).`,
      changeRequest: result,
    };
  }

  async updateTutorProfile(
    tutorId: string,
    data: {
      fullName?: string;
      gender?: string;
      dateOfBirth?: string;
      identityNumber?: string;
      occupation?: string;
      qualification?: string;
      tutorType?: 'TEACHER' | 'STUDENT';
      publicProfile?: any;
      certificatesJson?: any;
      email?: string;
    },
  ) {
    const current = await this.loadFullTutorForSnapshot(tutorId);
    if (!current) {
      throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    }

    // Khóa tạm chỉnh sửa khi đang có phiên bản Chờ duyệt để tránh xung đột với Admin
    await this.assertNotLockedByPending(tutorId);

    const prevEmail = (current.user?.email || '').trim().toLowerCase();
    const nextEmail = data.email !== undefined ? data.email.trim().toLowerCase() : prevEmail;

    if (data.email !== undefined) {
      const trimmedEmail = data.email.trim().toLowerCase();
      if (trimmedEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          throw new BadRequestException('Địa chỉ Email không hợp lệ');
        }
        const dupEmail = await this.prisma.user.findFirst({
          where: { email: trimmedEmail, id: { not: current.id } },
        });
        if (dupEmail) {
          throw new BadRequestException('Email này đã được sử dụng bởi tài khoản khác');
        }
      }
      if (current.approvalStatus !== ApprovalStatus.APPROVED) {
        await this.prisma.user.update({
          where: { id: current.id },
          data: { email: trimmedEmail || null },
        });
      }
    }

    const updateData: any = {};
    if (data.fullName !== undefined) {
      const trimmedName = data.fullName.trim();
      if (trimmedName.length < 2) {
        throw new BadRequestException('Họ và tên phải có ít nhất 2 ký tự');
      }
      updateData.fullName = trimmedName;
    }
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.dateOfBirth !== undefined) {
      const dob = new Date(data.dateOfBirth);
      if (isNaN(dob.getTime())) {
        throw new BadRequestException('Ngày sinh không hợp lệ');
      }
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      if (age < 18 || age > 80) {
        throw new BadRequestException('Gia sư phải từ đủ 18 tuổi trở lên');
      }
      updateData.dateOfBirth = dob;
    }
    if (data.identityNumber !== undefined) {
      const cleanedId = data.identityNumber.replace(/\s+/g, '').trim();
      if (cleanedId && cleanedId !== 'Chưa cập nhật') {
        if (!/^(\d{9}|\d{12})$/.test(cleanedId)) {
          throw new BadRequestException('Số CCCD/CMND phải gồm đúng 9 hoặc 12 chữ số');
        }
        const hash = crypto.createHash('sha256').update(cleanedId).digest('hex');
        const duplicate = await this.prisma.tutor.findFirst({
          where: {
            identityNumberHash: hash,
            id: { not: tutorId },
            deletedAt: null,
          },
        });
        if (duplicate) {
          throw new BadRequestException('Số CCCD/CMND này đã được sử dụng cho một hồ sơ gia sư khác');
        }
        updateData.identityNumber = cleanedId;
        updateData.identityNumberHash = hash;
      }
    }
    if (data.occupation !== undefined) updateData.occupation = data.occupation.trim();
    if (data.qualification !== undefined) updateData.qualification = data.qualification.trim();
    if (data.tutorType !== undefined) {
      if (data.tutorType !== 'TEACHER' && data.tutorType !== 'STUDENT') {
        throw new BadRequestException('Phân loại gia sư không hợp lệ (STUDENT hoặc TEACHER)');
      }
      updateData.tutorType = data.tutorType;
    }
    if (data.publicProfile !== undefined && data.publicProfile && typeof data.publicProfile === 'object') {
      const existingPub = (current.publicProfile as any) || {};
      updateData.publicProfile = {
        ...existingPub,
        ...data.publicProfile,
      };
    }
    if (data.certificatesJson !== undefined) {
      const existingCerts = (current.certificatesJson as any) || {};
      updateData.certificatesJson = {
        ...existingCerts,
        ...data.certificatesJson,
      };
    }

    // Option A: Toàn bộ chỉnh sửa gom vào đúng 1 bản nháp vX (chưa gửi duyệt). Admin CHƯA thấy cho tới khi bấm "Gửi duyệt"!
    const baseSnap = this.buildFullTutorSnapshot(current, prevEmail);
    const mergedCandidate = {
      ...current,
      ...updateData,
      publicProfile: updateData.publicProfile ?? current.publicProfile,
      certificatesJson: updateData.certificatesJson ?? current.certificatesJson,
    };
    const nextSnap = this.buildFullTutorSnapshot(mergedCandidate, nextEmail);

    const patch: Record<string, any> = {};
    if (data.fullName !== undefined) patch.fullName = nextSnap.fullName;
    if (data.gender !== undefined) patch.gender = nextSnap.gender;
    if (data.dateOfBirth !== undefined) patch.dateOfBirth = nextSnap.dateOfBirth;
    if (data.email !== undefined) patch.email = nextSnap.email;
    if (data.identityNumber !== undefined) patch.identityNumber = nextSnap.identityNumber;
    if (data.tutorType !== undefined) patch.tutorType = nextSnap.tutorType;
    if (data.qualification !== undefined) patch.qualification = nextSnap.qualification;
    if (data.occupation !== undefined) patch.occupation = nextSnap.occupation;
    if (data.publicProfile !== undefined && data.publicProfile && typeof data.publicProfile === 'object') {
      const pubKeys = [
        'hometown',
        'voiceAccent',
        'province',
        'teachingAreas',
        'currentAddress',
        'experience',
        'achievements',
        'university',
        'studentYear',
        'graduationYear',
        'major',
        'educationLevel',
        'workplace',
        'teachingModes',
        'avatarUrl',
      ];
      for (const k of pubKeys) {
        if (
          Object.prototype.hasOwnProperty.call(data.publicProfile, k) ||
          (k === 'experience' && Object.prototype.hasOwnProperty.call(data.publicProfile, 'bio'))
        ) {
          patch[k] = nextSnap[k];
        }
      }
    }
    if (data.certificatesJson !== undefined && data.certificatesJson && typeof data.certificatesJson === 'object') {
      if (Object.prototype.hasOwnProperty.call(data.certificatesJson, 'idFront')) {
        patch.idFront = nextSnap.idFront;
      }
      if (
        Object.prototype.hasOwnProperty.call(data.certificatesJson, 'degreeDocs') ||
        Object.prototype.hasOwnProperty.call(data.certificatesJson, 'degree')
      ) {
        patch.degreeDocs = nextSnap.degreeDocs;
      }
      if (Object.prototype.hasOwnProperty.call(data.certificatesJson, 'teachingDocs')) {
        patch.teachingDocs = nextSnap.teachingDocs;
      }
    }

    if (current.approvalStatus === ApprovalStatus.APPROVED) {
      const draft = await this.upsertDraftChangeRequest(tutorId, baseSnap, patch);
      return {
        ...current,
        requiresReApproval: false,
        changeRequestPending: false,
        draftSaved: true,
        draftChangeRequest: draft,
        message: draft
          ? `Đã lưu thay đổi vào bản nháp v${draft.version} (chưa gửi duyệt). Hồ sơ cũ vẫn giữ nguyên cho đến khi bạn bấm "Gửi duyệt thay đổi" và Admin phê duyệt!`
          : 'Không có thay đổi mới so với hồ sơ đã duyệt.',
      };
    }

    const updated = await this.prisma.tutor.update({
      where: { id: tutorId },
      data: updateData,
    });
    const draft = await this.upsertDraftChangeRequest(tutorId, baseSnap, patch);

    return {
      ...updated,
      requiresReApproval: false,
      changeRequestPending: false,
      draftSaved: Boolean(draft),
      draftChangeRequest: draft,
      message: draft
        ? `Đã lưu vào bản nháp v${draft.version} (chưa gửi duyệt KYC)!`
        : 'Đã cập nhật thông tin hồ sơ thành công!',
    };
  }

  async addTutorSubject(tutorId: string, subject: string, grade: string) {
    if (!subject || !grade) {
      throw new BadRequestException('Vui lòng chọn môn học và khối lớp');
    }
    await this.assertNotLockedByPending(tutorId);

    const tutor = await this.loadFullTutorForSnapshot(tutorId);
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    const baseSnap = this.buildFullTutorSnapshot(tutor);

    if (tutor.approvalStatus === ApprovalStatus.APPROVED) {
      const existingDraft = await this.prisma.tutorProfileChangeRequest.findFirst({
        where: { tutorId, status: ProfileChangeStatus.APPLIED },
        orderBy: { version: 'desc' },
      });
      const currentDraftSubjects = Array.isArray((existingDraft?.newSnapshot as any)?.subjects)
        ? (existingDraft!.newSnapshot as any).subjects
        : baseSnap.subjects;
      const nextSubjects = this.normalizeSubjectsList([
        ...currentDraftSubjects,
        { subject: subject.trim(), grade: grade.trim() },
      ]);
      const draft = await this.upsertDraftChangeRequest(tutorId, baseSnap, { subjects: nextSubjects });
      return {
        id: `draft:${subject.trim()}||${grade.trim()}`,
        tutorId,
        subject: subject.trim(),
        grade: grade.trim(),
        draftSaved: true,
        draftChangeRequest: draft,
      };
    }

    const cleanSubject = subject.trim();
    const cleanGrade = grade.trim();
    if (!cleanSubject || !cleanGrade) {
      throw new BadRequestException('Vui lòng chọn môn học và khối lớp');
    }

    const created = await this.prisma.tutorSubject.upsert({
      where: {
        tutorId_subject_grade: {
          tutorId,
          subject: cleanSubject,
          grade: cleanGrade,
        },
      },
      update: { deletedAt: null },
      create: {
        tutorId,
        subject: cleanSubject,
        grade: cleanGrade,
      },
    });
    const refreshed = await this.loadFullTutorForSnapshot(tutorId);
    if (refreshed) {
      await this.upsertDraftChangeRequest(tutorId, baseSnap, {
        subjects: this.normalizeSubjectsList(refreshed.tutorSubjects),
      });
    }
    return created;
  }

  async deleteTutorSubject(tutorId: string, subjectId: string) {
    await this.assertNotLockedByPending(tutorId);

    const tutor = await this.loadFullTutorForSnapshot(tutorId);
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    const baseSnap = this.buildFullTutorSnapshot(tutor);

    if (tutor.approvalStatus === ApprovalStatus.APPROVED) {
      const existingDraft = await this.prisma.tutorProfileChangeRequest.findFirst({
        where: { tutorId, status: ProfileChangeStatus.APPLIED },
        orderBy: { version: 'desc' },
      });
      const currentDraftSubjects: Array<{ subject: string; grade: string }> = Array.isArray(
        (existingDraft?.newSnapshot as any)?.subjects,
      )
        ? (existingDraft!.newSnapshot as any).subjects
        : baseSnap.subjects;

      let decodedId = subjectId;
      try {
        decodedId = decodeURIComponent(subjectId);
      } catch {
        decodedId = subjectId;
      }

      let targetSubject = '';
      let targetGrade = '';
      if (decodedId.startsWith('draft:')) {
        const raw = decodedId.slice('draft:'.length);
        const [s, g] = raw.split('||');
        targetSubject = (s || '').trim();
        targetGrade = (g || '').trim();
      } else {
        const found = (tutor.tutorSubjects || []).find((s: any) => s.id === decodedId);
        if (found) {
          targetSubject = found.subject;
          targetGrade = found.grade;
        }
      }

      const nextSubjects = currentDraftSubjects.filter(
        (s) => !(s.subject === targetSubject && s.grade === targetGrade),
      );
      const draft = await this.upsertDraftChangeRequest(tutorId, baseSnap, { subjects: nextSubjects });
      return { ok: true, draftSaved: true, draftChangeRequest: draft };
    }

    const res = await this.prisma.tutorSubject.deleteMany({
      where: { id: subjectId, tutorId },
    });
    const refreshed = await this.loadFullTutorForSnapshot(tutorId);
    if (refreshed) {
      await this.upsertDraftChangeRequest(tutorId, baseSnap, {
        subjects: this.normalizeSubjectsList(refreshed.tutorSubjects),
      });
    }
    return res;
  }

  private assertTutorKycComplete(tutor: any) {
    const pub = (tutor.publicProfile as any) || {};
    const docs = (tutor.certificatesJson as any) || {};

    // A. Thông tin cá nhân
    if (!tutor.fullName || tutor.fullName.trim().length < 2 || tutor.fullName === 'Gia sư chưa đặt tên') {
      throw new BadRequestException('Mục A: Vui lòng nhập đầy đủ Họ và tên');
    }
    if (!tutor.gender || tutor.gender === 'Chưa rõ') {
      throw new BadRequestException('Mục A: Vui lòng chọn Giới tính');
    }
    if (!pub.hometown?.trim()) {
      throw new BadRequestException('Mục A: Vui lòng nhập/chọn Quê quán');
    }
    if (!tutor.dateOfBirth) {
      throw new BadRequestException('Mục A: Vui lòng chọn Ngày sinh');
    }
    if (!pub.voiceAccent?.trim()) {
      throw new BadRequestException('Mục A: Vui lòng chọn Giọng nói (Miền Bắc / Trung / Nam)');
    }
    if (!tutor.user?.email?.trim()) {
      throw new BadRequestException('Mục A: Vui lòng cập nhật Email liên hệ');
    }
    if (!pub.province?.trim()) {
      throw new BadRequestException('Mục A: Vui lòng chọn Khu vực dạy (Tỉnh / Thành phố)');
    }
    if (!pub.currentAddress?.trim()) {
      throw new BadRequestException('Mục A: Vui lòng nhập Địa chỉ hiện tại');
    }

    // B. Hồ sơ chuyên môn
    if (!pub.experience?.trim() && !pub.bio?.trim()) {
      throw new BadRequestException('Mục B: Vui lòng nhập Kinh nghiệm gia sư & dạy học');
    }
    if (!pub.achievements?.trim()) {
      throw new BadRequestException('Mục B: Vui lòng nhập Thành tích học tập & dạy học');
    }
    if (!pub.university?.trim()) {
      throw new BadRequestException(
        tutor.tutorType === 'TEACHER'
          ? 'Mục B: Vui lòng nhập Trường tốt nghiệp'
          : 'Mục B: Vui lòng nhập Trường đang học',
      );
    }
    if (tutor.tutorType === 'STUDENT' && !pub.studentYear?.trim()) {
      throw new BadRequestException('Mục B: Vui lòng chọn Sinh viên năm');
    }
    if (tutor.tutorType === 'TEACHER' && !pub.graduationYear?.trim()) {
      throw new BadRequestException('Mục B: Vui lòng nhập Năm tốt nghiệp');
    }
    if (!pub.major?.trim()) {
      throw new BadRequestException('Mục B: Vui lòng nhập Chuyên ngành');
    }
    if (!pub.educationLevel?.trim()) {
      throw new BadRequestException(
        tutor.tutorType === 'TEACHER'
          ? 'Mục B: Vui lòng chọn Bằng cấp cao nhất'
          : 'Mục B: Vui lòng chọn Bậc học',
      );
    }
    if (tutor.tutorType === 'TEACHER' && !pub.workplace?.trim()) {
      throw new BadRequestException('Mục B: Vui lòng nhập Nơi công tác / Làm việc');
    }
    if (!Array.isArray(pub.teachingModes) || pub.teachingModes.length === 0) {
      throw new BadRequestException('Mục B: Vui lòng chọn Hình thức dạy (Offline / Online)');
    }
    if (!tutor.tutorSubjects || tutor.tutorSubjects.length === 0) {
      throw new BadRequestException('Mục B: Vui lòng đăng ký tối thiểu 1 môn dạy');
    }

    // C. Hình ảnh xác thực
    if (!pub.avatarUrl) {
      throw new BadRequestException('Mục C: Vui lòng tải lên Ảnh đại diện');
    }
    if (!docs.idFront) {
      throw new BadRequestException('Mục C: Vui lòng tải lên ảnh CCCD mặt trước');
    }
    const degreeDocs = Array.isArray(docs.degreeDocs) ? docs.degreeDocs.filter(Boolean) : [];
    const hasDegree = degreeDocs.length > 0 || Boolean(docs.degree) || (Array.isArray(docs.extraDocs) && docs.extraDocs.length > 0);
    if (!hasDegree) {
      throw new BadRequestException('Mục C: Vui lòng tải lên tối thiểu 1 ảnh Hồ sơ (Bằng cấp, Chứng chỉ, Thẻ sinh viên, Căn cước...) (tối đa 3 ảnh)');
    }
    // Mục Dạy học / Bằng khen (teachingDocs) không bắt buộc theo quyết định cuộc họp
  }

  async requestTutorApproval(tutorId: string) {
    const tutor = await this.loadFullTutorForSnapshot(tutorId);
    if (!tutor) {
      throw new NotFoundException('Không tìm thấy hồ sơ gia sư');
    }

    const existingPending = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { tutorId, status: ProfileChangeStatus.PENDING },
      orderBy: { version: 'desc' },
    });
    if (existingPending) {
      throw new BadRequestException(
        `Hồ sơ (v${existingPending.version}) đã được gửi và đang chờ Admin duyệt. Vui lòng rút lại yêu cầu nếu bạn muốn chỉnh sửa bổ sung.`,
      );
    }

    const latestRow = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { tutorId },
      orderBy: { version: 'desc' },
    });

    // Nhánh 1: Gia sư ĐÃ DUYỆT KYC → gửi bản nháp APPLIED vX lên PENDING (giữ nguyên hồ sơ live cũ!)
    if (tutor.approvalStatus === ApprovalStatus.APPROVED) {
      if (
        !latestRow ||
        latestRow.status !== ProfileChangeStatus.APPLIED ||
        !Array.isArray(latestRow.changedFields) ||
        latestRow.changedFields.length === 0
      ) {
        throw new BadRequestException('Bạn chưa có thay đổi nào trong bản nháp để gửi duyệt');
      }

      const ns = (latestRow.newSnapshot as any) || {};
      const candidateTutor = {
        ...tutor,
        fullName: ns.fullName ?? tutor.fullName,
        gender: ns.gender ?? tutor.gender,
        dateOfBirth: ns.dateOfBirth ? new Date(ns.dateOfBirth) : tutor.dateOfBirth,
        tutorType: ns.tutorType ?? tutor.tutorType,
        user: { ...tutor.user, email: ns.email ?? tutor.user?.email },
        tutorSubjects: Array.isArray(ns.subjects) ? ns.subjects : tutor.tutorSubjects,
        publicProfile: {
          ...((tutor.publicProfile as any) || {}),
          hometown: ns.hometown,
          voiceAccent: ns.voiceAccent,
          province: ns.province,
          currentAddress: ns.currentAddress,
          experience: ns.experience,
          achievements: ns.achievements,
          university: ns.university,
          studentYear: ns.studentYear,
          graduationYear: ns.graduationYear,
          major: ns.major,
          educationLevel: ns.educationLevel,
          workplace: ns.workplace,
          teachingModes: ns.teachingModes,
          avatarUrl: ns.avatarUrl,
        },
        certificatesJson: {
          ...((tutor.certificatesJson as any) || {}),
          idFront: ns.idFront,
          degreeDocs: ns.degreeDocs,
          teachingDocs: ns.teachingDocs,
        },
      };
      this.assertTutorKycComplete(candidateTutor);

      const submitted = await this.prisma.tutorProfileChangeRequest.update({
        where: { id: latestRow.id },
        data: {
          status: ProfileChangeStatus.PENDING,
          reviewNote: 'Đã gửi duyệt thay đổi — chờ Admin thẩm định',
          reviewedAt: null,
          createdAt: new Date(),
        },
      });
      return {
        ...tutor,
        changeRequest: submitted,
        changeRequestPending: true,
        message: `Đã gửi duyệt thay đổi (v${submitted.version})! Hồ sơ cũ vẫn hiển thị bình thường cho tới khi Admin phê duyệt.`,
      };
    }

    // Nhánh 2: Chưa duyệt KYC lần đầu
    this.assertTutorKycComplete(tutor);

    const existingPub = (tutor.publicProfile as any) || {};
    const updated = await this.prisma.tutor.update({
      where: { id: tutorId },
      data: {
        approvalStatus: 'PENDING_REVIEW',
        approvalNotes: null,
        publicProfile: {
          ...existingPub,
          kycNeedUpdateSections: [],
        },
      },
    });

    const snap = this.buildFullTutorSnapshot({
      ...updated,
      user: tutor.user,
      tutorSubjects: tutor.tutorSubjects,
      tutorSchedules: tutor.tutorSchedules,
    });
    if (latestRow && latestRow.status === ProfileChangeStatus.APPLIED) {
      await this.prisma.tutorProfileChangeRequest.update({
        where: { id: latestRow.id },
        data: {
          status: ProfileChangeStatus.PENDING,
          newSnapshot: snap,
          reviewNote: 'Đã gửi duyệt KYC — chờ Admin thẩm định',
          reviewedAt: null,
          createdAt: new Date(),
        },
      });
    } else {
      await this.prisma.tutorProfileChangeRequest.create({
        data: {
          tutorId,
          version: (latestRow?.version || 0) + 1,
          status: ProfileChangeStatus.PENDING,
          changedFields: [],
          oldSnapshot: snap,
          newSnapshot: snap,
          reviewNote: 'Đã gửi duyệt KYC — chờ Admin thẩm định',
        },
      });
    }

    return updated;
  }

  async updateParentProfile(
    parentId: string,
    data: {
      fullName?: string;
      address?: string;
      district?: string;
      province?: string;
      occupation?: string;
      contactTimePref?: string;
      preferredContactMethod?: string;
      familyNotes?: string;
      newPin?: string;
      email?: string;
    },
  ) {
    if (data.email !== undefined) {
      const trimmedEmail = data.email.trim().toLowerCase();
      if (trimmedEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          throw new BadRequestException('Địa chỉ Email không hợp lệ');
        }
        const dupEmail = await this.prisma.user.findFirst({
          where: { email: trimmedEmail, id: { not: parentId } },
        });
        if (dupEmail) {
          throw new BadRequestException('Email này đã được sử dụng bởi tài khoản khác');
        }
      }
      await this.prisma.user.update({
        where: { id: parentId },
        data: { email: trimmedEmail || null },
      });
    }

    const updateData: any = {};
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.district !== undefined) updateData.district = data.district;
    if (data.province !== undefined) updateData.province = data.province;
    if (data.occupation !== undefined) updateData.occupation = data.occupation;
    if (data.contactTimePref !== undefined) updateData.contactTimePref = data.contactTimePref;
    if (data.preferredContactMethod !== undefined) updateData.preferredContactMethod = data.preferredContactMethod;
    if (data.familyNotes !== undefined) updateData.familyNotes = data.familyNotes;

    return this.prisma.parent.update({
      where: { id: parentId },
      data: updateData,
    });
  }

  async getTutorProfile(tutorId: string) {
    if (!tutorId) {
      throw new BadRequestException('Không tìm thấy định danh Gia sư');
    }
    const tutor = await this.prisma.tutor.findUnique({
      where: { id: tutorId },
      include: {
        tutorSubjects: { where: { deletedAt: null } },
        tutorSchedules: { where: { deletedAt: null, isActive: true }, orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }] },
        user: { select: { phone: true, email: true } },
      },
    });
    if (!tutor) return null;
    const draftChangeRequest = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { tutorId, status: ProfileChangeStatus.APPLIED },
      orderBy: { version: 'desc' },
    });
    return {
      ...tutor,
      draftChangeRequest: draftChangeRequest || null,
    };
  }

  async getParentProfile(parentId: string) {
    if (!parentId) {
      throw new BadRequestException('Không tìm thấy định danh Phụ huynh');
    }
    return this.prisma.parent.findUnique({
      where: { id: parentId },
      include: {
        user: { select: { phone: true, email: true } },
      },
    });
  }

  async getParentStats(parentId: string) {
    const [studentsCount, requestsCount, activeClassesCount, trialClassesCount] = await Promise.all([
      this.prisma.student.count({ where: { parentId, deletedAt: null } }),
      this.prisma.tutorRequest.count({
        where: {
          parentId,
          status: { in: ['NEW', 'PUBLISHED', 'CONSULTING', 'MATCHED'] },
          deletedAt: null,
        },
      }),
      this.prisma.class.count({ where: { parentId, status: 'TEACHING', deletedAt: null } }),
      this.prisma.class.count({ where: { parentId, status: 'TRIAL', deletedAt: null } }),
    ]);

    return {
      studentsCount,
      requestsCount,
      activeClassesCount,
      trialClassesCount,
    };
  }

  async getParentClasses(parentId: string) {
    return this.prisma.class.findMany({
      where: { parentId, deletedAt: null },
      include: {
        student: { select: { id: true, fullName: true, grade: true, school: true } },
        tutor: {
          select: {
            id: true,
            fullName: true,
            ratingAvg: true,
            qualification: true,
            user: { select: { phone: true } },
          },
        },
        tutorRequest: {
          select: {
            subject: true,
            grade: true,
            scheduleNotes: true,
            learningMode: true,
            address: true,
            sessionsPerWeek: true,
            finalSessionsPerWeek: true,
          },
        },
        classSchedules: { where: { deletedAt: null, isActive: true }, orderBy: { dayOfWeek: 'asc' } },
        sessions: { where: { deletedAt: null }, orderBy: { scheduledTime: 'asc' } },
        _count: { select: { sessions: { where: { deletedAt: null } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async recalculateTutorRating(client: any, tutorId: string) {
    const agg = await client.review.aggregate({
      where: { tutorId, status: ReviewStatus.VISIBLE },
      _avg: { rating: true },
    });
    const nextRating = agg._avg.rating !== null ? Number(agg._avg.rating.toFixed(2)) : 5.0;
    await client.tutor.update({
      where: { id: tutorId },
      data: { ratingAvg: nextRating },
    });
  }

  async createParentReview(
    parentId: string,
    body: {
      classId: string;
      rating?: number;
      comment?: string;
    },
  ) {
    if (!body?.classId) {
      throw new BadRequestException('Thiếu mã lớp học cần đánh giá');
    }
    const targetClass = await this.prisma.class.findFirst({
      where: { id: body.classId, parentId, deletedAt: null },
    });
    if (!targetClass) {
      throw new NotFoundException('Không tìm thấy lớp học của bạn');
    }
    if (!targetClass.tutorId) {
      throw new BadRequestException('Lớp học chưa có gia sư phụ trách');
    }

    const isClosed = targetClass.status === ClassStatus.CLOSED;
    if (this.prisma.session?.count) {
      const taughtSessionsCount = await this.prisma.session.count({
        where: {
          classId: targetClass.id,
          deletedAt: null,
          status: { in: [SessionStatus.CONFIRMED, SessionStatus.ATTENDED] },
        },
      });
      if (taughtSessionsCount === 0) {
        throw new BadRequestException(
          'Lớp học chưa có buổi học thực tế nào nên chưa thể gửi đánh giá gia sư',
        );
      }
    }

    const existingReviewOutside = this.prisma.review?.findFirst
      ? await this.prisma.review.findFirst({
          where: { classId: targetClass.id, parentId },
          orderBy: { createdAt: 'desc' },
        })
      : null;

    if (isClosed && existingReviewOutside) {
      throw new BadRequestException('Bạn đã gửi đánh giá cho lớp học đã kết thúc này rồi');
    }

    const ratingNum = Math.min(5, Math.max(1, Math.round(Number(body.rating ?? 5))));

    return this.prisma.$transaction(async (tx) => {
      // Khóa dòng Class trong transaction để chặn bấm đúp tạo 2 Review / thưởng Karma 2 lần
      if (typeof (tx as any).$queryRaw === 'function') {
        await (tx as any).$queryRaw`SELECT id FROM "classes" WHERE id = ${targetClass.id} FOR UPDATE`;
      }
      const existingReview = tx.review?.findFirst
        ? await tx.review.findFirst({
            where: { classId: targetClass.id, parentId },
            orderBy: { createdAt: 'desc' },
          })
        : existingReviewOutside;

      if (isClosed && existingReview) {
        throw new BadRequestException('Bạn đã gửi đánh giá cho lớp học đã kết thúc này rồi');
      }
      // Kiểm tra đã từng thưởng Karma cho đánh giá 5 sao ở lớp này chưa (chặn spam & chặn sửa 5★ -> 4★ -> 5★)
      let alreadyAwardedFiveStarKarma = false;
      if (ratingNum === 5) {
        const priorFiveStarCount = await tx.review.count({
          where: {
            classId: targetClass.id,
            parentId,
            rating: 5,
          },
        });
        if (priorFiveStarCount > 0) {
          alreadyAwardedFiveStarKarma = true;
        }
        if (!alreadyAwardedFiveStarKarma && existingReview) {
          if (existingReview.rating === 5) {
            alreadyAwardedFiveStarKarma = true;
          } else if (
            Array.isArray(existingReview.editHistory) &&
            (existingReview.editHistory as any[]).some((h) => Number(h?.rating) === 5)
          ) {
            alreadyAwardedFiveStarKarma = true;
          }
          if (!alreadyAwardedFiveStarKarma && tx.karmaLog?.count) {
            const priorKarmaLog = await tx.karmaLog.count({
              where: {
                tutorId: targetClass.tutorId!,
                refType: 'REVIEW',
                refId: existingReview.id,
              },
            });
            if (priorKarmaLog > 0) alreadyAwardedFiveStarKarma = true;
          }
        }
      }

      // Mỗi lớp học chỉ có 1 đánh giá chính thức (nếu đang học mà gửi lại thì lưu bản cũ vào editHistory rồi cập nhật đè)
      const isUpdating = Boolean(existingReview);
      const nextComment = body.comment?.trim() || null;
      let nextHistory: any[] | undefined;
      if (isUpdating && existingReview) {
        const prevHistory = Array.isArray(existingReview.editHistory)
          ? [...(existingReview.editHistory as any[])]
          : [];
        const changed =
          existingReview.rating !== ratingNum ||
          (existingReview.comment || null) !== nextComment;
        if (changed) {
          prevHistory.unshift({
            rating: existingReview.rating,
            comment: existingReview.comment || null,
            changedAt: (existingReview.updatedAt || existingReview.createdAt).toISOString(),
          });
        }
        nextHistory = prevHistory;
      }

      const review = isUpdating && existingReview
        ? await tx.review.update({
            where: { id: existingReview.id },
            data: {
              rating: ratingNum,
              comment: nextComment,
              ...(nextHistory !== undefined ? { editHistory: nextHistory } : {}),
            },
          })
        : await tx.review.create({
            data: {
              classId: targetClass.id,
              tutorId: targetClass.tutorId!,
              parentId,
              rating: ratingNum,
              comment: nextComment,
              status: ReviewStatus.VISIBLE,
            },
          });

      await this.recalculateTutorRating(tx, targetClass.tutorId!);
      if (ratingNum === 5 && !alreadyAwardedFiveStarKarma) {
        await this.karma?.adjustKarma(
          {
            tutorId: targetClass.tutorId!,
            delta: 2,
            reason: 'Nhận đánh giá 5 sao từ phụ huynh',
            refType: 'REVIEW',
            refId: review.id,
          },
          tx,
        );
      }

      return {
        message: isUpdating
          ? 'Đã cập nhật đánh giá chất lượng gia sư cho lớp học!'
          : 'Cảm ơn phụ huynh! Đánh giá chất lượng gia sư đã được ghi nhận.',
        review,
      };
    });
  }

  async getParentReviews(parentId: string) {
    return this.prisma.review.findMany({
      where: { parentId },
      include: {
        tutor: { select: { id: true, fullName: true } },
        class: {
          select: {
            id: true,
            student: { select: { fullName: true } },
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTutorClasses(tutorId: string) {
    const list = await this.prisma.class.findMany({
      where: { tutorId, deletedAt: null },
      include: {
        student: { select: { fullName: true, grade: true } },
        parent: { select: { fullName: true, user: { select: { phone: true } } } },
        tutorRequest: { select: { subject: true, grade: true, scheduleNotes: true, learningMode: true, address: true } },
        classSchedules: { where: { deletedAt: null, isActive: true }, orderBy: { dayOfWeek: 'asc' } },
        _count: { select: { sessions: { where: { deletedAt: null } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return list.map((c) => {
      if (c.status === ClassStatus.DEPOSIT) {
        return {
          ...c,
          parent: c.parent
            ? { ...c.parent, user: { phone: '*** (Mở sau khi nộp cọc)' } }
            : c.parent,
          tutorRequest: c.tutorRequest
            ? { ...c.tutorRequest, address: null }
            : c.tutorRequest,
        };
      }
      return c;
    });
  }

  async getTutorReviews(tutorId: string) {
    return this.prisma.review.findMany({
      where: { tutorId, status: ReviewStatus.VISIBLE },
      include: {
        parent: { select: { fullName: true } },
        class: {
          select: {
            student: { select: { fullName: true } },
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // --- CÁC TÍNH NĂNG CHUẨN HÓA THEO UC ADMIN CRM ---

  // 1. Quản lý người dùng (Client & Tutor)
  async getUsers(params: { role?: string; status?: string; search?: string; page?: number; limit?: number }) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(params);
    const where: any = { deletedAt: null };
    if (params.role) {
      where.role = params.role;
    }
    if (params.status === 'ACTIVE') {
      where.isActive = true;
    } else if (params.status === 'BLOCKED') {
      where.isActive = false;
    }
    if (params.search) {
      where.OR = [
        { fullName: { contains: params.search, mode: 'insensitive' } },
        { phone: { contains: params.search } },
        { email: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          phone: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          lockReason: true,
          lastLoginAt: true,
          createdAt: true,
          parentProfile: {
            select: {
              id: true,
              address: true,
              _count: {
                select: {
                  students: { where: { deletedAt: null } },
                  tutorRequests: { where: { deletedAt: null } },
                  classes: { where: { deletedAt: null } },
                },
              },
            },
          },
          tutorProfile: {
            select: {
              id: true,
              qualification: true,
              occupation: true,
              status: true,
              approvalStatus: true,
              approvalNotes: true,
              ratingAvg: true,
              identityNumber: true,
              _count: { select: { classes: { where: { deletedAt: null } }, reviews: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        ...(hasPagination ? { skip, take } : {}),
      }),
      hasPagination ? this.prisma.user.count({ where }) : Promise.resolve(0),
    ]);

    const mapped = users.map((u) => ({
      ...u,
      tutorProfile: u.tutorProfile
        ? {
            ...u.tutorProfile,
            identityNumber: maskIdentityNumber(u.tutorProfile.identityNumber),
          }
        : null,
    }));
    return hasPagination ? buildPaginatedResponse(mapped, total, page, limit) : mapped;
  }

  // Thêm tài khoản mới (UC-ADM-03)
  async createUser(data: {
    phone: string;
    fullName: string;
    email?: string;
    password?: string;
    role: string;
    address?: string;
    qualification?: string;
    occupation?: string;
  }) {
    if (!data.phone || !data.fullName || !data.role) {
      throw new BadRequestException('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Vai trò');
    }

    const rawPhoneDigits = data.phone.trim().replace(/\D/g, '');
    const normalizedPhone =
      rawPhoneDigits.startsWith('84') && rawPhoneDigits.length === 11
        ? `0${rawPhoneDigits.slice(2)}`
        : data.phone.trim();
    if (!/^0\d{9}$/.test(normalizedPhone)) {
      throw new BadRequestException('Số điện thoại Việt Nam phải gồm 10 chữ số bắt đầu bằng 0');
    }

    const existingPhone = await this.prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });
    if (existingPhone) {
      throw new BadRequestException('Số điện thoại này đã tồn tại trong hệ thống');
    }

    const normalizedEmail = data.email && data.email.trim() ? data.email.trim().toLowerCase() : null;
    if (normalizedEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new BadRequestException('Địa chỉ Email không hợp lệ');
      }
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: normalizedEmail },
      });
      if (existingEmail) {
        throw new BadRequestException('Email này đã tồn tại trong hệ thống');
      }
    }

    if (!data.password || data.password.trim().length < 6) {
      throw new BadRequestException('Vui lòng nhập mật khẩu khởi tạo tối thiểu 6 ký tự');
    }
    const passwordHash = await bcrypt.hash(data.password.trim(), 10);

    const newUser = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          phone: normalizedPhone,
          email: normalizedEmail,
          fullName: data.fullName.trim(),
          passwordHash,
          role: data.role as any,
          isActive: true,
        },
      });

      // Tạo profile tương ứng trong cùng transaction
      if (data.role === 'PARENT') {
        await tx.parent.create({
          data: {
            id: created.id,
            fullName: data.fullName.trim(),
            address: data.address?.trim() || 'Chưa cập nhật',
            district: 'Chưa cập nhật',
            province: 'Chưa cập nhật',
          },
        });
      } else if (data.role === 'TUTOR') {
        const placeholderHash = 'PENDING_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24);
        await tx.tutor.create({
          data: {
            id: created.id,
            fullName: data.fullName.trim(),
            gender: 'Chưa rõ',
            dateOfBirth: new Date('2000-01-01'),
            identityNumber: 'Chưa cập nhật',
            identityNumberHash: placeholderHash,
            occupation: data.occupation?.trim() || 'Sinh viên',
            qualification: data.qualification?.trim() || 'Đại học',
            // Quy tắc 9: Tạo nhanh tài khoản thôi — muốn nhận lớp/dạy vẫn bắt buộc bổ sung và duyệt KYC
            status: TutorStatus.PENDING_REVIEW,
            approvalStatus: ApprovalStatus.NEED_UPDATE,
          },
        });
      }

      return created;
    });

    return {
      message: `Đã tạo tài khoản ${data.fullName} (${data.role}) thành công!`,
      userId: newUser.id,
    };
  }

  // Sửa thông tin tài khoản (UC-ADM-04)
  async updateUser(userId: string, data: {
    fullName?: string;
    phone?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
    address?: string;
    qualification?: string;
    occupation?: string;
  }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { parentProfile: true, tutorProfile: true },
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng');
    }

    if (data.role && data.role !== user.role) {
      throw new BadRequestException(
        'Không thể đổi vai trò (Role) của tài khoản đã tạo. Vui lòng tạo tài khoản mới đúng vai trò.',
      );
    }

    const cleanPhone = data.phone !== undefined ? data.phone.trim().replace(/^\+?84/, '0') : undefined;
    if (cleanPhone !== undefined && cleanPhone !== user.phone) {
      if (!/^0\d{9}$/.test(cleanPhone)) {
        throw new BadRequestException('Số điện thoại Việt Nam phải gồm 10 chữ số bắt đầu bằng 0');
      }
      const existing = await this.prisma.user.findUnique({ where: { phone: cleanPhone } });
      if (existing) throw new BadRequestException('Số điện thoại đã thuộc về tài khoản khác');
    }

    const normalizedEmail =
      data.email !== undefined ? (data.email.trim() ? data.email.trim().toLowerCase() : null) : undefined;
    if (normalizedEmail !== undefined && normalizedEmail !== user.email) {
      if (normalizedEmail !== null) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
          throw new BadRequestException('Địa chỉ Email không hợp lệ');
        }
        const existing = await this.prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existing) throw new BadRequestException('Email đã thuộc về tài khoản khác');
      }
    }

    if (data.isActive !== undefined) {
      throw new BadRequestException(
        'Vui lòng dùng chức năng Khóa / Mở khóa tài khoản riêng để thay đổi trạng thái hoạt động (có ghi nhận lý do và đồng bộ hồ sơ).',
      );
    }

    const cleanFullName = data.fullName !== undefined ? data.fullName.trim() : undefined;
    if (cleanFullName !== undefined && !cleanFullName) {
      throw new BadRequestException('Họ tên không được để trống');
    }

    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: userId },
        data: {
          ...(cleanFullName !== undefined ? { fullName: cleanFullName } : {}),
          ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
          ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
        },
      });

      if (user.parentProfile && (cleanFullName !== undefined || data.address !== undefined)) {
        await tx.parent.update({
          where: { id: userId },
          data: {
            ...(cleanFullName !== undefined ? { fullName: cleanFullName } : {}),
            ...(data.address !== undefined ? { address: data.address.trim() } : {}),
          },
        });
      }
      if (
        user.tutorProfile &&
        (cleanFullName !== undefined || data.qualification !== undefined || data.occupation !== undefined)
      ) {
        await tx.tutor.update({
          where: { id: userId },
          data: {
            ...(cleanFullName !== undefined ? { fullName: cleanFullName } : {}),
            ...(data.qualification !== undefined ? { qualification: data.qualification.trim() } : {}),
            ...(data.occupation !== undefined ? { occupation: data.occupation.trim() } : {}),
          },
        });
      }
      return updated;
    });

    return {
      message: 'Cập nhật thông tin tài khoản thành công',
      user: updatedUser,
    };
  }

  // Khóa tài khoản (BẮT BUỘC NHẬP LÝ DO + chặn tự khóa + đồng bộ Tutor.status = BANNED)
  async lockUser(userId: string, lockReason: string, adminUserId?: string) {
    if (!lockReason || lockReason.trim().length === 0) {
      throw new BadRequestException('Bắt buộc phải nhập lý do khi khóa tài khoản');
    }
    if (adminUserId && userId === adminUserId) {
      throw new BadRequestException('Không thể tự khóa tài khoản quản trị của chính mình');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { tutorProfile: { select: { id: true, status: true } } },
    });
    if (!user || user.deletedAt) throw new NotFoundException('Không tìm thấy người dùng');

    const updated = await this.prisma.$transaction(async (tx) => {
      const res = await tx.user.update({
        where: { id: userId },
        data: {
          isActive: false,
          lockReason: lockReason.trim(),
        },
      });
      if (user.tutorProfile) {
        await tx.tutor.update({
          where: { id: userId },
          data: { status: TutorStatus.BANNED },
        });
      }
      return res;
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'USER_LOCK',
      entityType: 'User',
      entityId: userId,
      oldValue: { isActive: user.isActive, tutorStatus: user.tutorProfile?.status ?? null },
      newValue: { isActive: false, lockReason: lockReason.trim() },
    });
    return updated;
  }

  // Mở khóa tài khoản (đồng bộ khôi phục Tutor.status theo approvalStatus)
  async unlockUser(userId: string, adminUserId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { tutorProfile: { select: { id: true, status: true, approvalStatus: true } } },
    });
    if (!user || user.deletedAt) throw new NotFoundException('Không tìm thấy người dùng');

    const restoredTutorStatus =
      user.tutorProfile?.approvalStatus === ApprovalStatus.APPROVED
        ? TutorStatus.ACTIVE
        : TutorStatus.PENDING_REVIEW;

    const updated = await this.prisma.$transaction(async (tx) => {
      const res = await tx.user.update({
        where: { id: userId },
        data: {
          isActive: true,
          lockReason: null,
        },
      });
      if (user.tutorProfile && user.tutorProfile.status === TutorStatus.BANNED) {
        await tx.tutor.update({
          where: { id: userId },
          data: { status: restoredTutorStatus },
        });
      }
      return res;
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'USER_UNLOCK',
      entityType: 'User',
      entityId: userId,
      oldValue: { isActive: user.isActive },
      newValue: { isActive: true, tutorStatus: user.tutorProfile ? restoredTutorStatus : null },
    });
    return updated;
  }

  // 2. Quản lý duyệt hồ sơ gia sư (UC-ADM-06..10) — che một phần CCCD ở danh sách (xem đầy đủ ở chi tiết hồ sơ)
  async getPendingTutors(status?: string) {
    const where: any = { deletedAt: null };
    if (status && status !== 'ALL') {
      if (status === 'PENDING' || status === 'PENDING_REVIEW') {
        where.OR = [
          { approvalStatus: 'PENDING_REVIEW' },
          { changeRequests: { some: { status: ProfileChangeStatus.PENDING } } },
        ];
      } else {
        where.approvalStatus = status;
      }
    } else if (!status) {
      where.OR = [
        { approvalStatus: { in: ['PENDING_REVIEW', 'NEED_UPDATE'] } },
        { changeRequests: { some: { status: ProfileChangeStatus.PENDING } } },
      ];
    }

    const list = await this.prisma.tutor.findMany({
      where,
      include: {
        user: { select: { phone: true, email: true, createdAt: true, isActive: true } },
        tutorSubjects: { where: { deletedAt: null } },
        changeRequests: {
          where: { status: { not: ProfileChangeStatus.APPLIED } },
          orderBy: { version: 'desc' },
          take: 5,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return list.map((t) => ({
      ...t,
      identityNumber: maskIdentityNumber(t.identityNumber),
    }));
  }

  async reviewTutor(
    tutorId: string,
    status: string,
    notes?: string,
    adminUserId?: string,
    sections?: string[],
  ) {
    const tutor = await this.prisma.tutor.findUnique({
      where: { id: tutorId },
      include: {
        user: { select: { phone: true, email: true } },
        tutorSubjects: { where: { deletedAt: null } },
      },
    });
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ Gia sư');

    const normalizedStatus = (status === 'NEEDS_UPDATE' ? 'NEED_UPDATE' : status) as ApprovalStatus;
    if (
      normalizedStatus !== ApprovalStatus.APPROVED &&
      normalizedStatus !== ApprovalStatus.REJECTED &&
      normalizedStatus !== ApprovalStatus.NEED_UPDATE
    ) {
      throw new BadRequestException('Trạng thái thẩm định KYC không hợp lệ (chỉ chấp nhận APPROVED, NEED_UPDATE hoặc REJECTED)');
    }
    if (tutor.approvalStatus === ApprovalStatus.APPROVED) {
      throw new BadRequestException(
        'Hồ sơ gia sư này đã được duyệt KYC. Nếu gia sư gửi yêu cầu chỉnh sửa mới, vui lòng duyệt/từ chối trực tiếp trên yêu cầu chỉnh sửa (Maker-Checker) để giữ nguyên bản đã duyệt.',
      );
    }
    const KYC_SECTION_LABELS: Record<string, string> = {
      'a1-personal': 'A1. Thông tin cá nhân',
      'a2-contact': 'A2. Liên hệ',
      'a3-address': 'A3. Địa chỉ & khu vực dạy',
      'b1-exp': 'B1. Kinh nghiệm & thành tích',
      'b2-edu': 'B2. Học vấn',
      'b3-teaching': 'B3. Thông tin & môn dạy',
      'b4-schedule': 'B4. Lịch dạy (3×8)',
      'c1-identity': 'C1. Ảnh đại diện & CCCD',
      'c2-docs': 'C2. Hồ sơ & Bằng khen',
    };
    const cleanSections = Array.isArray(sections)
      ? sections.filter((k) => Boolean(KYC_SECTION_LABELS[k]))
      : [];
    const sectionLabelText = cleanSections.map((k) => KYC_SECTION_LABELS[k]).join(', ');

    if (
      normalizedStatus === ApprovalStatus.REJECTED &&
      (!notes || notes.trim().length === 0)
    ) {
      throw new BadRequestException('Vui lòng nhập lý do từ chối hồ sơ');
    }
    if (
      normalizedStatus === ApprovalStatus.NEED_UPDATE &&
      (!notes || notes.trim().length === 0) &&
      cleanSections.length === 0
    ) {
      throw new BadRequestException('Vui lòng chọn ít nhất 1 mục cần bổ sung hoặc nhập ghi chú phản hồi');
    }

    if (normalizedStatus === ApprovalStatus.APPROVED) {
      this.assertTutorKycComplete(tutor);
    }

    const existingPub = (tutor.publicProfile as any) || {};
    const trimmedNotes = notes?.trim() || '';
    const displayReason =
      normalizedStatus === ApprovalStatus.NEED_UPDATE
        ? [sectionLabelText ? `Mục cần sửa: ${sectionLabelText}` : '', trimmedNotes].filter(Boolean).join(' — ')
        : trimmedNotes;

    const updateData: any = {
      approvalStatus: normalizedStatus,
      approvalNotes: displayReason || null,
      publicProfile: {
        ...existingPub,
        kycNeedUpdateSections: normalizedStatus === ApprovalStatus.NEED_UPDATE ? cleanSections : [],
      },
    };
    if (normalizedStatus === ApprovalStatus.APPROVED) {
      updateData.status = TutorStatus.ACTIVE;
    } else if (normalizedStatus === ApprovalStatus.REJECTED && tutor.status !== TutorStatus.BANNED) {
      // Giữ trạng thái tài khoản ở PENDING_REVIEW để phân biệt "từ chối hồ sơ KYC" với "khóa tài khoản vĩnh viễn (BANNED)"
      updateData.status = TutorStatus.PENDING_REVIEW;
    }

    const updated = await this.prisma.tutor.update({
      where: { id: tutorId },
      data: updateData,
    });
    // Cách 1: Đóng chính version PENDING (hoặc bản nháp APPLIED mới nhất) thành kết quả thẩm định APPROVED / REJECTED
    const latestRow = await this.prisma.tutorProfileChangeRequest.findFirst({
      where: { tutorId },
      orderBy: { version: 'desc' },
    });
    const reviewStatus =
      normalizedStatus === ApprovalStatus.APPROVED ? ProfileChangeStatus.APPROVED : ProfileChangeStatus.REJECTED;
    const defaultNote =
      normalizedStatus === ApprovalStatus.APPROVED
        ? 'Phê duyệt hồ sơ KYC thành công'
        : normalizedStatus === ApprovalStatus.NEED_UPDATE
          ? 'Admin yêu cầu bổ sung hồ sơ KYC'
          : 'Admin từ chối hồ sơ KYC';
    const effectiveNote =
      normalizedStatus === ApprovalStatus.NEED_UPDATE
        ? displayReason
          ? `[Yêu cầu bổ sung] ${displayReason}`
          : defaultNote
        : notes?.trim() || defaultNote;

    if (
      latestRow &&
      (latestRow.status === ProfileChangeStatus.PENDING || latestRow.status === ProfileChangeStatus.APPLIED)
    ) {
      await this.prisma.tutorProfileChangeRequest.update({
        where: { id: latestRow.id },
        data: {
          status: reviewStatus,
          reviewNote: effectiveNote,
          reviewedById: adminUserId || null,
          reviewedAt: new Date(),
        },
      });
    } else if (normalizedStatus === ApprovalStatus.APPROVED) {
      const hasApproved = await this.prisma.tutorProfileChangeRequest.count({
        where: { tutorId, status: ProfileChangeStatus.APPROVED },
      });
      if (hasApproved === 0) {
        const fullForBaseline = await this.loadFullTutorForSnapshot(tutorId);
        const baselineSnap = this.buildFullTutorSnapshot(fullForBaseline || updated);
        await this.prisma.tutorProfileChangeRequest.create({
          data: {
            tutorId,
            version: (latestRow?.version || 0) + 1,
            status: ProfileChangeStatus.APPROVED,
            changedFields: [],
            oldSnapshot: baselineSnap,
            newSnapshot: baselineSnap,
            reviewNote: notes?.trim() || 'Phê duyệt hồ sơ KYC lần đầu (mốc gốc)',
            reviewedById: adminUserId || null,
            reviewedAt: new Date(),
          },
        });
      }
    }

    // Gửi thông báo chuông cho gia sư về kết quả thẩm định KYC
    const notifTitle =
      normalizedStatus === ApprovalStatus.APPROVED
        ? 'Hồ sơ KYC đã được phê duyệt!'
        : normalizedStatus === ApprovalStatus.NEED_UPDATE
          ? 'Admin yêu cầu bổ sung hồ sơ KYC'
          : 'Hồ sơ KYC đã bị từ chối';
    const notifMessage =
      normalizedStatus === ApprovalStatus.APPROVED
        ? 'Chúc mừng! Hồ sơ năng lực gia sư của bạn đã được xác thực. Bạn có thể bắt đầu ứng tuyển nhận lớp ngay bây giờ.'
        : normalizedStatus === ApprovalStatus.NEED_UPDATE
          ? `Vui lòng chỉnh sửa bổ sung hồ sơ và gửi duyệt lại. ${displayReason}`
          : `Hồ sơ của bạn chưa đạt yêu cầu thẩm định. Lý do: ${notes?.trim()}`;

    await this.prisma.notification.create({
      data: {
        userId: tutorId,
        type: NotificationType.SYSTEM,
        title: notifTitle,
        content: notifMessage,
      },
    });
    await this.auditLog?.log({
      userId: adminUserId,
      action: 'TUTOR_KYC_REVIEW',
      entityType: 'Tutor',
      entityId: tutorId,
      oldValue: { approvalStatus: tutor.approvalStatus, status: tutor.status },
      newValue: { approvalStatus: normalizedStatus, notes: notes?.trim() || null },
    });
    return updated;
  }

  // 3. Tra cứu lớp học chi tiết 360 độ (Kho dữ liệu)
  async getClassDetailFull(classId: string) {
    const targetClass = await this.prisma.class.findUnique({
      where: { id: classId },
      include: {
        student: true,
        parent: {
          include: {
            user: { select: { phone: true, email: true } },
          },
        },
        tutor: {
          include: {
            user: { select: { phone: true, email: true } },
          },
        },
        tutorRequest: {
          include: {
            classApplications: {
              include: {
                tutor: { select: { fullName: true, qualification: true, ratingAvg: true } },
              },
            },
          },
        },
        classSchedules: { where: { deletedAt: null, isActive: true } },
        sessions: {
          where: { deletedAt: null },
          orderBy: { scheduledTime: 'asc' },
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
        },
        reviews: true,
        refundSlips: true,
      },
    });

    if (!targetClass) throw new NotFoundException('Không tìm thấy thông tin lớp học');
    return targetClass;
  }

  // 4. Quản lý đánh giá chất lượng
  async getAllReviews(pagination?: PaginationParams) {
    const { hasPagination, page, limit, skip, take } = resolvePagination(pagination);
    const [list, total] = await Promise.all([
      this.prisma.review.findMany({
        include: {
          parent: { select: { fullName: true } },
          tutor: { select: { fullName: true } },
          class: {
            select: {
              id: true,
              student: { select: { fullName: true } },
              tutorRequest: { select: { subject: true, grade: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        ...(hasPagination ? { skip, take } : {}),
      }),
      hasPagination ? this.prisma.review.count() : Promise.resolve(0),
    ]);
    return hasPagination ? buildPaginatedResponse(list, total, page, limit) : list;
  }

  async getPublicFeaturedReviews(limit = 6) {
    const take = Math.min(12, Math.max(1, Number(limit) || 6));
    return this.prisma.review.findMany({
      where: {
        status: ReviewStatus.VISIBLE,
        isFeatured: true,
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        parent: { select: { fullName: true } },
        tutor: { select: { fullName: true } },
        class: {
          select: {
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take,
    });
  }

  async toggleReviewVisibility(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Không tìm thấy đánh giá');

    const nextStatus =
      review.status === ReviewStatus.VISIBLE ? ReviewStatus.HIDDEN : ReviewStatus.VISIBLE;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.review.update({
        where: { id: reviewId },
        data: {
          status: nextStatus,
          // Khi ẩn đánh giá thì tự động bỏ ghim khỏi Trang chủ
          ...(nextStatus === ReviewStatus.HIDDEN ? { isFeatured: false } : {}),
        },
      });
      await this.recalculateTutorRating(tx, review.tutorId);
      return updated;
    });
  }

  async toggleReviewFeatured(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Không tìm thấy đánh giá');

    if (review.status === ReviewStatus.HIDDEN && !review.isFeatured) {
      throw new BadRequestException(
        'Không thể ghim đánh giá đang bị ẩn lên Trang chủ. Vui lòng hiện đánh giá trước.',
      );
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data: { isFeatured: !review.isFeatured },
    });
  }

  async respondReview(reviewId: string, response: string) {
    return this.prisma.review.update({
      where: { id: reviewId },
      data: { adminResponse: response },
    });
  }

  // 5. Báo cáo doanh thu từ cọc (chỉ tính giao dịch SUCCESSFUL; bù trừ hoàn cọc hủy lớp/đổi GS sớm sau FEE_CONFIRMED)
  async getEscrowRevenueStats() {
    const [totalHeld, totalConfirmed, totalRefunded, totalForfeited, earlyEndRefundAgg] = await Promise.all([
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: TransactionType.DEPOSIT_HELD, status: TransactionStatus.SUCCESSFUL },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: TransactionType.FEE_CONFIRMED, status: TransactionStatus.SUCCESSFUL },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: TransactionType.DEPOSIT_REFUNDED, status: TransactionStatus.SUCCESSFUL },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: TransactionType.FORFEITED, status: TransactionStatus.SUCCESSFUL },
      }),
      this.prisma.refundSlip?.aggregate
        ? this.prisma.refundSlip.aggregate({
            _sum: { amount: true },
            where: {
              reasonType: 'EARLY_CLASS_END_NO_FAULT',
              status: 'COMPLETED',
            },
          })
        : Promise.resolve({ _sum: { amount: 0 } }),
    ]);

    const collected = Number(totalHeld._sum.amount ?? 0);
    const confirmed = Number(totalConfirmed._sum.amount ?? 0);
    const forfeited = Number(totalForfeited._sum.amount ?? 0);
    const refunded = Number(totalRefunded._sum.amount ?? 0);
    const earlyEndRefunded = Number(earlyEndRefundAgg?._sum?.amount ?? 0);
    // Phí môi giới + cọc giữ lại trừ phần đã hoàn trả cho các lớp đóng/đổi GS sớm trong tháng đầu
    const centerRevenue = Math.max(0, confirmed + forfeited - earlyEndRefunded);
    const holdingDeposit = Math.max(0, collected - centerRevenue - refunded);

    return {
      totalDepositCollected: collected,
      totalCenterRevenue: centerRevenue,
      totalDepositRefunded: refunded,
      totalHoldingDeposit: holdingDeposit,
      netEscrowRevenue: centerRevenue,
    };
  }

  async getAdminTransactions() {
    return this.prisma.transaction.findMany({
      include: {
        tutor: {
          select: {
            id: true,
            fullName: true,
            user: { select: { phone: true } },
          },
        },
        class: {
          select: {
            id: true,
            student: { select: { fullName: true } },
            tutorRequest: { select: { subject: true, grade: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
  }

  // USP 4: Cảnh báo sớm nguy cơ rời bỏ / hỏng lớp (Class Health Early-Warning)
  async getClassHealthStats() {
    const now = Date.now();
    const fourteenDaysAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);

    const classes = await this.prisma.class.findMany({
      where: { status: ClassStatus.TEACHING, deletedAt: null },
      include: {
        student: { select: { fullName: true } },
        parent: { select: { fullName: true } },
        tutor: { select: { fullName: true, karmaScore: true } },
        tutorRequest: { select: { subject: true, grade: true } },
        warrantyClaims: {
          where: { status: 'PENDING' },
          select: { id: true, reason: true },
        },
        sessions: {
          where: { deletedAt: null },
          orderBy: { scheduledTime: 'desc' },
          include: {
            tutorLeaves: {
              where: { requestTime: { gte: fourteenDaysAgo } },
              select: { id: true },
            },
            studentLeaves: {
              where: { requestTime: { gte: fourteenDaysAgo } },
              select: { id: true },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const analyzed = classes.map((cls) => {
      const sessions = cls.sessions || [];
      const disputedCount = sessions.filter((s) => s.status === 'DISPUTED').length;
      const ratedSessions = sessions
        .filter((s) => typeof s.parentRating === 'number' && s.parentRating > 0)
        .slice(0, 3);
      const recentAvgRating =
        ratedSessions.length > 0
          ? Number(
              (
                ratedSessions.reduce((sum, s) => sum + Number(s.parentRating || 0), 0) /
                ratedSessions.length
              ).toFixed(2),
            )
          : null;

      const leavesLast14d = sessions.reduce(
        (sum, s) => sum + (s.tutorLeaves?.length || 0) + (s.studentLeaves?.length || 0),
        0,
      );

      const completedOrAttended = sessions
        .filter((s) => s.status === 'CONFIRMED' || s.status === 'ATTENDED')
        .sort(
          (a, b) =>
            new Date(b.actualEnd || b.scheduledTime).getTime() -
            new Date(a.actualEnd || a.scheduledTime).getTime(),
        );
      const lastActivityTime = completedOrAttended[0]
        ? new Date(completedOrAttended[0].actualEnd || completedOrAttended[0].scheduledTime).getTime()
        : new Date(cls.createdAt).getTime();
      const daysSinceLastSession = Math.max(
        0,
        Math.floor((now - lastActivityTime) / (1000 * 60 * 60 * 24)),
      );

      const pendingWarrantyCount = cls.warrantyClaims?.length || 0;
      const reasons: string[] = [];

      let health: 'RED' | 'YELLOW' | 'GREEN' = 'GREEN';
      if (disputedCount >= 1) {
        health = 'RED';
        reasons.push(`${disputedCount} buổi đang khiếu nại`);
      }
      if (recentAvgRating !== null && recentAvgRating <= 3) {
        health = 'RED';
        reasons.push(`Rating TB 3 buổi gần nhất thấp (${recentAvgRating}★)`);
      }
      if (pendingWarrantyCount >= 1) {
        health = 'RED';
        reasons.push('Có yêu cầu bảo hành đổi gia sư chờ xử lý');
      }

      if (health !== 'RED') {
        if (leavesLast14d >= 2) {
          health = 'YELLOW';
          reasons.push(`${leavesLast14d} đơn xin nghỉ trong 14 ngày`);
        }
        if (daysSinceLastSession > 10) {
          health = 'YELLOW';
          reasons.push(`${daysSinceLastSession} ngày chưa có điểm danh`);
        }
      }

      if (reasons.length === 0) {
        reasons.push('Hoạt động ổn định');
      }

      return {
        classId: cls.id,
        subject: cls.tutorRequest?.subject || 'Chưa rõ',
        grade: cls.tutorRequest?.grade || '',
        studentName: cls.student?.fullName || '—',
        parentName: cls.parent?.fullName || '—',
        tutorName: cls.tutor?.fullName || '—',
        tutorKarma: cls.tutor?.karmaScore ?? 100,
        health,
        reasons,
        metrics: {
          disputedCount,
          recentAvgRating,
          pendingWarrantyCount,
          leavesLast14d,
          daysSinceLastSession,
        },
      };
    });

    const rank: Record<'RED' | 'YELLOW' | 'GREEN', number> = { RED: 0, YELLOW: 1, GREEN: 2 };
    analyzed.sort((a, b) => rank[a.health] - rank[b.health]);

    return {
      summary: {
        total: analyzed.length,
        red: analyzed.filter((c) => c.health === 'RED').length,
        yellow: analyzed.filter((c) => c.health === 'YELLOW').length,
        green: analyzed.filter((c) => c.health === 'GREEN').length,
      },
      classes: analyzed,
    };
  }

  // --- CẤU HÌNH TÀI KHOẢN NGÂN HÀNG NHẬN CỌC CỦA TRUNG TÂM ---
  private readonly DEPOSIT_BANK_SETTING_KEY = 'DEPOSIT_BANK_CONFIG';

  async getDepositBankConfig() {
    const defaultConfig = {
      bankName: 'MB Bank (Quân Đội)',
      bankCode: 'MB',
      accountNumber: '0901234567',
      accountHolder: 'TRUNG TAM GIA SU EDUMATCH',
      isConfigured: false,
      updatedAt: null as string | null,
    };

    const row = await this.prisma.systemSetting.findUnique({
      where: { key: this.DEPOSIT_BANK_SETTING_KEY },
    });

    if (!row || !row.value || typeof row.value !== 'object') {
      return defaultConfig;
    }

    const val = row.value as Record<string, any>;
    return {
      bankName: String(val.bankName || defaultConfig.bankName),
      bankCode: String(val.bankCode || defaultConfig.bankCode),
      accountNumber: String(val.accountNumber || defaultConfig.accountNumber),
      accountHolder: String(val.accountHolder || defaultConfig.accountHolder),
      isConfigured: true,
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async updateDepositBankConfig(
    dto: { bankName: string; bankCode: string; accountNumber: string; accountHolder: string },
    adminUserId?: string,
  ) {
    const cleanAccountNumber = dto.accountNumber.replace(/\s+/g, '').trim();
    const cleanBankName = dto.bankName.trim();
    const cleanBankCode = dto.bankCode.trim().toUpperCase();
    const cleanAccountHolder = dto.accountHolder.trim().toUpperCase();

    if (!cleanAccountNumber) {
      throw new BadRequestException('Số tài khoản không được để trống');
    }

    const prev = await this.getDepositBankConfig();
    const nextValue = {
      bankName: cleanBankName,
      bankCode: cleanBankCode,
      accountNumber: cleanAccountNumber,
      accountHolder: cleanAccountHolder,
    };

    const saved = await this.prisma.systemSetting.upsert({
      where: { key: this.DEPOSIT_BANK_SETTING_KEY },
      create: {
        key: this.DEPOSIT_BANK_SETTING_KEY,
        value: nextValue,
      },
      update: {
        value: nextValue,
      },
    });

    await this.auditLog?.log({
      userId: adminUserId,
      action: 'DEPOSIT_BANK_CONFIG_UPDATED',
      entityType: 'SystemSetting',
      entityId: adminUserId || '00000000-0000-0000-0000-000000000000',
      oldValue: {
        bankName: prev.bankName,
        accountNumber: prev.accountNumber,
        accountHolder: prev.accountHolder,
      },
      newValue: {
        bankName: nextValue.bankName,
        accountNumber: nextValue.accountNumber,
        accountHolder: nextValue.accountHolder,
      },
    });

    return {
      ...nextValue,
      isConfigured: true,
      updatedAt: saved.updatedAt.toISOString(),
    };
  }
}

