import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OfferStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from '../products/products.service';
import { priceWithDiscount } from '../common/utils/pricing.util';
import pagination from '../common/utils/pagination';
import { AuthUser, isStaff } from '../common/types/auth-user';
import { CatalogSearchDto, CreateOfferDto, SearchMyOffersDto, UpdateOfferDto } from './dto/offer.dto';

type Tx = Prisma.TransactionClient;

const OFFER_SELECT = {
  id: true, productId: true, variantId: true, storeId: true,
  price: true, effectivePrice: true, quantity: true, saleCount: true,
  status: true, sellerSku: true, discountId: true, updatedAt: true,
} satisfies Prisma.OfferSelect;

/** قیمت نهایی بعد از تخفیف، مستقیم در SQL (برای آپدیت دسته‌جمعی). باید با pricing.util یکی باشد */
const EFFECTIVE_PRICE_SQL = Prisma.sql`GREATEST(0, o.price - CASE
  WHEN d.is_active AND d.starts_at <= now() AND d.ends_at >= now() THEN
    CASE WHEN d.type::text = 'percentage'
         THEN LEAST(o.price, floor(o.price * d.value / 100))
         ELSE LEAST(o.price, d.value) END
  ELSE 0 END)`;

@Injectable()
export class OffersService {
  constructor(private readonly prisma: PrismaService, private readonly products: ProductsService) {}

  // ───────────── helpers ─────────────
  private ownStoreId(user: AuthUser): string {
    if (!user.store?.id) throw new ForbiddenException('شما فروشگاه ندارید');
    return user.store.id;
  }

  /** storeId هرگز از کلاینت (برای فروشنده) نمی‌آید */
  private async resolveStoreId(user: AuthUser, explicit?: string): Promise<string> {
    if (isStaff(user)) {
      if (!explicit) throw new BadRequestException('storeId الزامی است');
      const s = await this.prisma.store.findUnique({ where: { id: explicit }, select: { id: true } });
      if (!s) throw new NotFoundException('فروشگاه یافت نشد');
      return s.id;
    }
    const s = user.store;
    if (!s || s.status !== 'approved' || !s.isActive) throw new ForbiddenException('فروشگاه شما هنوز تأیید یا فعال نشده است');
    return s.id;
  }

  private async loadDiscount(tx: Tx, discountId: string | null | undefined, storeId: string) {
    if (!discountId) return null;
    const d = await tx.discountCode.findFirst({
      where: { id: discountId, status: 'PRODUCT', storeId }, // فقط تخفیف PRODUCT همین فروشگاه
      select: { isActive: true, type: true, value: true, startsAt: true, endsAt: true },
    });
    if (!d) throw new BadRequestException('تخفیف نامعتبر است یا متعلق به فروشگاه شما نیست');
    return d;
  }

  private bumpCount(tx: Tx, storeId: string, delta: number) {
    return tx.storeRating.updateMany({ where: { storeId }, data: { productCount: { increment: delta } } });
  }

  async recomputeInChunks(ids: string[], size = 200) {
    for (let i = 0; i < ids.length; i += size) {
      await this.products.recomputeProducts(ids.slice(i, i + size));
    }
  }

