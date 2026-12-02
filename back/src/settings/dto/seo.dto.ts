import { IsString, IsOptional, IsBoolean, IsInt, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ToBoolean } from '@/store/dto/store.dto';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';

export class CreateSeoDto {
  @ApiProperty({ example: '/products', description: 'مسیر صفحه (یکتا)' })
  @IsString()
  pagePath!: string;

  // ─── محتوای صفحه (فقط صفحات ثابت) ───
  @ApiPropertyOptional({ example: 'فروشگاه مارکتینو | خرید آنلاین' })
  @IsOptional()
  @IsString()
  pageTitle?: string;

  @ApiPropertyOptional({ example: 'خرید انواع محصولات...', description: 'Markdown' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  showInFooter?: boolean;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @IsInt()
  sortOrder?: number;

  // ─── سئو ───
  @ApiPropertyOptional({ example: 'فروشگاه مارکتینو | خرید آنلاین' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'خرید انواع محصولات با ارسال سریع' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'خرید آنلاین, فروشگاه, مارکتینو' })
  @IsOptional()
  @IsString()
  keywords?: string;

  @ApiPropertyOptional({ example: 'عنوان OG' })
  @IsOptional()
  @IsString()
  ogTitle?: string;

  @ApiPropertyOptional({ example: 'توضیحات OG' })
  @IsOptional()
  @IsString()
  ogDescription?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/og.jpg' })
  @IsOptional()
  @IsString()
  ogImage?: string;

  @ApiPropertyOptional({ example: 'https://marketino.com/products' })
  @IsOptional()
  @IsString()
  canonical?: string;

  @ApiPropertyOptional({ description: 'داده ساختاریافته JSON-LD' })
  @IsOptional()
  @IsObject()
  jsonLd?: Record<string, any>;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  noIndex?: boolean;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  noFollow?: boolean;
}

export class UpdateSeoDto extends PartialType(CreateSeoDto) {}

export class SearchSeoDto extends DefaultQueryDto {
  @ApiPropertyOptional({ example: 'products' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  noIndex?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  noFollow?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  showInFooter?: boolean;
}

export class GetSeoDto {
  @ApiProperty({ example: '/products', description: 'مسیر صفحه' })
  @IsString()
  pagePath!: string;
}