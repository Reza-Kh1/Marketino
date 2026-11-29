/**
 * RegisterDto - DTO ثبت‌نام کاربر جدید
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsString, IsEmail, IsOptional, MinLength, MaxLength, Matches, length } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ description: 'نام کاربری', example: 'rezakhani', minLength: 3, maxLength: 50 })
  @IsString()
  @MinLength(3, { message: 'نام کاربری باید حداقل ۳ کاراکتر باشد' })
  @MaxLength(50, { message: 'نام کاربری حداکثر ۵۰ کاراکتر است' })
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'نام کاربری فقط شامل حروف انگلیسی، اعداد و زیرخط است' })
  username!: string;

  @ApiProperty({ description: 'ایمیل', example: 'reza@example.com' })
  @IsEmail({}, { message: 'فرمت ایمیل نامعتبر است' })
  email!: string;

  @ApiProperty({ description: 'رمز عبور', minLength: 6, maxLength: 100 })
  @IsString()
  @MinLength(6, { message: 'رمز عبور باید حداقل ۶ کاراکتر باشد' })
  @MaxLength(100)
  password!: string;

  @ApiPropertyOptional({ description: 'نام' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  firstName?: string;

  @ApiPropertyOptional({ description: 'نام خانوادگی' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  lastName?: string;
}

/**
 * LoginDto - DTO ورود کاربر
 */
export class LoginDto {
  @ApiProperty({ description: 'ایمیل یا نام کاربری', example: 'rezakhani' })
  @IsString()
  email!: string;

  @ApiProperty({ description: 'رمز عبور' })
  @IsString()
  password!: string;
}

export class LoginDtoPhone {
  @ApiProperty({ description: 'شماره تلفن کاربر', example: '093120152664' })
  @IsString()
  phone!: string;

  @ApiProperty({ description: 'رمز عبور' })
  @IsString()
  password!: string;
}

/**
 * ForgotPasswordDto - DTO فراموشی رمز عبور
 */
export class ForgotPasswordDto {
  @ApiProperty({ description: 'ایمیل حساب کاربری' })
  @IsEmail()
  email!: string;
}

/**
 * SendPhoneOtpDto - DTO ارسال کد به تلفن
 */
export class SendPhoneOtpDto {
  @ApiProperty({ description: 'شماره تلفن', example: '09123456789' })
  @IsString()
  @MinLength(10, { message: 'شماره تلفن نامعتبر است' })
  phone!: string;
}

export class VerifyResetCodeDto {
  @ApiProperty({ example: 'user@example.com', description: 'ایمیل کاربر' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '123456', description: 'کد ۶ رقمی ارسال شده' })
  @IsString()
  code!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: 'ایمیل کاربر' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '123456', description: 'کد ۶ رقمی ارسال شده' })
  @IsString()
  code!: string;

  @ApiProperty({ example: 'NewStrongPass123!', description: 'رمز عبور جدید' })
  @IsString()
  @MinLength(8)
  newPassword!: string;
}

export class VerifyEmailDto {
  @ApiProperty({ example: '123456', description: 'کد ۶ رقمی تأیید ایمیل' })
  @IsString()
  code!: string;
}