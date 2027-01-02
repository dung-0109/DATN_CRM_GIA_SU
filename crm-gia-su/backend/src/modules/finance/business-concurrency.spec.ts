import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { LeaveStatus, RefundStatus, RequestStatus, SessionStatus, TransactionType, UserRole } from '@prisma/client';
import { SessionService } from '../session/session.service';
import { MatchingService } from '../matching/matching.service';
import { FinanceService } from './finance.service';
import { LeaveService } from '../leave/leave.service';

describe('Concurrency, State Machine & Đối soát học phí tháng', () => {
  describe('TC-04: Chống bấm đúp / Race condition (SessionService & MatchingService)', () => {
    it('parentConfirmSession chặn bấm đúp bằng ConflictException và không cộng ví lương', async () => {
      const txMock = {
        session: {
          updateMany: jest.fn().mockResolvedValue({ count: 0 }),
          findUnique: jest.fn(),
        },
        class: { updateMany: jest.fn() },
        tutor: { update: jest.fn() },
        transaction: { create: jest.fn() },
      };
      const prismaMock: any = {
        session: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'sess-1',
            classId: 'cls-1',
            status: SessionStatus.ATTENDED,
            class: { parentId: 'parent-1', tutor: { id: 'tutor-1' } },
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new SessionService(prismaMock);

      await expect(
        service.parentConfirmSession('parent-1', 'sess-1', { rating: 5 }),
      ).rejects.toThrow(ConflictException);
      expect(txMock.class.updateMany).not.toHaveBeenCalled();
      expect(txMock.tutor.update).not.toHaveBeenCalled();
      expect(txMock.transaction.create).not.toHaveBeenCalled();
    });

    it('parentConfirmSession trừ remainingSessions và không đụng walletBalance khi hợp lệ', async () => {
      const txMock = {
        session: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'sess-1', status: SessionStatus.CONFIRMED }),
        },
        class: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      };
      const prismaMock: any = {
        session: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'sess-1',
            classId: 'cls-1',
            status: SessionStatus.ATTENDED,
            class: { parentId: 'parent-1', tutor: { id: 'tutor-1' } },
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new SessionService(prismaMock);

      const res = await service.parentConfirmSession('parent-1', 'sess-1', { rating: 5 });
      expect(res.session?.status).toBe(SessionStatus.CONFIRMED);
      expect(txMock.class.updateMany).toHaveBeenCalledWith({
        where: { id: 'cls-1', remainingSessions: { gt: 0 } },
        data: { remainingSessions: { decrement: 1 } },
      });
    });

    it('tutorAcceptAndDeposit chặn bấm đúp không tạo 2 giao dịch cọc', async () => {
      const txMock = {
        tutorRequest: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        transaction: { create: jest.fn() },
      };
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'req-1',
            proposedTutorId: 'tutor-1',
            clientApprovedAt: new Date(),
            depositPaid: false,
            status: RequestStatus.CONSULTING,
            sessionsPerWeek: 2,
            depositAmount: 500000,
            scheduleNotes: '',
            parent: { fullName: 'PH', address: 'HN', user: { phone: '0900000001' } },
          }),
        },
        tutor: {
          findUnique: jest.fn().mockResolvedValue({ status: 'ACTIVE', approvalStatus: 'APPROVED' }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new MatchingService(prismaMock);

      await expect(
        service.tutorAcceptAndDeposit('tutor-1', 'req-1', '/api/v1/uploads/deposit-receipt/tutor-1_bill.jpg'),
      ).rejects.toThrow(ConflictException);
      expect(txMock.transaction.create).not.toHaveBeenCalled();
    });
  });

  describe('TC-05: Hoàn cọc tự động khi Hủy yêu cầu hoặc Rematch sau khi đã cọc', () => {
    it('cancelRequest tự sinh RefundSlip 100% khi gia sư đã nộp cọc', async () => {
      const txMock = {
        tutorRequest: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'req-1', status: RequestStatus.CANCELLED }),
        },
        refundSlip: { create: jest.fn().mockResolvedValue({ id: 'slip-1' }) },
        transaction: { create: jest.fn().mockResolvedValue({}) },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'req-1',
            parentId: 'parent-1',
            proposedTutorId: 'tutor-1',
            depositPaid: true,
            depositAmount: 500000,
            sessionsPerWeek: 2,
            subject: 'Toán',
            grade: 'Lớp 9',
            status: RequestStatus.CONSULTING,
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new MatchingService(prismaMock);

      const res = await service.cancelRequest('parent-1', 'req-1');
      expect(res.refundCreated).toBe(true);
      expect(txMock.refundSlip.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            tutorId: 'tutor-1',
            amount: 500000,
            reasonType: 'PARENT_CANCELLED_AFTER_DEPOSIT',
          }),
        }),
      );
      expect(txMock.transaction.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ type: TransactionType.DEPOSIT_REFUNDED, amount: 500000 }),
        }),
      );
    });

    it('rematchRequest tự sinh RefundSlip 100% khi GS cũ đã nộp cọc', async () => {
      const txMock = {
        tutorRequest: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
          findUnique: jest.fn().mockResolvedValue({ id: 'req-1', status: RequestStatus.PUBLISHED }),
        },
        classApplication: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        refundSlip: { create: jest.fn().mockResolvedValue({}) },
        transaction: { create: jest.fn().mockResolvedValue({}) },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        tutorRequest: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'req-1',
            proposedTutorId: 'tutor-1',
            depositPaid: true,
            depositAmount: 750000,
            sessionsPerWeek: 3,
            subject: 'Vật lý',
            grade: 'Lớp 10',
            status: RequestStatus.CONSULTING,
            deletedAt: null,
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new MatchingService(prismaMock);

      const res = await service.rematchRequest('req-1');
      expect(res.refundCreated).toBe(true);
      expect(txMock.refundSlip.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ amount: 750000, reasonType: 'ADMIN_REMATCH_AFTER_DEPOSIT' }),
        }),
      );
    });
  });

  describe('TC-06: Kiểm tra State Machine chặt chẽ', () => {
    it('parentDisputeSession từ chối khiếu nại buổi đã CONFIRMED', async () => {
      const prismaMock: any = {
        session: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'sess-1',
            status: SessionStatus.CONFIRMED,
            deletedAt: null,
            class: { parentId: 'parent-1' },
          }),
        },
      };
      const service = new SessionService(prismaMock);

      await expect(
        service.parentDisputeSession('parent-1', 'sess-1', { reason: 'Tranh chấp' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('evaluateTrialClient từ chối nếu chưa nộp cọc, chưa chốt lịch hoặc chưa qua giờ dạy thử (và cho phép tự mở đánh giá khi đã qua giờ)', async () => {
      const futureDate = new Date(Date.now() + 2 * 60 * 60 * 1000);
      const pastDate = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const txMock = {
        tutorRequest: {
          update: jest.fn().mockResolvedValue({ id: 'req-1', trialCompleted: true, clientTrialPassed: true }),
        },
        notification: { create: jest.fn().mockResolvedValue({}) },
      };
      const prismaMock: any = {
        tutorRequest: {
          findFirst: jest
            .fn()
            .mockResolvedValueOnce({
              id: 'req-1',
              status: RequestStatus.CONSULTING,
              proposedTutorId: 'tutor-1',
              depositPaid: false,
              trialCompleted: false,
            })
            .mockResolvedValueOnce({
              id: 'req-1',
              status: RequestStatus.CONSULTING,
              proposedTutorId: 'tutor-1',
              depositPaid: true,
              trialCompleted: false,
              trialScheduleTutor: null,
            })
            .mockResolvedValueOnce({
              id: 'req-1',
              status: RequestStatus.CONSULTING,
              proposedTutorId: 'tutor-1',
              depositPaid: true,
              trialCompleted: false,
              trialScheduleTutor: 'Đồng ý',
              trialDate: futureDate,
            })
            .mockResolvedValueOnce({
              id: 'req-1',
              subject: 'Toán',
              studentId: 'stu-1',
              sessionsPerWeek: 2,
              status: RequestStatus.CONSULTING,
              proposedTutorId: 'tutor-1',
              depositPaid: true,
              trialCompleted: false,
              trialScheduleTutor: 'Đồng ý',
              trialDate: pastDate,
              clientTrialPassed: null,
              tutorOfficialAccepted: null,
            }),
        },
        classSchedule: { findMany: jest.fn().mockResolvedValue([]) },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new MatchingService(prismaMock);

      await expect(
        service.evaluateTrialClient('parent-1', 'req-1', { passed: true }),
      ).rejects.toThrow(/chưa hoàn tất xác nhận nhận lớp/);
      await expect(
        service.evaluateTrialClient('parent-1', 'req-1', { passed: true }),
      ).rejects.toThrow(/chưa được gia sư đồng ý/);
      await expect(
        service.evaluateTrialClient('parent-1', 'req-1', { passed: true }),
      ).rejects.toThrow(/Chưa qua giờ dạy thử/);

      const result = await service.evaluateTrialClient('parent-1', 'req-1', {
        passed: true,
        finalSessionsPerWeek: 2,
        schedules: [
          { dayOfWeek: 2, slotStart: '19:00', slotEnd: '20:30' },
          { dayOfWeek: 4, slotStart: '19:00', slotEnd: '20:30' },
        ],
      });
      expect(result.pendingTutorConfirmation).toBe(true);
      expect(txMock.tutorRequest.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            trialCompleted: true,
            clientTrialPassed: true,
          }),
        }),
      );
    });

    it('RefundSlip chặn nhảy cóc trạng thái (PENDING_TRANSFER không thể confirm/dispute; COMPLETED không thể transfer lại)', async () => {
      const prismaMock: any = {
        refundSlip: {
          findUnique: jest.fn().mockResolvedValue({ id: 'slip-1', status: RefundStatus.COMPLETED }),
          findFirst: jest.fn().mockResolvedValue({ id: 'slip-2', tutorId: 't1', status: RefundStatus.PENDING_TRANSFER }),
        },
      };
      const finance = new FinanceService(prismaMock);

      await expect(
        finance.adminConfirmTransfer('slip-1', { transferTxCode: 'FT123' }, 'admin-1'),
      ).rejects.toThrow(BadRequestException);
      await expect(finance.tutorConfirmReceivedRefund('t1', 'slip-2')).rejects.toThrow(
        BadRequestException,
      );
      await expect(
        finance.tutorReportNotReceivedRefund('t1', 'slip-2', 'Chưa nhận được'),
      ).rejects.toThrow(BadRequestException);
    });

    it('proposeTutor chặn đè yêu cầu đã cọc; tutorRejectAssignment chặn từ chối sau cọc; adminVerdictTrial chặn gọi đúp', async () => {
      const txMock = {
        tutorRequest: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
        refundSlip: { create: jest.fn() },
        transaction: { create: jest.fn() },
      };
      const prismaMock: any = {
        tutorRequest: {
          findUnique: jest
            .fn()
            .mockResolvedValueOnce({
              id: 'req-1',
              status: RequestStatus.CONSULTING,
              depositPaid: true,
              proposedTutorId: 't-old',
            })
            .mockResolvedValueOnce({
              id: 'req-2',
              status: RequestStatus.CONSULTING,
              depositPaid: true,
              proposedTutorId: 't-1',
              clientTrialPassed: false,
              deletedAt: null,
            }),
          findFirst: jest.fn().mockResolvedValue({
            id: 'req-1',
            status: RequestStatus.CONSULTING,
            depositPaid: true,
            proposedTutorId: 't-old',
          }),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const matching = new MatchingService(prismaMock);

      await expect(matching.proposeTutor('req-1', 't-new')).rejects.toThrow(BadRequestException);
      await expect(matching.tutorRejectAssignment('t-old', 'req-1')).rejects.toThrow(
        BadRequestException,
      );
      await expect(
        matching.adminVerdictTrial('req-2', { verdict: 'FAILED_NO_FAULT' }, 'admin-1'),
      ).rejects.toThrow(ConflictException);
      expect(txMock.refundSlip.create).not.toHaveBeenCalled();
    });

    it('getPublishedRequestsForTutors không trả address/fullName (chống lộ PII trước cọc)', async () => {
      const prismaMock: any = {
        tutorRequest: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'req-pub',
              subject: 'Toán',
              grade: 'Lớp 9',
              student: { grade: 'Lớp 9' },
              parent: { district: 'Cầu Giấy', province: 'Hà Nội' },
              classApplications: [],
            },
          ]),
        },
      };
      const matching = new MatchingService(prismaMock);
      const list = await matching.getPublishedRequestsForTutors('t-1');
      expect((list[0] as any).address).toBeUndefined();
      expect((list[0] as any).parent.fullName).toBeUndefined();
      expect((list[0] as any).student.fullName).toBeUndefined();
    });
  });

  describe('Bảng đối soát buổi học & học phí tháng (FinanceService)', () => {
    it('chỉ tính học phí từ các buổi CONFIRMED và chặn IDOR người ngoài', async () => {
      const prismaMock: any = {
        class: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'cls-1',
            parentId: 'parent-1',
            tutorId: 'tutor-1',
            hourlyRate: 250000,
            status: 'TEACHING',
            deletedAt: null,
            student: { fullName: 'Bé A' },
            parent: { fullName: 'PH A' },
            tutor: { fullName: 'GS A' },
            tutorRequest: { subject: 'Toán', grade: 'Lớp 9' },
          }),
        },
        session: {
          findMany: jest.fn().mockResolvedValue([
            { id: '1', status: SessionStatus.CONFIRMED, scheduledTime: new Date('2026-12-05') },
            { id: '2', status: SessionStatus.CONFIRMED, scheduledTime: new Date('2026-12-10') },
            { id: '3', status: SessionStatus.ATTENDED, scheduledTime: new Date('2026-12-12') },
            { id: '4', status: SessionStatus.DISPUTED, scheduledTime: new Date('2026-12-15') },
            { id: '5', status: SessionStatus.CANCELLED_BY_STUDENT, scheduledTime: new Date('2026-12-18') },
          ]),
        },
      };
      const service = new FinanceService(prismaMock);

      // Chặn IDOR gia sư khác
      await expect(
        service.getClassMonthlyStatement('cls-1', { role: UserRole.TUTOR, profileId: 'tutor-stranger' }, 12, 2026),
      ).rejects.toThrow(ForbiddenException);

      // Tính đúng học phí 2 buổi CONFIRMED * 250.000 = 500.000đ
      const stmt = await service.getClassMonthlyStatement(
        'cls-1',
        { role: UserRole.TUTOR, profileId: 'tutor-1' },
        12,
        2026,
      );
      expect(stmt.summary.confirmedCount).toBe(2);
      expect(stmt.summary.attendedPendingCount).toBe(1);
      expect(stmt.summary.disputedCount).toBe(1);
      expect(stmt.summary.cancelledCount).toBe(1);
      expect(stmt.summary.estimatedTuition).toBe(500000);
    });
  });

  describe('LeaveService: từ chối đơn xin nghỉ & triggerAutoConfirm trừ buổi', () => {
    it('rejectTutorLeave từ chối thành công đúng chủ lớp', async () => {
      const prismaMock: any = {
        tutorLeave: {
          findUnique: jest
            .fn()
            .mockResolvedValueOnce({ id: 'lv-1', session: { class: { parentId: 'parent-1' } } })
            .mockResolvedValueOnce({ id: 'lv-1', status: LeaveStatus.REJECTED }),
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        },
      };
      const service = new LeaveService(prismaMock);

      const res = await service.rejectTutorLeave('parent-1', 'lv-1');
      expect(res.leave?.status).toBe(LeaveStatus.REJECTED);
    });

    it('triggerAutoConfirm trừ remainingSessions khi tự duyệt buổi quá 48h', async () => {
      const txMock = {
        session: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        class: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      };
      const prismaMock: any = {
        session: {
          findMany: jest.fn().mockResolvedValue([
            { id: 's-old', class: { id: 'cls-1' } },
          ]),
        },
        $transaction: jest.fn((cb: any) => cb(txMock)),
      };
      const service = new SessionService(prismaMock);

      const res = await service.triggerAutoConfirm();
      expect(res.confirmedCount).toBe(1);
      expect(txMock.class.updateMany).toHaveBeenCalledWith({
        where: { id: 'cls-1', remainingSessions: { gt: 0 } },
        data: { remainingSessions: { decrement: 1 } },
      });
    });
  });
});
