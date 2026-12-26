import { IsNotEmpty, Matches, MinLength, MaxLength, IsIn, IsEmail } from 'class-validator';
import { UserRole } from '@prisma/client';

export class RegisterDto {
  @IsNotEmpty({ message: 'Email không được để trống' })
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email: string;

  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  @Matches(/^0\d{9}$|^84\d{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  phone: string;

  @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
  @MinLength(6, { message: 'Mật khẩu phải dài tối thiểu 6 ký tự' })
  @MaxLength(30, { message: 'Mật khẩu tối đa 30 ký tự' })
  password: string;

  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  fullName: string;

  @IsNotEmpty({ message: 'Role không được để trống' })
  @IsIn([UserRole.PARENT, UserRole.TUTOR], { message: 'Role phải là PARENT hoặc TUTOR' })
  role: UserRole;

  @IsNotEmpty({ message: 'Vui lòng nhập mã xác thực OTP đã gửi về email' })
  @Matches(/^\d{6}$/, { message: 'Mã OTP phải gồm đúng 6 chữ số' })
  otp: string;
}