  // ───────────── seller API ─────────────
  async create(user: AuthUser, dto: CreateOfferDto) {
    const storeId = await this.resolveStoreId(user, dto.storeId);
    if (dto.status === 'suspended' && !isStaff(user)) throw new ForbiddenException();
    try {
      return await this.prisma.$transaction(async (tx) => {
        const variant = await tx.productVariant.findUnique({
          where: { id: dto.variantId },
          select: { id: true, productId: true, product: { select: { status: true } } },
        });
        if (!variant || variant.product.status === 'inactive') throw new NotFoundException('تنوع محصول یافت نشد');

        const discount = await this.loadDiscount(tx, dto.discountId, storeId);
        const { price: effectivePrice } = priceWithDiscount(dto.price, discount);

        const offer = await tx.offer.create({
          data: {
            productId: variant.productId, variantId: variant.id, storeId,
            price: dto.price, effectivePrice, quantity: dto.quantity,
            sellerSku: dto.sellerSku ?? null, discountId: dto.discountId ?? null,
            status: dto.status ?? 'active',
          },
          select: OFFER_SELECT,
        });
        if (offer.status === 'active') await this.bumpCount(tx, storeId, 1);
        await this.products.recomputeProducts([variant.productId], tx);
        return offer;
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')
        throw new ConflictException('برای این تنوع قبلاً پیشنهاد ثبت کرده‌اید؛ آن را ویرایش کنید');
      throw e;
    }
  }

  async update(user: AuthUser, id: string, dto: UpdateOfferDto) {
    const staff = isStaff(user);
    const storeScope = staff ? undefined : this.ownStoreId(user);
    if (dto.status === 'suspended' && !staff) throw new ForbiddenException();

    return this.prisma.$transaction(async (tx) => {
      const cur = await tx.offer.findFirst({
        where: { id, ...(storeScope && { storeId: storeScope }) }, // مالکیت داخل where
        select: { id: true, productId: true, storeId: true, price: true, discountId: true, status: true },
      });
      if (!cur) throw new NotFoundException('پیشنهاد یافت نشد');
      if (!staff && cur.status === 'suspended') throw new ForbiddenException('این پیشنهاد توسط مدیریت مسدود شده است');

      const discountId = dto.discountId !== undefined ? dto.discountId : cur.discountId;
      const discount = await this.loadDiscount(tx, discountId, cur.storeId);
      const price = dto.price ?? cur.price;
      const { price: effectivePrice } = priceWithDiscount(price, discount);

      const offer = await tx.offer.update({
        where: { id },
        data: {
          effectivePrice,
          ...(dto.price !== undefined && { price: dto.price }),
          ...(dto.quantity !== undefined && { quantity: dto.quantity }),
          ...(dto.sellerSku !== undefined && { sellerSku: dto.sellerSku }),
          ...(dto.discountId !== undefined && { discountId }),
          ...(dto.status !== undefined && { status: dto.status }),
        },
        select: OFFER_SELECT,
      });

      const was = cur.status === 'active';
      const now = offer.status === 'active';
      if (was !== now) await this.bumpCount(tx, cur.storeId, now ? 1 : -1);
      await this.products.recomputeProducts([cur.productId], tx);
      return offer;
    });
  }

  async remove(user: AuthUser, id: string) {
    const storeScope = isStaff(user) ? undefined : this.ownStoreId(user);
    return this.prisma.$transaction(async (tx) => {
      const cur = await tx.offer.findFirst({
        where: { id, ...(storeScope && { storeId: storeScope }) },
        select: { id: true, productId: true, storeId: true, status: true },
      });
      if (!cur) throw new NotFoundException('پیشنهاد یافت نشد');
      await tx.offer.delete({ where: { id } }); // cartItem پاک می‌شود؛ orderItem.offerId → null (snapshot می‌ماند)
      if (cur.status === 'active') await this.bumpCount(tx, cur.storeId, -1);
      await this.products.recomputeProducts([cur.productId], tx);
      return { success: true };
    });
  }

  async listMine(user: AuthUser, q: SearchMyOffersDto) {
    const storeId = isStaff(user) ? q.storeId : this.ownStoreId(user);
    const page = q.page ?? 1;
    const limit = Math.min(q.limit ?? 20, 100);
    const where: Prisma.OfferWhereInput = {
      ...(storeId && { storeId }),
      ...(q.status && { status: q.status }),
      ...(q.productId && { productId: q.productId }),
      ...(q.search && { product: { title: { contains: q.search, mode: 'insensitive' } } }),
    };
    const [offers, total] = await this.prisma.$transaction([
      this.prisma.offer.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { updatedAt: 'desc' },
        select: {
          ...OFFER_SELECT,
          product: {
            select: {
              id: true, title: true, slug: true, status: true,
              images: { select: { url: true, alt: true }, take: 1, orderBy: { sortOrder: 'asc' } },
            },
          },
          variant: {
            select: {
              id: true, name: true,
              color: { select: { name: true, hexCode: true } },
              attributes: { select: { value: true, attribute: { select: { label: true } } }, take: 3 },
            },
          },
        },
      }),
      this.prisma.offer.count({ where }),
    ]);
    return { offers, pagination: pagination(total, page, limit) };
  }

