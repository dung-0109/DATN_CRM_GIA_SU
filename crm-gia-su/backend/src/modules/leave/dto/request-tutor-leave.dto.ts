import { IsNotEmpty, IsUUID, IsString, IsISO8601, IsOptional, MaxLength } from 'class-validator';

export class RequestTutorLeaveDto {
  @IsNotEmpty({ message: 'Buổi học xin nghỉ không được để trống' })
  @IsUUID('4', { message: 'sessionId phải là UUID v4' })
  sessionId: string;

  @IsNotEmpty({ message: 'Lý do xin nghỉ không được để trống' })
  @IsString()
  @MaxLength(1000)
  reason: string;

  @IsOptional()
  @IsISO8601({ strict: true }, { message: 'rescheduleSuggested phải ở định dạng ISO8601 hợp lệ' })
  rescheduleSuggested?: string;
}
