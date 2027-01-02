import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApprovalStatus,
  ClassStatus,
  RequestStatus,
  SessionStatus,
  TransactionStatus,
  TransactionType,
  TutorStatus,
  UserRole,
} from '@prisma/client';
import { FinanceService } from './finance.service';
import { SessionService } from '../session/session.service';
import { ClassesService } from '../crm/classes.service';
import { CrmService } from '../crm/crm.service';
import { MatchingService } from '../matching/matching.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { encryptText } from '../../common/utils/crypto.util';
import { getCurrentVnYearMonth } from '../../common/utils/vn-date.util';

describe('Wave 1-4 Critical Fixes Verification Suite', () => {
  beforeAll(() => {
    if (!process.env.ENCRYPTION_KEY) {
      process.env.ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
    }
  });

  // 1. FinanceService.closeClassByAdmin -> tx.tutorBankAccount + decrypt + refund cap + Transaction(DEPOSIT_REFUNDED, PENDING)
  describe('FinanceService.closeClassByAdmin (BUG-01)', () => {
    it('reads tx.tutorBankAccount, decrypts STK, creates RefundSlip & Transaction(DEPOSIT_REFUNDED, PENDING), and caps refund <= deposit', async () => {
      const encryptedStk = encryptText('19036543210011');
      const refundSlipCreate = jest.fn().mockResolvedValue({ id: 'slip-001', amount: 437500 });
      const txnCreate = jest.fn().mockResolvedValue({ id: 'txn-001' });
      const bankFindFirst = jest.fn().mockResolvedValue({
        bankName: 'Techcombank',
        accountHolder: 'NGUYEN VAN A',
        accountNumberEncrypted: encryptedStk,
      });

      const txMock: any = {
        class: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'cls-1', status: ClassStatus.CLOSED }),
        },
        session: { updateMany: jest.fn().mockResolvedValue({ count: 3 }) },
        warrantyClaim: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        tutorBankAccount: { findFirst: bankFindFirst },
        refundSlip: { create: refundSlipCreate },
        transaction: { create: txnCreate },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };

      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
            parentId: 'parent-1',
            tutorId: 'tutor-1',
            tutorRequestId: 'req-1',
            hourlyRate: 250000,
            parent: { id: 'parent-1', fullName: 'PH A' },
            student: { id: 'stu-1', fullName: 'Bé An' },
            tutor: { id: 'tutor-1', fullName: 'GS Bình' },
            tutorRequest: {
              id: 'req-1',
              subject: 'Toán',
              depositAmount: 800000,
              budgetPerSession: 250000,
              sessionsPerWeek: 2,
              finalSessionsPerWeek: 2,
            },
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };

      const service = new FinanceService(prismaMock);

      // Vượt quá số tiền cọc gốc 800.000 -> phải chặn
      await expect(
        service.closeClassByAdmin('cls-1', 'Đóng lớp', 'admin-1', {
          faultType: 'NO_TUTOR_FAULT',
          createRefundSlip: true,
          refundAmount: 900000,
        }),
      ).rejects.toThrow(BadRequestException);

      // Số tiền lẻ hợp lệ (437.500 đ) -> thành công, giải mã đúng STK và tạo Transaction PENDING
      const res = await service.closeClassByAdmin('cls-1', 'Gia đình chuyển nhà', 'admin-1', {
        faultType: 'NO_TUTOR_FAULT',
        createRefundSlip: true,
        refundAmount: 437500,
      });

      expect(bankFindFirst).toHaveBeenCalledTimes(1);
      expect(refundSlipCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            tutorId: 'tutor-1',
            amount: 437500,
            bankName: 'Techcombank',
            accountHolder: 'NGUYEN VAN A',
            accountNumber: '19036543210011',
          }),
        }),
      );
      expect(txnCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            tutorId: 'tutor-1',
            type: TransactionType.DEPOSIT_REFUNDED,
            status: TransactionStatus.PENDING,
            amount: 437500,
          }),
        }),
      );
      expect(res.refundSlip?.id).toBe('slip-001');
    });
  });

  // 2. FinanceService.getTutorEscrowDeposits contract & orphaned FORFEITED
  describe('FinanceService.getTutorEscrowDeposits (BUG-09)', () => {
    it('returns rich deposit contract, masks phone pre-deposit, and includes orphaned FORFEITED transactions', async () => {
      const prismaMock: any = {
        tutorRequest: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'req-pending',
              proposedTutorId: 'tutor-1',
              subject: 'Tiếng Anh',
              grade: 'Lớp 9',
              sessionsPerWeek: 2,
              budgetPerSession: 200000,
              depositAmount: 640000,
              depositPaid: false,
              depositReceiptUrl: '/uploads/receipt/bill.png',
              depositSubmittedAt: new Date(),
              status: RequestStatus.CONSULTING,
              updatedAt: new Date(),
              parent: { fullName: 'Chị Lan', user: { phone: '0987654321' } },
              refundSlips: [],
              classes: [],
            },
          ]),
        },
        transaction: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'txn-forf-1',
              type: TransactionType.FORFEITED,
              status: TransactionStatus.SUCCESSFUL,
              amount: 800000,
              reference: 'Tịch thu cọc YC req-old',
              createdAt: new Date(),
              class: null,
            },
          ]),
        },
      };

      const service = new FinanceService(prismaMock);
      const list = await service.getTutorEscrowDeposits('tutor-1');

      expect(list).toHaveLength(2);
      const pendingItem = list.find((d: any) => d.requestId === 'req-pending');
      expect(pendingItem).toMatchObject({
        depositStatus: 'PENDING_REVIEW',
        isContactUnlocked: false,
        depositAmount: 640000,
      });
      // Chưa duyệt cọc -> SĐT phụ huynh phải bị che (null)
      expect(pendingItem?.parent?.user?.phone).toBeNull();

      const forfeitedItem = list.find((d: any) => d.id === 'txn-forf-1');
      expect(forfeitedItem).toMatchObject({
        depositStatus: 'FORFEITED',
        depositAmount: 800000,
      });
    });
  });

  // 3 & 4 & 5. SessionService: 2-day backdate cap, 48h SLA on updatedAt, and resolveDispute
  describe('SessionService (BUG-03, BUG-06, BUG-13)', () => {
    it('rejects attendance backdated more than 48 hours after actualEnd', async () => {
      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            tutorId: 'tutor-1',
            parentId: 'parent-1',
            studentId: 'stu-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            tutorRequest: { subject: 'Vật Lý' },
          }),
        },
      };
      const service = new SessionService(prismaMock);
      const threeDaysAgoStart = new Date(Date.now() - 75 * 60 * 60 * 1000);
      const threeDaysAgoEnd = new Date(threeDaysAgoStart.getTime() + 90 * 60 * 1000);

      await expect(
        service.recordAttendance('tutor-1', {
          classId: 'cls-1',
          startTime: threeDaysAgoStart.toISOString(),
          endTime: threeDaysAgoEnd.toISOString(),
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('triggerAutoConfirm filters by BOTH actualEnd <= 48h ago AND updatedAt <= 48h ago', async () => {
      const findManyMock = jest.fn().mockResolvedValue([]);
      const prismaMock: any = {
        session: { findMany: findManyMock },
      };
      const service = new SessionService(prismaMock);
      const res = await service.triggerAutoConfirm();

      expect(res.confirmedCount).toBe(0);
      const whereArg = findManyMock.mock.calls[0][0].where;
      expect(whereArg.status).toBe(SessionStatus.ATTENDED);
      expect(whereArg.actualEnd.lte).toBeInstanceOf(Date);
      expect(whereArg.updatedAt.lte).toBeInstanceOf(Date);
    });

    it('resolveDispute rejects RESOLVED_PARTIAL and sets CANCELLED_BY_TUTOR + -10 Karma on RESOLVED_CANCEL', async () => {
      const karmaMock: any = { adjustKarma: jest.fn().mockResolvedValue({}) };
      const updateManyMock = jest.fn().mockResolvedValue({ count: 1 });
      const txMock: any = {
        session: {
          updateMany: updateManyMock,
          findUnique: jest.fn().mockResolvedValue({
            id: 'ses-1',
            status: SessionStatus.CANCELLED_BY_TUTOR,
          }),
        },
        class: { updateMany: jest.fn() },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        session: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'ses-1',
            status: SessionStatus.DISPUTED,
            deletedAt: null,
            tutorNotes: 'Đã dạy',
            class: {
              id: 'cls-1',
              parentId: 'parent-1',
              tutorId: 'tutor-1',
              tutor: { id: 'tutor-1' },
              tutorRequest: { subject: 'Hóa Học' },
            },
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new SessionService(prismaMock, undefined, karmaMock);

      await expect(
        service.resolveDispute('ses-1', 'RESOLVED_PARTIAL', 'không hợp lệ', 'admin-1'),
      ).rejects.toThrow(BadRequestException);

      const res = await service.resolveDispute('ses-1', 'RESOLVED_CANCEL', 'GS vắng không phép', 'admin-1');
      expect(updateManyMock).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: SessionStatus.CANCELLED_BY_TUTOR,
            disputeResolution: 'RESOLVED_CANCEL',
          }),
        }),
      );
      expect(karmaMock.adjustKarma).toHaveBeenCalledWith(
        expect.objectContaining({ tutorId: 'tutor-1', delta: -10 }),
        txMock,
      );
      expect(res.session?.status).toBe(SessionStatus.CANCELLED_BY_TUTOR);
    });
  });

  // 6 & 7. ClassesService: Admin-only setSchedules (Rule 6.1) + current-VN-month generateMonthlySessions (Rule 6.2)
  describe('ClassesService (Rule 6.1 & 6.2)', () => {
    it('forbids TUTOR from calling setSchedules (ADMIN only)', async () => {
      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            tutorId: 'tutor-1',
            studentId: 'stu-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
          }),
        },
      };
      const service = new ClassesService(prismaMock, {} as any);

      await expect(
        service.setSchedules(
          'cls-1',
          [{ dayOfWeek: 2, slotStart: '19:00', slotEnd: '20:30' }],
          { role: UserRole.TUTOR, profileId: 'tutor-1' },
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('rejects non-current month and creates multiple slots on the same weekday in +07:00', async () => {
      const vnNow = getCurrentVnYearMonth();
      const nextMonth = vnNow.month === 12 ? 1 : vnNow.month + 1;
      const nextYear = vnNow.month === 12 ? vnNow.year + 1 : vnNow.year;

      const createManyMock = jest.fn().mockResolvedValue({ count: 2 });
      const classUpdateMock = jest.fn().mockResolvedValue({});
      const txMock: any = {
        session: {
          findMany: jest.fn().mockResolvedValue([]),
          createMany: createManyMock,
        },
        class: { update: classUpdateMock },
      };

      // Lấy thứ của ngày hôm nay theo VN để chắc chắn có ít nhất 1 ngày >= todayKey trong tháng hiện tại
      const [ty, tm, td] = vnNow.todayKey.split('-').map(Number);
      const todayJsDay = new Date(Date.UTC(ty, tm - 1, td, 12, 0, 0)).getUTCDay();
      const todayVnDay = todayJsDay === 0 ? 8 : todayJsDay + 1;

      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            parentId: 'parent-1',
            tutorId: 'tutor-1',
            status: ClassStatus.TEACHING,
            deletedAt: null,
            classSchedules: [
              { dayOfWeek: todayVnDay, slotStart: '09:00', slotEnd: '10:30' },
              { dayOfWeek: todayVnDay, slotStart: '19:30', slotEnd: '21:00' },
            ],
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };

      const service = new ClassesService(prismaMock, {} as any);

      // Chặn sinh lịch cho tháng sau
      await expect(
        service.generateMonthlySessions(
          'cls-1',
          { month: nextMonth, year: nextYear },
          { role: UserRole.ADMIN, profileId: 'admin-1' },
        ),
      ).rejects.toThrow(BadRequestException);

      // Tháng hiện tại: sinh đủ cả 2 ca trong cùng 1 ngày (09:00 & 19:30 giờ VN)
      const res = await service.generateMonthlySessions(
        'cls-1',
        { month: vnNow.month, year: vnNow.year },
        { role: UserRole.ADMIN, profileId: 'admin-1' },
      );

      expect(res.createdCount).toBeGreaterThanOrEqual(2);
      const inserted = createManyMock.mock.calls[0][0].data;
      const todayIsoTimes = inserted
        .map((s: any) => new Date(s.scheduledTime).toISOString());
      expect(todayIsoTimes).toContain(new Date(`${vnNow.todayKey}T09:00:00+07:00`).toISOString());
      expect(todayIsoTimes).toContain(new Date(`${vnNow.todayKey}T19:30:00+07:00`).toISOString());
    });
  });

  // 8. JwtAuthGuard rejects locked / deleted users
  describe('JwtAuthGuard (BUG-05)', () => {
    it('rejects valid JWT if user is locked (isActive: false)', async () => {
      const jwtMock: any = {
        verifyAsync: jest.fn().mockResolvedValue({ sub: 'user-locked', role: UserRole.TUTOR }),
      };
      const configMock: any = {
        get: jest.fn().mockReturnValue('super-secret-jwt-key-for-testing-123456'),
      };
      const prismaMock: any = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ isActive: false, deletedAt: null }),
        },
      };
      const guard = new JwtAuthGuard(jwtMock, configMock, prismaMock);
      const ctx: any = {
        switchToHttp: () => ({
          getRequest: () => ({ headers: { authorization: 'Bearer valid.token.here' } }),
        }),
      };

      await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
    });
  });

  // 9 & 10. MatchingService: Rule 4.1 (-10 Karma on reject after parent approval) & Rule 4.2 (Admin verdict on tutorOfficialAccepted=false, block rematch bypass)
  describe('MatchingService (Rule 4.1 & 4.2)', () => {
    it('tutorRejectAssignment deducts -10 Karma when clientApprovedAt is already set', async () => {
      const karmaMock: any = { adjustKarma: jest.fn().mockResolvedValue({}) };
      const txMock: any = {
        classApplication: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        tutorRequest: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'req-1', status: RequestStatus.PUBLISHED }),
        },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'req-1',
            parentId: 'parent-1',
            proposedTutorId: 'tutor-1',
            subject: 'Toán',
            status: RequestStatus.CONSULTING,
            depositPaid: false,
            clientApprovedAt: new Date(),
            requirements: '',
            deletedAt: null,
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new MatchingService(prismaMock, undefined, karmaMock);
      await service.tutorRejectAssignment('tutor-1', 'req-1', 'Bận đột xuất');

      expect(karmaMock.adjustKarma).toHaveBeenCalledWith(
        expect.objectContaining({ tutorId: 'tutor-1', delta: -10 }),
        txMock,
      );
    });

    it('blocks rematchRequest when tutorOfficialAccepted=false and allows adminVerdictTrial to forfeit & deduct -15 Karma', async () => {
      const karmaMock: any = { adjustKarma: jest.fn().mockResolvedValue({}) };
      const txnCreateMock = jest.fn().mockResolvedValue({ id: 'txn-forfeit' });
      const reqState = {
        id: 'req-2',
        parentId: 'parent-1',
        proposedTutorId: 'tutor-1',
        subject: 'Tiếng Anh',
        status: RequestStatus.CONSULTING,
        depositPaid: true,
        depositAmount: 640000,
        budgetPerSession: 200000,
        sessionsPerWeek: 2,
        clientTrialPassed: true,
        tutorOfficialAccepted: false,
        deletedAt: null,
      };
      const txMock: any = {
        tutorRequest: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ ...reqState, status: RequestStatus.PUBLISHED }),
        },
        classApplication: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        transaction: { create: txnCreateMock },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        tutorRequest: { findUnique: jest.fn().mockResolvedValue(reqState) },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new MatchingService(prismaMock, undefined, karmaMock);

      // Không được dùng rematch trực tiếp để lách phân xử cọc
      await expect(service.rematchRequest('req-2')).rejects.toThrow(BadRequestException);

      // Admin phân xử FAILED_TUTOR_FAULT -> tịch thu cọc + trừ -15 Karma
      await service.adminVerdictTrial(
        'req-2',
        { verdict: 'FAILED_TUTOR_FAULT', note: 'Gia sư tự ý bỏ lớp sau khi dạy thử đạt' },
        'admin-1',
      );
      expect(txnCreateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: TransactionType.FORFEITED,
            amount: 640000,
          }),
        }),
      );
      expect(karmaMock.adjustKarma).toHaveBeenCalledWith(
        expect.objectContaining({ tutorId: 'tutor-1', delta: -15 }),
        txMock,
      );
    });
  });

  // 11. CrmService.createUser(TUTOR) -> PENDING_REVIEW & NEED_UPDATE (Rule 9)
  describe('CrmService.createUser (Rule 9)', () => {
    it('creates TUTOR with PENDING_REVIEW and NEED_UPDATE so KYC approval is still required', async () => {
      const tutorCreateMock = jest.fn().mockResolvedValue({ id: 'u-new' });
      const txMock: any = {
        user: {
          create: jest.fn().mockResolvedValue({
            id: 'u-new',
            phone: '0911223344',
            role: UserRole.TUTOR,
          }),
        },
        tutor: { create: tutorCreateMock },
      };
      const prismaMock: any = {
        user: { findUnique: jest.fn().mockResolvedValue(null) },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new CrmService(prismaMock);

      await service.createUser({
        phone: '0911223344',
        fullName: 'Gia sư Mới',
        password: 'password123',
        role: 'TUTOR',
      });

      expect(tutorCreateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            status: TutorStatus.PENDING_REVIEW,
            approvalStatus: ApprovalStatus.NEED_UPDATE,
          }),
        }),
      );
    });
  });
});