  /** جستجوی کاتالوگ برای فروشنده: «این محصول قبلاً ثبت شده؟ پیشنهاد خودم هست؟» — یک کوئری */
  async catalogSearch(user: AuthUser, q: CatalogSearchDto) {
    const gtin = q.gtin?.replace(/\D/g, '');
    const text = q.q?.trim();
    if (!gtin && (!text || text.length < 2)) throw new BadRequestException('عنوان (حداقل ۲ حرف) یا بارکد را وارد کنید');

    const storeId = isStaff(user) ? q.storeId : this.ownStoreId(user);
    const and: Prisma.ProductWhereInput[] = [
      { OR: [{ status: 'approved' }, ...(storeId ? [{ status: 'pending' as const, createdByStoreId: storeId }] : [])] },
    ];
    if (gtin) and.push({ gtin });
    if (text) and.push({ title: { contains: text, mode: 'insensitive' } });
    if (q.categoryId) and.push({ categoryId: q.categoryId });

    const products = await this.prisma.product.findMany({
      where: { AND: and },
      take: q.limit ?? 10,
      orderBy: { saleCount: 'desc' },
      select: {
        id: true, title: true, slug: true, gtin: true, status: true, offerCount: true,
        images: { select: { url: true, alt: true }, take: 1, orderBy: { sortOrder: 'asc' } },
        brand: { select: { name: true } },
        category: { select: { id: true, name: true } },
        variants: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true, name: true,
            color: { select: { name: true, hexCode: true } },
            attributes: { select: { value: true, attribute: { select: { label: true } } } },
            offers: { where: { storeId: storeId ?? '-' }, select: { id: true, price: true, quantity: true, status: true }, take: 1 },
          },
        },
      },
    });
    return { products };
  }

  // ───────────── public ─────────────
  async listByProduct(productId: string) {
    const offers = await this.prisma.offer.findMany({
      where: { productId, status: 'active', quantity: { gt: 0 }, store: { isActive: true } },
      orderBy: [{ effectivePrice: 'asc' }, { saleCount: 'desc' }],
      take: 50,
      select: {
        id: true, variantId: true, price: true, effectivePrice: true, quantity: true,
        discount: { select: { endsAt: true } },
        store: { select: { id: true, name: true, slug: true, isVerified: true, rating: { select: { avgRating: true, totalReviews: true } } } },
      },
    });
    return { offers };
  }

  // ───────────── برای صف تخفیف ─────────────
  /** قیمت نهایی همه‌ی Offerهای یک تخفیف را دوباره حساب می‌کند. productIdهای تغییرکرده را برمی‌گرداند */
  async applyDiscountPrices(discountId: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ product_id: string }[]>`
      UPDATE offers o SET effective_price = ${EFFECTIVE_PRICE_SQL}, updated_at = now()
      FROM discount_codes d
      WHERE d.id = o.discount_id AND d.id = ${discountId}
      RETURNING o.product_id`;
    return [...new Set(rows.map((r) => r.product_id))];
  }

  async syncDiscount(discountId: string) {
    const ids = await this.applyDiscountPrices(discountId);
    await this.recomputeInChunks(ids);
    return ids.length;
  }

  /** قبل از حذف تخفیف: Offerها به قیمت اصلی برمی‌گردند */
  async detachDiscount(discountId: string): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ product_id: string }[]>`
      UPDATE offers SET discount_id = NULL, effective_price = price, updated_at = now()
      WHERE discount_id = ${discountId}
      RETURNING product_id`;
    return [...new Set(rows.map((r) => r.product_id))];
  }

  /** شبکه‌ی ایمنی: هر ۱۰ دقیقه، Offerهایی که قیمتشان با وضعیت واقعی تخفیف نمی‌خواند اصلاح می‌شوند */
  async reconcileAll(): Promise<number> {
    const rows = await this.prisma.$queryRaw<{ product_id: string }[]>`
      UPDATE offers o SET effective_price = ${EFFECTIVE_PRICE_SQL}, updated_at = now()
      FROM discount_codes d
      WHERE d.id = o.discount_id AND o.effective_price <> ${EFFECTIVE_PRICE_SQL}
      RETURNING o.product_id`;
    const ids = [...new Set(rows.map((r) => r.product_id))];
    await this.recomputeInChunks(ids);
    return ids.length;
  }
}
