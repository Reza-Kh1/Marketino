import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { CatalogSearchDto, CreateOfferDto, SearchMyOffersDto, SellOnProductDto, UpdateOfferDto } from './dto/offer.dto';
import { SellerOnly } from '../common/decorators/seller-only.decorator';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';

@ApiTags('Offers')
@Controller('offers')
export class OffersController {
  constructor(private readonly offers: OffersService) { }

  @Get('me')
  @SellerOnly()
  @ApiOperation({ summary: 'پیشنهادهای فروش من' })
  listMine(@CurrentUser() user: AuthUser, @Query() q: SearchMyOffersDto) {
    return this.offers.listMine(user, q);
  }

  @Get('catalog/search')
  @SellerOnly()
  @ApiOperation({ summary: 'جستجوی کاتالوگ برای فروشنده (قبل از ساخت محصول جدید)' })
  catalogSearch(@CurrentUser() user: AuthUser, @Query() q: CatalogSearchDto) {
    return this.offers.catalogSearch(user, q);
  }

  @Public()
  @Get('product/:productId')
  @ApiOperation({ summary: 'فروشندگان یک محصول (عمومی)' })
  listByProduct(@Param('productId') productId: string) {
    return this.offers.listByProduct(productId);
  }

  @Post()
  @SellerOnly()
  @ApiOperation({ summary: 'ثبت قیمت و موجودی برای یک تنوع' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateOfferDto) {
    return this.offers.create(user, dto);
  }

  @Put(':id')
  @SellerOnly()
  @ApiOperation({ summary: 'ویرایش قیمت/موجودی/تخفیف' })
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateOfferDto) {
    return this.offers.update(user, id, dto);
  }

  @Delete(':id')
  @SellerOnly()
  @ApiOperation({ summary: 'حذف پیشنهاد' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.offers.remove(user, id);
  }

  @Post('sell') @SellerOnly()
  sell(@CurrentUser() user: AuthUser, @Body() dto: SellOnProductDto) {
    return this.offers.sell(user, dto);
  }
}
