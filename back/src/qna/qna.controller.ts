import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { QnaService } from './qna.service';
import { CreateQnaDto, UpdateQnaDto } from './dto/qna.create.dto';
import { SearchQnaDto } from './dto/qna.search.dto';
import { Authed } from '@/common/decorators/authed.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { SellerOnly, StaffOnly } from '@/common/decorators/seller-only.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { AuthUser } from '@/common/types/auth-user';

@ApiTags('Q&A')
@Controller('qna')
export class QnaController {
  constructor(private readonly qna: QnaService) {}

  @Post()
  @Authed()
  @ApiOperation({ summary: 'ایجاد پرسش یا پاسخ (فروشنده فقط پاسخ؛ پاسخ با storeId ثبت می‌شود)' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateQnaDto) {
    return this.qna.create(user, dto);
  }

  // عمومی: صفحه‌ی محصول برای مهمان هم باید پرسش و پاسخ را ببیند
  @Public()
  @Get('product/:productId')
  findByProduct(@Param('productId', ParseUUIDPipe) productId: string, @Query() q: SearchQnaDto) {
    return this.qna.findByProduct(productId, q);
  }

  // ── مسیرهای ثابت قبل از :id ──
  @Get('panel')
  @SellerOnly()
  @ApiOperation({ summary: 'پنل: ادمین همه، فروشنده فقط محصولاتی که روی آن‌ها Offer دارد' })
  panel(@CurrentUser() user: AuthUser, @Query() q: SearchQnaDto) {
    return this.qna.listForPanel(user, q);
  }

  /** سازگاری با فرانت فعلی؛ بعد از مهاجرت به /panel حذف شود */
  @Get('admin')
  @SellerOnly()
  adminCompat(@CurrentUser() user: AuthUser, @Query() q: SearchQnaDto) {
    return this.qna.listForPanel(user, q);
  }

  /** پارامتر storeId نادیده گرفته می‌شود: فروشگاه از توکن می‌آید (جلوگیری از IDOR) */
  @Get('store/:storeId')
  @SellerOnly()
  storeCompat(@CurrentUser() user: AuthUser, @Query() q: SearchQnaDto) {
    return this.qna.listForPanel(user, q);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.qna.findOne(id);
  }

  @Put(':id')
  @Authed() // مالک (فقط pending، فقط متن) یا ادمین (وضعیت) — منطق در سرویس
  update(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateQnaDto) {
    return this.qna.update(user, id, dto);
  }

  @Delete(':id')
  @Authed()
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.qna.remove(user, id);
  }
}
