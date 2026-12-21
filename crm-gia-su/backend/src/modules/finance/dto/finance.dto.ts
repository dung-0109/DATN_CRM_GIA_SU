import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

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

export class ResolveWarrantyDto {
  @IsIn(['REPLACE_TUTOR', 'DISMISS'], { message: 'Hành động xử lý bảo hành không hợp lệ' })
  action: 'REPLACE_TUTOR' | 'DISMISS';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class TransferRefundSlipDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập mã giao dịch chuyển khoản hoàn cọc' })
  @MaxLength(100)
  transferTxCode: string;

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
  @IsString()
  @IsNotEmpty()
  resolution: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
