import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ScheduleSlotDto } from '../../crm/dto/crm.dto';

export class ProposeTutorDto {
  @IsUUID('4', { message: 'Mã gia sư không hợp lệ' })
  tutorId: string;
}

export class VerdictTrialDto {
  @IsIn(['FAILED_NO_FAULT', 'FAILED_TUTOR_FAULT'], {
    message: 'Phán quyết phải là FAILED_NO_FAULT hoặc FAILED_TUTOR_FAULT',
  })
  verdict: 'FAILED_NO_FAULT' | 'FAILED_TUTOR_FAULT';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class UpdateRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  subject?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  grade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  scheduleNotes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  sessionsPerWeek?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(50000)
  budgetPerSession?: number;

  @IsOptional()
  @IsIn(['MALE', 'FEMALE', 'ANY'])
  tutorGenderPref?: string;

  @IsOptional()
  @IsIn(['OFFLINE', 'ONLINE', 'HYBRID'])
  learningMode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsIn(['STUDENT', 'TEACHER', 'ANY'])
  tutorTypePref?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  requirements?: string;
}

export class OptionalReasonDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;
}

export class ProposeTrialScheduleDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lịch dạy thử đề xuất' })
  @MaxLength(500)
  trialSchedule: string;

  @IsOptional()
  @IsString()
  trialDate?: string;
}

export class EvaluateTrialClientDto {
  @IsBoolean({ message: 'Trường passed phải là true hoặc false' })
  passed: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(7)
  finalSessionsPerWeek?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleSlotDto)
  schedules?: ScheduleSlotDto[];

  @IsOptional()
  @IsString()
  startDate?: string;
}

export class RespondTrialScheduleDto {
  @IsBoolean({ message: 'Trường agree phải là true hoặc false' })
  agree: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  counterSchedule?: string;
}

export class TutorTrialNotesDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập nhận xét buổi dạy thử' })
  @MaxLength(2000)
  notes: string;
}

export class ApplyCoverLetterDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  coverLetter?: string;
}
