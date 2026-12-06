import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OfferStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';

const emptyToNull = Transform(({ value }) => (value === '' ? null : value));

export class CreateOfferDto {
  @ApiProperty({ description: 'شناسه تنوع (variant) کاتالوگ' })
  @IsUUID()
  variantId!: string;

  @ApiProperty({ description: 'قیمت فروشنده (تومان)' })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(9_999_999_999)
  price!: number;

  @ApiProperty({ description: 'موجودی' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  quantity!: number;

  @ApiPropertyOptional({ description: 'کد داخلی فروشنده' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  sellerSku?: string;

  @ApiPropertyOptional({ description: 'تخفیف محصول (فقط تخفیف PRODUCT متعلق به همین فروشگاه)', nullable: true })
  @IsOptional()
  @emptyToNull
  @IsUUID()
  discountId?: string | null;

  @ApiPropertyOptional({ enum: OfferStatus })
  @IsOptional()
  @IsEnum(OfferStatus)
  status?: OfferStatus;

  @ApiPropertyOptional({ description: 'فقط ادمین: فروشگاه هدف' })
  @IsOptional()
  @IsString()
  storeId?: string;
}

export class UpdateOfferDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(9_999_999_999)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  quantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  sellerSku?: string;

  @IsOptional()
  @emptyToNull
  @IsUUID()
  discountId?: string | null;

  @IsOptional()
  @IsEnum(OfferStatus)
  status?: OfferStatus;
}

export class SearchMyOffersDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number;
  @IsOptional() @IsEnum(OfferStatus) status?: OfferStatus;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @IsString() productId?: string;
  @IsOptional() @IsString() storeId?: string; // فقط ادمین
}

export class CatalogSearchDto {
  @ApiPropertyOptional({ description: 'عنوان محصول (حداقل ۲ حرف)' })
  @IsOptional() @IsString() q?: string;
  @ApiPropertyOptional({ description: 'بارکد' })
  @IsOptional() @IsString() gtin?: string;
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20) limit?: number;
  @IsOptional() @IsString() storeId?: string; // فقط ادمین
}
