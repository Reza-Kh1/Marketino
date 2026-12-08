import { BadRequestException, HttpException, HttpStatus, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CheckoutNotPayableError, OrdersService } from '@/orders/orders.service';
import { trackingCode } from '@/orders/order-stock.util';
import { ZarinpalGateway } from './zarinpal.gateway';

type Outcome = 'success' | 'failed' | 'refund' | 'pending';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
    private readonly gateway: ZarinpalGateway,
  ) { }

  /** شروع پرداخت. مبلغ همیشه از DB می‌آید، هرگز از کلاینت */
  async start(userId: string, checkoutId: string, method: 'zarinpal' | 'wallet') {
    const checkout = await this.prisma.checkout.findFirst({
      where: { id: checkoutId, userId },
      select: { id: true, checkoutNumber: true, totalAmount: true, paymentStatus: true, status: true, user: { select: { email: true } } },
    });
    if (!checkout) throw new NotFoundException('سفارش یافت نشد');
    if (checkout.paymentStatus !== 'pending' || checkout.status === 'cancelled') throw new BadRequestException('این سفارش قابل پرداخت نیست');
    const amount = checkout.totalAmount.toDecimalPlaces(0);
    if (amount.lte(0)) throw new BadRequestException('مبلغ سفارش نامعتبر است');

    if (method === 'wallet') {
      await this.payWithWallet(userId, checkout.id, checkout.checkoutNumber, amount);
      return { paid: true };
    }

    const payment = await this.prisma.payment.create({
      data: { checkoutId, amount, method: 'zarinpal', status: 'pending' },
      select: { id: true },
    });
    try {
      const base = process.env.API_PUBLIC_URL || process.env.SITE_URL || 'http://localhost:3000';
      const { authority, url } = await this.gateway.request({
        amount: amount.toNumber(),
        description: `سفارش ${checkout.checkoutNumber}`,
        callbackUrl: `${base}/payments/zarinpal/callback`,
        email: checkout.user.email,
      });
      await this.prisma.payment.update({ where: { id: payment.id }, data: { authority } });
      return { url };
    } catch (e) {
      await this.prisma.payment.update({ where: { id: payment.id }, data: { status: 'failed', errorMessage: (e as Error).message.slice(0, 200) } });
      throw e;
    }
  }

  /** پرداخت از کیف پول: کسر اتمیک + finalize در یک تراکنش */
  private async payWithWallet(userId: string, checkoutId: string, checkoutNumber: string, amount: Prisma.Decimal) {
    await this.prisma.$transaction(
      async (tx) => {
        const n = await tx.$executeRaw`
          UPDATE wallets SET balance = balance - ${amount.toString()}::numeric, updated_at = now()
           WHERE user_id = ${userId} AND balance >= ${amount.toString()}::numeric`; // چک و کسر در یک statement
        if (!n) throw new HttpException('موجودی کیف پول کافی نیست', HttpStatus.PAYMENT_REQUIRED);
        const wallet = await tx.wallet.findUnique({ where: { userId }, select: { id: true } });
        await tx.walletTransaction.create({
          data: { type: 'purchase', status: 'completed', amount, trackingCode: trackingCode('PUR'), userId, walletId: wallet!.id, description: `پرداخت سفارش ${checkoutNumber}` },
        });
        await this.orders.finalizePaid(tx, checkoutId, { method: 'wallet' });
      },
      { timeout: 15_000 },
    );
  }

  /** callback درگاه (Public). همیشه یک آدرس ریدایرکت برمی‌گرداند */
  async handleZarinpalCallback(authority: string | undefined, status: string | undefined): Promise<string> {
    const result = (o: Outcome, checkoutId?: string) => {
      const front = process.env.FRONTEND_URL || 'http://localhost:3001';
      const path = process.env.PAYMENT_RESULT_PATH || '/checkout/result';
      return `${front}${path}?status=${o}${checkoutId ? `&checkoutId=${checkoutId}` : ''}`;
    };
    if (!authority) return result('failed');

    const pay = await this.prisma.payment.findUnique({
      where: { authority }, select: { id: true, amount: true, status: true, checkoutId: true },
    });
    if (!pay) return result('failed');
    if (pay.status === 'paid') return result('success', pay.checkoutId); // callback تکراری: idempotent

    if (status !== 'OK') {
      await this.prisma.payment.updateMany({ where: { id: pay.id, status: 'pending' }, data: { status: 'failed', errorMessage: 'canceled_by_user' } });
      return result('failed', pay.checkoutId);
    }

    let v: { ok: boolean; refId?: string; code?: number };
    try {
      v = await this.gateway.verify(authority, pay.amount.toNumber());
    } catch (e) {
      // timeout/شبکه: وضعیت را عوض نمی‌کنیم؛ کاربر می‌تواند صفحه را refresh کند (verify بعدی ۱۰۱ می‌دهد)
      this.logger.error(`zarinpal verify error: ${(e as Error).message}`);
      return result('pending', pay.checkoutId);
    }
    if (!v.ok) {
      await this.prisma.payment.updateMany({ where: { id: pay.id, status: 'pending' }, data: { status: 'failed', errorMessage: `verify_code_${v.code}` } });
      return result('failed', pay.checkoutId);
    }

    try {
      await this.prisma.$transaction(
        (tx) => this.orders.finalizePaid(tx, pay.checkoutId, { method: 'zarinpal', paymentId: pay.id, ref: v.refId }),
        { timeout: 15_000 },
      );
      return result('success', pay.checkoutId);
    } catch (e) {
      if (e instanceof CheckoutNotPayableError) {
        const cur = await this.prisma.payment.findUnique({ where: { id: pay.id }, select: { status: true } });
        if (cur?.status === 'paid') return result('success', pay.checkoutId); // callback اول موفق بوده
        await this.prisma.payment.updateMany({
          where: { id: pay.id, status: { not: 'paid' } },               // هرگز paid را overwrite نکن
          data: { status: 'needs_refund', gatewayRef: v.refId, errorMessage: 'checkout_not_payable' },
        });
        // پول گرفته شده ولی سفارش لغو/منقضی شده → اقدام جبرانی (بازگشت وجه دستی/خودکار)
        await this.prisma.payment.update({
          where: { id: pay.id }, data: { status: 'needs_refund', gatewayRef: v.refId, errorMessage: 'checkout_not_payable' },
        });
        this.logger.error(`NEEDS REFUND: payment=${pay.id} checkout=${pay.checkoutId} ref=${v.refId}`);
        return result('refund', pay.checkoutId);
      }
      this.logger.error(`finalize failed after verify: ${(e as Error).message}`);
      return result('pending', pay.checkoutId); // payment هنوز pending؛ callback مجدد دوباره تلاش می‌کند
    }
  }

  async listNeedsRefund() {
    return this.prisma.payment.findMany({
      where: { status: 'needs_refund' }, orderBy: { createdAt: 'desc' }, take: 100,
      select: { id: true, amount: true, gatewayRef: true, authority: true, createdAt: true, checkout: { select: { id: true, checkoutNumber: true, userId: true } } },
    });
  }
}
