import {
  PrismaClient,
  UserRole,
  RequestStatus,
  ClassStatus,
  TutorType,
  TransactionType,
  TransactionStatus,
  RefundStatus,
  LeaveStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

function sha256(val: string) {
  return crypto.createHash('sha256').update(val).digest('hex');
}

function daysFromNow(days: number, hour = 19, minute = 30) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  console.log('--- ĐANG NẠP DỮ LIỆU DEMO ĐẦY ĐỦ CHO CẢ 3 CỔNG (CLIENT / TUTOR / ADMIN) ---');

  // 1. Dọn sạch dữ liệu cũ theo đúng thứ tự khóa ngoại
  await prisma.karmaLog.deleteMany();
  await prisma.trialAssignment.deleteMany();
  await prisma.warrantyClaim.deleteMany();
  await prisma.refundSlip.deleteMany();
  await prisma.review.deleteMany();
  await prisma.disputeEvidence.deleteMany();
  await prisma.studentLeave.deleteMany();
  await prisma.tutorLeave.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.session.deleteMany();
  await prisma.classSchedule.deleteMany();
  await prisma.classApplication.deleteMany();
  await prisma.class.deleteMany();
  await prisma.tutorRequest.deleteMany();
  await prisma.tutorBankAccount.deleteMany();
  await prisma.tutorSchedule.deleteMany();
  await prisma.tutorSubject.deleteMany();
  await prisma.student.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.tutor.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('admin123', 10);

  // 2. Tài khoản Admin CRM
  const adminUser = await prisma.user.create({
    data: {
      phone: '0123456789',
      email: 'admin@trungtamgiasu.com',
      fullName: 'Trần Văn Quyết (Admin CRM)',
      passwordHash,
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

  // 3. Tài khoản Phụ huynh 1 (Tài khoản test chính)
  const parent1User = await prisma.user.create({
    data: {
      phone: '0911111111',
      email: 'minhanh.ph@gmail.com',
      fullName: 'Nguyễn Thị Minh Anh',
      passwordHash,
      role: UserRole.PARENT,
      isActive: true,
      parentProfile: {
        create: {
          fullName: 'Nguyễn Thị Minh Anh',
          address: 'Tòa R2 Chung cư 173 Xuân Thủy',
          district: 'Cầu Giấy',
          province: 'Hà Nội',
          occupation: 'Nhân viên Ngân hàng',
          contactTimePref: 'EVENING',
          preferredContactMethod: 'ZALO',
          familyNotes: 'Chung cư có bảo vệ gửi xe dưới hầm, ưu tiên gia sư đến đúng giờ.',
        },
      },
    },
    include: { parentProfile: true },
  });
  const parent1Id = parent1User.parentProfile!.id;

  // Tài khoản Phụ huynh 2
  const parent2User = await prisma.user.create({
    data: {
      phone: '0933333333',
      email: 'hoanglan.ph@gmail.com',
      fullName: 'Trần Hoàng Lan',
      passwordHash,
      role: UserRole.PARENT,
      isActive: true,
      parentProfile: {
        create: {
          fullName: 'Trần Hoàng Lan',
          address: 'Số 28 Ngõ 16 Thái Hà',
          district: 'Đống Đa',
          province: 'Hà Nội',
          occupation: 'Kế toán trưởng',
          contactTimePref: 'ANYTIME',
          preferredContactMethod: 'CALL',
        },
      },
    },
    include: { parentProfile: true },
  });
  const parent2Id = parent2User.parentProfile!.id;

  // 4. Hồ sơ các con của Phụ huynh 1 & 2
  const stuBao = await prisma.student.create({
    data: {
      parentId: parent1Id,
      fullName: 'Nguyễn Gia Bảo',
      gender: 'MALE',
      dateOfBirth: new Date(2013, 4, 15),
      school: 'THCS Cầu Giấy',
      grade: 'Lớp 8',
      subjectsNeeded: 'Toán, Tiếng Anh',
      learningStyle: 'Kết nối tri thức với cuộc sống',
      academicLevel: 'GOOD',
      targetGoal: 'Nâng điểm Toán Hình lên 8.5+ và chuẩn bị ôn vào 10',
      personalityTraits: 'Tiếp thu nhanh, Cần kỷ luật, nghiêm khắc',
      notes: 'Con hơi ẩu phần trình bày bài hình học, cần gia sư rèn kỹ bước chứng minh.',
    },
  });

  const stuChau = await prisma.student.create({
    data: {
      parentId: parent1Id,
      fullName: 'Nguyễn Minh Châu',
      gender: 'FEMALE',
      dateOfBirth: new Date(2016, 8, 20),
      school: 'Tiểu học Dịch Vọng A',
      grade: 'Lớp 5',
      subjectsNeeded: 'Tiếng Anh, Toán',
      learningStyle: 'Cánh diều',
      academicLevel: 'AVERAGE',
      targetGoal: 'Lấy lại kiến thức căn bản trước kỳ thi chuyển cấp',
      personalityTraits: 'Nhút nhát, ngại hỏi, Cần kiên nhẫn & động viên',
      notes: 'Con thích học qua ví dụ trực quan, không hợp quát mắng.',
    },
  });

  const stuNam = await prisma.student.create({
    data: {
      parentId: parent1Id,
      fullName: 'Nguyễn Hoàng Nam',
      gender: 'MALE',
      dateOfBirth: new Date(2011, 1, 10),
      school: 'THPT Yên Hòa',
      grade: 'Lớp 10',
      subjectsNeeded: 'Vật Lý, Hóa Học',
      learningStyle: 'Kết nối tri thức với cuộc sống',
      academicLevel: 'EXCELLENT',
      targetGoal: 'Ôn thi chuyển cấp / vào 10',
      personalityTraits: 'Tự giác, chăm chỉ, Tiếp thu nhanh',
    },
  });

  const stuNgoc = await prisma.student.create({
    data: {
      parentId: parent2Id,
      fullName: 'Trần Bảo Ngọc',
      gender: 'FEMALE',
      dateOfBirth: new Date(2012, 6, 5),
      school: 'THCS Thái Thịnh',
      grade: 'Lớp 9',
      subjectsNeeded: 'Tiếng Anh',
      learningStyle: 'Kết nối tri thức với cuộc sống',
      academicLevel: 'GOOD',
      targetGoal: 'Ôn thi vào lớp 10 đạt từ 8.5 điểm trở lên',
    },
  });

  // 5. Tạo 4 Gia sư (3 APPROVED + 1 PENDING_REVIEW)
  const tutor1User = await prisma.user.create({
    data: {
      phone: '0922222222',
      email: 'minhtuan.gs@gmail.com',
      fullName: 'Lê Minh Tuấn',
      passwordHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Lê Minh Tuấn',
          gender: 'MALE',
          dateOfBirth: new Date(2002, 2, 12),
          identityNumber: '001202001122',
          identityNumberHash: sha256('001202001122'),
          occupation: 'Sinh viên năm 4 ĐH Bách Khoa Hà Nội',
          qualification: 'Kỹ sư Tài năng Toán - Tin (IELTS 7.0)',
          tutorType: TutorType.STUDENT,
          status: 'ACTIVE',
          approvalStatus: 'APPROVED',
          ratingAvg: 4.9,
          karmaScore: 100,
          tutorSubjects: {
            create: [
              { subject: 'Toán', grade: 'Lớp 8', isVerified: true },
              { subject: 'Toán', grade: 'Lớp 9', isVerified: true },
              { subject: 'Vật Lý', grade: 'Lớp 10', isVerified: true },
              { subject: 'Hóa Học', grade: 'Lớp 10', isVerified: true },
            ],
          },
          tutorSchedules: {
            create: [
              { dayOfWeek: 2, slotStart: '18:30', slotEnd: '21:30', isActive: true },
              { dayOfWeek: 3, slotStart: '18:30', slotEnd: '21:30', isActive: true },
              { dayOfWeek: 5, slotStart: '18:30', slotEnd: '21:30', isActive: true },
              { dayOfWeek: 6, slotStart: '18:30', slotEnd: '21:30', isActive: true },
            ],
          },
          tutorBankAccounts: {
            create: {
              bankName: 'MB Bank',
              accountHolder: 'LE MINH TUAN',
              accountNumberEncrypted: '092222222299',
              isDefault: true,
            },
          },
        },
      },
    },
    include: { tutorProfile: true },
  });
  const tutor1Id = tutor1User.tutorProfile!.id;

  const tutor2User = await prisma.user.create({
    data: {
      phone: '0944444444',
      email: 'thuha.gs@gmail.com',
      fullName: 'Phạm Thu Hà',
      passwordHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Phạm Thu Hà',
          gender: 'FEMALE',
          dateOfBirth: new Date(1997, 9, 8),
          identityNumber: '001197004455',
          identityNumberHash: sha256('001197004455'),
          occupation: 'Giáo viên Tiếng Anh Tiểu học & THCS',
          qualification: 'Cử nhân Sư phạm Tiếng Anh - ĐH Sư Phạm Hà Nội (IELTS 7.5)',
          tutorType: TutorType.TEACHER,
          status: 'ACTIVE',
          approvalStatus: 'APPROVED',
          ratingAvg: 4.95,
          karmaScore: 100,
          tutorSubjects: {
            create: [
              { subject: 'Tiếng Anh', grade: 'Lớp 5', isVerified: true },
              { subject: 'Tiếng Anh', grade: 'Lớp 8', isVerified: true },
              { subject: 'Tiếng Anh', grade: 'Lớp 9', isVerified: true },
            ],
          },
          tutorSchedules: {
            create: [
              { dayOfWeek: 2, slotStart: '18:30', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 4, slotStart: '18:30', slotEnd: '21:00', isActive: true },
              { dayOfWeek: 7, slotStart: '08:30', slotEnd: '11:30', isActive: true },
            ],
          },
          tutorBankAccounts: {
            create: {
              bankName: 'Vietcombank',
              accountHolder: 'PHAM THU HA',
              accountNumberEncrypted: '1029384756',
              isDefault: true,
            },
          },
        },
      },
    },
    include: { tutorProfile: true },
  });
  const tutor2Id = tutor2User.tutorProfile!.id;

  const tutor3User = await prisma.user.create({
    data: {
      phone: '0955555555',
      email: 'quochuy.gs@gmail.com',
      fullName: 'Trần Quốc Huy',
      passwordHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Trần Quốc Huy',
          gender: 'MALE',
          dateOfBirth: new Date(2001, 5, 19),
          identityNumber: '001201007788',
          identityNumberHash: sha256('001201007788'),
          occupation: 'Sinh viên năm 3 ĐH Khoa học Tự nhiên - ĐHQGHN',
          qualification: 'Chuyên Toán - Giải Nhì HSG Thành phố',
          tutorType: TutorType.STUDENT,
          status: 'ACTIVE',
          approvalStatus: 'APPROVED',
          ratingAvg: 4.8,
          karmaScore: 100,
          tutorSubjects: {
            create: [
              { subject: 'Toán', grade: 'Lớp 5', isVerified: true },
              { subject: 'Toán', grade: 'Lớp 8', isVerified: true },
            ],
          },
          tutorBankAccounts: {
            create: {
              bankName: 'Techcombank',
              accountHolder: 'TRAN QUOC HUY',
              accountNumberEncrypted: '190345678901',
              isDefault: true,
            },
          },
        },
      },
    },
    include: { tutorProfile: true },
  });
  const tutor3Id = tutor3User.tutorProfile!.id;

  await prisma.user.create({
    data: {
      phone: '0966666666',
      email: 'ngocmai.gs@gmail.com',
      fullName: 'Vũ Ngọc Mai',
      passwordHash,
      role: UserRole.TUTOR,
      isActive: true,
      tutorProfile: {
        create: {
          fullName: 'Vũ Ngọc Mai',
          gender: 'FEMALE',
          dateOfBirth: new Date(2003, 10, 2),
          identityNumber: '001203009900',
          identityNumberHash: sha256('001203009900'),
          occupation: 'Sinh viên năm 3 ĐH Ngoại Thương',
          qualification: 'Cử nhân Kinh tế đối ngoại (TOEIC 920)',
          tutorType: TutorType.STUDENT,
          status: 'PENDING_REVIEW',
          approvalStatus: 'PENDING_REVIEW',
          ratingAvg: 5.0,
          tutorSubjects: {
            create: [
              { subject: 'Tiếng Anh', grade: 'Lớp 9', isVerified: false },
              { subject: 'Ngữ Văn', grade: 'Lớp 5', isVerified: false },
            ],
          },
        },
      },
    },
  });

  // 6. Yêu cầu #1: Đã thành Lớp học chính thức (MATCHED + Class TEACHING + Sessions + Review + RefundSlip)
  const reqMatched = await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuBao.id,
      proposedTutorId: tutor1Id,
      clientApprovedAt: daysFromNow(-20, 10, 0),
      subject: 'Toán',
      grade: 'Lớp 8',
      scheduleNotes: 'Ca rảnh: Tối Thứ 3; Tối Thứ 6; Sáng Chủ Nhật',
      sessionsPerWeek: 3,
      budgetPerSession: 200000,
      depositAmount: 750000, // 3 * 250k
      depositPaid: true,
      depositPaidAt: daysFromNow(-19, 14, 0),
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      address: 'Tòa R2 Chung cư 173 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'STUDENT',
      requirements: 'Rèn kỹ phần Toán Hình chứng minh và tam giác đồng dạng.',
      trialScheduleClient: 'Tối Thứ 3 (19:30 - 21:00)',
      trialScheduleTutor: 'Đồng ý',
      trialDate: daysFromNow(-17, 19, 30),
      trialCompleted: true,
      trialCompletedAt: daysFromNow(-17, 21, 0),
      tutorTrialNotes: 'Em Bảo tiếp thu nhanh nhưng hơi vội khi làm hình. Đề xuất rèn thêm bài tập về nhà mỗi buổi.',
      clientTrialPassed: true,
      clientTrialFeedback: 'Gia sư giảng dễ hiểu, con rất hợp tác. Gia đình chốt 2 buổi/tuần.',
      finalSessionsPerWeek: 2,
      status: RequestStatus.MATCHED,
    },
  });

  // Giao dịch cọc + phí trung tâm + phiếu hoàn chênh lệch giảm từ 3 -> 2 buổi
  await prisma.transaction.createMany({
    data: [
      {
        tutorId: tutor1Id,
        type: TransactionType.DEPOSIT_HELD,
        amount: 750000,
        status: TransactionStatus.SUCCESSFUL,
        reference: `Gia sư nộp cọc cam kết nhận yêu cầu ${reqMatched.id}`,
      },
    ],
  });

  const officialClass = await prisma.class.create({
    data: {
      tutorRequestId: reqMatched.id,
      tutorId: tutor1Id,
      parentId: parent1Id,
      studentId: stuBao.id,
      hourlyRate: 200000,
      tutorWageRate: 200000,
      remainingSessions: 5,
      status: ClassStatus.TEACHING,
      classSchedules: {
        create: [
          { dayOfWeek: 3, slotStart: '19:30', slotEnd: '21:00', isActive: true },
          { dayOfWeek: 6, slotStart: '19:30', slotEnd: '21:00', isActive: true },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      tutorId: tutor1Id,
      classId: officialClass.id,
      type: TransactionType.FEE_CONFIRMED,
      amount: 500000,
      status: TransactionStatus.SUCCESSFUL,
      reference: `Dạy thử đạt: Chốt 2 buổi/tuần cho lớp ${officialClass.id}`,
    },
  });

  await prisma.refundSlip.create({
    data: {
      tutorId: tutor1Id,
      tutorRequestId: reqMatched.id,
      classId: officialClass.id,
      amount: 250000,
      reasonType: 'REDUCE_SESSIONS',
      reasonNote: 'Phụ huynh chốt giảm từ 3 buổi xuống 2 buổi/tuần sau dạy thử đạt (Hoàn 250.000đ)',
      status: RefundStatus.TRANSFERRED,
      bankName: 'MB Bank',
      accountHolder: 'LE MINH TUAN',
      accountNumber: '092222222299',
      transferTxCode: 'FT261112008899',
      transferredAt: daysFromNow(-1, 15, 0),
      autoCompleteDeadline: daysFromNow(2, 15, 0),
    },
  });

  // 5 buổi học của lớp Toán Lớp 8 (2 CONFIRMED, 1 ATTENDED chờ PH duyệt, 2 SCHEDULED)
  await prisma.session.create({
    data: {
      classId: officialClass.id,
      scheduledTime: daysFromNow(-10, 19, 30),
      actualStart: daysFromNow(-10, 19, 30),
      actualEnd: daysFromNow(-10, 21, 0),
      status: 'CONFIRMED',
      tutorNotes: 'Buổi 1: Ôn tập định lý Ta-lét và hệ quả. Con làm tốt 4/5 bài cơ bản.',
      parentRating: 5,
      parentFeedback: 'Gia sư đúng giờ, giảng bài chi tiết.',
    },
  });

  await prisma.session.create({
    data: {
      classId: officialClass.id,
      scheduledTime: daysFromNow(-7, 19, 30),
      actualStart: daysFromNow(-7, 19, 30),
      actualEnd: daysFromNow(-7, 21, 0),
      status: 'CONFIRMED',
      tutorNotes: 'Buổi 2: Luyện tập tam giác đồng dạng (c.c.c, c.g.c). Giao 6 bài về nhà.',
      parentRating: 5,
      parentFeedback: 'Con đã nắm được cách kẻ đường phụ.',
    },
  });

  await prisma.session.create({
    data: {
      classId: officialClass.id,
      scheduledTime: daysFromNow(-2, 19, 30),
      actualStart: daysFromNow(-2, 19, 30),
      actualEnd: daysFromNow(-2, 21, 5),
      status: 'ATTENDED',
      tutorNotes: 'Buổi 3: Chữa bài tập về nhà & làm đề kiểm tra 45 phút giữa kỳ (đạt 8.5/10).',
    },
  });

  const upcomingSess1 = await prisma.session.create({
    data: {
      classId: officialClass.id,
      scheduledTime: daysFromNow(2, 19, 30),
      status: 'SCHEDULED',
    },
  });

  await prisma.session.create({
    data: {
      classId: officialClass.id,
      scheduledTime: daysFromNow(5, 19, 30),
      status: 'SCHEDULED',
    },
  });

  // 1 Đơn xin nghỉ dạy của gia sư chờ Phụ huynh duyệt
  await prisma.tutorLeave.create({
    data: {
      sessionId: upcomingSess1.id,
      tutorId: tutor1Id,
      requestTime: new Date(),
      reason: 'Trùng lịch thi giữa kỳ tại ĐH Bách Khoa vào tối hôm đó',
      rescheduleSuggested: daysFromNow(3, 19, 30),
      status: LeaveStatus.PENDING,
      isLateLeave: false,
    },
  });

  // 1 Đánh giá tổng thể lớp từ Phụ huynh
  await prisma.review.create({
    data: {
      classId: officialClass.id,
      tutorId: tutor1Id,
      parentId: parent1Id,
      rating: 5,
      comment: 'Gia sư Minh Tuấn dạy nhiệt tình, con tự tin hơn hẳn môn Hình học.',
      status: 'VISIBLE',
      adminResponse: 'Cảm ơn chị Minh Anh đã tin tưởng đồng hành cùng trung tâm!',
      isComplaint: false,
      complaintStatus: 'NONE',
    },
  });

  // 6b. Lớp học chính thức #2 cho Bé Nguyễn Gia Bảo (Tiếng Anh - Cô Phạm Thu Hà -> để 1 bé có 2 gia sư)
  const reqBaoAnh = await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuBao.id,
      proposedTutorId: tutor2Id,
      clientApprovedAt: daysFromNow(-14),
      subject: 'Tiếng Anh',
      grade: 'Lớp 8',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Thứ 4 (17:00 - 18:30); Chủ Nhật (09:00 - 10:30)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 250000,
      depositAmount: 500000,
      depositPaid: true,
      depositPaidAt: daysFromNow(-13),
      tutorGenderPref: 'FEMALE',
      learningMode: 'OFFLINE',
      address: 'Tòa N04 Hoàng Đạo Thúy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'TEACHER',
      trialDate: daysFromNow(-11, 17, 0),
      trialCompleted: true,
      trialCompletedAt: daysFromNow(-11, 18, 30),
      clientTrialPassed: true,
      status: RequestStatus.MATCHED,
    },
  });

  const classBaoAnh = await prisma.class.create({
    data: {
      tutorRequestId: reqBaoAnh.id,
      tutorId: tutor2Id,
      parentId: parent1Id,
      studentId: stuBao.id,
      hourlyRate: 250000,
      tutorWageRate: 250000,
      remainingSessions: 12,
      status: ClassStatus.TEACHING,
      classSchedules: {
        create: [
          { dayOfWeek: 4, slotStart: '17:00', slotEnd: '18:30', isActive: true },
          { dayOfWeek: 0, slotStart: '09:00', slotEnd: '10:30', isActive: true },
        ],
      },
    },
  });

  await prisma.session.createMany({
    data: [
      {
        classId: classBaoAnh.id,
        scheduledTime: daysFromNow(-9, 17, 0),
        actualStart: daysFromNow(-9, 17, 0),
        actualEnd: daysFromNow(-9, 18, 30),
        status: 'CONFIRMED',
        tutorNotes: 'Buổi 1: Ôn tập ngữ pháp thì Hiện tại hoàn thành & Luyện nghe Unit 4.',
        parentRating: 5,
        parentFeedback: 'Cô Hà phát âm chuẩn, con rất thích học.',
      },
      {
        classId: classBaoAnh.id,
        scheduledTime: daysFromNow(-5, 9, 0),
        actualStart: daysFromNow(-5, 9, 0),
        actualEnd: daysFromNow(-5, 10, 30),
        status: 'CONFIRMED',
        tutorNotes: 'Buổi 2: Luyện đọc hiểu và viết đoạn văn ngắn chủ đề Community Service.',
        parentRating: 5,
      },
      {
        classId: classBaoAnh.id,
        scheduledTime: daysFromNow(-1, 17, 0),
        actualStart: daysFromNow(-1, 17, 0),
        actualEnd: daysFromNow(-1, 18, 30),
        status: 'ATTENDED',
        tutorNotes: 'Buổi 3: Kiểm tra từ vựng Unit 4-5, con nhớ 90% từ mới.',
      },
      {
        classId: classBaoAnh.id,
        scheduledTime: daysFromNow(3, 9, 0),
        status: 'SCHEDULED',
      },
      {
        classId: classBaoAnh.id,
        scheduledTime: daysFromNow(6, 17, 0),
        status: 'SCHEDULED',
      },
    ],
  });

  // 6c. Lớp học chính thức #3 cho Bé Nguyễn Minh Châu (Toán 5 - Thầy Trần Quốc Huy -> để có Tab cho 2 đứa con)
  const reqChauToan = await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuChau.id,
      proposedTutorId: tutor3Id,
      clientApprovedAt: daysFromNow(-12),
      subject: 'Toán',
      grade: 'Lớp 5',
      scheduleNotes: 'Thời lượng: 90 phút/buổi | Thứ 2 (19:00 - 20:30); Thứ 5 (19:00 - 20:30)',
      sessionsPerWeek: 2,
      finalSessionsPerWeek: 2,
      budgetPerSession: 180000,
      depositAmount: 500000,
      depositPaid: true,
      depositPaidAt: daysFromNow(-11),
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      address: 'Tòa N04 Hoàng Đạo Thúy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'STUDENT',
      trialDate: daysFromNow(-10, 19, 0),
      trialCompleted: true,
      trialCompletedAt: daysFromNow(-10, 20, 30),
      clientTrialPassed: true,
      status: RequestStatus.MATCHED,
    },
  });

  const classChauToan = await prisma.class.create({
    data: {
      tutorRequestId: reqChauToan.id,
      tutorId: tutor3Id,
      parentId: parent1Id,
      studentId: stuChau.id,
      hourlyRate: 180000,
      tutorWageRate: 180000,
      remainingSessions: 14,
      status: ClassStatus.TEACHING,
      classSchedules: {
        create: [
          { dayOfWeek: 2, slotStart: '19:00', slotEnd: '20:30', isActive: true },
          { dayOfWeek: 5, slotStart: '19:00', slotEnd: '20:30', isActive: true },
        ],
      },
    },
  });

  await prisma.session.createMany({
    data: [
      {
        classId: classChauToan.id,
        scheduledTime: daysFromNow(-8, 19, 0),
        actualStart: daysFromNow(-8, 19, 0),
        actualEnd: daysFromNow(-8, 20, 30),
        status: 'CONFIRMED',
        tutorNotes: 'Buổi 1: Ôn tập phân số và phép tính hỗn số.',
        parentRating: 5,
        parentFeedback: 'Thầy Huy giảng nhẹ nhàng, bé Châu hiểu bài rất nhanh.',
      },
      {
        classId: classChauToan.id,
        scheduledTime: daysFromNow(-4, 19, 0),
        actualStart: daysFromNow(-4, 19, 0),
        actualEnd: daysFromNow(-4, 20, 30),
        status: 'CONFIRMED',
        tutorNotes: 'Buổi 2: Giải toán có lời văn về tỉ số phần trăm.',
        parentRating: 5,
      },
      {
        classId: classChauToan.id,
        scheduledTime: daysFromNow(1, 19, 0),
        status: 'SCHEDULED',
      },
      {
        classId: classChauToan.id,
        scheduledTime: daysFromNow(4, 19, 0),
        status: 'SCHEDULED',
      },
    ],
  });

  // 7. Yêu cầu #2: Đã đề xuất gia sư -> CHỜ PHỤ HUYNH DUYỆT (PROPOSED)
  await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuChau.id,
      proposedTutorId: tutor2Id,
      clientApprovedAt: null,
      subject: 'Tiếng Anh',
      grade: 'Lớp 5',
      scheduleNotes: 'Ca rảnh: Tối Thứ 2; Tối Thứ 4; Sáng Thứ 7',
      sessionsPerWeek: 2,
      budgetPerSession: 250000,
      depositAmount: 500000,
      depositPaid: false,
      tutorGenderPref: 'FEMALE',
      learningMode: 'OFFLINE',
      address: 'Tòa R2 Chung cư 173 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'TEACHER',
      requirements: 'Cô giáo kiên nhẫn, rèn phát âm chuẩn và từ vựng cho bé.',
      status: RequestStatus.CONSULTING,
    },
  });

  // 8. Yêu cầu #3: Gia sư đã nộp cọc -> CHỜ PHỤ HUYNH ĐỀ XUẤT LỊCH DẠY THỬ (TRIAL_SCHEDULING)
  await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuChau.id,
      proposedTutorId: tutor3Id,
      clientApprovedAt: daysFromNow(-1, 10, 0),
      subject: 'Toán',
      grade: 'Lớp 5',
      scheduleNotes: 'Ca rảnh: Tối Thứ 3; Tối Thứ 5; Chiều Chủ Nhật',
      sessionsPerWeek: 2,
      budgetPerSession: 180000,
      depositAmount: 500000,
      depositPaid: true,
      depositPaidAt: daysFromNow(0, 8, 30),
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      address: 'Tòa R2 Chung cư 173 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'STUDENT',
      requirements: 'Lấy lại căn bản phân số và toán chuyển động đều.',
      status: RequestStatus.CONSULTING,
    },
  });

  await prisma.transaction.create({
    data: {
      tutorId: tutor3Id,
      type: TransactionType.DEPOSIT_HELD,
      amount: 500000,
      status: TransactionStatus.SUCCESSFUL,
      reference: 'Gia sư Trần Quốc Huy nộp cọc nhận lớp Toán Lớp 5',
    },
  });

  // 9. Yêu cầu #4: Đã dạy thử xong -> CHỜ PHỤ HUYNH ĐÁNH GIÁ & CHỐT LỊCH (TRIAL_EVALUATING)
  await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuNam.id,
      proposedTutorId: tutor1Id,
      clientApprovedAt: daysFromNow(-3, 9, 0),
      subject: 'Vật Lý',
      grade: 'Lớp 10',
      scheduleNotes: 'Ca rảnh: Tối Thứ 2; Tối Thứ 5; Tối Chủ Nhật',
      sessionsPerWeek: 2,
      budgetPerSession: 220000,
      depositAmount: 500000,
      depositPaid: true,
      depositPaidAt: daysFromNow(-2, 16, 0),
      tutorGenderPref: 'MALE',
      learningMode: 'ONLINE',
      address: 'Online',
      tutorTypePref: 'STUDENT',
      requirements: 'Hệ thống lại phần Động lực học chất điểm và bảo toàn cơ năng.',
      trialScheduleClient: 'Tối Thứ 2 (20:00 - 21:30)',
      trialScheduleTutor: 'Đồng ý',
      trialDate: daysFromNow(-1, 20, 0),
      trialCompleted: true,
      trialCompletedAt: daysFromNow(-1, 21, 30),
      tutorTrialNotes: 'Em Nam tư duy tốt, nắm nhanh công thức nhưng cần luyện thêm bài tập tổng hợp đồ thị.',
      status: RequestStatus.CONSULTING,
    },
  });

  // 10. Yêu cầu #5: Mới gửi (NEW) -> Phụ huynh sửa/hủy hoặc Admin ghép lớp
  await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuNam.id,
      subject: 'Hóa Học',
      grade: 'Lớp 10',
      scheduleNotes: 'Ca rảnh: Chiều Thứ 7; Sáng Chủ Nhật',
      sessionsPerWeek: 2,
      budgetPerSession: 200000,
      depositAmount: 500000,
      tutorGenderPref: 'ANY',
      learningMode: 'OFFLINE',
      address: 'Tòa R2 Chung cư 173 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'ANY',
      requirements: 'Cần củng cố cân bằng phản ứng oxi hóa khử.',
      status: RequestStatus.NEW,
    },
  });

  // 11. Yêu cầu #6: Đã hủy (CANCELLED) -> Test nút Đăng lại
  await prisma.tutorRequest.create({
    data: {
      parentId: parent1Id,
      studentId: stuChau.id,
      subject: 'Tiếng Việt / Ngữ Văn',
      grade: 'Lớp 5',
      scheduleNotes: 'Ca rảnh: Tối Thứ 4; Tối Thứ 6',
      sessionsPerWeek: 1,
      budgetPerSession: 180000,
      depositAmount: 250000,
      tutorGenderPref: 'FEMALE',
      learningMode: 'OFFLINE',
      address: 'Tòa R2 Chung cư 173 Xuân Thủy, Cầu Giấy, Hà Nội',
      tutorTypePref: 'TEACHER',
      requirements: 'Luyện kỹ năng viết đoạn văn tả cảnh.',
      status: RequestStatus.CANCELLED,
    },
  });

  // 12. Yêu cầu của Phụ huynh 2
  await prisma.tutorRequest.create({
    data: {
      parentId: parent2Id,
      studentId: stuNgoc.id,
      subject: 'Tiếng Anh',
      grade: 'Lớp 9',
      scheduleNotes: 'Ca rảnh: Tối Thứ 3; Tối Thứ 5; Tối Thứ 7',
      sessionsPerWeek: 3,
      budgetPerSession: 250000,
      depositAmount: 750000,
      tutorGenderPref: 'FEMALE',
      learningMode: 'OFFLINE',
      address: 'Số 28 Ngõ 16 Thái Hà, Đống Đa, Hà Nội',
      tutorTypePref: 'TEACHER',
      requirements: 'Luyện đề thi vào 10 Sở Hà Nội.',
      status: RequestStatus.NEW,
    },
  });

  // 13. Dữ liệu demo cho 4 USP (KarmaLog, TrialAssignment, AuditLog, Notification)
  await prisma.tutor.update({
    where: { id: tutor1Id },
    data: { karmaScore: 115 }, // >= 110 -> huy hiệu "Gia sư Uy tín"
  });
  await prisma.tutor.update({
    where: { id: tutor3Id },
    data: { karmaScore: 55 }, // < 60 -> cảnh báo uy tín trong Smart Matching
  });

  await prisma.karmaLog.createMany({
    data: [
      { tutorId: tutor1Id, delta: 5, reason: 'Dạy thử ĐẠT môn Toán (Lớp 9)', refType: 'TRIAL' },
      { tutorId: tutor1Id, delta: 2, reason: 'Nhận đánh giá 5 sao từ phụ huynh', refType: 'REVIEW' },
      { tutorId: tutor1Id, delta: 8, reason: 'Hoàn thành chuỗi buổi học đúng giờ', refType: 'MANUAL' },
      { tutorId: tutor3Id, delta: -5, reason: 'Báo nghỉ dạy muộn dưới 24 giờ trước buổi học', refType: 'LEAVE' },
    ],
  });

  await prisma.trialAssignment.create({
    data: {
      tutorRequestId: reqMatched.id,
      tutorId: tutor1Id,
      depositAmount: 500000,
      depositPaid: true,
      depositPaidAt: daysFromNow(-20),
      trialDate: daysFromNow(-18),
      trialCompleted: true,
      clientPassed: true,
      clientFeedback: 'Gia sư dạy rất dễ hiểu, bé tiếp thu tốt.',
    },
  });

  await prisma.auditLog.createMany({
    data: [
      {
        userId: adminUser.id,
        action: 'TUTOR_KYC_REVIEW',
        entityType: 'Tutor',
        entityId: tutor1Id,
        oldValue: { approvalStatus: 'PENDING_REVIEW' },
        newValue: { approvalStatus: 'APPROVED', notes: 'Hồ sơ đầy đủ, bằng cấp hợp lệ' },
      },
      {
        userId: adminUser.id,
        action: 'REFUND_TRANSFERRED',
        entityType: 'RefundSlip',
        entityId: reqMatched.id,
        oldValue: { status: 'PENDING_TRANSFER' },
        newValue: { status: 'TRANSFERRED', transferTxCode: 'FT-DEMO-72H' },
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: tutor1Id,
        type: 'CLASS_UPDATE',
        title: 'Chúc mừng bạn đạt huy hiệu Gia sư Uy tín',
        content: 'Điểm tín nhiệm Karma của bạn đạt 115 điểm và được ưu tiên top trong Smart Matching.',
        deepLink: '/tutor/profile',
      },
      {
        userId: adminUser.id,
        type: 'SYSTEM',
        title: 'Hệ thống SLA 48h/72h đã kích hoạt',
        content: 'Cron tự động duyệt buổi học sau 48h và hoàn tất phiếu hoàn cọc sau 72h đang hoạt động.',
        deepLink: '/admin',
      },
    ],
  });

  console.log('\n=== NẠP DỮ LIỆU DEMO THÀNH CÔNG ===');
  console.log('1. Admin CRM:  0123456789 | admin123');
  console.log('2. Phụ huynh:  0911111111 | admin123 (3 con, 6 yêu cầu đủ trạng thái, 1 lớp đang học + nhật ký + đơn nghỉ)');
  console.log('3. Phụ huynh2: 0933333333 | admin123 (1 con, 1 yêu cầu NEW)');
  console.log('4. Gia sư 1:   0922222222 | admin123 (Lê Minh Tuấn - APPROVED, có lớp đang dạy & phiếu hoàn cọc TRANSFERRED)');
  console.log('5. Gia sư 2:   0944444444 | admin123 (Phạm Thu Hà - APPROVED, được đề xuất lớp Tiếng Anh 5)');
  console.log('6. Gia sư 3:   0955555555 | admin123 (Trần Quốc Huy - APPROVED, đã cọc lớp Toán 5)');
  console.log('7. Gia sư 4:   0966666666 | admin123 (Vũ Ngọc Mai - PENDING_REVIEW chờ Admin duyệt)');
}

main()
  .catch((e) => {
    console.error('Lỗi khi nạp dữ liệu demo:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
