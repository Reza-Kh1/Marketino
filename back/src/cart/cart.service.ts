/**
 * CartService - سرویس مدیریت سبد خرید
 */
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) { }


  private groupCartByStore(cartItems: any[]) {
    const storesMap = new Map();

    for (const item of cartItems) {
      const storeId = item.product.storeId;

      if (!storesMap.has(storeId)) {
        storesMap.set(storeId, {
          storeId: storeId,
          storeName: item.product.store.name,
          //  Change Lang
          // storeNameEn: item.product.store.nameEn,
          storeSlug: item.product.store.slug,
          commissionRate: item.product.store.commissionRate,
          carts: [],
        });
      }
      const store = storesMap.get(storeId);
      const price = Number(item.variant.price);
      const discountValue = item.variant.discount?.isActive
        ? (item.variant.discount.type === 'fixed'
          ? Number(item.variant.discount.value)
          : price * (Number(item.variant.discount.value) / 100))
        : 0;

      const finalPrice = price - discountValue;
      const totalPrice = finalPrice * item.quantity;
      const totalDiscount = discountValue * item.quantity;

      store.carts.push({
        ...item,
        totalPrice,
        totalDiscount,
      });
    }
    const stores = Array.from(storesMap.values());
    return {
      stores,
    };
  }
  async getCart(userId: string) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId: userId },
      select: {
        id: true,
        quantity: true,
        createdAt: true,
        variantId: true,
        product: {
          select: {
            id: true,
            storeId: true,
            title: true,
            slug: true,
            store: {
              select: {
                commissionRate: true, name: true,
                //  Change Lang
                //  nameEn: true,
                slug: true
              }
            },
            images: { select: { alt: true, url: true }, take: 1, orderBy: { createdAt: 'desc' } }
            //  Change Lang
            // titleEn: true,
            // slugEn: true,
          }
        },
        variant: {
          select: {
            id: true,
            name: true,
            //  Change Lang
            // nameEn: true,
            color: {
              select: {
                name: true,
                // nameEn: true
              }
            },
            price: true,
            sku: true,
            attributes: { select: { value: true, id: true, attribute: { select: { key: true, label: true, id: true } } }, take: 2 },
            discount: { select: { isActive: true, value: true, id: true, type: true, endsAt: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    const totalPrice = items.reduce((sum, item) => {
      const rawPrice = Number(item.variant?.price ?? 0);
      const discount = item.variant?.discount;
      let finalUnitPrice = rawPrice;
      const isDiscountValid =
        discount &&
        discount.isActive &&
        (!discount.endsAt || new Date(discount.endsAt) > new Date());
      if (isDiscountValid) {
        if (discount.type === 'percentage') {
          finalUnitPrice = rawPrice - (rawPrice * (Number(discount.value) / 100));
        } else if (discount.type === 'fixed' || discount.type === 'amount') {
          finalUnitPrice = Math.max(0, rawPrice - Number(discount.value));
        }
      }

      return sum + (finalUnitPrice * item.quantity);
    }, 0);

    const { stores } = this.groupCartByStore(items)
    return { totalItems: totalItems || 0, totalPrice, stores };
  }

  /**
   * اضافه کردن محصول به سبد خرید
   */
  async addItem(userId: string, dto: AddToCartDto) {
    const qty = dto.quantity ?? 1;
    const offer = await this.prisma.offer.findFirst({
      where: {
        id: dto.offerId, status: 'active', quantity: { gt: 0 },
        product: { status: 'approved' }, store: { isActive: true }
      },
      select: { id: true, quantity: true },
    });
    if (!offer) throw new NotFoundException('این پیشنهاد در دسترس نیست');

    // upsert اتمیک + سقف موجودی در یک کوئری
    await this.prisma.$executeRaw`
    INSERT INTO cart_items (id, user_id, offer_id, quantity, created_at, updated_at)
    VALUES (gen_random_uuid()::text, ${userId}, ${offer.id}, LEAST(${qty}::int, ${offer.quantity}::int), now(), now())
    ON CONFLICT (user_id, offer_id)
    DO UPDATE SET quantity = LEAST(cart_items.quantity + ${qty}::int, ${offer.quantity}::int), updated_at = now()`;
    return { success: true };
  }

  // مالکیت داخل where برای update/remove
  async removeItem(userId: string, id: string) {
    const r = await this.prisma.cartItem.deleteMany({ where: { id, userId } });
    if (!r.count) throw new NotFoundException('آیتم یافت نشد');
    return { success: true };
  }

  /**
   * به‌روزرسانی تعداد یک آیتم (با productId)
   */
  async updateItem(id: string, dto: UpdateCartItemDto) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id },
      include: { product: true, variant: true },
    });
    if (!item) throw new NotFoundException('آیتم در سبد خرید یافت نشد');

    // Guard against negative quantities
    if (dto.quantity < 0) throw new BadRequestException('تعداد نمی‌تواند منفی باشد');

    if (dto.quantity === 0) {
      return this.prisma.cartItem.delete({ where: { id: item.id } });
    }

    // Check stock limit via variant
    if (dto.quantity > item.variant.quantity) {
      throw new BadRequestException(`موجودی کافی نیست. موجود فعلی: ${item.variant.quantity}`);
    }

    await this.prisma.cartItem.update({ where: { id: item.id }, data: { quantity: dto.quantity } });
    return { suceess: true }
  }


  /**
   * خالی کردن کامل سبد خرید
   */
  async clearCart(userId: string) {
    return this.prisma.cartItem.deleteMany({ where: { userId } });
  }

  /**
   * تعداد آیتم‌های سبد خرید (برای badge)
   */
  async getCartCount(userId: string) {
    const result = await this.prisma.cartItem.aggregate({
      where: { userId },
      _sum: { quantity: true },
    });
    return { count: result._sum.quantity || 0 };
  }
}