import { Controller, Get, Post, Delete, Put, Body, Param, Query, UseGuards, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DiscountsService } from './discounts.service';
import { CreateDiscountDto, SearchDiscountDto, UpdateDiscountDto } from './dto/discount.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SellerOnly } from '../common/decorators/seller-only.decorator';
import { AuthUser } from '../common/types/auth-user';

@ApiTags('Discounts')
@Controller('discounts')
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  /** لاگین لازم است (قبلاً Public بود و userId=undefined باعث می‌شد سقف per-user کار نکند) */
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('validate')
  validate(@Body() body: any, @CurrentUser('id') userId: string) {
    return this.discountsService.validate(body, userId);
  }

  @Get('list')
  @SellerOnly()
  @ApiOperation({ summary: 'لیست سبک تخفیف‌های محصول (برای فرم Offer)' })
  listDiscount(@CurrentUser() user: AuthUser) {
    
    return this.discountsService.listDiscount(user);
  }

  @Get()
  @SellerOnly()
  @ApiOperation({ summary: 'لیست کدهای تخفیف' })
  findAll(@CurrentUser() user: AuthUser, @Query() query: SearchDiscountDto) {
    return this.discountsService.findAll(user, query);
  }

  @Post()
  @SellerOnly()
  @ApiOperation({ summary: 'ایجاد کد تخفیف' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateDiscountDto) {
    return this.discountsService.create(user, dto);
  }

  @Patch(':discountId')
  @SellerOnly()
  @ApiOperation({ summary: 'ویرایش کد تخفیف' })
  update(@CurrentUser() user: AuthUser, @Param('discountId') discountId: string, @Body() dto: UpdateDiscountDto) {
    return this.discountsService.update(user, discountId, dto);
  }

  @Delete(':id')
  @SellerOnly()
  @ApiOperation({ summary: 'حذف کد تخفیف' })
  delete(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.discountsService.delete(user, id);
  }

  @Put(':id/toggle')
  @SellerOnly()
  @ApiOperation({ summary: 'فعال/غیرفعال' })
  toggle(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.discountsService.toggleActive(user, id);
  }
}
