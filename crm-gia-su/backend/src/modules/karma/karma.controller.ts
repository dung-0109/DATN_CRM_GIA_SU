import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { KarmaService } from './karma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('api/v1/karma')
@UseGuards(JwtAuthGuard, RolesGuard)
export class KarmaController {
  constructor(private readonly karmaService: KarmaService) {}

  @Get('my')
  @Roles(UserRole.TUTOR)
  async getMyKarma(
    @CurrentUser('profileId') tutorId: string,
    @Query('limit') limit?: string,
  ) {
    return this.karmaService.getKarmaHistory(tutorId, limit ? Number(limit) : 30);
  }

  @Get('tutors/:tutorId')
  @Roles(UserRole.ADMIN)
  async getTutorKarma(
    @Param('tutorId') tutorId: string,
    @Query('limit') limit?: string,
  ) {
    return this.karmaService.getKarmaHistory(tutorId, limit ? Number(limit) : 30);
  }
}
