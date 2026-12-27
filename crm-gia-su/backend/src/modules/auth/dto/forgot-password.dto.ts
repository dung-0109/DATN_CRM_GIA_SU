import { IsEmail, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  identifier?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email?: string;

  @IsOptional()
  @Matches(/^0\d{9}$|^84\d{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  phone?: string;
}
