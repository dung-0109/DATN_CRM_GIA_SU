import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

export interface AuditLogInput {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: any;
  newValue?: any;
  ipAddress?: string | null;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly prisma: PrismaService) {}

  async log(input: AuditLogInput) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          userId: input.userId || null,
          action: input.action,
          entityType: input.entityType,
          entityId: input.entityId,
          oldValue: input.oldValue ?? undefined,
          newValue: input.newValue ?? undefined,
          ipAddress: input.ipAddress || null,
        },
      });
    } catch (err: any) {
      this.logger.warn(`Không thể ghi AuditLog [${input.action}]: ${err?.message}`);
      return null;
    }
  }

  async findRecent(params: { entityType?: string; limit?: number }) {
    const parsedLimit = Number.isFinite(Number(params.limit)) ? Math.trunc(Number(params.limit)) : 50;
    const safeLimit = Math.min(Math.max(parsedLimit || 50, 1), 200);
    return this.prisma.auditLog.findMany({
      where: params.entityType ? { entityType: params.entityType } : undefined,
      include: {
        user: { select: { id: true, fullName: true, phone: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: safeLimit,
    });
  }
}
