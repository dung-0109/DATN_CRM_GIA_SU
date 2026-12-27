import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ApprovalStatus, TutorStatus, TutorType, UserRole } from '@prisma/client';

const HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class ScheduleSlotDto {
  @Type(() => Number)
  @IsInt({ message: 'Thứ trong tuần phải là số nguyên (2–8)' })
  @Min(2, { message: 'Thứ trong tuần hợp lệ từ 2 (Thứ 2) đến 8 (Chủ Nhật)' })
  @Max(8, { message: 'Thứ trong tuần hợp lệ từ 2 (Thứ 2) đến 8 (Chủ Nhật)' })
  dayOfWeek: number;

  @IsString()
  @Matches(HHMM_REGEX, { message: 'Giờ bắt đầu phải theo định dạng HH:mm' })
  slotStart: string;

  @IsString()
  @Matches(HHMM_REGEX, { message: 'Giờ kết thúc phải theo định dạng HH:mm' })
  slotEnd: string;
}

export class SetClassSchedulesDto {
  @IsArray({ message: 'Danh sách lịch học phải là mảng' })
  @ArrayMinSize(1, { message: 'Vui lòng cung cấp ít nhất 1 khung giờ học' })
  @ValidateNested({ each: true })
  @Type(() => ScheduleSlotDto)
  schedules: ScheduleSlotDto[];
}

export class GenerateMonthlySessionsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2020)
  @Max(2100)
  year?: number;
}

export class UpdateTutorStatusDto {
  @IsEnum(TutorStatus, { message: 'Trạng thái gia sư phải là ACTIVE, PENDING_REVIEW hoặc BANNED' })
  status: TutorStatus;
}

export class AddBankAccountDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên ngân hàng' })
  @MaxLength(100)
  bankName: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập số tài khoản' })
  @MaxLength(50)
  accountNumber: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên chủ tài khoản' })
  @MaxLength(100)
  accountHolder: string;
}

export class UpdateSchedulesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleSlotDto)
  schedules: ScheduleSlotDto[];
}

export class UpdateTutorProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  gender?: string;

  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  identityNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  occupation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  qualification?: string;

  @IsOptional()
  @IsEnum(TutorType)
  tutorType?: TutorType;

  @IsOptional()
  @IsObject()
  publicProfile?: Record<string, any>;

  @IsOptional()
  @IsObject()
  certificatesJson?: Record<string, any>;

  @IsOptional()
  @IsString()
  email?: string;
}

export class AddTutorSubjectDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập môn học' })
  @MaxLength(100)
  subject: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập khối lớp' })
  @MaxLength(20)
  grade: string;
}

export class UpdateParentProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  district?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  province?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  occupation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  contactTimePref?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  preferredContactMethod?: string;

  @IsOptional()
  @IsString()
  familyNotes?: string;

  @IsOptional()
  @IsString()
  email?: string;
}

export class CreateParentReviewDto {
  @IsUUID('4', { message: 'Mã lớp học không hợp lệ' })
  classId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comment?: string;
}

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  @Matches(/^0\d{9}$|^84\d{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  phone: string;

  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  @MaxLength(100)
  fullName: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email?: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập mật khẩu khởi tạo (tối thiểu 6 ký tự)' })
  @MinLength(6, { message: 'Mật khẩu phải dài tối thiểu 6 ký tự' })
  @MaxLength(30, { message: 'Mật khẩu tối đa 30 ký tự' })
  password: string;

  @IsEnum(UserRole, { message: 'Vai trò phải là ADMIN, PARENT hoặc TUTOR' })
  role: UserRole;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  qualification?: string;

  @IsOptional()
  @IsString()
  occupation?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^0\d{9}$|^84\d{9}$/, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  email?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  qualification?: string;

  @IsOptional()
  @IsString()
  occupation?: string;
}

export class ReviewTutorChangeRequestDto {
  @IsIn(['APPROVED', 'REJECTED'], { message: 'Quyết định chỉ chấp nhận APPROVED hoặc REJECTED' })
  decision: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}

export class LockUserDto {
  @IsString()
  @IsNotEmpty({ message: 'Bắt buộc phải nhập lý do khi khóa tài khoản' })
  @MaxLength(500)
  lockReason: string;
}

export class ReviewTutorDto {
  @IsIn([
    ApprovalStatus.APPROVED,
    ApprovalStatus.REJECTED,
    ApprovalStatus.NEED_UPDATE,
    ApprovalStatus.PENDING_REVIEW,
    'NEEDS_UPDATE',
  ], { message: 'Trạng thái duyệt không hợp lệ' })
  status: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sections?: string[];
}

export class RespondReviewDto {
  @IsString()
  @IsNotEmpty({ message: 'Nội dung phản hồi không được để trống' })
  @MaxLength(1000)
  response: string;
}

export class UpdateDepositBankConfigDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng chọn ngân hàng nhận cọc' })
  @MaxLength(100)
  bankName: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng cung cấp mã ngân hàng VietQR' })
  @MaxLength(30)
  bankCode: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập số tài khoản nhận cọc' })
  @MaxLength(50)
  accountNumber: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên chủ tài khoản' })
  @MaxLength(120)
  accountHolder: string;
}
