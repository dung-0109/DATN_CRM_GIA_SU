import { IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class WarrantyClaimDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do yêu cầu đổi gia sư' })
  @MaxLength(1000)
  reason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class RequestCloseClassDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do muốn kết thúc lớp học' })
  @MaxLength(1000)
  reason: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class CloseClassDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;

  @IsOptional()
  @IsIn(['NO_TUTOR_FAULT', 'TUTOR_FAULT'])
  faultType?: 'NO_TUTOR_FAULT' | 'TUTOR_FAULT';

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(15)
  karmaPenalty?: number;

  @IsOptional()
  @IsBoolean()
  createRefundSlip?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  refundAmount?: number;
}

export class TutorConfirmCloseDto {
  @IsBoolean()
  agree: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class ResolveWarrantyDto {
  @IsIn(['REPLACE_TUTOR', 'DISMISS', 'CLOSE_CLASS'], { message: 'Hành động xử lý không hợp lệ' })
  action: 'REPLACE_TUTOR' | 'DISMISS' | 'CLOSE_CLASS';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;

  @IsOptional()
  @IsIn(['NO_TUTOR_FAULT', 'TUTOR_FAULT'])
  faultType?: 'NO_TUTOR_FAULT' | 'TUTOR_FAULT';

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(15)
  karmaPenalty?: number;

  @IsOptional()
  @IsBoolean()
  createRefundSlip?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  refundAmount?: number;
}

export class TransferRefundSlipDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  transferTxCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  receiptImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class DisputeRefundSlipDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do khiếu nại hoàn cọc' })
  @MaxLength(1000)
  reason: string;
}

export class ResolveRefundDisputeDto {
  @IsIn(['RESOLVED', 'RETRY'], { message: 'Hướng xử lý khiếu nại chỉ chấp nhận RESOLVED hoặc RETRY' })
  resolution: 'RESOLVED' | 'RETRY';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
