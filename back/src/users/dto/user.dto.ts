/**
 * User DTOs - اشیاء انتقال داده کاربران
 */
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsNumber, IsIn, Min, Max, MaxLength, IsEnum, IsArray, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { StoreStatus as PrismaStoreStatus, UserRole } from '@prisma/client';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';
import { ToBoolean } from '@/store/dto/store.dto';

export class UpdateProfileDto {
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

  @ApiPropertyOptional({ description: 'شماره تلفن' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ description: 'پسورد' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  password?: string;

  @ApiPropertyOptional({ description: 'آدرس آواتار' })
  @IsOptional()
  @IsString()
  avatar?: string;
}

export class CreateUserDto {
  @ApiProperty({ description: 'نام' })
  @IsString()
  username!: string

  @ApiProperty({ description: 'ایمیل' })
  @IsString()
  email!: string

  @ApiPropertyOptional({ description: 'شماره تلفن' })
  @IsOptional()
  @IsString()
  phone?: string

  @ApiProperty({ description: 'پسورد' })
  @IsString()
  password!: string

  @ApiPropertyOptional({ description: 'نام' })
  @IsOptional()
  @IsString()
  firstName?: string

  @ApiPropertyOptional({ description: 'نام خانوادگی' })
  @IsOptional()
  @IsString()
  lastName?: string

  @ApiPropertyOptional({ description: 'اواتار' })
  @IsOptional()
  @IsString()
  avatar?: string

  @ApiPropertyOptional({ description: 'سطح کاربری', enum: UserRole })
  @IsOptional()
  @IsString()
  @IsEnum(UserRole)
  role?: UserRole

  @ApiPropertyOptional({
    description: 'دسترسی‌ها',
    type: [String],
    example: ['read:products', 'write:orders'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @ApiPropertyOptional({ description: 'فعال بودن' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean

  @ApiPropertyOptional({ description: 'تایید شده' })
  @IsOptional()
  @IsBoolean()
  isVerified?: boolean

  @ApiPropertyOptional({ description: 'تایید شدن ایمیل' })
  @IsOptional()
  @IsBoolean()
  emailVerified?: boolean
}

export class UpdateUserDto extends PartialType(CreateUserDto) { }
export class BecomeSellerDto {
  @ApiProperty({ description: 'نام فروشگاه' })
  @IsString()
  @MaxLength(200)
  storeName!: string;

  @ApiPropertyOptional({ description: 'توضیحات فروشگاه (فارسی)' })
  @IsOptional()
  @IsString()
  storeDescription?: string;
}

export class VerifySellerDto {
  @IsOptional()
  @ApiProperty({ description: 'وضعیت', enum: ['approved', 'rejected'] })
  @IsString()
  @IsIn(['approved', 'rejected'])
  status?: PrismaStoreStatus;

  @ApiPropertyOptional({ description: 'دلیل رد درخواست' })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ description: 'درصد کمیسیون (۰ تا ۱۰۰)' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  commissionRate?: number;
}

export class UserFilterDto extends DefaultQueryDto {
  @ApiPropertyOptional({ description: 'نقش کاربر', enum: ['buyer', 'seller', 'admin'] })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiPropertyOptional({ description: 'فعال بودن' })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  isActive?: boolean

  @ApiPropertyOptional({ description: 'تایید بودن' })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  isVerified?: boolean

  @ApiPropertyOptional({ description: 'عبارت جستجو' })
  @IsOptional()
  @IsString()
  search?: string;
}