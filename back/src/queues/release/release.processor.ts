import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import {
  RELEASE_AFTER_MS, RELEASE_BATCH, RELEASE_MAX_BATCHES_PER_RUN, RELEASE_QUEUE, RELEASE_SCAN_JOB,
} from './release.constants';
import { PrismaService } from '../../prisma/prisma.service';
import { ProductsService } from '../../products/products.service';

@Processor(RELEASE_QUEUE, { concurrency: 1 })
export class ReleaseProcessor extends WorkerHost {
  private readonly logger = new Logger(ReleaseProcessor.name);

  constructor(private readonly prisma: PrismaService, private readonly products: ProductsService) {
    super();
  }

  async process(job: Job) {
    if (job.name !== RELEASE_SCAN_JOB) return { skipped: 'unknown-job' };
    return this.releaseUnpaid();
  }

  /**
   * هر batch اتمیک: قفل checkoutهای pending قدیمی (SKIP LOCKED) → cancelled → برگشت موجودی Offer.
   * سفارش COD لغو نمی‌شود (پرداختش در تحویل است).
   * TODO مرحله‌ی Orders: برگرداندن usedCount تخفیف و حذف DiscountCodeUsage
   */
  async releaseUnpaid() {
    const cutoff = new Date(Date.now() - RELEASE_AFTER_MS);
    let total = 0;
    const touchedProducts = new Set<string>();

    for (let i = 0; i < RELEASE_MAX_BATCHES_PER_RUN; i++) {
      const { count, productIds } = await this.prisma.$transaction(
        async (tx) => {
          const due = await tx.$queryRaw<{ id: string }[]>`
            SELECT c.id FROM checkouts c
            WHERE c.payment_status = 'pending' AND c.status = 'pending'
              AND (c.payment_method IS NULL OR c.payment_method <> 'cod')
              AND c.created_at <= ${cutoff}
            ORDER BY c.created_at
            LIMIT ${RELEASE_BATCH}::int
            FOR UPDATE OF c SKIP LOCKED`;
          if (!due.length) return { count: 0, productIds: [] as string[] };
          const checkoutIds = due.map((d) => d.id);

          const items = await tx.orderItem.findMany({
            where: { order: { checkoutId: { in: checkoutIds }, status: 'pending' } },
            select: { quantity: true, offerId: true, productId: true },
          });

          await tx.checkout.updateMany({
            where: { id: { in: checkoutIds }, paymentStatus: 'pending', status: 'pending' },
            data: { status: 'cancelled' },
          });
          await tx.order.updateMany({
            where: { checkoutId: { in: checkoutIds }, status: 'pending' },
            data: { status: 'cancelled', cancelledAt: new Date() },
          });

          // برگشت موجودی با یک UPDATE دسته‌ای (به‌جای N کوئری)
          const byOffer = new Map<string, number>();
          for (const it of items) if (it.offerId) byOffer.set(it.offerId, (byOffer.get(it.offerId) ?? 0) + it.quantity);
          if (byOffer.size) {
            const ids = [...byOffer.keys()];
            const qtys = ids.map((id) => byOffer.get(id)!);
            await tx.$executeRaw`
              UPDATE offers o
                 SET quantity = o.quantity + v.qty,
                     sale_count = GREATEST(o.sale_count - v.qty, 0),
                     updated_at = now()
                FROM (SELECT unnest(${ids}::text[]) AS id, unnest(${qtys}::int[]) AS qty) v
               WHERE o.id = v.id`;
          }
          return { count: checkoutIds.length, productIds: [...new Set(items.map((x) => x.productId))] };
        },
        { timeout: 30_000 },
      );

      productIds.forEach((p) => touchedProducts.add(p));
      total += count;
      if (count < RELEASE_BATCH) break;
    }

    const ids = [...touchedProducts];
    for (let i = 0; i < ids.length; i += 200) await this.products.recomputeProducts(ids.slice(i, i + 200));

    if (total) this.logger.log(`released ${total} unpaid checkouts`);
    return { released: total };
  }
}
