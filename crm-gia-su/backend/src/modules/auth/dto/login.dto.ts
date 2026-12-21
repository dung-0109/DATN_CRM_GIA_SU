import { IsIn, IsNotEmpty, IsOptional, MinLength, MaxLength } from 'class-validator';

export class LoginDto {
  @IsOptional()
  identifier?: string;

  @IsOptional()
  phone?: string;

  @IsOptional()
  @IsIn(['USER', 'ADMIN'], { message: 'Cổng đăng nhập không hợp lệ' })
  portal?: 'USER' | 'ADMIN';

  @IsNotEmpty({ message: 'Mật khẩu không được để trống' })
  @MinLength(6, { message: 'Mật khẩu phải dài tối thiểu 6 ký tự' })
  @MaxLength(30, { message: 'Mật khẩu tối đa 30 ký tự' })
  password: string;
}
