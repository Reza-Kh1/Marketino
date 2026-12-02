/**
 * ProductsController - کنترلر محصولات
 * مدیریت محصولات شامل لیست، جزئیات، ایجاد، ویرایش و مدیریت وضعیت
 */
import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Patch, HttpCode, HttpStatus, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, ProductFilterDto } from './dto/product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { ProductSearchDto } from '@/admin/dto/product.search.dto';
import { ClientFingerprint } from '@/common/decorators/client-fingerprint.decorator';
import { CountersService } from '@/counters/counters.service';
@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly counters: CountersService,
  ) { }

  /**
   * دریافت لیست محصولات با فیلتر و صفحه‌بندی - عمومی
   */
  @Public()
  @Get()
  @ApiOperation({ summary: 'لیست محصولات با فیلتر' })
  async findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('seller', 'admin', 'superAdmin')
  @ApiOperation({ summary: 'لیست تمام محصولات' })
  async getProducts(@Query() query: ProductSearchDto) {
    return this.productsService.getProducts(query);
  }


  @Patch('admin/:id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'تأیید محصول' })
  async approveProduct(@Param('id') id: string) {
    return this.productsService.approveProduct(id);
  }

  @Patch('admin/:id/feature')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'ویژه کردن / خارج کردن محصول' })
  async featureProduct(@Param('id') id: any) {
    return this.productsService.featureProduct(id);
  }

  @Get('admin/:id')
  @ApiOperation({ summary: 'جزئیات محصول' })
  async getProductAdmin(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'جزئیات محصول' })
  async findOneOrBySlug(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Public()
  @Post('view/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'ثبت بازدید محصول (Public)' })
  trackView(@Param('id', ParseUUIDPipe) id: string, @ClientFingerprint() fp: string | null): void {
    void this.counters.trackProductView(id, fp);
  }

  /**
   * دریافت محصولات مرتبط - عمومی
   */
  @Public()
  @Get(':slug/related')
  @ApiOperation({ summary: 'محصولات مرتبط' })
  async getRelated(@Param('slug') slug: string) {
    return this.productsService.findBySlug(slug);
  }

  /**
   * ایجاد محصول جدید - نیاز به ورود
   */
  @Post('/')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('seller', 'admin', 'superAdmin')
  @ApiOperation({ summary: 'ایجاد محصول جدید' })
  async create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  /**
   * ویرایش محصول - فقط فروشنده خود محصول
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('seller', 'admin', 'superAdmin')
  @ApiOperation({ summary: 'ویرایش محصول' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  /**
   * حذف محصول - فقط فروشنده خود محصول
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('seller', 'admin', 'superAdmin')
  @ApiOperation({ summary: 'حذف محصول' })
  async delete(@Param('id') id: string) {
    return this.productsService.delete(id);
  }
}
