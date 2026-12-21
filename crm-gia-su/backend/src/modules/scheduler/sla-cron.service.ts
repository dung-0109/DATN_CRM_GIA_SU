import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SessionService } from '../session/session.service';
import { FinanceService } from '../finance/finance.service';

@Injectable()
export class SlaCronService {
  private readonly logger = new Logger(SlaCronService.name);

  constructor(
    private readonly sessionService: SessionService,
    private readonly financeService: FinanceService,
  ) {}

  /**
   * Chạy mỗi giờ:
   * 1. Tự động xác nhận các buổi học ATTENDED quá 48h (trừ remainingSessions).
   * 2. Tự động hoàn tất các phiếu hoàn cọc TRANSFERRED quá 72h nếu gia sư không khiếu nại.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleHourlySlaJobs() {
    try {
      const sessionRes = await this.sessionService.triggerAutoConfirm();
      if (sessionRes.confirmedCount && sessionRes.confirmedCount > 0) {
        this.logger.log(`[SLA 48h] ${sessionRes.message}`);
      }
    } catch (err: any) {
      this.logger.error(`[SLA 48h] Lỗi auto-confirm buổi học: ${err?.message}`);
    }

    try {
      const refundRes = await this.financeService.autoCompleteTransferredRefundSlips();
      if (refundRes.completedCount > 0) {
        this.logger.log(`[SLA 72h] ${refundRes.message}`);
      }
    } catch (err: any) {
      this.logger.error(`[SLA 72h] Lỗi auto-complete phiếu hoàn cọc: ${err?.message}`);
    }
  }
}
