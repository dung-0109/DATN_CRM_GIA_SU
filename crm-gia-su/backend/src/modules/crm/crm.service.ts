import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ClassStatus, RequestStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [revenueAgg, activeClasses, activeTutors, matchedRequests] =
      await Promise.all([
        this.prisma.transaction.aggregate({ _sum: { amount: true }, where: { type: 'FEE_CONFIRMED' } }),
        this.prisma.class.count({
          where: { status: ClassStatus.TEACHING, deletedAt: null },
        }),
        this.prisma.tutor.count({
          where: { status: 'ACTIVE', deletedAt: null },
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

    return {
      totalRevenue: Number(revenueAgg._sum.amount ?? 0),
      activeClasses,
      activeTutors,
      timeToMatchHours: timeToMatchHours !== null ? Math.round(timeToMatchHours * 10) / 10 : null,
      tutorChangeRate: null as number | null,
    };
  }

  async getAllTutors() {
    return this.prisma.tutor.findMany({
      where: { deletedAt: null },
      include: {
        user: { select: { phone: true, email: true } },
        tutorBankAccounts: { where: { isDefault: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllParents() {
    return this.prisma.parent.findMany({
      include: {
        user: { select: { phone: true, email: true, isActive: true } },
        _count: { select: { classes: true, tutorRequests: true } }
      },
    });
  }

  async updateTutorStatus(tutorId: string, status: string) {
    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) {
      throw new NotFoundException('Không tìm thấy hồ sơ Gia sư');
    }
    return this.prisma.tutor.update({
      where: { id: tutorId },
      data: { status },
    });
  }

  async getAllClasses() {
    return this.prisma.class.findMany({
      where: { deletedAt: null },
      include: {
        parent: { select: { fullName: true } },
        student: { select: { fullName: true } },
        tutor: { select: { fullName: true } },
        tutorRequest: { select: { subject: true, grade: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async payoutTutor(tutorId: string) {
    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) {
      throw new NotFoundException('Không tìm thấy hồ sơ Gia sư');
    }

    const amount = tutor.walletBalance.toNumber();
    if (amount <= 0) {
      return { message: 'Ví tiền gia sư bằng 0, không cần thanh toán.' };
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Đưa số dư ví về 0
      await tx.tutor.update({
        where: { id: tutorId },
        data: { walletBalance: 0 },
      });

      // 2. Tạo bản ghi giao dịch rút lương
      await tx.transaction.create({
        data: {
          tutorId,
          type: 'SALARY_WITHDRAWAL',
          amount,
          status: 'SUCCESSFUL',
          reference: `Kế toán quyết toán chuyển khoản lương gia sư ngày ${new Date().toLocaleDateString()}`,
        },
      });

      return {
        message: `Quyết toán lương gia sư ${tutor.fullName} thành công: đã thanh toán ${amount.toLocaleString()}đ.`,
      };
    });
  }

  async getBankAccounts(tutorId: string) {
    const list = await this.prisma.tutorBankAccount.findMany({
      where: { tutorId },
      orderBy: { createdAt: 'asc' },
    });
    return list.map((acc) => ({
      id: acc.id,
      tutorId: acc.tutorId,
      bankName: acc.bankName,
      accountHolder: acc.accountHolder,
      accountNumber: acc.accountNumberEncrypted,
      isDefault: acc.isDefault,
    }));
  }

  async addBankAccount(tutorId: string, data: { bankName: string; accountNumber: string; accountHolder: string }) {
    const count = await this.prisma.tutorBankAccount.count({
      where: { tutorId },
    });
    if (count >= 3) {
      throw new Error('Tối đa chỉ được liên kết 3 tài khoản ngân hàng.');
    }
    return this.prisma.tutorBankAccount.create({
      data: {
        tutorId,
        bankName: data.bankName,
        accountNumberEncrypted: data.accountNumber,
        accountHolder: data.accountHolder,
        isDefault: count === 0,
      },
    });
  }

  async deleteBankAccount(tutorId: string, accountId: string) {
    const acc = await this.prisma.tutorBankAccount.findFirst({
      where: { id: accountId, tutorId },
    });
    if (!acc) {
      throw new NotFoundException('Không tìm thấy tài khoản ngân hàng');
    }
    return this.prisma.tutorBankAccount.delete({
      where: { id: accountId },
    });
  }

  async getSchedules(tutorId: string) {
    return this.prisma.tutorSchedule.findMany({
      where: { tutorId },
      orderBy: [{ dayOfWeek: 'asc' }, { slotStart: 'asc' }],
    });
  }

  async updateSchedules(tutorId: string, schedules: { dayOfWeek: number; slotStart: string; slotEnd: string }[]) {
    return this.prisma.$transaction(async (tx) => {
      await tx.tutorSchedule.deleteMany({
        where: { tutorId },
      });

      if (schedules && schedules.length > 0) {
        await tx.tutorSchedule.createMany({
          data: schedules.map((s) => ({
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
      certificatesJson?: any;
    },
  ) {
    const updateData: any = {};
    if (data.fullName !== undefined) updateData.fullName = data.fullName;
    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.dateOfBirth !== undefined) updateData.dateOfBirth = new Date(data.dateOfBirth);
    if (data.identityNumber !== undefined) {
      updateData.identityNumber = data.identityNumber;
      updateData.identityNumberHash = crypto.createHash('sha256').update(data.identityNumber).digest('hex');
    }
    if (data.occupation !== undefined) updateData.occupation = data.occupation;
    if (data.qualification !== undefined) updateData.qualification = data.qualification;
    if (data.certificatesJson !== undefined) updateData.certificatesJson = data.certificatesJson;

    return this.prisma.tutor.update({
      where: { id: tutorId },
      data: updateData,
    });
  }

  async addTutorSubject(tutorId: string, subject: string, grade: string) {
    if (!subject || !grade) {
      throw new BadRequestException('Vui lòng chọn môn học và khối lớp');
    }
    return this.prisma.tutorSubject.upsert({
      where: {
        tutorId_subject_grade: {
          tutorId,
          subject,
          grade,
        },
      },
      update: { deletedAt: null },
      create: {
        tutorId,
        subject,
        grade,
      },
    });
  }

  async deleteTutorSubject(tutorId: string, subjectId: string) {
    return this.prisma.tutorSubject.deleteMany({
      where: { id: subjectId, tutorId },
    });
  }

  async requestTutorApproval(tutorId: string) {
    return this.prisma.tutor.update({
      where: { id: tutorId },
      data: {
        approvalStatus: 'PENDING_REVIEW',
      },
    });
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
    },
  ) {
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
    return this.prisma.tutor.findUnique({
      where: { id: tutorId },
      include: {
        tutorSubjects: { where: { deletedAt: null } },
        user: { select: { phone: true, email: true } },
      },
    });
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
      this.prisma.tutorRequest.count({ where: { parentId, status: { in: ['NEW', 'CONSULTING', 'MATCHED'] }, deletedAt: null } }),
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
        student: { select: { fullName: true, grade: true } },
        tutor: { select: { id: true, fullName: true, ratingAvg: true } },
        tutorRequest: { select: { subject: true, grade: true, scheduleNotes: true, learningMode: true, address: true } },
        _count: { select: { sessions: true } },
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getTutorClasses(tutorId: string) {
    return this.prisma.class.findMany({
      where: { tutorId, deletedAt: null },
      include: {
        student: { select: { fullName: true, grade: true } },
        parent: { select: { fullName: true } },
        tutorRequest: { select: { subject: true, grade: true, scheduleNotes: true, learningMode: true, address: true } },
        _count: { select: { sessions: true } },
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getTutorReviews(tutorId: string) {
    return this.prisma.review.findMany({
      where: { tutorId },
      include: {
        parent: { select: { fullName: true } },
        class: { select: { student: { select: { fullName: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  // --- CÁC TÍNH NĂNG CHUẨN HÓA THEO UC ADMIN CRM ---

  // 1. Quản lý người dùng (Client & Tutor)
  async getUsers(params: { role?: string; status?: string; search?: string }) {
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

    return this.prisma.user.findMany({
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
            _count: { select: { students: true, tutorRequests: true, classes: true } },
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
            walletBalance: true,
            identityNumber: true,
            _count: { select: { classes: true, reviews: true } },
          },
        },
        staffProfile: {
          select: {
            id: true,
            fullName: true,
            department: true,
            branch: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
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

    const existingPhone = await this.prisma.user.findUnique({
      where: { phone: data.phone.trim() },
    });
    if (existingPhone) {
      throw new BadRequestException('Số điện thoại này đã tồn tại trong hệ thống');
    }

    if (data.email && data.email.trim()) {
      const existingEmail = await this.prisma.user.findUnique({
        where: { email: data.email.trim() },
      });
      if (existingEmail) {
        throw new BadRequestException('Email này đã tồn tại trong hệ thống');
      }
    }

    const rawPassword = data.password && data.password.trim().length >= 6 ? data.password.trim() : '123456';
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    const newUser = await this.prisma.user.create({
      data: {
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        fullName: data.fullName.trim(),
        passwordHash,
        role: data.role as any,
        isActive: true,
      },
    });

    // Tạo profile tương ứng
    if (data.role === 'PARENT') {
      await this.prisma.parent.create({
        data: {
          id: newUser.id,
          fullName: data.fullName.trim(),
          address: data.address?.trim() || 'Chưa cập nhật',
          district: 'Chưa cập nhật',
          province: 'Chưa cập nhật',
        },
      });
    } else if (data.role === 'TUTOR') {
      const uniqueSuffix = Date.now().toString().slice(-4);
      await this.prisma.tutor.create({
        data: {
          id: newUser.id,
          fullName: data.fullName.trim(),
          gender: 'Chưa rõ',
          dateOfBirth: new Date('2000-01-01'),
          identityNumber: 'Chưa cập nhật',
          identityNumberHash: 'HASH_' + uniqueSuffix,
          occupation: data.occupation?.trim() || 'Sinh viên',
          qualification: data.qualification?.trim() || 'Đại học',
          status: 'ACTIVE',
          approvalStatus: 'APPROVED',
        },
      });
    } else if (['ADMIN', 'SALES', 'ACADEMIC', 'ACCOUNTANT'].includes(data.role)) {
      await this.prisma.staff.create({
        data: {
          id: newUser.id,
          fullName: data.fullName.trim(),
          department: data.role,
        },
      });
    }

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
      include: { parentProfile: true, tutorProfile: true, staffProfile: true },
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng');
    }

    if (data.phone && data.phone.trim() !== user.phone) {
      const existing = await this.prisma.user.findUnique({ where: { phone: data.phone.trim() } });
      if (existing) throw new BadRequestException('Số điện thoại đã thuộc về tài khoản khác');
    }

    if (data.email && data.email.trim() !== user.email) {
      const existing = await this.prisma.user.findUnique({ where: { email: data.email.trim() } });
      if (existing) throw new BadRequestException('Email đã thuộc về tài khoản khác');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: data.fullName !== undefined ? data.fullName.trim() : undefined,
        phone: data.phone !== undefined ? data.phone.trim() : undefined,
        email: data.email !== undefined ? data.email.trim() : undefined,
        role: data.role ? (data.role as any) : undefined,
        isActive: data.isActive !== undefined ? data.isActive : undefined,
      },
    });

    if (data.fullName) {
      if (user.parentProfile) {
        await this.prisma.parent.update({
          where: { id: userId },
          data: {
            fullName: data.fullName.trim(),
            address: data.address !== undefined ? data.address.trim() : undefined,
          },
        });
      }
      if (user.tutorProfile) {
        await this.prisma.tutor.update({
          where: { id: userId },
          data: {
            fullName: data.fullName.trim(),
            qualification: data.qualification !== undefined ? data.qualification.trim() : undefined,
            occupation: data.occupation !== undefined ? data.occupation.trim() : undefined,
          },
        });
      }
      if (user.staffProfile) {
        await this.prisma.staff.update({
          where: { id: userId },
          data: { fullName: data.fullName.trim() },
        });
      }
    }

    return {
      message: 'Cập nhật thông tin tài khoản thành công',
      user: updatedUser,
    };
  }

  // Khóa tài khoản (BẮT BUỘC NHẬP LÝ DO)
  async lockUser(userId: string, lockReason: string) {
    if (!lockReason || lockReason.trim().length === 0) {
      throw new BadRequestException('Bắt buộc phải nhập lý do khi khóa tài khoản');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        lockReason: lockReason.trim(),
      },
    });
  }

  // Mở khóa tài khoản
  async unlockUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        isActive: true,
        lockReason: null,
      },
    });
  }

  // 2. Quản lý duyệt hồ sơ gia sư (UC-ADM-06..10)
  async getPendingTutors(status?: string) {
    const where: any = { deletedAt: null };
    if (status && status !== 'ALL') {
      if (status === 'PENDING') {
        where.approvalStatus = 'PENDING_REVIEW';
      } else {
        where.approvalStatus = status;
      }
    } else if (!status) {
      where.approvalStatus = { in: ['PENDING_REVIEW', 'NEED_UPDATE'] };
    }

    return this.prisma.tutor.findMany({
      where,
      include: {
        user: { select: { phone: true, email: true, createdAt: true, isActive: true } },
        tutorSubjects: { where: { deletedAt: null } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async reviewTutor(tutorId: string, status: string, notes?: string) {
    const tutor = await this.prisma.tutor.findUnique({ where: { id: tutorId } });
    if (!tutor) throw new NotFoundException('Không tìm thấy hồ sơ Gia sư');

    let normalizedStatus = status;
    if (status === 'NEEDS_UPDATE') {
      normalizedStatus = 'NEED_UPDATE';
    }

    if ((normalizedStatus === 'REJECTED' || normalizedStatus === 'NEED_UPDATE') && (!notes || notes.trim().length === 0)) {
      throw new BadRequestException('Vui lòng nhập lý do từ chối hoặc yêu cầu bổ sung');
    }

    const updateData: any = {
      approvalStatus: normalizedStatus,
      approvalNotes: notes?.trim() || null,
    };
    if (normalizedStatus === 'APPROVED') {
      updateData.status = 'ACTIVE';
    } else if (normalizedStatus === 'REJECTED') {
      updateData.status = 'BANNED';
    }

    return this.prisma.tutor.update({
      where: { id: tutorId },
      data: updateData,
    });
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

  // 4. Quản lý đánh giá & khiếu nại
  async getAllReviews() {
    return this.prisma.review.findMany({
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
    });
  }

  async toggleReviewVisibility(reviewId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Không tìm thấy đánh giá');

    return this.prisma.review.update({
      where: { id: reviewId },
      data: {
        status: review.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE',
      },
    });
  }

  async respondReview(reviewId: string, response: string) {
    return this.prisma.review.update({
      where: { id: reviewId },
      data: { adminResponse: response },
    });
  }

  // 5. Báo cáo doanh thu từ cọc
  async getEscrowRevenueStats() {
    const [totalHeld, totalConfirmed, totalRefunded, totalForfeited] = await Promise.all([
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: 'DEPOSIT_HELD' },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: 'FEE_CONFIRMED' },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: 'DEPOSIT_REFUNDED' },
      }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { type: 'FORFEITED' },
      }),
    ]);

    const confirmed = Number(totalConfirmed._sum.amount ?? 0);
    const forfeited = Number(totalForfeited._sum.amount ?? 0);
    const centerRevenue = confirmed + forfeited; // Cọc là nguồn thu trung tâm

    return {
      totalDepositCollected: Number(totalHeld._sum.amount ?? 0),
      totalCenterRevenue: centerRevenue, // Phí môi giới chuyển từ cọc + cọc giữ lại
      totalDepositRefunded: Number(totalRefunded._sum.amount ?? 0),
      netEscrowRevenue: centerRevenue,
    };
  }
}

