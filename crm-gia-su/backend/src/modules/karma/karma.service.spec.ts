import { BadRequestException } from '@nestjs/common';
import { RequestStatus } from '@prisma/client';
import { KarmaService, getKarmaStatus } from './karma.service';
import { MatchingService } from '../matching/matching.service';
import { LeaveService } from '../leave/leave.service';
import { CrmService } from '../crm/crm.service';

describe('USP 2: Dynamic Karma & Reliability Engine', () => {
  it('phân loại đúng ngưỡng Karma (TRUSTED >= 110, WARNING < 60, RESTRICTED < 40)', () => {
    expect(getKarmaStatus(115)).toEqual({ level: 'TRUSTED', label: 'Gia sư Uy tín', restricted: false });
    expect(getKarmaStatus(100)).toEqual({ level: 'NORMAL', label: 'Bình thường', restricted: false });
    expect(getKarmaStatus(50)).toEqual({ level: 'WARNING', label: 'Cảnh báo uy tín', restricted: false });
    expect(getKarmaStatus(35)).toEqual({ level: 'RESTRICTED', label: 'Tạm khóa nhận lớp', restricted: true });
  });

  it('adjustKarma giới hạn điểm trong [0, 150] và ghi nhận KarmaLog', async () => {
    const prismaMock: any = {
      tutor: {
        findUnique: jest.fn().mockResolvedValueOnce({ karmaScore: 148 }).mockResolvedValueOnce({ karmaScore: 5 }),
        update: jest.fn().mockResolvedValue({}),
      },
      karmaLog: { create: jest.fn().mockResolvedValue({ id: 'kl-1' }) },
    };
    const karmaService = new KarmaService(prismaMock);

    const inc = await karmaService.adjustKarma({
      tutorId: 't1',
      delta: 5,
      reason: 'Dạy thử ĐẠT',
      refType: 'TRIAL',
    });
    expect(inc?.nextScore).toBe(150);

    const dec = await karmaService.adjustKarma({
      tutorId: 't1',
      delta: -15,
      reason: 'Dạy thử trượt lỗi GS',
      refType: 'TRIAL',
    });
    expect(dec?.nextScore).toBe(0);
    expect(prismaMock.karmaLog.create).toHaveBeenCalledTimes(2);
  });

  it('MatchingService chặn gia sư có karmaScore < 40 ứng tuyển lớp mới', async () => {
    const prismaMock: any = {
      tutorRequest: { findFirst: jest.fn().mockResolvedValue({ id: 'req-1', status: RequestStatus.NEW }) },
      tutor: {
        findUnique: jest.fn().mockResolvedValue({
          status: 'ACTIVE',
          approvalStatus: 'APPROVED',
          karmaScore: 30,
        }),
      },
    };
    const matching = new MatchingService(prismaMock);

    await expect(matching.applyForRequest('t-low', 'req-1')).rejects.toThrow(BadRequestException);
  });

  it('LeaveService trừ -5 Karma khi duyệt đơn gia sư báo nghỉ muộn < 24h', async () => {
    const karmaMock: any = { adjustKarma: jest.fn().mockResolvedValue({}) };
    const future = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const txMock = {
      tutorLeave: {
        findFirst: jest.fn().mockResolvedValue(null),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        findUnique: jest.fn().mockResolvedValue({ id: 'lv-1', status: 'APPROVED' }),
      },
      session: {
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        create: jest.fn().mockResolvedValue({}),
        findFirst: jest.fn().mockResolvedValue(null),
      },
      studentLeave: { findFirst: jest.fn().mockResolvedValue(null) },
    };
    const prismaMock: any = {
      tutorLeave: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'lv-1',
          tutorId: 't-1',
          sessionId: 's-1',
          status: 'PENDING',
          isLateLeave: true,
          rescheduleSuggested: future,
          session: {
            id: 's-1',
            classId: 'c-1',
            scheduledTime: new Date(),
            status: 'SCHEDULED',
            class: { parentId: 'p-1', studentId: 'st-1', tutorId: 't-1', status: 'TEACHING' },
          },
        }),
      },
      $transaction: jest.fn((cb: any) => cb(txMock)),
    };
    const leaveService = new LeaveService(prismaMock, karmaMock);

    await leaveService.approveTutorLeave('p-1', 'lv-1');
    expect(karmaMock.adjustKarma).toHaveBeenCalledWith(
      expect.objectContaining({ tutorId: 't-1', delta: -5, refType: 'LEAVE' }),
      txMock,
    );
  });

  it('CrmService.createParentReview chặn spam đánh giá 5 sao lặp lại và chặn sửa 5★ -> 4★ -> 5★ để cày Karma', async () => {
    const karmaMock: any = { adjustKarma: jest.fn().mockResolvedValue({}) };
    let storedReview: any = null;
    let karmaLogCount = 0;

    const txMock = {
      review: {
        count: jest.fn().mockImplementation(async () => (storedReview?.rating === 5 ? 1 : 0)),
        create: jest.fn().mockImplementation(async ({ data }: any) => {
          storedReview = { id: 'rev-1', ...data, editHistory: [], createdAt: new Date(), updatedAt: new Date() };
          return storedReview;
        }),
        update: jest.fn().mockImplementation(async ({ data }: any) => {
          storedReview = { ...storedReview, ...data, updatedAt: new Date() };
          return storedReview;
        }),
        aggregate: jest.fn().mockResolvedValue({ _avg: { rating: 5 } }),
      },
      karmaLog: {
        count: jest.fn().mockImplementation(async () => karmaLogCount),
      },
      tutor: { update: jest.fn().mockResolvedValue({}) },
    };
    karmaMock.adjustKarma.mockImplementation(async () => {
      karmaLogCount += 1;
      return {};
    });

    const prismaMock: any = {
      class: {
        findFirst: jest.fn().mockResolvedValue({ id: 'cls-1', parentId: 'p-1', tutorId: 't-1', status: 'TEACHING' }),
      },
      review: {
        findFirst: jest.fn().mockImplementation(async () => storedReview),
      },
      $transaction: jest.fn((cb: any) => cb(txMock)),
    };
    const crm = new CrmService(prismaMock, undefined, karmaMock);

    // Lần 1: 5 sao -> cộng +2 Karma
    await crm.createParentReview('p-1', { classId: 'cls-1', rating: 5, comment: 'Rất tốt' });
    // Lần 2 cùng lớp: sửa thành 4 sao -> không cộng
    await crm.createParentReview('p-1', { classId: 'cls-1', rating: 4, comment: 'Sửa xuống 4 sao' });
    // Lần 3: sửa lại 5 sao -> phải chặn không cộng thêm Karma
    await crm.createParentReview('p-1', { classId: 'cls-1', rating: 5, comment: 'Sửa lại 5 sao cày điểm' });

    expect(karmaMock.adjustKarma).toHaveBeenCalledTimes(1);
  });
});
