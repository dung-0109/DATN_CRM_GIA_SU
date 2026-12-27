import { Injectable, Logger } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getMyNotifications(userId: string, limit = 30) {
    const parsedLimit = Number.isFinite(Number(limit)) ? Math.trunc(Number(limit)) : 30;
    const safeLimit = Math.min(Math.max(parsedLimit || 30, 1), 100);
    const [items, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: safeLimit,
      }),
      this.prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return { items, unreadCount };
  }

  async markAsRead(userId: string, notificationId: string) {
    await this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
    return { message: 'Đã đánh dấu thông báo đã đọc' };
  }

  async markAllAsRead(userId: string) {
    const res = await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { message: 'Đã đánh dấu tất cả thông báo là đã đọc', updatedCount: res.count };
  }

  async createSafe(input: {
    userId: string;
    type: NotificationType;
    title: string;
    content: string;
    deepLink?: string;
  }) {
    try {
      await this.prisma.notification.create({
        data: {
          userId: input.userId,
          type: input.type,
          title: input.title,
          content: input.content,
          deepLink: input.deepLink || null,
        },
      });
    } catch (err: any) {
      this.logger.warn(`Không thể tạo thông báo cho user ${input.userId}: ${err?.message}`);
    }
  }
}
