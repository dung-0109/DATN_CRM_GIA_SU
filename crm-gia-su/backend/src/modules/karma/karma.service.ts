import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

export interface AdjustKarmaInput {
  tutorId: string;
  delta: number;
  reason: string;
  refType: 'TRIAL' | 'LEAVE' | 'DISPUTE' | 'REVIEW' | 'MANUAL';
  refId?: string;
}

export function getKarmaStatus(score: number) {
  if (score >= 110) {
    return { level: 'TRUSTED', label: 'Gia sư Uy tín', restricted: false };
  }
  if (score >= 60) {
    return { level: 'NORMAL', label: 'Bình thường', restricted: false };
  }
  if (score >= 40) {
    return { level: 'WARNING', label: 'Cảnh báo uy tín', restricted: false };
  }
  return { level: 'RESTRICTED', label: 'Tạm khóa nhận lớp', restricted: true };
}

@Injectable()
export class KarmaService {
  private readonly logger = new Logger(KarmaService.name);

  constructor(private readonly prisma: PrismaService) {}

  async adjustKarma(input: AdjustKarmaInput, txClient?: any) {
    const db = txClient || this.prisma;
    try {
      const tutor = await db.tutor.findUnique({
        where: { id: input.tutorId },
        select: { karmaScore: true },
      });
      if (!tutor) return null;

      const nextScore = Math.min(150, Math.max(0, Number(tutor.karmaScore ?? 100) + input.delta));
      await db.tutor.update({
        where: { id: input.tutorId },
        data: { karmaScore: nextScore },
      });
      const log = await db.karmaLog.create({
        data: {
          tutorId: input.tutorId,
          delta: input.delta,
          reason: input.reason,
          refType: input.refType,
          refId: input.refId || null,
        },
      });
      return { previousScore: tutor.karmaScore, nextScore, log };
    } catch (err: any) {
      this.logger.warn(`Không thể cập nhật Karma cho tutor ${input.tutorId}: ${err?.message}`);
      return null;
    }
  }

  async getKarmaHistory(tutorId: string, limit = 30) {
    const [tutor, logs] = await Promise.all([
      this.prisma.tutor.findUnique({
        where: { id: tutorId },
        select: { id: true, fullName: true, karmaScore: true },
      }),
      this.prisma.karmaLog.findMany({
        where: { tutorId },
        orderBy: { createdAt: 'desc' },
        take: Math.min(Math.max(Number(limit) || 30, 1), 100),
      }),
    ]);

    const score = Number(tutor?.karmaScore ?? 100);
    return {
      tutorId,
      fullName: tutor?.fullName || null,
      karmaScore: score,
      status: getKarmaStatus(score),
      logs,
    };
  }
}
