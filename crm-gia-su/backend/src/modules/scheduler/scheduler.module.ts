import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SlaCronService } from './sla-cron.service';
import { SessionModule } from '../session/session.module';
import { FinanceModule } from '../finance/finance.module';

@Module({
  imports: [ScheduleModule.forRoot(), SessionModule, FinanceModule],
  providers: [SlaCronService],
})
export class SchedulerModule {}
