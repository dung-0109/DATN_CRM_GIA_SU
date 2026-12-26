import {
  PrismaClient,
  UserRole,
  RequestStatus,
  ApplicationStatus,
  ClassStatus,
  TutorStatus,
  ApprovalStatus,
  ProfileChangeStatus,
  ReviewStatus,
  ComplaintStatus,
  WarrantyStatus,
  SessionStatus,
  LeaveStatus,
  RefundStatus,
  TransactionType,
  TransactionStatus,
  NotificationType,
  TutorType,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const ADMIN_PHONE = '0123456789';
const MAIN_PARENT_PHONE = '0377927355'; // Lê Phụ Huynh
const MAIN_TUTOR_PHONE = '0338766456';  // Lê Gia Sư

const hashIdNumber = (raw: string) =>
  crypto.createHash('sha256').update(raw).digest('hex');

const makeDate = (year: number, month1Based: number, day: number, hour = 0, minute = 0) =>
  new Date(year, month1Based - 1, day, hour, minute, 0, 0);

async function main() {
  console.log('=== BẮT ĐẦU SEED DỮ LIỆU BAO PHỦ TOÀN BỘ 3 CỔNG (ADMIN / LÊ PHỤ HUYNH / LÊ GIA SƯ) ===');

  const defaultPassHash = await bcrypt.hash('admin123', 10);

  // 1. Kiểm tra & bảo toàn 3 tài khoản chính (giữ nguyên passwordHash của user!)
  let adminUser = await prisma.user.findUnique({ where: { phone: ADMIN_PHONE } });
  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        phone: ADMIN_PHONE,
        email: 'admin@trungtamgiasu.com',
        fullName: 'Trần Văn Quyết (Admin CRM)',
        passwordHash: defaultPassHash,
        role: UserRole.ADMIN,
        isActive: true,
        staffProfile: {
          create: {
            fullName: 'Trần Văn Quyết (Admin CRM)',
            department: 'ADMIN',
            branch: 'Hà Nội',
            isActive: true,
          },
        },
      },
    });
  } else {
    await prisma.staff.upsert({
      where: { id: adminUser.id },
      update: { isActive: true },
      create: {
        id: adminUser.id,
        fullName: adminUser.fullName || 'Trần Văn Quyết (Admin CRM)',
        department: 'ADMIN',
        branch: 'Hà Nội',
        isActive: true,
      },
    });
  }

  let mainParentUser = await prisma.user.findUnique({
    where: { phone: MAIN_PARENT_PHONE },
    include: { parentProfile: true },
  });
  if (!mainParentUser) {
    mainParentUser = await prisma.user.create({
      data: {
        phone: MAIN_PARENT_PHONE,
        email: 'phuhuynh@gmail.com',
        fullName: 'Lê Phụ Huynh',
        passwordHash: defaultPassHash,
        role: UserRole.PARENT,
        isActive: true,
        parentProfile: {
          create: {
            fullName: 'Lê Phụ Huynh',
            address: 'Số 28 Nguyễn Trãi, Phường Thanh Xuân Trung',
            district: 'Quận Thanh Xuân',
            province: 'Hà Nội',
            occupation: 'Kinh doanh',
            contactTimePref: 'EVENING',
            preferredContactMethod: 'ZALO',
          },
        },
      },
      include: { parentProfile: true },
    });
  } else {
    await prisma.user.update({
      where: { id: mainParentUser.id },
      data: { isActive: true, deletedAt: null },
    });
    await prisma.parent.upsert({
      where: { id: mainParentUser.id },
      update: {
        address: 'Số 28 Nguyễn Trãi, Phường Thanh Xuân Trung',
        district: 'Quận Thanh Xuân',
        province: 'Hà Nội',
      },
      create: {
        id: mainParentUser.id,
        fullName: mainParentUser.fullName || 'Lê Phụ Huynh',
        address: 'Số 28 Nguyễn Trãi, Phường Thanh Xuân Trung',
        district: 'Quận Thanh Xuân',
        province: 'Hà Nội',
        occupation: 'Kinh doanh',
        contactTimePref: 'EVENING',
        preferredContactMethod: 'ZALO',
      },
    });
  }

  let mainTutorUser = await prisma.user.findUnique({
    where: { phone: MAIN_TUTOR_PHONE },
    include: { tutorProfile: true },
  });
  if (!mainTutorUser) {
    mainTutorUser = await prisma.user.create({
      data: {
        phone: MAIN_TUTOR_PHONE,
        email: 'giasu@gmail.com',
        fullName: 'Lê Gia Sư',
        passwordHash: defaultPassHash,
        role: UserRole.TUTOR,
        isActive: true,
        tutorProfile: {
          create: {
            fullName: 'Lê Gia Sư',
            gender: 'Nữ',
            dateOfBirth: new Date('1999-05-18'),
            identityNumber: '001199012345',
            identityNumberHash: hashIdNumber('001199012345'),
            occupation: 'Giáo viên / Gia sư chuyên nghiệp',
            qualification: 'Cử nhân Sư phạm Tiếng Anh - ĐH Quốc gia Hà Nội',
            tutorType: TutorType.TEACHER,
            status: TutorStatus.ACTIVE,
            approvalStatus: ApprovalStatus.APPROVED,
            karmaScore: 100,
            ratingAvg: 4.9,
            publicProfile: {
              university: 'ĐH Quốc gia Hà Nội',
              major: 'Sư phạm Tiếng Anh',
              gradYear: 2022,
              experience: '4 năm giảng dạy kèm 1:1 Tiểu học và THCS ôn thi vào 10',
              achievements: 'IELTS 7.5, hơn 15 học sinh đỗ chuyên & trường điểm Hà Nội',
              teachingModes: ['OFFLINE', 'ONLINE'],
              province: 'Hà Nội',
              teachingAreas: ['Quận Thanh Xuân', 'Quận Cầu Giấy', 'Quận Đống Đa'],
              minRatePerSession: 200000,
            },
          },
        },
      },
      include: { tutorProfile: true },
    });
  } else {
    await prisma.user.update({
      where: { id: mainTutorUser.id },
      data: { isActive: true, deletedAt: null },
    });
    if (mainTutorUser.tutorProfile) {
      await prisma.tutor.update({
        where: { id: mainTutorUser.id },
        data: {
          status: TutorStatus.ACTIVE,
          approvalStatus: ApprovalStatus.APPROVED,
          karmaScore: 100,
          ratingAvg: 4.9,
          deletedAt: null,
        },
      });
    }
  }

  const adminId = adminUser.id;
  const p1Id = mainParentUser.id; // Lê Phụ Huynh
  const t1Id = mainTutorUser.id;  // Lê Gia Sư

  // 2. Dọn sạch dữ liệu nghiệp vụ cũ (nhưng GIỮ NGUYÊN 3 user chính, hồ sơ & môn/lịch của Lê Gia Sư, học sinh chính của Lê Phụ Huynh)
  console.log('1. Dọn dữ liệu nghiệp vụ cũ để seed mới sạch sẽ...');
  await prisma.disputeEvidence.deleteMany();
  await prisma.studentLeave.deleteMany();
  await prisma.tutorLeave.deleteMany();
  await prisma.karmaLog.deleteMany();
  await prisma.trialAssignment.deleteMany();
  await prisma.warrantyClaim.deleteMany();
  await prisma.refundSlip.deleteMany();
  await prisma.review.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.session.deleteMany();
  await prisma.classSchedule.deleteMany();
  await prisma.classApplication.deleteMany();
  await prisma.class.deleteMany();
  await prisma.tutorRequest.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.tutorProfileChangeRequest.deleteMany();

  // Xóa các tài khoản phụ trợ cũ (trừ 3 tài khoản chính)
  const keepPhones = [ADMIN_PHONE, MAIN_PARENT_PHONE, MAIN_TUTOR_PHONE];
  const oldAuxUsers = await prisma.user.findMany({
    where: { phone: { notIn: keepPhones } },
    select: { id: true },
  });
  const oldAuxIds = oldAuxUsers.map((u) => u.id);
  if (oldAuxIds.length > 0) {
    await prisma.tutorBankAccount.deleteMany({ where: { tutorId: { in: oldAuxIds } } });
    await prisma.tutorSchedule.deleteMany({ where: { tutorId: { in: oldAuxIds } } });
    await prisma.tutorSubject.deleteMany({ where: { tutorId: { in: oldAuxIds } } });
    await prisma.student.deleteMany({ where: { parentId: { in: oldAuxIds } } });
    await prisma.parent.deleteMany({ where: { id: { in: oldAuxIds } } });
    await prisma.tutor.deleteMany({ where: { id: { in: oldAuxIds } } });
    await prisma.staff.deleteMany({ where: { id: { in: oldAuxIds } } });
    await prisma.user.deleteMany({ where: { id: { in: oldAuxIds } } });
  }

  // Đảm bảo Lê Gia Sư có ngân hàng mặc định để test phiếu hoàn cọc
  const existingT1Bank = await prisma.tutorBankAccount.findFirst({
    where: { tutorId: t1Id, deletedAt: null },
  });
  if (!existingT1Bank) {
    await prisma.tutorBankAccount.create({
      data: {
        tutorId: t1Id,
        bankName: 'MB Bank (Quân Đội)',
        accountHolder: 'LE GIA SU',
        accountNumberEncrypted: '0338766456999',
        isDefault: true,
      },
    });
  }

  // Đảm bảo Lê Gia Sư có ít nhất 1 lịch sử duyệt hồ sơ v1 APPROVED
  await prisma.tutorProfileChangeRequest.create({
    data: {
      tutorId: t1Id,
      version: 1,
      status: ProfileChangeStatus.APPROVED,
      changedFields: ['qualification', 'experience'],
      oldSnapshot: {
        qualification: 'Sinh viên năm 4 ĐH Quốc gia Hà Nội',
        experience: '2 năm gia sư kèm 1:1',
      },
      newSnapshot: {
        qualification: 'Cử nhân Sư phạm - ĐH Quốc gia Hà Nội',
        experience: '4 năm giảng dạy kèm 1:1 Tiểu học & THCS',
      },
      reviewNote: 'Đã đối chiếu bằng tốt nghiệp và phê duyệt hồ sơ.',
      reviewedById: adminId,
      reviewedAt: makeDate(2026, 12, 10, 10, 0),
    },
  });

  // 3. Tạo học sinh cho Lê Phụ Huynh (giữ nguyên Phan Thị Thúy Dung nếu đã có + thêm Lê Minh Khôi Lớp 9)
  console.log('2. Thiết lập hồ sơ học sinh cho Lê Phụ Huynh...');
  let s1 = await prisma.student.findFirst({
    where: { parentId: p1Id, deletedAt: null, fullName: { contains: 'Thúy Dung' } },
  });
  if (!s1) {
    s1 = await prisma.student.create({
      data: {
        parentId: p1Id,
        fullName: 'Phan Thị Thúy Dung',
        gender: 'Nữ',
        dateOfBirth: new Date('2016-04-12'),
        school: 'Trường Tiểu học Liên Khê',
        grade: 'Lớp 5',
        subjectsNeeded: 'Tiếng Anh, Toán',
        academicLevel: 'GOOD',
        targetGoal: 'Ôn thi vào lớp 6 chất lượng cao',
        personalityTraits: 'Chăm chỉ, tiếp thu nhanh, hơi nhút nhát khi nói tiếng Anh',
      },
    });
  }

  let s2 = await prisma.student.findFirst({
    where: { parentId: p1Id, deletedAt: null, fullName: { contains: 'Minh Khôi' } },
  });
  if (!s2) {
    s2 = await prisma.student.create({
      data: {
        parentId: p1Id,
        fullName: 'Lê Minh Khôi',
        gender: 'Nam',
        dateOfBirth: new Date('2012-09-20'),
        school: 'Trường THCS Nguyễn Trường Tộ',
        grade: 'Lớp 9',
        subjectsNeeded: 'Toán, Tiếng Anh, Hóa Học',
        academicLevel: 'AVERAGE',
        targetGoal: 'Đỗ THPT công lập top đầu Hà Nội',
        personalityTraits: 'Thông minh nhưng hay mất tập trung, cần gia sư kèm sát bài tập',
      },
    });
  }

  // 4. Tạo các tài khoản phụ trợ để test đầy đủ các luồng đối xứng (KYC, chọn ứng viên, tranh chấp, hoàn cọc...)
  console.log('3. Tạo tài khoản phụ trợ (Phụ huynh 2 + 4 Gia sư đủ trạng thái KYC)...');
  const p2User = await prisma.user.create({
    data: {
      phone: '0911111111',
      email: 'minhanh.ph@gmail.com',
      fullName: 'Nguyễn Thị Minh Anh',
      passwordHash: defaultPassHash,
      role: UserRole.PARENT,
      isActive: true,
      parentProfile: {
        create: {
          fullName: 'Nguyễn Thị Minh Anh',
          address: 'Số 102 Xuân Thủy, Phường Dịch Vọng Hậu',
          district: 'Quận Cầu Giấy',
          province: 'Hà Nội',
          occupation: 'Nhân viên ngân hàng',
          contactTimePref: 'ANYTIME',
          preferredContactMethod: 'CALL',
        },
      },
    },
  });
  const p2Id = p2User.id;

  const p2Student1 = await prisma.student.create({
    data: {
      parentId: p2Id,
      fullName: 'Nguyễn Gia Bảo',
      gender: 'Nam',
      dateOfBirth: new Date('2013-02-15'),
      school: 'THCS Cầu Giấy',
      grade: 'Lớp 8',
      subjectsNeeded: 'Toán, Tiếng Anh',
      academicLevel: 'GOOD',
      targetGoal: 'Giữ vững học sinh giỏi, thi học sinh giỏi quận',
    },
  });

  const p2Student2 = await prisma.student.create({
    data: {
      parentId: p2Id,
      fullName: 'Nguyễn Minh Châu',
      gender: 'Nữ',
      dateOfBirth: new Date('2011-08-10'),
      school: 'THPT Yên Hòa',
      grade: 'Lớp 10',
      subjectsNeeded: 'Toán, Hóa Học',
      academicLevel: 'AVERAGE',
      targetGoal: 'Nắm chắc kiến thức lớp 10 và định hướng khối A',
    },
  });

  // Gia sư 2: Lê Minh Tuấn (APPROVED)
  const t2User = await prisma.user.create({
    data: {
      phone: '0922222222',
      email: 'minhtuan.gs@gmail.com',
      fullName: 'Lê Minh Tuấn',
      passwordHash: defaultPassHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Lê Minh Tuấn',
          gender: 'Nam',
          dateOfBirth: new Date('1996-03-10'),
          identityNumber: '001096011122',
          identityNumberHash: hashIdNumber('001096011122'),
          occupation: 'Giáo viên Toán - Hóa',
          qualification: 'Thạc sĩ Sư phạm Toán - ĐH Sư phạm Hà Nội',
          tutorType: TutorType.TEACHER,
          status: TutorStatus.ACTIVE,
          approvalStatus: ApprovalStatus.APPROVED,
          karmaScore: 98,
          ratingAvg: 4.85,
          publicProfile: {
            university: 'ĐH Sư phạm Hà Nội',
            major: 'Sư phạm Toán học',
            gradYear: 2019,
            experience: '6 năm dạy kèm Toán - Hóa THCS & THPT',
            teachingModes: ['OFFLINE', 'ONLINE'],
            province: 'Hà Nội',
            teachingAreas: ['Quận Cầu Giấy', 'Quận Thanh Xuân', 'Quận Đống Đa'],
            minRatePerSession: 200000,
          },
          tutorSubjects: {
            create: [
              { subject: 'Toán', grade: 'Lớp 5', isVerified: true },
              { subject: 'Toán', grade: 'Lớp 9', isVerified: true },
              { subject: 'Hóa Học', grade: 'Lớp 9', isVerified: true },
              { subject: 'Hóa Học', grade: 'Lớp 10', isVerified: true },
            ],
          },
          tutorSchedules: {
            create: [
              { dayOfWeek: 2, slotStart: '18:00', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 4, slotStart: '18:00', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 6, slotStart: '18:00', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 7, slotStart: '08:00', slotEnd: '11:30', isActive: true },
            ],
          },
          tutorBankAccounts: {
            create: {
              bankName: 'Vietcombank',
              accountHolder: 'LE MINH TUAN',
              accountNumberEncrypted: '0011004567890',
              isDefault: true,
            },
          },
        },
      },
    },
  });
  const t2Id = t2User.id;

  // Gia sư 3: Phạm Thu Hà (APPROVED + có Yêu cầu thay đổi hồ sơ v2 PENDING chờ Admin duyệt diff!)
  const t3User = await prisma.user.create({
    data: {
      phone: '0944444444',
      email: 'thuha.gs@gmail.com',
      fullName: 'Phạm Thu Hà',
      passwordHash: defaultPassHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Phạm Thu Hà',
          gender: 'Nữ',
          dateOfBirth: new Date('2000-07-22'),
          identityNumber: '001200022233',
          identityNumberHash: hashIdNumber('001200022233'),
          occupation: 'Gia sư Tiếng Anh',
          qualification: 'Cử nhân Ngôn ngữ Anh - ĐH Ngoại ngữ',
          tutorType: TutorType.TEACHER,
          status: TutorStatus.ACTIVE,
          approvalStatus: ApprovalStatus.APPROVED,
          karmaScore: 100,
          ratingAvg: 5.0,
          publicProfile: {
            university: 'ĐH Ngoại ngữ - ĐHQGHN',
            major: 'Ngôn ngữ Anh',
            gradYear: 2022,
            experience: '3 năm gia sư Tiếng Anh giao tiếp & luyện thi',
            teachingModes: ['OFFLINE', 'ONLINE'],
            province: 'Hà Nội',
            teachingAreas: ['Quận Đống Đa', 'Quận Ba Đình'],
            minRatePerSession: 200000,
          },
          tutorSubjects: {
            create: [
              { subject: 'Tiếng Anh', grade: 'Lớp 5', isVerified: true },
              { subject: 'Tiếng Anh', grade: 'Lớp 9', isVerified: true },
            ],
          },
          tutorSchedules: {
            create: [
              { dayOfWeek: 3, slotStart: '18:00', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 5, slotStart: '18:00', slotEnd: '21:00', isActive: true },
            ],
          },
        },
      },
    },
  });
  const t3Id = t3User.id;

  await prisma.tutorProfileChangeRequest.create({
    data: {
      tutorId: t3Id,
      version: 2,
      status: ProfileChangeStatus.PENDING,
      changedFields: ['qualification', 'publicProfile.achievements', 'publicProfile.teachingAreas', 'publicProfile.minRatePerSession'],
      oldSnapshot: {
        qualification: 'Cử nhân Ngôn ngữ Anh - ĐH Ngoại ngữ',
        publicProfile: {
          achievements: 'IELTS 7.0',
          teachingAreas: ['Quận Đống Đa', 'Quận Ba Đình'],
          minRatePerSession: 200000,
        },
      },
      newSnapshot: {
        qualification: 'Thạc sĩ Lý luận & Phương pháp dạy học Tiếng Anh',
        publicProfile: {
          achievements: 'IELTS 8.0 (Speaking 8.0), chứng chỉ TESOL quốc tế',
          teachingAreas: ['Quận Đống Đa', 'Quận Ba Đình', 'Quận Cầu Giấy', 'Quận Thanh Xuân'],
          minRatePerSession: 250000,
        },
      },
    },
  });

  // Gia sư 4: Vũ Ngọc Mai (PENDING_REVIEW — chờ Admin duyệt KYC lần đầu!)
  await prisma.user.create({
    data: {
      phone: '0966666666',
      email: 'ngocmai.gs@gmail.com',
      fullName: 'Vũ Ngọc Mai',
      passwordHash: defaultPassHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Vũ Ngọc Mai',
          gender: 'Nữ',
          dateOfBirth: new Date('2003-11-05'),
          identityNumber: '001303033344',
          identityNumberHash: hashIdNumber('001303033344'),
          occupation: 'Sinh viên năm 4',
          qualification: 'Sinh viên năm 4 - ĐH Bách khoa Hà Nội',
          tutorType: TutorType.STUDENT,
          status: TutorStatus.PENDING_REVIEW,
          approvalStatus: ApprovalStatus.PENDING_REVIEW,
          karmaScore: 100,
          publicProfile: {
            university: 'ĐH Bách khoa Hà Nội',
            major: 'Khoa học Máy tính',
            gradYear: 2026,
            experience: '2 năm gia sư Toán - Lý - Tin học cấp 2 & cấp 3',
            achievements: 'Giải Nhì HSG Toán cấp Tỉnh, điểm thi ĐH 28.25',
            teachingModes: ['OFFLINE', 'ONLINE'],
            province: 'Hà Nội',
            teachingAreas: ['Quận Hai Bà Trưng', 'Quận Thanh Xuân', 'Quận Đống Đa'],
            minRatePerSession: 180000,
          },
          tutorSubjects: {
            create: [
              { subject: 'Toán', grade: 'Lớp 9', isVerified: false },
              { subject: 'Vật Lý', grade: 'Lớp 9', isVerified: false },
              { subject: 'Tin Học', grade: 'Lớp 8', isVerified: false },
            ],
          },
          tutorSchedules: {
            create: [
              { dayOfWeek: 2, slotStart: '18:30', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 4, slotStart: '18:30', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 7, slotStart: '14:00', slotEnd: '17:30', isActive: true },
            ],
          },
        },
      },
    },
  });

  // Gia sư 5: Trần Quốc Huy (NEED_UPDATE — đang chờ gia sư bổ sung hồ sơ)
  await prisma.user.create({
    data: {
      phone: '0955555555',
      email: 'quochuy.gs@gmail.com',
      fullName: 'Trần Quốc Huy',
      passwordHash: defaultPassHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Trần Quốc Huy',
          gender: 'Nam',
          dateOfBirth: new Date('2001-01-19'),
          identityNumber: '001201044455',
          identityNumberHash: hashIdNumber('001201044455'),
          occupation: 'Sinh viên cao học',
          qualification: 'Cử nhân Vật lý - ĐH Khoa học Tự nhiên',
          tutorType: TutorType.STUDENT,
          status: TutorStatus.PENDING_REVIEW,
          approvalStatus: ApprovalStatus.NEED_UPDATE,
          approvalNotes: 'Vui lòng tải bổ sung ảnh mặt sau CCCD rõ nét và ảnh thẻ sinh viên/bằng tốt nghiệp.',
          karmaScore: 100,
          publicProfile: {
            university: 'ĐH Khoa học Tự nhiên',
            major: 'Vật lý học',
            teachingModes: ['OFFLINE'],
            province: 'Hà Nội',
            teachingAreas: ['Quận Thanh Xuân'],
            minRatePerSession: 200000,
          },
        },
      },
    },
  });

  // =========================================================================
  // 5. SEED TOÀN BỘ YÊU CẦU TÌM GIA SƯ (ĐỦ MỌI TRẠNG THÁI QUY TRÌNH)
  // =========================================================================
  console.log('4. Seed 11 Yêu cầu tìm gia sư phủ đủ mọi giai đoạn...');

  // RQ-01: DRAFT (Lê Phụ Huynh - test sửa nháp / gửi duyệt / xóa nháp)
  await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s2.id,
      subject: 'Vật Lý',
      grade: 'Lớp 9',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 4 (19:00 - 20:30); Chiều Chủ Nhật (15:00 - 16:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 250000,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Bản nháp đang cân nhắc thêm lịch cuối tuần.',
      status: RequestStatus.DRAFT,
    },
  });

  // RQ-02: NEW (Lê Phụ Huynh - chờ Admin duyệt đăng lên bảng tin)
  await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s1.id,
      subject: 'Tiếng Việt / Ngữ Văn',
      grade: 'Lớp 5',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 2 (19:00 - 20:30); Tối Thứ 5 (19:00 - 20:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 200000,
      tutorGenderPref: 'Nữ',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      tutorTypePref: 'TEACHER',
      requirements: 'Rèn kỹ năng viết văn miêu tả và đọc hiểu cho bé lớp 5.',
      status: RequestStatus.NEW,
    },
  });

  // RQ-03: PUBLISHED (Lê Phụ Huynh - đã có 2 ứng viên ứng tuyển: Lê Gia Sư & Lê Minh Tuấn -> Admin test chọn ứng viên!)
  const rq3 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s2.id,
      subject: 'Hóa Học',
      grade: 'Lớp 9',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 4 (19:30 - 21:00); Chiều Chủ Nhật (14:30 - 16:00)',
      sessionsPerWeek: 2,
      budgetPerSession: 250000,
      depositAmount: 500000,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Củng cố cân bằng phương trình hóa học & bài tập định lượng lớp 9.',
      status: RequestStatus.PUBLISHED,
      publishedAt: makeDate(2026, 12, 24, 9, 0),
    },
  });
  await prisma.classApplication.createMany({
    data: [
      {
        tutorRequestId: rq3.id,
        tutorId: t1Id,
        status: ApplicationStatus.PENDING,
        coverLetter: 'Em đã có kinh nghiệm kèm Hóa 9 lấy lại gốc và ôn thi vào 10, nhà gần Thanh Xuân rất tiện di chuyển ạ.',
        appliedAt: makeDate(2026, 12, 24, 14, 20),
      },
      {
        tutorRequestId: rq3.id,
        tutorId: t2Id,
        status: ApplicationStatus.PENDING,
        coverLetter: 'Thầy có 6 năm dạy Hóa THCS, giáo án bài bản kèm đề luyện tập sát chương trình mới.',
        appliedAt: makeDate(2026, 12, 24, 16, 10),
      },
    ],
  });

  // RQ-04: PUBLISHED (Phụ huynh 2 - lớp công khai Offline cho Lê Gia Sư bấm Ứng tuyển ngay!)
  await prisma.tutorRequest.create({
    data: {
      parentId: p2Id,
      studentId: p2Student1.id,
      subject: 'Tiếng Anh',
      grade: 'Lớp 8',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Chiều Thứ 7 (15:00 - 16:30); Chiều Chủ Nhật (15:00 - 16:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 220000,
      depositAmount: 440000,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Cầu Giấy',
      address: 'Số 102 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Luyện phát âm, ngữ pháp vững và chuẩn bị thi học sinh giỏi tiếng Anh lớp 8.',
      status: RequestStatus.PUBLISHED,
      publishedAt: makeDate(2026, 12, 25, 10, 0),
    },
  });

  // RQ-05: PUBLISHED (Phụ huynh 2 - lớp công khai Online cho Lê Gia Sư test lọc & ứng tuyển!)
  await prisma.tutorRequest.create({
    data: {
      parentId: p2Id,
      studentId: p2Student2.id,
      subject: 'Toán',
      grade: 'Lớp 10',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Sáng Thứ 7 (09:00 - 10:30); Sáng Chủ Nhật (09:00 - 10:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 280000,
      depositAmount: 560000,
      tutorGenderPref: 'ANY',
      learningMode: 'ONLINE',
      province: 'Hà Nội',
      district: 'Quận Cầu Giấy',
      address: 'Học Online qua Zoom / Google Meet',
      tutorTypePref: 'TEACHER',
      requirements: 'Ôn chắc hàm số, vectơ và chuẩn bị thi học kỳ 1 lớp 10.',
      status: RequestStatus.PUBLISHED,
      publishedAt: makeDate(2026, 12, 25, 15, 0),
    },
  });

  // RQ-06: CONSULTING — Admin đã đề xuất Lê Gia Sư, CHỜ Lê Phụ Huynh duyệt hồ sơ gia sư
  const rq6 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s2.id,
      proposedTutorId: t1Id,
      clientApprovedAt: null,
      subject: 'Toán',
      grade: 'Lớp 9',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 4 (18:00 - 19:30); Chiều Thứ 7 (16:00 - 17:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 240000,
      depositAmount: 480000,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Ôn hình học đường tròn & giải bài toán bằng cách lập phương trình.',
      status: RequestStatus.CONSULTING,
      publishedAt: makeDate(2026, 12, 22, 9, 0),
    },
  });
  await prisma.classApplication.create({
    data: {
      tutorRequestId: rq6.id,
      tutorId: t1Id,
      status: ApplicationStatus.SELECTED_FOR_TRIAL,
      coverLetter: 'Em nhận dạy Toán 9 luyện đề vào 10 rất kỹ phần hình học ạ.',
      appliedAt: makeDate(2026, 12, 22, 13, 0),
    },
  });

  // RQ-07: CONSULTING — Lê Phụ Huynh đã duyệt Lê Gia Sư, CHỜ Lê Gia Sư nộp cọc VietQR
  const rq7 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s1.id,
      proposedTutorId: t1Id,
      clientApprovedAt: makeDate(2026, 12, 25, 11, 0),
      subject: 'Tin Học',
      grade: 'Lớp 5',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Chiều Chủ Nhật (14:00 - 15:30)',
      sessionsPerWeek: 1,
      budgetPerSession: 200000,
      depositAmount: 300000,
      depositPaid: false,
      tutorGenderPref: 'ANY',
      learningMode: 'ONLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Học Online qua Zoom',
      tutorTypePref: 'ANY',
      requirements: 'Hướng dẫn lập trình Scratch cơ bản và tin học văn phòng cho bé lớp 5.',
      status: RequestStatus.CONSULTING,
      publishedAt: makeDate(2026, 12, 23, 8, 0),
    },
  });
  await prisma.classApplication.create({
    data: {
      tutorRequestId: rq7.id,
      tutorId: t1Id,
      status: ApplicationStatus.SELECTED_FOR_TRIAL,
      coverLetter: 'Em có kinh nghiệm dạy Scratch cho học sinh tiểu học, rất dễ hiểu và vui vẻ.',
      appliedAt: makeDate(2026, 12, 23, 14, 0),
    },
  });

  // RQ-08: CONSULTING — Lê Gia Sư đã nộp cọc, PH đề xuất lịch dạy thử, CHỜ Lê Gia Sư xác nhận lịch
  const rq8 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s2.id,
      proposedTutorId: t1Id,
      clientApprovedAt: makeDate(2026, 12, 23, 10, 0),
      subject: 'Ngữ Văn',
      grade: 'Lớp 9',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 2 (19:00 - 20:30); Tối Thứ 6 (19:00 - 20:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 220000,
      depositAmount: 440000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 24, 15, 0),
      trialScheduleClient: 'Thứ 2, 28/12/2026 (19:00 - 20:30)',
      trialDate: makeDate(2026, 12, 28, 19, 0),
      trialStartTime: '19:00',
      trialEndTime: '20:30',
      trialScheduleTutor: null,
      trialCompleted: false,
      tutorGenderPref: 'Nữ',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Luyện viết nghị luận xã hội & phân tích tác phẩm văn học lớp 9.',
      status: RequestStatus.CONSULTING,
      publishedAt: makeDate(2026, 12, 21, 9, 0),
    },
  });

  // RQ-09: CONSULTING — Đã dạy thử xong (qua giờ dạy thử 25/12), CHỜ Lê Phụ Huynh đánh giá ĐẠT / KHÔNG ĐẠT!
  const rq9 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s2.id,
      proposedTutorId: t1Id,
      clientApprovedAt: makeDate(2026, 12, 21, 10, 0),
      subject: 'Tiếng Anh',
      grade: 'Lớp 9',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 4 (19:00 - 20:30); Tối Thứ 6 (19:00 - 20:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 250000,
      depositAmount: 500000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 22, 11, 0),
      trialScheduleClient: 'Thứ 6, 25/12/2026 (19:00 - 20:30)',
      trialScheduleTutor: 'Đồng ý',
      trialDate: makeDate(2026, 12, 25, 19, 0),
      trialStartTime: '19:00',
      trialEndTime: '20:30',
      trialCompleted: true,
      trialCompletedAt: makeDate(2026, 12, 25, 20, 35),
      tutorTrialNotes: 'Em Minh Khôi tư duy ngữ pháp khá tốt, cần tăng tốc luyện đề đọc hiểu và từ vựng ôn thi vào 10.',
      clientTrialPassed: null,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      tutorTypePref: 'TEACHER',
      requirements: 'Ôn thi vào 10 mục tiêu 8.5+ Tiếng Anh.',
      status: RequestStatus.CONSULTING,
      publishedAt: makeDate(2026, 12, 20, 9, 0),
    },
  });

  // RQ-10: CONSULTING — PH2 đã đánh giá ĐẠT & đề xuất lịch chính thức, CHỜ Lê Gia Sư bấm Đồng ý nhận lớp chính thức!
  const rq10 = await prisma.tutorRequest.create({
    data: {
      parentId: p2Id,
      studentId: p2Student1.id,
      proposedTutorId: t1Id,
      clientApprovedAt: makeDate(2026, 12, 20, 9, 0),
      subject: 'Tiếng Anh',
      grade: 'Lớp 8',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 4 (18:00 - 19:30); Sáng Chủ Nhật (09:00 - 10:30)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 230000,
      depositAmount: 460000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 21, 14, 0),
      trialScheduleClient: 'Thứ 5, 24/12/2026 (18:00 - 19:30)',
      trialScheduleTutor: 'Đồng ý',
      trialDate: makeDate(2026, 12, 24, 18, 0),
      trialStartTime: '18:00',
      trialEndTime: '19:30',
      trialCompleted: true,
      trialCompletedAt: makeDate(2026, 12, 24, 19, 40),
      tutorTrialNotes: 'Bé Gia Bảo học rất tập trung, nền tảng từ vựng tốt.',
      clientTrialPassed: true,
      clientTrialFeedback: 'Cô dạy nhiệt tình, bé rất thích học. Gia đình muốn chốt học chính thức luôn.',
      proposedOfficialSchedules: [
        { dayOfWeek: 4, slotStart: '18:00', slotEnd: '19:30' },
        { dayOfWeek: 8, slotStart: '09:00', slotEnd: '10:30' },
      ],
      proposedStartDate: makeDate(2026, 12, 27, 0, 0),
      tutorOfficialAccepted: null,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Cầu Giấy',
      address: 'Số 102 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Nâng cao 4 kỹ năng Tiếng Anh lớp 8.',
      status: RequestStatus.CONSULTING,
      publishedAt: makeDate(2026, 12, 19, 8, 0),
    },
  });

  // RQ-11: CONSULTING — Dạy thử KHÔNG ĐẠT (T2), CHỜ Admin phân xử cọc & Rematch!
  const rq11 = await prisma.tutorRequest.create({
    data: {
      parentId: p2Id,
      studentId: p2Student2.id,
      proposedTutorId: t2Id,
      clientApprovedAt: makeDate(2026, 12, 19, 10, 0),
      subject: 'Hóa Học',
      grade: 'Lớp 10',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Ca rảnh: Tối Thứ 3 (19:00 - 20:30); Tối Thứ 6 (19:00 - 20:30)',
      sessionsPerWeek: 2,
      budgetPerSession: 260000,
      depositAmount: 520000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 20, 11, 0),
      trialScheduleClient: 'Thứ 4, 23/12/2026 (19:00 - 20:30)',
      trialScheduleTutor: 'Đồng ý',
      trialDate: makeDate(2026, 12, 23, 19, 0),
      trialStartTime: '19:00',
      trialEndTime: '20:30',
      trialCompleted: true,
      trialCompletedAt: makeDate(2026, 12, 23, 20, 35),
      tutorTrialNotes: 'Học sinh bị hổng phần cấu tạo nguyên tử, đã hệ thống lại cơ bản.',
      clientTrialPassed: false,
      clientTrialFeedback: 'Thầy giảng hơi nhanh so với tốc độ tiếp thu của con, gia đình xin đổi gia sư nữ nhẹ nhàng hơn.',
      adminTrialVerdict: null,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Cầu Giấy',
      address: 'Số 102 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'TEACHER',
      requirements: 'Lấy lại gốc Hóa 10.',
      status: RequestStatus.CONSULTING,
      publishedAt: makeDate(2026, 12, 18, 9, 0),
    },
  });

  // =========================================================================
  // 6. SEED 4 LỚP HỌC CHÍNH THỨC + BUỔI HỌC + ĐƠN NGHỈ + KHIẾU NẠI + HỦY/ĐỔI GS
  // =========================================================================
  console.log('5. Seed 4 Lớp học chính thức, lịch cố định, buổi học, đơn nghỉ, khiếu nại & hủy/đổi GS...');

  // --- CLS-01: TEACHING — Lê Phụ Huynh (Thúy Dung) + Lê Gia Sư — Tiếng Anh Lớp 5 ---
  const rqCls1 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s1.id,
      proposedTutorId: t1Id,
      clientApprovedAt: makeDate(2026, 12, 1, 10, 0),
      subject: 'Tiếng Anh',
      grade: 'Lớp 5',
      scheduleNotes: 'Thứ 3 (19:30 - 21:00); Thứ 7 (19:30 - 21:00)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 200000,
      depositAmount: 480000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 2, 9, 0),
      trialCompleted: true,
      clientTrialPassed: true,
      tutorOfficialAccepted: true,
      tutorGenderPref: 'Nữ',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      status: RequestStatus.MATCHED,
    },
  });

  const cls1 = await prisma.class.create({
    data: {
      tutorRequestId: rqCls1.id,
      tutorId: t1Id,
      parentId: p1Id,
      studentId: s1.id,
      hourlyRate: 200000,
      tutorWageRate: 200000,
      remainingSessions: 2,
      status: ClassStatus.TEACHING,
      createdAt: makeDate(2026, 12, 5, 9, 0),
    },
  });

  await prisma.classSchedule.createMany({
    data: [
      { classId: cls1.id, dayOfWeek: 3, slotStart: '19:30', slotEnd: '21:00', isActive: true },
      { classId: cls1.id, dayOfWeek: 7, slotStart: '19:30', slotEnd: '21:00', isActive: true },
    ],
  });

  // Buổi học CLS-01 tháng 12/2026: 3 CONFIRMED, 1 DISPUTED, 1 ATTENDED, 2 SCHEDULED (26/12 & 29/12)
  await prisma.session.createMany({
    data: [
      {
        classId: cls1.id,
        scheduledTime: makeDate(2026, 12, 8, 19, 30),
        actualStart: makeDate(2026, 12, 8, 19, 30),
        actualEnd: makeDate(2026, 12, 8, 21, 0),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Ôn thì hiện tại đơn & hiện tại tiếp diễn, bé làm đúng 90% bài tập.',
        parentRating: 5,
        parentFeedback: 'Cô dạy rất dễ hiểu, bé hứng thú học.',
      },
      {
        classId: cls1.id,
        scheduledTime: makeDate(2026, 12, 12, 19, 30),
        actualStart: makeDate(2026, 12, 12, 19, 30),
        actualEnd: makeDate(2026, 12, 12, 21, 0),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Luyện nghe Unit 6 và phát âm đuôi -s/-es.',
        parentRating: 5,
        parentFeedback: 'Bé phát âm tiến bộ rõ rệt.',
      },
      {
        classId: cls1.id,
        scheduledTime: makeDate(2026, 12, 15, 19, 30),
        actualStart: makeDate(2026, 12, 15, 19, 30),
        actualEnd: makeDate(2026, 12, 15, 21, 0),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Làm đề kiểm tra giữa tháng đạt 9.25 điểm.',
        parentRating: 5,
        parentFeedback: 'Rất hài lòng!',
      },
      {
        classId: cls1.id,
        scheduledTime: makeDate(2026, 12, 19, 19, 30),
        actualStart: makeDate(2026, 12, 19, 19, 55),
        actualEnd: makeDate(2026, 12, 19, 21, 0),
        status: SessionStatus.DISPUTED,
        tutorNotes: 'Dạy bù ngữ pháp Unit 7 và chữa đề cương.',
        disputeReason: 'Hôm đó gia sư đến muộn 25 phút nhưng vẫn kết thúc đúng 21h00, gia đình muốn đối soát lại thời lượng buổi học.',
      },
      {
        classId: cls1.id,
        scheduledTime: makeDate(2026, 12, 22, 19, 30),
        actualStart: makeDate(2026, 12, 22, 19, 30),
        actualEnd: makeDate(2026, 12, 22, 21, 0),
        status: SessionStatus.ATTENDED,
        tutorNotes: 'Ôn từ vựng chủ đề Gia đình & Trường học, giao 2 bài đọc hiểu về nhà.',
      },
    ],
  });

  // 1 buổi hôm nay (26/12/2026 lúc 22:30 -> trong cửa sổ 30 phút để Lê Gia Sư test Điểm danh ngay!)
  await prisma.session.create({
    data: {
      classId: cls1.id,
      scheduledTime: makeDate(2026, 12, 26, 22, 30),
      status: SessionStatus.SCHEDULED,
    },
  });

  // 1 buổi sắp tới 29/12/2026 kèm Đơn gia sư xin nghỉ (TutorLeave PENDING -> Lê Phụ Huynh test duyệt/từ chối!)
  const cls1FutureSession = await prisma.session.create({
    data: {
      classId: cls1.id,
      scheduledTime: makeDate(2026, 12, 29, 19, 30),
      status: SessionStatus.SCHEDULED,
    },
  });
  await prisma.tutorLeave.create({
    data: {
      sessionId: cls1FutureSession.id,
      tutorId: t1Id,
      requestTime: makeDate(2026, 12, 26, 10, 0),
      reason: 'Em có lịch họp chuyên môn ở trường tối Thứ 3, xin phép gia đình dời sang tối Thứ 4 (30/12) cùng khung giờ ạ.',
      status: LeaveStatus.PENDING,
      rescheduleSuggested: makeDate(2026, 12, 30, 19, 30),
      isLateLeave: false,
    },
  });

  // Đánh giá 5 sao của Lê Phụ Huynh cho Lê Gia Sư trên CLS-01
  await prisma.review.create({
    data: {
      classId: cls1.id,
      tutorId: t1Id,
      parentId: p1Id,
      rating: 5,
      comment: 'Cô Lê Gia Sư rất tận tâm, chuẩn bị bài giảng chu đáo. Bé Thúy Dung tự tin nói tiếng Anh hơn hẳn sau 3 tuần học.',
      status: ReviewStatus.VISIBLE,
      isComplaint: false,
      complaintStatus: ComplaintStatus.NONE,
      createdAt: makeDate(2026, 12, 16, 20, 0),
    },
  });

  // --- CLS-02: TEACHING — Lê Phụ Huynh (Minh Khôi) + Lê Gia Sư — Toán Lớp 9 (CÓ YÊU CẦU HỦY LỚP CHỜ GS XÁC NHẬN + ĐƠN HS XIN NGHỈ!) ---
  const rqCls2 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s2.id,
      proposedTutorId: t1Id,
      clientApprovedAt: makeDate(2026, 12, 6, 10, 0),
      subject: 'Toán',
      grade: 'Lớp 9',
      scheduleNotes: 'Thứ 2 (19:30 - 21:00); Thứ 5 (19:30 - 21:00)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 250000,
      depositAmount: 600000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 7, 9, 0),
      trialCompleted: true,
      clientTrialPassed: true,
      tutorOfficialAccepted: true,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      status: RequestStatus.MATCHED,
    },
  });

  const cls2 = await prisma.class.create({
    data: {
      tutorRequestId: rqCls2.id,
      tutorId: t1Id,
      parentId: p1Id,
      studentId: s2.id,
      hourlyRate: 250000,
      tutorWageRate: 250000,
      remainingSessions: 2,
      status: ClassStatus.TEACHING,
      createdAt: makeDate(2026, 12, 10, 9, 0),
    },
  });

  await prisma.classSchedule.createMany({
    data: [
      { classId: cls2.id, dayOfWeek: 2, slotStart: '19:30', slotEnd: '21:00', isActive: true },
      { classId: cls2.id, dayOfWeek: 5, slotStart: '19:30', slotEnd: '21:00', isActive: true },
    ],
  });

  await prisma.session.createMany({
    data: [
      {
        classId: cls2.id,
        scheduledTime: makeDate(2026, 12, 14, 19, 30),
        actualStart: makeDate(2026, 12, 14, 19, 30),
        actualEnd: makeDate(2026, 12, 14, 21, 0),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Hệ thống căn bậc hai và rút gọn biểu thức thi vào 10.',
        parentRating: 5,
        parentFeedback: 'Con làm bài tập nhanh hơn.',
      },
      {
        classId: cls2.id,
        scheduledTime: makeDate(2026, 12, 17, 19, 30),
        actualStart: makeDate(2026, 12, 17, 19, 30),
        actualEnd: makeDate(2026, 12, 17, 21, 0),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Ôn hàm số bậc nhất y = ax + b và đồ thị.',
        parentRating: 4,
        parentFeedback: 'Ổn.',
      },
    ],
  });

  const cls2FutureSession = await prisma.session.create({
    data: {
      classId: cls2.id,
      scheduledTime: makeDate(2026, 12, 28, 19, 30),
      status: SessionStatus.SCHEDULED,
    },
  });
  await prisma.session.create({
    data: {
      classId: cls2.id,
      scheduledTime: makeDate(2026, 12, 31, 19, 30),
      status: SessionStatus.SCHEDULED,
    },
  });

  // Đơn học sinh xin nghỉ (StudentLeave PENDING -> Lê Gia Sư test duyệt/từ chối ở /tutor/leaves!)
  await prisma.studentLeave.create({
    data: {
      sessionId: cls2FutureSession.id,
      studentId: s2.id,
      requestTime: makeDate(2026, 12, 26, 11, 30),
      reason: 'Bé Minh Khôi có lịch ôn thi học kỳ ở trường tối Thứ 2, gia đình xin dời sang tối Thứ 4 (30/12) lúc 18:00 ạ.',
      status: LeaveStatus.PENDING,
      parentApproved: true,
      parentApprovedAt: makeDate(2026, 12, 26, 11, 30),
      rescheduledTo: makeDate(2026, 12, 30, 18, 0),
      isLateLeave: false,
    },
  });

  // Yêu cầu HỦY LỚP đang chờ Lê Gia Sư xác nhận (WarrantyClaim PENDING)
  await prisma.warrantyClaim.create({
    data: {
      classId: cls2.id,
      parentId: p1Id,
      oldTutorId: t1Id,
      reason: '[KẾT THÚC LỚP] Gia đình chuyển lịch học thêm ở trường nên xin ngừng lớp Toán từ tháng sau.',
      notes: JSON.stringify({
        kind: 'CLOSE_CLASS',
        requestedBy: 'PARENT',
        parentNote: null,
        tutorDecision: 'PENDING',
        tutorNote: null,
        tutorRespondedAt: null,
      }),
      status: WarrantyStatus.PENDING,
      createdAt: makeDate(2026, 12, 26, 9, 0),
    },
  });

  // --- CLS-03: TEACHING — P2 (Nguyễn Gia Bảo) + Lê Minh Tuấn (T2) — ĐANG CÓ YÊU CẦU ĐỔI GIA SƯ MỚI (GS ĐÃ ĐỒNG Ý -> Admin test phân xử Đổi GS!) ---
  const rqCls3 = await prisma.tutorRequest.create({
    data: {
      parentId: p2Id,
      studentId: p2Student1.id,
      proposedTutorId: t2Id,
      clientApprovedAt: makeDate(2026, 12, 4, 10, 0),
      subject: 'Toán',
      grade: 'Lớp 8',
      scheduleNotes: 'Thứ 2 (18:00 - 19:30); Thứ 6 (18:00 - 19:30)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 240000,
      depositAmount: 576000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 12, 5, 10, 0),
      trialCompleted: true,
      clientTrialPassed: true,
      tutorOfficialAccepted: true,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Cầu Giấy',
      address: 'Số 102 Xuân Thủy, Cầu Giấy, Hà Nội',
      status: RequestStatus.MATCHED,
    },
  });

  const cls3 = await prisma.class.create({
    data: {
      tutorRequestId: rqCls3.id,
      tutorId: t2Id,
      parentId: p2Id,
      studentId: p2Student1.id,
      hourlyRate: 240000,
      tutorWageRate: 240000,
      remainingSessions: 2,
      status: ClassStatus.TEACHING,
      createdAt: makeDate(2026, 12, 8, 9, 0),
    },
  });
  await prisma.classSchedule.createMany({
    data: [
      { classId: cls3.id, dayOfWeek: 2, slotStart: '18:00', slotEnd: '19:30', isActive: true },
      { classId: cls3.id, dayOfWeek: 6, slotStart: '18:00', slotEnd: '19:30', isActive: true },
    ],
  });
  await prisma.session.createMany({
    data: [
      {
        classId: cls3.id,
        scheduledTime: makeDate(2026, 12, 11, 18, 0),
        actualStart: makeDate(2026, 12, 11, 18, 0),
        actualEnd: makeDate(2026, 12, 11, 19, 30),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Ôn hằng đẳng thức và phân tích đa thức thành nhân tử.',
      },
      {
        classId: cls3.id,
        scheduledTime: makeDate(2026, 12, 14, 18, 0),
        actualStart: makeDate(2026, 12, 14, 18, 0),
        actualEnd: makeDate(2026, 12, 14, 19, 30),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Ôn hình thang cân & đường trung bình.',
      },
      {
        classId: cls3.id,
        scheduledTime: makeDate(2026, 12, 28, 18, 0),
        status: SessionStatus.SCHEDULED,
      },
    ],
  });
  await prisma.warrantyClaim.create({
    data: {
      classId: cls3.id,
      parentId: p2Id,
      oldTutorId: t2Id,
      reason: 'Thầy bận lịch công tác cuối năm không sắp xếp được lịch cố định, gia đình xin đổi gia sư mới cho bé Gia Bảo.',
      notes: JSON.stringify({
        kind: 'REPLACE_TUTOR',
        requestedBy: 'PARENT',
        parentNote: null,
        tutorDecision: 'AGREED',
        tutorNote: 'Tôi đồng ý bàn giao lớp và đối soát đủ 2 buổi đã dạy. Nhờ trung tâm hỗ trợ ghép gia sư mới cho em.',
        tutorRespondedAt: makeDate(2026, 12, 25, 18, 0).toISOString(),
      }),
      status: WarrantyStatus.PENDING,
      createdAt: makeDate(2026, 12, 25, 14, 0),
    },
  });

  // --- CLS-04: CLOSED — Lớp đã kết thúc giữa Lê Phụ Huynh (Thúy Dung) & Lê Minh Tuấn (T2) — Toán Lớp 5 (đã học 4 buổi!) ---
  const rqCls4 = await prisma.tutorRequest.create({
    data: {
      parentId: p1Id,
      studentId: s1.id,
      proposedTutorId: t2Id,
      clientApprovedAt: makeDate(2026, 11, 1, 9, 0),
      subject: 'Toán',
      grade: 'Lớp 5',
      scheduleNotes: 'Thứ 4 (18:00 - 19:30); Chủ Nhật (09:00 - 10:30)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 200000,
      depositAmount: 480000,
      depositPaid: true,
      depositPaidAt: makeDate(2026, 11, 2, 10, 0),
      trialCompleted: true,
      clientTrialPassed: true,
      tutorOfficialAccepted: true,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      province: 'Hà Nội',
      district: 'Quận Thanh Xuân',
      address: 'Số 28 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      status: RequestStatus.MATCHED,
    },
  });

  const cls4 = await prisma.class.create({
    data: {
      tutorRequestId: rqCls4.id,
      tutorId: t2Id,
      parentId: p1Id,
      studentId: s1.id,
      hourlyRate: 200000,
      tutorWageRate: 200000,
      remainingSessions: 0,
      status: ClassStatus.CLOSED,
      cancelReason: 'Hoàn thành khóa ôn thi giữa học kỳ 1 (đạt 9.5 điểm Toán), hai bên thống nhất kết thúc lớp.',
      createdAt: makeDate(2026, 11, 4, 9, 0),
    },
  });
  await prisma.classSchedule.createMany({
    data: [
      { classId: cls4.id, dayOfWeek: 4, slotStart: '18:00', slotEnd: '19:30', isActive: true },
      { classId: cls4.id, dayOfWeek: 8, slotStart: '09:00', slotEnd: '10:30', isActive: true },
    ],
  });
  await prisma.session.createMany({
    data: [
      {
        classId: cls4.id,
        scheduledTime: makeDate(2026, 11, 11, 18, 0),
        actualStart: makeDate(2026, 11, 11, 18, 0),
        actualEnd: makeDate(2026, 11, 11, 19, 30),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Ôn số thập phân và phép cộng trừ số thập phân.',
      },
      {
        classId: cls4.id,
        scheduledTime: makeDate(2026, 11, 15, 9, 0),
        actualStart: makeDate(2026, 11, 15, 9, 0),
        actualEnd: makeDate(2026, 11, 15, 10, 30),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Luyện toán có lời văn dạng tổng - tỉ, hiệu - tỉ.',
      },
      {
        classId: cls4.id,
        scheduledTime: makeDate(2026, 11, 18, 18, 0),
        actualStart: makeDate(2026, 11, 18, 18, 0),
        actualEnd: makeDate(2026, 11, 18, 19, 30),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Chữa 2 bộ đề thi giữa kỳ 1.',
      },
      {
        classId: cls4.id,
        scheduledTime: makeDate(2026, 11, 22, 9, 0),
        actualStart: makeDate(2026, 11, 22, 9, 0),
        actualEnd: makeDate(2026, 11, 22, 10, 30),
        status: SessionStatus.CONFIRMED,
        tutorNotes: 'Tổng kết khóa ôn thi giữa kỳ, bé nắm vững 100% dạng bài.',
      },
    ],
  });

  // 1 đánh giá 4 sao khác cho Lê Gia Sư từ P2 (để trang Đánh giá từ phụ huynh đẹp và có bộ lọc sao!)
  await prisma.review.create({
    data: {
      classId: cls2.id,
      tutorId: t1Id,
      parentId: p1Id,
      rating: 4,
      comment: 'Cô giảng bài kỹ, gửi bài tập về nhà đều đặn. Nếu tăng thêm ví dụ thực tế thì càng tuyệt vời.',
      status: ReviewStatus.VISIBLE,
      adminResponse: 'Cảm ơn chị Lê Phụ Huynh đã phản hồi, trung tâm đã trao đổi thêm cùng gia sư để nâng cao chất lượng bài giảng.',
      isComplaint: false,
      complaintStatus: ComplaintStatus.NONE,
      createdAt: makeDate(2026, 12, 18, 21, 0),
    },
  });

  // =========================================================================
  // 7. SEED TÀI CHÍNH: PHIẾU HOÀN CỌC (4 TRẠNG THÁI), GIAO DỊCH, KARMA LOG, AUDIT LOG, THÔNG BÁO
  // =========================================================================
  console.log('6. Seed Phiếu hoàn cọc, Giao dịch ví, KarmaLog, Thông báo & Nhật ký hệ thống...');

  // 3 Phiếu hoàn cọc cho Lê Gia Sư (PENDING_TRANSFER, TRANSFERRED, COMPLETED) + 1 DISPUTED cho T2
  await prisma.refundSlip.createMany({
    data: [
      {
        tutorId: t1Id,
        tutorRequestId: rq8.id,
        amount: 400000,
        reasonType: 'REDUCE_SESSIONS',
        reasonNote: 'Hoàn chênh lệch tiền cọc do phụ huynh giảm từ 3 buổi/tuần xuống 2 buổi/tuần sau dạy thử.',
        status: RefundStatus.PENDING_TRANSFER,
        bankName: 'MB Bank (Quân Đội)',
        accountHolder: 'LE GIA SU',
        accountNumber: '0338766456999',
        createdAt: makeDate(2026, 12, 25, 16, 0),
      },
      {
        tutorId: t1Id,
        tutorRequestId: rq9.id,
        amount: 500000,
        reasonType: 'TRIAL_FAIL_NO_FAULT',
        reasonNote: 'Hoàn 100% cọc dạy thử không do lỗi gia sư (phụ huynh đổi kế hoạch học).',
        status: RefundStatus.TRANSFERRED,
        bankName: 'MB Bank (Quân Đội)',
        accountHolder: 'LE GIA SU',
        accountNumber: '0338766456999',
        transferTxCode: 'FT263608899123',
        transferredAt: makeDate(2026, 12, 26, 9, 30),
        autoCompleteDeadline: makeDate(2026, 12, 29, 9, 30),
        createdAt: makeDate(2026, 12, 24, 10, 0),
      },
      {
        tutorId: t1Id,
        classId: cls1.id,
        amount: 300000,
        reasonType: 'ADMIN_MANUAL',
        reasonNote: 'Hoàn cọc điều chỉnh đợt khuyến mãi tháng 11/2026.',
        status: RefundStatus.COMPLETED,
        bankName: 'MB Bank (Quân Đội)',
        accountHolder: 'LE GIA SU',
        accountNumber: '0338766456999',
        transferTxCode: 'FT263305544221',
        transferredAt: makeDate(2026, 12, 1, 14, 0),
        confirmedAt: makeDate(2026, 12, 1, 17, 15),
        createdAt: makeDate(2026, 11, 30, 11, 0),
      },
      {
        tutorId: t2Id,
        tutorRequestId: rq11.id,
        amount: 520000,
        reasonType: 'TRIAL_FAIL_NO_FAULT',
        reasonNote: 'Hoàn cọc dạy thử lớp Hóa 10 không do lỗi gia sư.',
        status: RefundStatus.DISPUTED,
        bankName: 'Vietcombank',
        accountHolder: 'LE MINH TUAN',
        accountNumber: '0011004567890',
        transferTxCode: 'FT263587711220',
        transferredAt: makeDate(2026, 12, 24, 16, 0),
        disputedAt: makeDate(2026, 12, 25, 11, 0),
        disputeNote: 'Đã qua 24h nhưng tài khoản Vietcombank của tôi chưa nhận được tiền, nhờ Admin đối soát lại sao kê giúp.',
        createdAt: makeDate(2026, 12, 24, 12, 0),
      },
    ],
  });

  // Giao dịch ví (Transactions)
  await prisma.transaction.createMany({
    data: [
      {
        tutorId: t1Id,
        parentId: p1Id,
        classId: cls1.id,
        type: TransactionType.DEPOSIT_HELD,
        amount: 480000,
        status: TransactionStatus.SUCCESSFUL,
        reference: 'COC LOP TIENG ANH 5 - THUY DUNG',
        createdAt: makeDate(2026, 12, 2, 9, 0),
      },
      {
        tutorId: t1Id,
        parentId: p1Id,
        classId: cls1.id,
        type: TransactionType.FEE_CONFIRMED,
        amount: 480000,
        status: TransactionStatus.SUCCESSFUL,
        reference: 'CHOT PHI KET NOI LOP TIENG ANH 5',
        createdAt: makeDate(2026, 12, 5, 9, 0),
      },
      {
        tutorId: t1Id,
        parentId: p1Id,
        classId: cls2.id,
        type: TransactionType.DEPOSIT_HELD,
        amount: 600000,
        status: TransactionStatus.SUCCESSFUL,
        reference: 'COC LOP TOAN 9 - MINH KHOI',
        createdAt: makeDate(2026, 12, 7, 9, 0),
      },
      {
        tutorId: t1Id,
        parentId: p1Id,
        classId: cls1.id,
        type: TransactionType.DEPOSIT_REFUNDED,
        amount: 300000,
        status: TransactionStatus.SUCCESSFUL,
        reference: 'FT263305544221',
        createdAt: makeDate(2026, 12, 1, 14, 0),
      },
      {
        tutorId: t1Id,
        type: TransactionType.DEPOSIT_HELD,
        amount: 500000,
        status: TransactionStatus.SUCCESSFUL,
        reference: 'COC DAY THU TIENG ANH 9 - MINH KHOI',
        createdAt: makeDate(2026, 12, 22, 11, 0),
      },
      {
        tutorId: t2Id,
        parentId: p2Id,
        classId: cls3.id,
        type: TransactionType.DEPOSIT_HELD,
        amount: 576000,
        status: TransactionStatus.SUCCESSFUL,
        reference: 'COC LOP TOAN 8 - GIA BAO',
        createdAt: makeDate(2026, 12, 5, 10, 0),
      },
    ],
  });

  // Lịch sử Karma cho Lê Gia Sư
  await prisma.karmaLog.createMany({
    data: [
      {
        tutorId: t1Id,
        delta: 2,
        reason: 'Nhận đánh giá 5 sao từ phụ huynh Lê Phụ Huynh (Tiếng Anh Lớp 5)',
        refType: 'REVIEW',
        refId: cls1.id,
        createdAt: makeDate(2026, 12, 16, 20, 5),
      },
      {
        tutorId: t1Id,
        delta: 3,
        reason: 'Dạy thử đạt và được phụ huynh đánh giá cao (Tiếng Anh Lớp 8)',
        refType: 'TRIAL',
        refId: rq10.id,
        createdAt: makeDate(2026, 12, 24, 20, 0),
      },
    ],
  });

  // Thông báo (Notifications) cho 3 cổng với deepLink sạch
  await prisma.notification.createMany({
    data: [
      {
        userId: p1Id,
        type: NotificationType.CLASS_UPDATE,
        title: 'Admin đã đề xuất gia sư môn Toán (Lớp 9)',
        content: 'Hồ sơ GS. Lê Gia Sư đã sẵn sàng để bạn xem và duyệt dạy thử cho bé Lê Minh Khôi.',
        deepLink: `/client/requests/${rq6.id}`,
      },
      {
        userId: p1Id,
        type: NotificationType.SESSION_CONFIRM_REQUEST,
        title: 'Có buổi học Tiếng Anh chờ bạn xác nhận',
        content: 'GS. Lê Gia Sư đã hoàn tất điểm danh buổi 22/12/2026 của bé Phan Thị Thúy Dung.',
        deepLink: '/client/attendance',
      },
      {
        userId: p1Id,
        type: NotificationType.LEAVE_APPROVAL,
        title: 'Gia sư xin dời lịch buổi 29/12/2026',
        content: 'GS. Lê Gia Sư xin dời buổi Tiếng Anh sang tối 30/12 lúc 19:30.',
        deepLink: '/client/leaves',
      },
      {
        userId: t1Id,
        type: NotificationType.CLASS_UPDATE,
        title: 'Phụ huynh yêu cầu hủy lớp Toán (Lớp 9)',
        content: 'Lê Phụ Huynh đã gửi yêu cầu kết thúc lớp Toán 9 (HS: Lê Minh Khôi). Vui lòng xác nhận đối soát.',
        deepLink: `/tutor/classes/${cls2.id}`,
      },
      {
        userId: t1Id,
        type: NotificationType.WALLET_UPDATE,
        title: 'Trung tâm đã chuyển khoản hoàn cọc 500.000 đ',
        content: 'Mã GD FT263608899123. Vui lòng kiểm tra tài khoản và bấm xác nhận đã nhận tiền.',
        deepLink: '/tutor/refund-slips',
      },
      {
        userId: t1Id,
        type: NotificationType.CLASS_UPDATE,
        title: 'Phụ huynh đã đánh giá ĐẠT dạy thử Tiếng Anh 8',
        content: 'Mời bạn xác nhận lịch học chính thức để kích hoạt lớp Tiếng Anh 8 (HS: Nguyễn Gia Bảo).',
        deepLink: '/tutor/trials',
      },
      {
        userId: adminId,
        type: NotificationType.DISPUTE_ALERT,
        title: 'Có khiếu nại ca dạy cần phân xử',
        content: 'Lê Phụ Huynh gửi khiếu nại buổi học 19/12 lớp Tiếng Anh 5 (GS: Lê Gia Sư).',
        deepLink: '/admin?tab=disputes&sub=disputes',
      },
    ],
  });

  // Nhật ký hệ thống (AuditLogs) cho Admin
  await prisma.auditLog.createMany({
    data: [
      {
        userId: adminId,
        action: 'APPROVE_TUTOR_KYC',
        entityType: 'Tutor',
        entityId: t1Id,
        oldValue: { approvalStatus: 'PENDING_REVIEW' },
        newValue: { approvalStatus: 'APPROVED' },
        ipAddress: '127.0.0.1',
        createdAt: makeDate(2026, 12, 10, 10, 0),
      },
      {
        userId: adminId,
        action: 'PUBLISH_REQUEST',
        entityType: 'TutorRequest',
        entityId: rq3.id,
        oldValue: { status: 'NEW' },
        newValue: { status: 'PUBLISHED' },
        ipAddress: '127.0.0.1',
        createdAt: makeDate(2026, 12, 24, 9, 0),
      },
      {
        userId: adminId,
        action: 'CONFIRM_DEPOSIT',
        entityType: 'TutorRequest',
        entityId: rq9.id,
        oldValue: { depositPaid: false },
        newValue: { depositPaid: true, depositAmount: 500000 },
        ipAddress: '127.0.0.1',
        createdAt: makeDate(2026, 12, 22, 11, 0),
      },
      {
        userId: adminId,
        action: 'TRANSFER_REFUND_SLIP',
        entityType: 'RefundSlip',
        entityId: t1Id,
        oldValue: { status: 'PENDING_TRANSFER' },
        newValue: { status: 'TRANSFERRED', transferTxCode: 'FT263608899123', amount: 500000 },
        ipAddress: '127.0.0.1',
        createdAt: makeDate(2026, 12, 26, 9, 30),
      },
    ],
  });

  console.log('\n=== SEED DỮ LIỆU TOÀN DIỆN THÀNH CÔNG ===');
  console.log(`- Admin:        ${ADMIN_PHONE} (giữ nguyên mật khẩu)`);
  console.log(`- Phụ huynh:    ${MAIN_PARENT_PHONE} - Lê Phụ Huynh (giữ nguyên mật khẩu)`);
  console.log(`- Gia sư:       ${MAIN_TUTOR_PHONE} - Lê Gia Sư (giữ nguyên mật khẩu)`);
  console.log('- Phụ trợ (mk admin123): PH 0911111111 | GS 0922222222, 0944444444, 0966666666, 0955555555');
}

main()
  .catch((e) => {
    console.error('LỖI SEED:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
