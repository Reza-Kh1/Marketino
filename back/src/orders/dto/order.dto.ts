import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus, PaymentMethod, PaymentStatus, StatusDiscount } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateNested,
} from 'class-validator';
import { DefaultQueryDto } from '@/common/dtos/defualt.query.dto';

const emptyToNull = Transform(({ value }) => (value === '' ? null : value));

/** هزینه/زمان ارسال دیگر از کلاینت پذیرفته نمی‌شود؛ فقط شناسه‌ی روش ارسال. بقیه سروری حساب می‌شود */
export class CheckoutItemDto {
  @ApiProperty() @IsString() storeId!: string;
  @ApiProperty({ description: 'شناسه StoreShippingMethod' }) @IsUUID() shippingId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) note?: string;
}

export class CreateCheckoutDto {
  @ApiProperty({ description: 'شناسه آدرس ذخیره‌شده کاربر' })
  @IsUUID()
  addressId!: string;

  @ApiProperty({ type: [CheckoutItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => CheckoutItemDto)
  orders!: CheckoutItemDto[];

  @ApiPropertyOptional({ nullable: true }) @IsOptional() @emptyToNull @IsString() discountId?: string | null;
  @ApiPropertyOptional({ description: 'کد تخفیف (متن)' }) @IsOptional() @emptyToNull @IsString() @MaxLength(50) discountCode?: string | null;

  @ApiProperty({ enum: ['card', 'wallet', 'cod', 'zarinpal'] })
  @IsIn(['card', 'wallet', 'cod', 'zarinpal'])
  paymentMethod!: PaymentMethod;
}

export class SearchCheckouts extends DefaultQueryDto {
  @ApiPropertyOptional({ enum: [...Object.values(PaymentStatus), 'All'] }) @IsOptional() @IsString() paymentStatus?: PaymentStatus | 'All';
  @ApiPropertyOptional({ enum: [...Object.values(OrderStatus), 'All'] }) @IsOptional() @IsString() status?: OrderStatus | 'All';
  @ApiPropertyOptional({ enum: [...Object.values(StatusDiscount), 'All'] }) @IsOptional() @IsString() discountStatus?: StatusDiscount | 'All';
  @ApiPropertyOptional({ enum: [...Object.values(PaymentMethod), 'All'] }) @IsOptional() @IsString() paymentMethod?: PaymentMethod | 'All';
  @IsOptional() @IsString() discountId?: string;
  @IsOptional() @IsString() checkoutNumber?: string;
  @IsOptional() @IsString() paymentRef?: string;
  @IsOptional() @IsString() userId?: string;
}

export class SearchOrders extends DefaultQueryDto {
  @ApiPropertyOptional({ enum: [...Object.values(OrderStatus), 'All'] }) @IsOptional() @IsString() status?: OrderStatus | 'All';
  @IsOptional() @IsString() orderNumber?: string;
  @IsOptional() @IsString() trackingCode?: string;
  @IsOptional() @IsString() storeName?: string;
  @IsOptional() @IsString() discountCodeId?: string;
  @IsOptional() @IsString() userId?: string;
  @IsOptional() @IsString() storeId?: string;
  @IsOptional() @IsString() checkoutId?: string;
}

/** ویرایش آدرس تحویل. وضعیت و پرداخت دیگر از اینجا قابل تغییر نیست */
export class UpdateCheckoutDto {
  @IsOptional() @IsString() @MaxLength(100) shippingName?: string;
  @IsOptional() @Matches(/^09\d{9}$/, { message: 'شماره تماس معتبر نیست' }) shippingPhone?: string;
  @IsOptional() @IsString() @MaxLength(100) shippingProvince?: string;
  @IsOptional() @IsString() @MaxLength(100) shippingCity?: string;
  @IsOptional() @IsString() @MaxLength(500) shippingAddress?: string;
  @IsOptional() @Matches(/^\d{10}$/, { message: 'کد پستی باید ۱۰ رقم باشد' }) shippingPostal?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['processing', 'shipped', 'delivered'] })
  @IsIn(['processing', 'shipped', 'delivered'])
  status!: 'processing' | 'shipped' | 'delivered';

  @ApiPropertyOptional({ description: 'کد رهگیری مرسوله (هنگام shipped)' })
  @IsOptional() @IsString() @MaxLength(100)
  trackingCode?: string;
}

export class AdminMarkPaymentDto {
  @ApiProperty({ enum: ['card', 'cod'] })
  @IsIn(['card', 'cod'])
  method!: 'card' | 'cod';

  @ApiPropertyOptional({ description: 'شماره پیگیری کارت‌به‌کارت' }) @IsOptional() @IsString() @MaxLength(100) paymentRef?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) note?: string;
}
