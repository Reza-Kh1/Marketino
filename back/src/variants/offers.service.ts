import { priceWithDiscount } from "@/common/utils/pricing.util";
import { PrismaService } from "@/prisma/prisma.service";
import { ProductsService } from "@/products/products.service";
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";

@Injectable()
export class OffersService {
  constructor(private readonly prisma: PrismaService, private readonly sync: ProductsService) {}

  /** storeId هرگز از body نمی‌آید؛ از JWT/کش کاربر می‌آید */
  async create(storeId: string, dto: CreateOfferDto) {
    return this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({
        where: { id: dto.variantId },
        select: { id: true, productId: true, product: { select: { status: true } } },
      });
      if (!variant || variant.product.status === 'inactive') throw new NotFoundException('تنوع محصول یافت نشد');

      // تخفیف فقط PRODUCT و فقط مال همین فروشگاه
      const discount = dto.discountId
        ? await tx.discountCode.findFirst({
            where: { id: dto.discountId, status: 'PRODUCT', storeId },
            select: { isActive: true, type: true, value: true, startsAt: true, endsAt: true },
          })
        : null;
      if (dto.discountId && !discount) throw new BadRequestException('کد تخفیف نامعتبر است');

      const { price: eff, percent } = priceWithDiscount(dto.price, discount);
      try {
        const offer = await tx.offer.create({
          data: {
            productId: variant.productId, variantId: variant.id, storeId,
            price: dto.price, effectivePrice: eff, discountPercent: percent,
            quantity: dto.quantity, condition: dto.condition ?? 'new',
            handlingDays: dto.handlingDays, sellerSku: dto.sellerSku, discountId: dto.discountId ?? null,
          },
        });
        await this.sync.recomputeProducts([variant.productId], tx); // همان تراکنش
        return offer;
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002')
          throw new ConflictException('برای این تنوع قبلاً پیشنهاد ثبت کرده‌اید؛ آن را ویرایش کنید');
        throw e;
      }
    });
  }

  async update(storeId: string, offerId: string, dto: UpdateOfferDto) {
    return this.prisma.$transaction(async (tx) => {
      // مالکیت داخل where → بدون IDOR و بدون کوئری اضافه
      const cur = await tx.offer.findFirst({ where: { id: offerId, storeId }, select: { productId: true, price: true, discountId: true } });
      if (!cur) throw new NotFoundException('پیشنهاد یافت نشد');
      const discountId = dto.discountId !== undefined ? dto.discountId : cur.discountId;
      const discount = discountId
        ? await tx.discountCode.findFirst({ where: { id: discountId, status: 'PRODUCT', storeId } })
        : null;
      if (discountId && !discount) throw new BadRequestException('کد تخفیف نامعتبر است');
      const price = dto.price ?? cur.price;
      const { price: eff, percent } = priceWithDiscount(price, discount);
      const offer = await tx.offer.update({
        where: { id: offerId },
        data: { ...dto, discountId, effectivePrice: eff, discountPercent: percent },
      });
      await this.sync.recomputeProducts([cur.productId], tx);
      return offer;
    });
  }
}