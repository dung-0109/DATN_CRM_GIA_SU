import { Global, Module } from '@nestjs/common';
import { KarmaService } from './karma.service';
import { KarmaController } from './karma.controller';
import { PrismaService } from '../../prisma.service';

@Global()
@Module({
  controllers: [KarmaController],
  providers: [KarmaService, PrismaService],
  exports: [KarmaService],
})
export class KarmaModule {}
