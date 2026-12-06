import { Controller, Get, Post, Put, Delete, Body, Param, Query, Patch, HttpCode, HttpStatus, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProductStatus } from '@prisma/client';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, ProductFilterDto } from './dto/product.dto';
import { Public } from '../common/decorators/public.decorator';
import { SellerOnly, StaffOnly } from '../common/decorators/seller-only.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ProductSearchDto } from '@/admin/dto/product.search.dto';
import { ClientFingerprint } from '@/common/decorators/client-fingerprint.decorator';
import { CountersService } from '@/counters/counters.service';
import { AuthUser } from '@/common/types/auth-user';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService, private readonly counters: CountersService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'لیست محصولات با فیلتر (عمومی)' })
  findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
  }

  // ── مسیرهای ثابت باید قبل از :slug بیایند ──
  @Get('admin')
  @SellerOnly()
  @ApiOperation({ summary: 'لیست محصولات پنل (ادمین: همه، فروشنده: مربوط به خودش)' })
  getProducts(@Query() query: ProductSearchDto, @CurrentUser() user: AuthUser) {
    return this.productsService.getProducts(query, user);
  }

  @Patch('admin/:id/approve')
  @StaffOnly()
  @ApiOperation({ summary: 'تأیید محصول' })
  approve(@Param('id') id: string) {
    return this.productsService.approveProduct(id);
  }

  @Patch('admin/:id/status')
  @StaffOnly()
  @ApiOperation({ summary: 'تغییر وضعیت محصول' })
  setStatus(@Param('id') id: string, @Body('status') status: ProductStatus) {
    return this.productsService.setStatus(id, status);
  }

  @Patch('admin/:id/feature')
  @StaffOnly()
  @ApiOperation({ summary: 'ویژه کردن / خارج کردن' })
  feature(@Param('id') id: string) {
    return this.productsService.featureProduct(id);
  }

  @Get('admin/:id')
  @SellerOnly()
  @ApiOperation({ summary: 'جزئیات محصول برای پنل' })
  getProductAdmin(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.productsService.findOne(id, user);
  }

  @Public()
  @Post('view/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'ثبت بازدید (عمومی)' })
  trackView(@Param('id', ParseUUIDPipe) id: string, @ClientFingerprint() fp: string | null): void {
    void this.counters.trackProductView(id, fp);
  }

  @Public()
  @Get(':slug/related')
  @ApiOperation({ summary: 'محصولات مرتبط' })
  getRelated(@Param('slug') slug: string) {
    return this.productsService.getRelatedBySlug(slug);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'جزئیات محصول (عمومی)' })
  findBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Post()
  @SellerOnly()
  @ApiOperation({ summary: 'ثبت محصول جدید در کاتالوگ (pending تا تأیید ادمین)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateProductDto) {
    return this.productsService.create(user, dto);
  }

  @Put(':id')
  @SellerOnly()
  @ApiOperation({ summary: 'ویرایش محصول' })
  update(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(user, id, dto);
  }

  @Delete(':id')
  @SellerOnly()
  @ApiOperation({ summary: 'حذف محصول' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.productsService.delete(user, id);
  }
}
