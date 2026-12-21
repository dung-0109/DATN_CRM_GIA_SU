import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { MatchingModule } from './modules/matching/matching.module';
import { FinanceModule } from './modules/finance/finance.module';
import { SessionModule } from './modules/session/session.module';
import { LeaveModule } from './modules/leave/leave.module';
import { CrmModule } from './modules/crm/crm.module';
import { StudentsModule } from './modules/students/students.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditModule } from './modules/audit/audit.module';
import { SchedulerModule } from './modules/scheduler/scheduler.module';
import { KarmaModule } from './modules/karma/karma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000,
        limit: 120,
      },
    ]),
    AuthModule,
    MatchingModule,
    FinanceModule,
    SessionModule,
    LeaveModule,
    CrmModule,
    StudentsModule,
    UploadsModule,
    NotificationsModule,
    AuditModule,
    SchedulerModule,
    KarmaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
