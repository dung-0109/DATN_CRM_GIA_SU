import { Module } from '@nestjs/common';
import { CrmService } from './crm.service';
import { CrmController } from './crm.controller';
import { ClassesController } from './classes.controller';
import { ClassesService } from './classes.service';
import { PrismaService } from '../../prisma.service';

@Module({
  controllers: [CrmController, ClassesController],
  providers: [CrmService, ClassesService, PrismaService],
  exports: [CrmService, ClassesService],
})
export class CrmModule {}
