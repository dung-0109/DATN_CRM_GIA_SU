import { Global, Module } from '@nestjs/common';
import { AuditLogService } from './audit.service';
import { AuditLogController } from './audit.controller';
import { PrismaService } from '../../prisma.service';

@Global()
@Module({
  controllers: [AuditLogController],
  providers: [AuditLogService, PrismaService],
  exports: [AuditLogService],
})
export class AuditModule {}
