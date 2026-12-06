import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { SellerOnly } from '../common/decorators/seller-only.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user';
import { CreateProductVariantDto, UpdateProductVariantDto } from './dto/ProductVariant.dto';
import { VariantsService } from './variants.service';
import { AttributeDefinitionDto, AttributeDefinitionSearch } from './dto/AttributeDefinition.dto';

@ApiTags('Variants')
@Controller('variants')
export class VariantsController {
  constructor(private readonly variantsService: VariantsService) {}

  @Post()
  @SellerOnly()
  @ApiOperation({ summary: 'ساخت تنوع (اگر وجود داشته باشد همان برگردانده می‌شود)' })
  createVariant(@CurrentUser() user: AuthUser, @Body() dto: CreateProductVariantDto) {
    return this.variantsService.createVariant(user, dto);
  }

  // مسیرهای ثابت قبل از :id
  @Get('attribute-definition')
  @SellerOnly()
  getAttributeDefinition(@Query() query: AttributeDefinitionSearch) {
    return this.variantsService.getAttributeDefinition(query);
  }

  @Post('attribute-definition')
  @SellerOnly()
  createAttributeDefinition(@Body() body: AttributeDefinitionDto) {
    return this.variantsService.createAttributeDefinition(body);
  }

  @Put('attribute-definition/:id')
  @SellerOnly()
  updateAttributeDefinition(@Param('id') id: string, @Body() body: AttributeDefinitionDto) {
    return this.variantsService.updateAttributeDefinition(id, body);
  }

  @Delete('attribute-definition/:id')
  @SellerOnly()
  deleteAttributeDefinition(@Param('id') id: string) {
    return this.variantsService.deleteAttributeDefinition(id);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'تنوع‌های یک محصول (بدون قیمت؛ قیمت در /offers/product/:id)' })
  getVariants(@Param('id') id: string) {
    return this.variantsService.getVariants(id);
  }

  @Put(':variantId')
  @SellerOnly()
  updateVariant(@CurrentUser() user: AuthUser, @Param('variantId') variantId: string, @Body() dto: UpdateProductVariantDto) {
    return this.variantsService.updateVariant(user, variantId, dto);
  }

  @Delete(':variantId')
  @SellerOnly()
  deleteVariant(@CurrentUser() user: AuthUser, @Param('variantId') variantId: string) {
    return this.variantsService.deleteVariant(user, variantId);
  }
}
