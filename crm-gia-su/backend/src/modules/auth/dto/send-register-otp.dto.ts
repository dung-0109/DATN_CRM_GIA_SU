import { IsEmail, IsNotEmpty, IsOptional, Matches, MaxLength } from 'class-validator';

export class SendRegisterOtpDto {
  @IsNotEmpty({ message: 'Email không được để trống' })
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsOptional()
  @Matches(/^0\d{9}$|^84\d{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  phone?: string;

  @IsOptional()
  @MaxLength(100)
  fullName?: string;
}
