import { IsNotEmpty, Matches, MinLength, MaxLength, Length } from 'class-validator';

export class ResetPasswordDto {
  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  @Matches(/^0\d{9}$|^84\d{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  phone: string;

  @IsNotEmpty({ message: 'Mã OTP không được để trống' })
  @Length(6, 6, { message: 'Mã OTP phải gồm đúng 6 chữ số' })
  @Matches(/^\d{6}$/, { message: 'Mã OTP chỉ được chứa chữ số' })
  otp: string;

  @IsNotEmpty({ message: 'Mật khẩu mới không được để trống' })
  @MinLength(6, { message: 'Mật khẩu mới phải dài tối thiểu 6 ký tự' })
  @MaxLength(30, { message: 'Mật khẩu tối đa 30 ký tự' })
  newPassword: string;
}