import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { PaymentsService } from './payments.service';
import { StartPaymentDto } from './dto/payment.dto';
import { Authed } from '@/common/decorators/authed.decorator';
import { StaffOnly } from '@/common/decorators/seller-only.decorator';
import { Public } from '@/common/decorators/public.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Public()
  @Get('zarinpal/callback')
  @ApiOperation({ summary: 'بازگشت از درگاه زرین‌پال' })
  async zarinpalCallback(@Query('Authority') authority: string, @Query('Status') status: string, @Res() res: Response) {
    const url = await this.payments.handleZarinpalCallback(authority, status);
    return res.redirect(url);
  }

  @Get('admin/needs-refund')
  @StaffOnly()
  @ApiOperation({ summary: 'پرداخت‌هایی که پول گرفته شده ولی سفارش لغو شده' })
  needsRefund() {
    return this.payments.listNeedsRefund();
  }

  @Post(':checkoutId/start')
  @Authed()
  @ApiOperation({ summary: 'شروع پرداخت (zarinpal → url، wallet → paid)' })
  start(@CurrentUser('id') userId: string, @Param('checkoutId') checkoutId: string, @Body() dto: StartPaymentDto) {
    return this.payments.start(userId, checkoutId, dto.method);
  }
}
