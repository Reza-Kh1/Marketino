'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingBag, Trash2, Minus, Plus, ArrowLeft, Store, Package, ShoppingCart } from 'lucide-react';
import { useCart, useDeleteFromCart, useUpdateCart } from '@/hooks/cart.hook';
import ImgTag from '@/components/ImgTag';
import CustomButton from '@/components/CustomButton';
import { getCartLinePricing } from '@/lib/cart-pricing';
import MotionWrapper from '@/components/motion/MotionWrapper';
import StepperPayment from '@/components/StepperPayment';
import { SummarySection } from '../../checkout/SummarySection';
import { cn } from '@/lib/utils';
import { toToman } from '@/lib/offers';

const storeGradients = [
  'from-violet-500/15 via-purple-500/10 to-transparent border-violet-500/30',
  'from-cyan-500/15 via-blue-500/10 to-transparent border-cyan-500/30',
  'from-emerald-500/15 via-teal-500/10 to-transparent border-emerald-500/30',
  'from-amber-500/15 via-orange-500/10 to-transparent border-amber-500/30',
  'from-rose-500/15 via-pink-500/10 to-transparent border-rose-500/30',
];

export default function CartPage() {
  const { data: cartData, isLoading } = useCart();
  const { mutate: deleteFromCart, isPending: pendingDelete } = useDeleteFromCart();
  const { mutate: updateCart, isPending: pendingUpdate } = useUpdateCart();
  const route = useRouter();

  const stores = cartData?.stores || [];
  const totalItems = cartData?.totalItems || 0;

  const handleRemove = (id: string) => deleteFromCart(id);
  const handleQuantity = (id: string, qty: number) => {
    if (qty < 1) return;
    updateCart({ data: { quantity: qty }, id });
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-muted-foreground">
        در حال بارگذاری سبد خرید...
      </div>
    );
  } 

  return (
    <div className="min-h-screen relative overflow-hidden bg-linear-to-b from-slate-50 via-white to-violet-50/30 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/20" dir="rtl">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 py-8">
        <StepperPayment currentStep="cart" />

        <MotionWrapper preset="slideUpBlur" className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">سبد خرید</h1>
              <p className="text-sm text-muted-foreground mt-0.5">{totalItems} کالا در سبد شما</p>
            </div>
          </div>
        </MotionWrapper>

        {stores.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <MotionWrapper preset="slideUpBlur" staggerChildren={0.15} className="lg:col-span-2 space-y-6">
              {stores.map((storeGroup, storeIndex) => {
                const gradientStyle = storeGradients[storeIndex % storeGradients.length];
                return (
                  <div key={storeIndex} className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all">
                    <div className={cn('px-5 py-3.5 bg-linear-to-r border-b flex items-center justify-between backdrop-blur-md', gradientStyle)}>
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-background/80 shadow-xs border border-border/50">
                          <Store className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground block font-medium">فروشنده:</span>
                          <span className="font-extrabold text-sm text-foreground">{storeGroup.storeName}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-background/60 border border-border/40">
                        <Package className="w-3.5 h-3.5 text-amber-500" />
                        <span>{storeGroup.carts.length} کالا</span>
                      </div>
                    </div>

                    <div className="p-4 divide-y divide-border/40">
                      {storeGroup.carts.map((item,index) => {
                        const variant = item.variant;
                        const pr = getCartLinePricing(item);
                        const atMax = item.quantity >= pr.maxQty;
                        return (
                          <div key={index} className="py-4 first:pt-0 flex flex-col sm:flex-row gap-3 sm:gap-4 relative group border-b border-border/40 last:border-0">
                            <div className="flex items-start justify-between sm:justify-start shrink-0">
                              <ImgTag
                                src={item.product.images[0]?.url}
                                alt={item.product.title}
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-border/50 bg-accent/20 group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="sm:hidden">
                                <CustomButton iconStart={<Trash2 className="w-4 h-4 text-rose-500" />} color="iconDelete" isPending={pendingDelete || pendingUpdate} onClick={() => handleRemove(item.id)} />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between space-y-3 gap-1 sm:space-y-0">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <Link href={'/products/' + item.product.slug} className="font-bold hover:text-violet-600 dark:hover:text-violet-400 transition-colors line-clamp-2 sm:line-clamp-1 text-sm sm:text-base leading-snug">
                                    {item.product.title}
                                  </Link>
                                  <div className="hidden sm:block shrink-0">
                                    <CustomButton iconStart={<Trash2 className="w-4 h-4 text-rose-500" />} color="iconDelete" isPending={pendingDelete || pendingUpdate} onClick={() => handleRemove(item.id)} />
                                  </div>
                                </div>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {variant?.color?.name && (
                                    <span className="text-[11px] px-2.5 py-0.5 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 flex items-center gap-1">
                                      رنگ: <strong>{variant.color.name}</strong>
                                    </span>
                                  )}
                                  {variant?.attributes?.map((attr,index) => (
                                    <span key={index} className="text-[11px] px-2.5 py-0.5 rounded-lg bg-accent/50 text-muted-foreground flex items-center gap-1 border border-border/30">
                                      {attr.attribute.label}: <strong className="text-foreground">{attr.value}</strong>
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-2 sm:pt-0 border-t border-border/20 sm:border-0">
                                <div className="flex items-center gap-1.5 sm:gap-2 bg-accent/30 p-1 rounded-xl border border-border/50">
                                  <CustomButton
                                    color="icon" iconStart={<Plus className="w-3.5 h-3.5" />}
                                    disabled={atMax}
                                    className="w-7 h-7 rounded-lg bg-background shadow-xs hover:bg-violet-500/10 hover:text-violet-600 transition-colors disabled:opacity-30"
                                    isPending={pendingDelete || pendingUpdate}
                                    onClick={() => handleQuantity(item.id, item.quantity + 1)}
                                  />
                                  <span className="w-6 sm:w-7 text-center font-bold text-xs sm:text-sm tabular-nums">
                                    {item.quantity.toLocaleString('fa-IR')}
                                  </span>
                                  <CustomButton
                                    iconStart={<Minus className="w-3.5 h-3.5" />} color="icon" disabled={item.quantity <= 1}
                                    className="w-7 h-7 rounded-lg bg-background shadow-xs hover:bg-violet-500/10 hover:text-violet-600 transition-colors disabled:opacity-30"
                                    isPending={pendingDelete || pendingUpdate}
                                    onClick={() => handleQuantity(item.id, item.quantity - 1)}
                                  />
                                </div>
                                <div className="text-left">
                                  {pr.hasDiscount && (
                                    <div className="flex items-center justify-end gap-1.5 mb-0.5">
                                      <span className="text-[10px] font-bold text-rose-600 bg-rose-500/10 rounded px-1.5 py-0.5">
                                        ٪{pr.percent.toLocaleString('fa-IR')}
                                      </span>
                                      <span className="text-[11px] sm:text-xs text-muted-foreground line-through">
                                        {toToman(pr.lineOriginal)}
                                      </span>
                                    </div>
                                  )}
                                  <div className="font-black text-sm sm:text-base text-violet-600 dark:text-violet-400 tabular-nums">
                                    {toToman(pr.lineFinal)} <span className="text-[10px] font-bold">تومان</span>
                                  </div>
                                  {item.quantity > 1 && (
                                    <div className="text-[10px] text-muted-foreground">
                                      قیمت واحد: {toToman(pr.unitFinal)} تومان
                                    </div>
                                  )}
                                  
                                  {atMax && Number.isFinite(pr.maxQty) && (
                                    <div className="text-[10px] text-amber-500">حداکثر موجودی فروشنده</div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </MotionWrapper>

            <SummarySection onSubmit={() => route.push('/checkout')} />
          </div>
        ) : (
          <MotionWrapper preset="slideUpBlur">
            <div className="relative bg-card/80 backdrop-blur-sm border border-border rounded-3xl py-20 px-6 text-center overflow-hidden">
              <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="relative">
                <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-violet-500/10 flex items-center justify-center">
                  <ShoppingCart className="w-12 h-12 text-violet-500/50" />
                </div>
                <h2 className="text-2xl font-black mb-2">سبد خرید خالیه!</h2>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">هنوز محصولی به سبد اضافه نکردی. بیا یه سر به فروشگاه بزن.</p>
                <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 text-white font-bold hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 transition-all">
                  <ArrowLeft className="w-4 h-4" />
                  مرور محصولات
                </Link>
              </div>
            </div>
          </MotionWrapper>
        )}
      </div>
    </div>
  );
}