import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';

/**
 * ZarinPal v4 — https://www.zarinpal.com/docs/paymentGateway/connectToGateway
 * واحد: قیمت‌ها در دیتابیس «تومان» است و به ریال (×۱۰) ارسال می‌شود. اگر دیتابیس ریالی است PRICE_UNIT=rial
 * sandbox: ZARINPAL_API_URL و ZARINPAL_PAY_URL را روی https://sandbox.zarinpal.com بگذار
 */
@Injectable()
export class ZarinpalGateway {
  private get api() { return process.env.ZARINPAL_API_URL || 'https://payment.zarinpal.com'; }
  private get pay() { return process.env.ZARINPAL_PAY_URL || 'https://payment.zarinpal.com'; }

  private get merchant(): string {
    const m = process.env.ZARINPAL_MERCHANT_ID;
    if (!m) throw new ServiceUnavailableException('درگاه پرداخت تنظیم نشده است');
    return m;
  }

  private rials(amount: number) {
    return process.env.PRICE_UNIT === 'rial' ? amount : amount * 10;
  }

  private async post(path: string, body: Record<string, unknown>): Promise<any> {
    const res = await fetch(`${this.api}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000), // درگاه کند نباید درخواست‌ها را آویزان کند
    });
    return res.json();
  }

  async request(p: { amount: number; description: string; callbackUrl: string; email?: string }) {
    const json = await this.post('/pg/v4/payment/request.json', {
      merchant_id: this.merchant,
      amount: this.rials(p.amount),
      callback_url: p.callbackUrl,
      description: p.description,
      ...(p.email && { metadata: { email: p.email } }),
    });
    const authority = json?.data?.authority;
    if (json?.data?.code !== 100 || !authority) {
      throw new BadGatewayException(`خطای درگاه پرداخت (${json?.errors?.code ?? json?.data?.code ?? 'unknown'})`);
    }
    return { authority: String(authority), url: `${this.pay}/pg/StartPay/${authority}` };
  }

  /** خطای شبکه/timeout را throw می‌کند؛ پاسخ رد شده را {ok:false} */
  async verify(authority: string, amount: number): Promise<{ ok: boolean; refId?: string; code?: number }> {
    const json = await this.post('/pg/v4/payment/verify.json', {
      merchant_id: this.merchant, amount: this.rials(amount), authority,
    });
    const code = json?.data?.code;
    // ۱۰۰ = تأیید شد، ۱۰۱ = قبلاً verify شده (موفق)
    if (code === 100 || code === 101) return { ok: true, refId: String(json.data.ref_id) };
    return { ok: false, code };
  }
}
