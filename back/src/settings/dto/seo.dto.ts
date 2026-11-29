import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUrl,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ToBoolean } from '@/store/dto/store.dto';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';

export class CreateSeoDto {
  @ApiProperty({ example: '/products', description: 'مسیر صفحه (یکتا)' })
  @IsString()
  pagePath!: string;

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

  @ApiPropertyOptional({ example: 'https://cdn.example.com/og.jpg' })
  @IsOptional()
  @IsString()
  ogImage?: string;

  @ApiPropertyOptional({ example: 'https://marketino.com/products' })
  @IsOptional()
  @IsString()
  canonical?: string;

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
}

export class GetSeoDto {
  @ApiProperty({ example: '/products', description: 'مسیر صفحه' })
  @IsString()
  pagePath!: string;
}