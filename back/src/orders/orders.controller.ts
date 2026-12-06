import { Body, Controller, Get, Headers, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import {
  AdminMarkPaymentDto, CreateCheckoutDto, SearchCheckouts, SearchOrders, UpdateCheckoutDto, UpdateOrderStatusDto,
} from './dto/order.dto';
import { Authed } from '@/common/decorators/authed.decorator';
import { SellerOnly, StaffOnly } from '@/common/decorators/seller-only.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { AuthUser } from '@/common/types/auth-user';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @Authed()
  @ApiOperation({ summary: 'ثبت سفارش (هدر اختیاری Idempotency-Key)' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateCheckoutDto, @Headers('idempotency-key') idemKey?: string) {
    return this.orders.createCheckout(userId, dto, idemKey?.slice(0, 100));
  }

  @Post('preview')
  @Authed()
  @ApiOperation({ summary: 'پیش‌نمایش قیمت نهایی با تخفیف و ارسال (چیزی ثبت نمی‌شود)' })
  preview(@CurrentUser('id') userId: string, @Body() dto: CreateCheckoutDto) {
    return this.orders.preview(userId, dto);
  }

  @Get('me')
  @Authed()
  @ApiOperation({ summary: 'سفارش‌های من' })
  my(@CurrentUser('id') userId: string, @Query() q: SearchCheckouts) {
    return this.orders.getMyCheckouts(userId, q);
  }

  // ── مسیرهای ثابت قبل از :id ──
  @Get('admin')
  @StaffOnly()
  @ApiOperation({ summary: 'لیست checkoutها (ادمین)' })
  adminCheckouts(@Query() q: SearchCheckouts) {
    return this.orders.getAdminCheckouts(q);
  }

  @Get('admin/order')
  @StaffOnly()
  @ApiOperation({ summary: 'لیست سفارش‌های فروشگاه‌ها (ادمین)' })
  adminOrders(@Query() q: SearchOrders) {
    return this.orders.getAdminOrders(q);
  }

  @Patch('admin/mark-paid/:id')
  @StaffOnly()
  @ApiOperation({ summary: 'ادمین: ثبت پرداخت کارت‌به‌کارت یا نقدی' })
  markPaid(@Param('id') id: string, @Body() dto: AdminMarkPaymentDto) {
    return this.orders.adminMarkPayment(id, dto);
  }

  @Get('store/:id')
  @SellerOnly()
  @ApiOperation({ summary: 'سفارش‌های فروشگاه (فقط فروشگاه خودت)' })
  storeOrders(@CurrentUser() user: AuthUser, @Param('id') storeId: string, @Query() q: SearchOrders) {
    return this.orders.getStoreOrders(user, storeId, q);
  }

  @Get('id/:id')
  @Authed()
  @ApiOperation({ summary: 'جزئیات checkout (مالک یا ادمین)' })
  checkoutDetail(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.orders.getCheckoutDetail(user, id);
  }

  @Get('order/:id')
  @Authed()
  @ApiOperation({ summary: 'جزئیات سفارش فروشگاه (خریدار، فروشنده‌ی همان سفارش، ادمین)' })
  orderDetail(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.orders.getOrderDetail(user, id);
  }

  @Put('edit/:id')
  @SellerOnly()
  @ApiOperation({ summary: 'تغییر وضعیت سفارش فروشگاه (processing → shipped → delivered)' })
  updateStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateOrderStatus(user, id, dto);
  }

  @Post(':id/cancel')
  @Authed()
  @ApiOperation({ summary: 'لغو سفارش پرداخت‌نشده' })
  cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.orders.cancelCheckout(user, id);
  }

  @Put(':id')
  @Authed()
  @ApiOperation({ summary: 'ویرایش آدرس تحویل' })
  updateShipping(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateCheckoutDto) {
    return this.orders.updateCheckoutShipping(user, id, dto);
  }
}
