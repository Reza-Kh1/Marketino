import { IsString, IsOptional, IsNumber, IsBoolean, Min, IsUUID, IsInt, IsArray, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ToBoolean } from '@/store/dto/store.dto';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';
import { BannerPosition } from '@prisma/client';
import { Transform } from 'class-transformer';

export class CreateBannerDto {
    @ApiProperty({ example: 'ارسال با پست' })
    @IsString()
    title!: string;

    @ApiProperty({ example: 'https://cdn.example.com/banner.jpg' })
    @IsString()
    image!: string;

    @ApiPropertyOptional({ example: 'https://cdn.example.com/banner-mobile.jpg' })
    @IsOptional()
    @IsString()
    imageMobile?: string;

    @ApiPropertyOptional({ example: 'ارسال رایگان با پست' })
    @IsOptional()
    @IsString()
    subtitle?: string;

    @ApiPropertyOptional({ example: '/products/123' })
    @IsOptional()
    @IsString()
    link?: string;

    @ApiPropertyOptional({ example: 'همین حالا بخر' })
    @IsOptional()
    @IsString()
    ctaText?: string;

    @ApiPropertyOptional({ example: '#ffffff' })
    @IsOptional()
    @IsString()
    ctaColor?: string;

    @ApiPropertyOptional({ example: '#ff5722' })
    @IsOptional()
    @IsString()
    ctaBg?: string;

    @ApiPropertyOptional({ example: 'نوروز ۱۴۰۴' })
    @IsOptional()
    @IsString()
    campaign?: string;

    @ApiProperty({
        example: ['HOME', 'MOBILE'],
        description: 'موقعیت‌های نمایش بنر',
        enum: BannerPosition,
        isArray: true,
    })
    @IsArray()
    @IsEnum(BannerPosition, { each: true })
    position!: BannerPosition[];

    @ApiPropertyOptional({ example: 1, minimum: 0 })
    @IsOptional()
    @IsInt()
    @Min(0)
    sortOrder?: number;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiPropertyOptional({ example: '2025-03-01T00:00:00.000Z' })
    @IsOptional()
    @IsDateString()
    startsAt?: string;

    @ApiPropertyOptional({ example: '2025-03-15T23:59:59.000Z' })
    @IsOptional()
    @IsDateString()
    endsAt?: string;
}

export class UpdateBannerDto extends PartialType(CreateBannerDto) { }


export class SearchBannerDto extends DefaultQueryDto {
    @ApiProperty({ example: 'جستجو', required: false })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({ description: 'فعال بودن' })
    @IsOptional()
    @ToBoolean()
    @IsBoolean()
    isActive?: boolean
}

export class GetBannerDto {
  @ApiPropertyOptional({
    enum: BannerPosition,
    isArray: true,
    description: 'موقعیت‌های بنر (می‌تونی چندتا انتخاب کنی)',
    example: [BannerPosition.HOME, BannerPosition.PRODUCT],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(BannerPosition, { each: true })
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      // پشتیبانی از ?positions=HOME&positions=PRODUCT
      // و ?positions=HOME,PRODUCT
      return value.split(',').map((v) => v.trim()).filter(Boolean);
    }
    return [];
  })
  positions?: BannerPosition[];
}