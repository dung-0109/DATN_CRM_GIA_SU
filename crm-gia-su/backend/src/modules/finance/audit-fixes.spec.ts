import { BadRequestException, ConflictException } from '@nestjs/common';
import {
  ApprovalStatus,
  ClassStatus,
  LeaveStatus,
  ProfileChangeStatus,
  RefundStatus,
  RequestStatus,
  SessionStatus,
  TransactionStatus,
  TransactionType,
  TutorStatus,
  UserRole,
} from '@prisma/client';
import { FinanceService } from './finance.service';
import { CrmService } from '../crm/crm.service';
import { MatchingService } from '../matching/matching.service';
import { SessionService } from '../session/session.service';
import { LeaveService } from '../leave/leave.service';
import { StudentsService } from '../students/students.service';
import { AuthService } from '../auth/auth.service';
import { KarmaService } from '../karma/karma.service';

describe('QA Audit Fixes Regression Suite (BUG-01..BUG-29)', () => {
  describe('Wave 1: Finance, Escrow Revenue & Refund Slips', () => {
    it('BUG-01: blocks over-refund after REDUCE_SESSIONS by subtracting prior RefundSlips', async () => {
      const txMock: any = {
        class: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'cls-1', status: ClassStatus.CLOSED }),
        },
        session: { updateMany: jest.fn().mockResolvedValue({ count: 2 }) },
        warrantyClaim: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        refundSlip: {
          aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 640000 } }),
          create: jest.fn(),
        },
        tutorBankAccount: { findFirst: jest.fn().mockResolvedValue(null) },
        transaction: { create: jest.fn() },
        notification: { create: jest.fn() },
      };
      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
            parentId: 'p-1',
            tutorId: 't-1',
            tutorRequestId: 'req-1',
            hourlyRate: 200000,
            parent: { id: 'p-1', fullName: 'PH' },
            student: { id: 's-1', fullName: 'HS' },
            tutor: { id: 't-1', fullName: 'GS' },
            tutorRequest: {
              id: 'req-1',
              subject: 'Toán',
              depositAmount: 1280000,
              budgetPerSession: 200000,
              sessionsPerWeek: 4,
              finalSessionsPerWeek: 2,
            },
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new FinanceService(prismaMock);

      // Chỉ còn 640.000đ có thể hoàn (1.280.000 - 640.000 đã hoàn giảm buổi) -> yêu cầu 900.000đ phải bị chặn
      await expect(
        service.closeClassByAdmin('cls-1', 'Đóng sớm', 'admin-1', {
          faultType: 'NO_TUTOR_FAULT',
          createRefundSlip: true,
          refundAmount: 900000,
        }),
      ).rejects.toThrow(BadRequestException);
      expect(txMock.refundSlip.create).not.toHaveBeenCalled();
    });

    it('BUG-02: getEscrowRevenueStats offsets EARLY_CLASS_END_NO_FAULT refunds from centerRevenue and computes exact holding', async () => {
      const prismaMock: any = {
        transaction: {
          aggregate: jest
            .fn()
            .mockResolvedValueOnce({ _sum: { amount: 2080000 } }) // DEPOSIT_HELD (1.28M + 800k trial)
            .mockResolvedValueOnce({ _sum: { amount: 640000 } }) // FEE_CONFIRMED
            .mockResolvedValueOnce({ _sum: { amount: 1120000 } }) // DEPOSIT_REFUNDED (640k reduce + 480k early end)
            .mockResolvedValueOnce({ _sum: { amount: 0 } }), // FORFEITED
        },
        refundSlip: {
          aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 480000 } }), // EARLY_CLASS_END_NO_FAULT COMPLETED
        },
      };
      const crm = new CrmService(prismaMock);
      const stats = await crm.getEscrowRevenueStats();

      expect(stats.totalDepositCollected).toBe(2080000);
      expect(stats.totalCenterRevenue).toBe(160000); // 640k - 480k
      expect(stats.totalDepositRefunded).toBe(1120000);
      expect(stats.totalHoldingDeposit).toBe(800000); // 2.08M - 160k - 1.12M = exact ongoing trial deposit
    });

    it('BUG-16e: autoCompleteTransferredRefundSlips only marks transaction SUCCESSFUL for slips actually updated', async () => {
      const markTxnUpdate = jest.fn().mockResolvedValue({ count: 1 });
      const notifCreate = jest.fn().mockResolvedValue({});
      const prismaMock: any = {
        refundSlip: {
          findMany: jest.fn().mockResolvedValue([
            { id: 'slip-ok-1', tutorId: 't-1', amount: 500000, classId: null, tutorRequestId: 'req-1' },
            { id: 'slip-disputed-2', tutorId: 't-2', amount: 600000, classId: null, tutorRequestId: 'req-2' },
          ]),
          updateMany: jest
            .fn()
            .mockResolvedValueOnce({ count: 1 }) // slip-ok-1 succeeded
            .mockResolvedValueOnce({ count: 0 }), // slip-disputed-2 raced to DISPUTED
        },
        transaction: { updateMany: markTxnUpdate },
        notification: { create: notifCreate },
      };
      const finance = new FinanceService(prismaMock);
      const res = await finance.autoCompleteTransferredRefundSlips();

      expect(res.completedCount).toBe(1);
      expect(markTxnUpdate).toHaveBeenCalledTimes(1);
      expect(notifCreate).toHaveBeenCalledTimes(1);
      expect(notifCreate).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ userId: 't-1' }) }),
      );
    });
  });

  describe('Wave 2: Matching State Machine, Students & N+1', () => {
    it('BUG-03: rejectProposedTutor blocks DRAFT, NEW, CANCELLED and requests with pending depositReceiptUrl', async () => {
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest
            .fn()
            .mockResolvedValueOnce({ id: 'r1', status: RequestStatus.DRAFT, proposedTutorId: null, depositPaid: false })
            .mockResolvedValueOnce({ id: 'r2', status: RequestStatus.CANCELLED, proposedTutorId: 't1', depositPaid: false })
            .mockResolvedValueOnce({
              id: 'r3',
              status: RequestStatus.CONSULTING,
              proposedTutorId: 't1',
              depositPaid: false,
              depositReceiptUrl: '/uploads/bill.jpg',
            }),
        },
      };
      const matching = new MatchingService(prismaMock);

      await expect(matching.rejectProposedTutor('p1', 'r1')).rejects.toThrow(BadRequestException);
      await expect(matching.rejectProposedTutor('p1', 'r2')).rejects.toThrow(BadRequestException);
      await expect(matching.rejectProposedTutor('p1', 'r3')).rejects.toThrow(BadRequestException);
    });

    it('BUG-04: evaluateTrialClient rejects mismatched schedules length, missing schedules, and overwriting tutor rejection', async () => {
      const baseReq = {
        id: 'r1',
        parentId: 'p1',
        studentId: 's1',
        subject: 'Toán',
        sessionsPerWeek: 3,
        status: RequestStatus.CONSULTING,
        proposedTutorId: 't1',
        depositPaid: true,
        trialCompleted: true,
        clientTrialPassed: null,
        tutorOfficialAccepted: null,
      };
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest
            .fn()
            .mockResolvedValueOnce({ ...baseReq, clientTrialPassed: false }) // already evaluated
            .mockResolvedValueOnce({ ...baseReq, tutorOfficialAccepted: false }) // tutor already declined
            .mockResolvedValueOnce(baseReq) // missing schedules
            .mockResolvedValueOnce(baseReq), // 3 schedules while finalSessionsPerWeek = 1
        },
      };
      const matching = new MatchingService(prismaMock);

      await expect(matching.evaluateTrialClient('p1', 'r1', { passed: true })).rejects.toThrow(BadRequestException);
      await expect(matching.evaluateTrialClient('p1', 'r1', { passed: true })).rejects.toThrow(BadRequestException);
      await expect(matching.evaluateTrialClient('p1', 'r1', { passed: true })).rejects.toThrow(BadRequestException);
      await expect(
        matching.evaluateTrialClient('p1', 'r1', {
          passed: true,
          finalSessionsPerWeek: 1,
          schedules: [
            { dayOfWeek: 2, slotStart: '19:00', slotEnd: '20:30' },
            { dayOfWeek: 4, slotStart: '19:00', slotEnd: '20:30' },
            { dayOfWeek: 6, slotStart: '19:00', slotEnd: '20:30' },
          ],
        }),
      ).rejects.toThrow(/khớp đúng số buổi/);
    });

    it('BUG-10: proposeTutor blocks overwriting when parent already approved proposedTutor', async () => {
      const prismaMock: any = {
        tutorRequest: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'r1',
            status: RequestStatus.CONSULTING,
            proposedTutorId: 't-1',
            clientApprovedAt: new Date(),
            depositPaid: false,
            depositReceiptUrl: null,
            deletedAt: null,
            classApplications: [{ tutorId: 't-2', status: 'PENDING' }],
          }),
        },
      };
      const matching = new MatchingService(prismaMock);

      await expect(matching.proposeTutor('r1', 't-2')).rejects.toThrow(/Phụ huynh đã duyệt/);
    });

    it('BUG-12: StudentsService.remove blocks deleting student with DRAFT request, and submitDraftRequest rejects deleted student', async () => {
      const prismaStu: any = {
        student: { findUnique: jest.fn().mockResolvedValue({ id: 's1', parentId: 'p1', deletedAt: null }) },
        class: { count: jest.fn().mockResolvedValue(0) },
        tutorRequest: { count: jest.fn().mockResolvedValue(1) },
      };
      const stuSvc = new StudentsService(prismaStu);
      await expect(stuSvc.remove('p1', 's1')).rejects.toThrow(BadRequestException);
      expect(prismaStu.tutorRequest.count).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: { in: ['DRAFT', 'NEW', 'PUBLISHED', 'CONSULTING'] },
          }),
        }),
      );

      const prismaMatch: any = {
        tutorRequest: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'req-draft',
            status: RequestStatus.DRAFT,
            student: { fullName: 'Bé A', grade: 'Lớp 5', deletedAt: new Date() },
          }),
        },
      };
      const matching = new MatchingService(prismaMatch);
      await expect(matching.submitDraftRequest('p1', 'req-draft')).rejects.toThrow(/đã bị xóa/);
    });

    it('BUG-16b: tutorRejectAssignment blocks pending depositReceiptUrl and prevents double karma penalty', async () => {
      const karmaMock: any = { adjustKarma: jest.fn() };
      const txMock: any = {
        tutorRequest: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        classApplication: { updateMany: jest.fn() },
      };
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest
            .fn()
            .mockResolvedValueOnce({
              id: 'r1',
              proposedTutorId: 't1',
              status: RequestStatus.CONSULTING,
              depositPaid: false,
              depositReceiptUrl: '/uploads/bill.jpg',
            })
            .mockResolvedValueOnce({
              id: 'r1',
              proposedTutorId: 't1',
              status: RequestStatus.CONSULTING,
              depositPaid: false,
              depositReceiptUrl: null,
              clientApprovedAt: new Date(),
            }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const matching = new MatchingService(prismaMock, undefined, karmaMock);

      await expect(matching.tutorRejectAssignment('t1', 'r1')).rejects.toThrow(BadRequestException);
      await expect(matching.tutorRejectAssignment('t1', 'r1')).rejects.toThrow(ConflictException);
      expect(karmaMock.adjustKarma).not.toHaveBeenCalled();
    });

    it('BUG-24: acceptTutorTrialSchedule rejects invalid calendar date (31/02) and past date', async () => {
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest
            .fn()
            .mockResolvedValueOnce({
              id: 'r1',
              status: RequestStatus.CONSULTING,
              depositPaid: true,
              trialScheduleTutor: 'Đổi sang 19:00 ngày 31/02/2027',
              trialStartTime: '18:00',
              trialEndTime: '19:30',
            })
            .mockResolvedValueOnce({
              id: 'r1',
              status: RequestStatus.CONSULTING,
              depositPaid: true,
              trialScheduleTutor: 'Đổi sang 19:00 ngày 01/01/2020',
              trialStartTime: '18:00',
              trialEndTime: '19:30',
            }),
        },
      };
      const matching = new MatchingService(prismaMock);

      await expect(matching.acceptTutorTrialSchedule('p1', 'r1')).rejects.toThrow(/không tồn tại/);
      await expect(matching.acceptTutorTrialSchedule('p1', 'r1')).rejects.toThrow(/quá khứ/);
    });

    it('BUG-27: getPublishedRequestsForTutors prefetches tutor schedule context ONCE instead of 3N queries', async () => {
      const classScheduleFind = jest.fn().mockResolvedValue([]);
      const tutorReqFindMany = jest
        .fn()
        .mockResolvedValueOnce([
          { id: 'r1', subject: 'Toán', grade: 'Lớp 9', scheduleNotes: 'Thứ 2 (19:00 - 20:30)', student: { grade: 'Lớp 9' }, parent: { district: 'CG', province: 'HN' }, classApplications: [] },
          { id: 'r2', subject: 'Lý', grade: 'Lớp 9', scheduleNotes: 'Thứ 4 (19:00 - 20:30)', student: { grade: 'Lớp 9' }, parent: { district: 'CG', province: 'HN' }, classApplications: [] },
          { id: 'r3', subject: 'Hóa', grade: 'Lớp 9', scheduleNotes: 'Thứ 6 (19:00 - 20:30)', student: { grade: 'Lớp 9' }, parent: { district: 'CG', province: 'HN' }, classApplications: [] },
        ])
        .mockResolvedValueOnce([]); // inProgressRequests (called ONCE!)
      const classAppFindMany = jest.fn().mockResolvedValue([]);

      const prismaMock: any = {
        tutorRequest: { findMany: tutorReqFindMany },
        classSchedule: { findMany: classScheduleFind },
        classApplication: { findMany: classAppFindMany },
      };
      const matching = new MatchingService(prismaMock);
      const res = await matching.getPublishedRequestsForTutors('t-1');

      expect(res).toHaveLength(3);
      expect(classScheduleFind).toHaveBeenCalledTimes(1);
      expect(tutorReqFindMany).toHaveBeenCalledTimes(2); // 1 for published list + 1 prefetch
      expect(classAppFindMany).toHaveBeenCalledTimes(1);
    });
  });

  describe('Wave 3: KYC Maker-Checker, Auth Normalization & User Governance', () => {
    it('BUG-05: reviewTutor blocks modifying already-APPROVED tutor and rejects PENDING_REVIEW', async () => {
      const prismaMock: any = {
        tutor: {
          findUnique: jest
            .fn()
            .mockResolvedValueOnce({ id: 't1', approvalStatus: ApprovalStatus.APPROVED })
            .mockResolvedValueOnce({ id: 't2', approvalStatus: ApprovalStatus.PENDING_REVIEW }),
        },
      };
      const crm = new CrmService(prismaMock);

      await expect(crm.reviewTutor('t1', 'REJECTED', 'Lý do')).rejects.toThrow(/Maker-Checker/);
      await expect(crm.reviewTutor('t2', 'PENDING_REVIEW', 'Ghi chú')).rejects.toThrow(/không hợp lệ/);
    });

    it('BUG-06 & BUG-07: tracks teachingAreas in Maker-Checker draft and decodes "/" in draft subject deletion', async () => {
      const createdDrafts: any[] = [];
      const baseTutor = {
        id: 't1',
        fullName: 'Gia sư A',
        gender: 'Nam',
        dateOfBirth: new Date('1998-01-01'),
        identityNumber: '001198000123',
        tutorType: 'STUDENT',
        qualification: 'ĐH',
        occupation: 'SV',
        approvalStatus: ApprovalStatus.APPROVED,
        user: { email: 'gs@test.com', phone: '0900000001' },
        publicProfile: { province: 'Hà Nội', teachingAreas: ['Cầu Giấy'], teachingModes: ['OFFLINE'] },
        certificatesJson: {},
        tutorSubjects: [{ id: 'sub-1', subject: 'Tiếng Việt / Ngữ Văn', grade: 'Lớp 9' }],
        tutorSchedules: [],
      };
      const prismaMock: any = {
        tutor: { findUnique: jest.fn().mockResolvedValue(baseTutor) },
        tutorProfileChangeRequest: {
          findFirst: jest.fn().mockResolvedValue(null),
          create: jest.fn().mockImplementation(async ({ data }: any) => {
            const row = { id: 'cr-1', ...data };
            createdDrafts.push(row);
            return row;
          }),
          update: jest.fn().mockImplementation(async ({ data }: any) => ({ id: 'cr-1', ...data })),
          delete: jest.fn(),
        },
      };
      const crm = new CrmService(prismaMock);

      // BUG-06: cập nhật teachingAreas cho gia sư đã APPROVED -> phải sinh bản nháp có changedFields chứa teachingAreas
      const updRes: any = await crm.updateTutorProfile('t1', {
        publicProfile: { teachingAreas: ['Cầu Giấy', 'Đống Đa'] },
      });
      expect(updRes.draftSaved).toBe(true);
      expect(createdDrafts[0].changedFields).toContain('teachingAreas');
      expect(createdDrafts[0].newSnapshot.teachingAreas).toEqual(['Cầu Giấy', 'Đống Đa']);

      // BUG-07: xóa môn nháp chứa ký tự '/' đã encodeURIComponent
      const encodedId = encodeURIComponent('draft:Tiếng Việt / Ngữ Văn||Lớp 9');
      const delRes: any = await crm.deleteTutorSubject('t1', encodedId);
      expect(delRes.ok).toBe(true);
      expect(createdDrafts[1].newSnapshot.subjects).toEqual([]);
    });

    it('BUG-08 & BUG-09: normalizes uppercase email and 84-prefixed phone in createUser & AuthService.login', async () => {
      const userCreate = jest.fn().mockResolvedValue({ id: 'u1', phone: '0912345678', email: 'test@gmail.com' });
      const prismaCrm: any = {
        user: { findUnique: jest.fn().mockResolvedValue(null) },
        $transaction: jest.fn((cb: any) =>
          cb({
            user: { create: userCreate },
            parent: { create: jest.fn().mockResolvedValue({}) },
          }),
        ),
      };
      const crm = new CrmService(prismaCrm);
      await crm.createUser({
        phone: '84912345678',
        email: 'Test@Gmail.COM',
        fullName: 'PH Test',
        password: 'password123',
        role: 'PARENT',
      });
      expect(userCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ phone: '0912345678', email: 'test@gmail.com' }),
        }),
      );

      const userFind = jest.fn().mockResolvedValue(null);
      const auth = new AuthService({ user: { findUnique: userFind } } as any, {} as any, {} as any);
      await expect(auth.login({ identifier: '+84 912 345 678', password: 'abc' })).rejects.toThrow();
      expect(userFind).toHaveBeenCalledWith(expect.objectContaining({ where: { phone: '0912345678' } }));
    });

    it('BUG-18: updateUser rejects changing isActive directly', async () => {
      const prismaMock: any = {
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'admin-1',
            role: UserRole.ADMIN,
            phone: '0900000000',
            email: 'admin@test.com',
          }),
        },
      };
      const crm = new CrmService(prismaMock);
      await expect(crm.updateUser('admin-1', { isActive: false })).rejects.toThrow(BadRequestException);
    });
  });

  describe('Wave 4: Attendance 48h, Ad-hoc Overlap, Leave remainingSessions & Karma Row Lock', () => {
    it('BUG-13: approveTutorLeave without makeup decrements class.remainingSessions', async () => {
      const classUpdateMany = jest.fn().mockResolvedValue({ count: 1 });
      const txMock: any = {
        tutorLeave: {
          findFirst: jest.fn().mockResolvedValue(null),
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'lv-1', status: LeaveStatus.APPROVED }),
        },
        studentLeave: { findFirst: jest.fn().mockResolvedValue(null) },
        session: { updateMany: jest.fn().mockResolvedValue({ count: 1 }), create: jest.fn() },
        class: { updateMany: classUpdateMany },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        tutorLeave: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'lv-1',
            tutorId: 't-1',
            sessionId: 's-1',
            status: LeaveStatus.PENDING,
            isLateLeave: false,
            rescheduleSuggested: null,
            session: {
              id: 's-1',
              classId: 'cls-1',
              scheduledTime: new Date(),
              status: SessionStatus.SCHEDULED,
              deletedAt: null,
              class: {
                parentId: 'p-1',
                studentId: 'st-1',
                tutorId: 't-1',
                status: ClassStatus.TEACHING,
                deletedAt: null,
                tutorRequest: { subject: 'Toán' },
              },
            },
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const leaveSvc = new LeaveService(prismaMock);
      await leaveSvc.approveTutorLeave('p-1', 'lv-1');

      expect(txMock.session.create).not.toHaveBeenCalled();
      expect(classUpdateMany).toHaveBeenCalledWith({
        where: { id: 'cls-1', remainingSessions: { gt: 0 } },
        data: { remainingSessions: { decrement: 1 } },
      });
    });

    it('BUG-14: recordAttendance blocks backdating a 10-day-old SCHEDULED session with today timestamps', async () => {
      const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
      const nowStart = new Date(Date.now() - 90 * 60 * 1000);
      const nowEnd = new Date(Date.now() - 5 * 60 * 1000);
      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            tutorId: 't-1',
            parentId: 'p-1',
            studentId: 's-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            tutorRequest: { subject: 'Toán' },
            classSchedules: [],
          }),
        },
        session: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'ses-old',
            classId: 'cls-1',
            status: SessionStatus.SCHEDULED,
            scheduledTime: tenDaysAgo,
            deletedAt: null,
          }),
        },
      };
      const svc = new SessionService(prismaMock);

      await expect(
        svc.recordAttendance('t-1', {
          classId: 'cls-1',
          sessionId: 'ses-old',
          startTime: nowStart.toISOString(),
          endTime: nowEnd.toISOString(),
        }),
      ).rejects.toThrow(/quá hạn điểm danh bổ sung/);
    });

    it('BUG-15: ad-hoc attendance allows legitimate back-to-back 60-min sessions and increments remainingSessions', async () => {
      const baseMs = Date.now() - 3 * 60 * 60 * 1000;
      const prevStart = new Date(baseMs);
      const prevEnd = new Date(baseMs + 60 * 60 * 1000);
      const nextStart = new Date(baseMs + 60 * 60 * 1000); // starts right when prev ends
      const nextEnd = new Date(baseMs + 120 * 60 * 1000);

      const classUpdate = jest.fn().mockResolvedValue({});
      const sessionCreate = jest.fn().mockResolvedValue({ id: 'ses-new', status: SessionStatus.ATTENDED });
      const txMock: any = {
        session: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'ses-prev',
              scheduledTime: prevStart,
              actualStart: prevStart,
              actualEnd: prevEnd,
              class: { classSchedules: [] },
            },
          ]),
          create: sessionCreate,
        },
        class: { update: classUpdate },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            tutorId: 't-1',
            parentId: 'p-1',
            studentId: 's-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
            tutorRequest: { subject: 'Anh' },
            classSchedules: [],
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const svc = new SessionService(prismaMock);

      const res = await svc.recordAttendance('t-1', {
        classId: 'cls-1',
        startTime: nextStart.toISOString(),
        endTime: nextEnd.toISOString(),
      });
      expect(res.session.id).toBe('ses-new');
      expect(classUpdate).toHaveBeenCalledWith({
        where: { id: 'cls-1' },
        data: { remainingSessions: { increment: 1 } },
      });
    });

    it('BUG-16d: KarmaService.adjustKarma uses FOR UPDATE row lock when $queryRaw is available', async () => {
      const queryRaw = jest.fn().mockResolvedValue([{ karma_score: 100 }]);
      const txMock: any = {
        $queryRaw: queryRaw,
        tutor: { update: jest.fn().mockResolvedValue({}) },
        karmaLog: { create: jest.fn().mockResolvedValue({ id: 'kl-1' }) },
      };
      const karma = new KarmaService({ $transaction: (cb: any) => cb(txMock) } as any);

      const res = await karma.adjustKarma({
        tutorId: 't-1',
        delta: -10,
        reason: 'Test lock',
        refType: 'TRIAL',
      });
      expect(queryRaw).toHaveBeenCalledTimes(1);
      expect(res?.nextScore).toBe(90);
    });
  });
});
