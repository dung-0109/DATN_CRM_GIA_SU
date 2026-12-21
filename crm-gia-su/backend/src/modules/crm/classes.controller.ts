import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { GenerateMonthlySessionsDto, SetClassSchedulesDto } from './dto/crm.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('api/v1/classes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  async getClasses(@CurrentUser() user: any) {
    return this.classesService.getClasses(user);
  }

  @Get(':id')
  async getClassDetail(@Param('id') id: string, @CurrentUser() user: any) {
    return this.classesService.getClassDetail(id, user);
  }

  @Post(':id/schedules')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  async setSchedules(
    @Param('id') classId: string,
    @Body() body: SetClassSchedulesDto,
    @CurrentUser() user: any,
  ) {
    return this.classesService.setSchedules(classId, body.schedules, user);
  }

  @Post(':id/generate-monthly-sessions')
  @Roles(UserRole.PARENT, UserRole.TUTOR, UserRole.ADMIN)
  async generateMonthlySessions(
    @Param('id') classId: string,
    @Body() body: GenerateMonthlySessionsDto,
    @CurrentUser() user: any,
  ) {
    return this.classesService.generateMonthlySessions(classId, body, user);
  }
}
