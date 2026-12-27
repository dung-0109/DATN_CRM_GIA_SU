import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class RecordAttendanceDto {
  @IsOptional()
  @IsUUID('4', { message: 'sessionId không hợp lệ' })
  sessionId?: string;

  @IsUUID('4', { message: 'classId không hợp lệ' })
  classId: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng chọn giờ bắt đầu' })
  startTime: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng chọn giờ kết thúc' })
  endTime: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}

export class ConfirmSessionDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  feedback?: string;
}

export class DisputeSessionDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do khiếu nại buổi học' })
  @MaxLength(1000)
  reason: string;
}

export class ResolveDisputeSessionDto {
  @IsIn(['RESOLVED_CONFIRM', 'RESOLVED_CANCEL'], {
    message: 'Kết quả giải quyết khiếu nại không hợp lệ (chỉ chấp nhận RESOLVED_CONFIRM hoặc RESOLVED_CANCEL)',
  })
  outcome: 'RESOLVED_CONFIRM' | 'RESOLVED_CANCEL';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
