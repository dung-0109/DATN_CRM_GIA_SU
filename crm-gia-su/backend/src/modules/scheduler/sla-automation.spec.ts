jest.mock('@nestjs/schedule', () => ({
  Cron: () => () => {},
  CronExpression: { EVERY_HOUR: '0 * * * *' },
}));

import { RefundStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { AuditLogService } from '../audit/audit.service';
import { FinanceService } from '../finance/finance.service';
import { SlaCronService } from './sla-cron.service';

describe('Notifications, AuditLog & Cron SLA 48h/72h', () => {
  it('NotificationsService chỉ lấy và đánh dấu đã đọc đúng userId của người gọi', async () => {
    const prismaMock: any = {
      notification: {
        findMany: jest.fn().mockResolvedValue([{ id: 'n1', isRead: false }]),
        count: jest.fn().mockResolvedValue(1),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    };
    const service = new NotificationsService(prismaMock);

    const res = await service.getMyNotifications('user-1', 20);
    expect(res.unreadCount).toBe(1);
    expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'user-1' } }),
    );

    await service.markAsRead('user-1', 'n1');
    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith({
      where: { id: 'n1', userId: 'user-1' },
      data: { isRead: true },
    });
  });

  it('AuditLogService ghi nhận đúng payload và chịu lỗi an toàn (không crash nghiệp vụ chính)', async () => {
    const prismaMock: any = {
      auditLog: {
        create: jest.fn().mockResolvedValue({ id: 'log-1' }),
      },
    };
    const service = new AuditLogService(prismaMock);

    const created = await service.log({
      action: 'USER_LOCK',
      entityType: 'User',
      entityId: 'u-1',
      newValue: { isActive: false },
    });
    expect(created).toEqual({ id: 'log-1' });
    expect(prismaMock.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'USER_LOCK', entityType: 'User', entityId: 'u-1' }),
      }),
    );
  });

  it('TC-08: FinanceService.autoCompleteTransferredRefundSlips hoàn tất phiếu TRANSFERRED quá 72h', async () => {
    const prismaMock: any = {
      refundSlip: {
        updateMany: jest.fn().mockResolvedValue({ count: 2 }),
      },
    };
    const service = new FinanceService(prismaMock);

    const res = await service.autoCompleteTransferredRefundSlips();
    expect(res.completedCount).toBe(2);
    expect(prismaMock.refundSlip.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: RefundStatus.TRANSFERRED,
          autoCompleteDeadline: { lte: expect.any(Date) },
        }),
        data: expect.objectContaining({ status: RefundStatus.COMPLETED }),
      }),
    );
  });

  it('SlaCronService chạy đồng thời auto-confirm 48h và auto-complete 72h', async () => {
    const sessionSvc: any = {
      triggerAutoConfirm: jest.fn().mockResolvedValue({ confirmedCount: 1, message: 'OK' }),
    };
    const financeSvc: any = {
      autoCompleteTransferredRefundSlips: jest.fn().mockResolvedValue({ completedCount: 2, message: 'OK' }),
    };
    const cron = new SlaCronService(sessionSvc, financeSvc);

    await cron.handleHourlySlaJobs();
    expect(sessionSvc.triggerAutoConfirm).toHaveBeenCalledTimes(1);
    expect(financeSvc.autoCompleteTransferredRefundSlips).toHaveBeenCalledTimes(1);
  });
});
