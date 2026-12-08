'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Truck, MapPin, Check, Plus, ShieldCheck, Wallet, ArrowRightLeft, Banknote, Clock, ShoppingBag, Store, Package, Hash, DollarSignIcon } from 'lucide-react';
import { useDefaultAddress } from '@/hooks/address.hook';
import CustomButton from '@/components/CustomButton';
import { useCart } from '@/hooks/cart.hook';
import { useCreateOrder } from '@/hooks/order.hook';
import StepperPayment from '@/components/StepperPayment';
import { toast } from 'sonner';
import { useShippingOrder } from '@/hooks/shipping.hook';
import AddressModal from './AddressModal';
import { StoreShippingSelection, SummarySection } from './SummarySection';
import { cn } from '@/lib/utils';

const PAYMENT_METHODS = [
  { id: 'zarinpal', name: 'پرداخت آنلاین اینترنتی', description: 'اتصال مستقیم به درگاه‌های عضو شتاب', icon: CreditCard, badge: 'پیشنهادی' },
  { id: 'wallet', name: 'پرداخت از کیف پول', description: 'کسر مستقیم از موجودی کیف پول', icon: Wallet, badge: 'سریع‌ترین' },
  { id: 'card', name: 'کارت به کارت', description: 'واریز به شماره حساب و ثبت فیش', icon: ArrowRightLeft, badge: null },
  { id: 'cod', name: 'پرداخت در محل (COD)', description: 'پرداخت با کارتخوان هنگام تحویل', icon: Banknote, badge: 'ویژه تهران' },
];

const storeGradients = [
  'from-violet-500/15 via-purple-500/10 to-transparent border-violet-500/30',
  'from-cyan-500/15 via-blue-500/10 to-transparent border-cyan-500/30',
  'from-emerald-500/15 via-teal-500/10 to-transparent border-emerald-500/30',
  'from-amber-500/15 via-orange-500/10 to-transparent border-amber-500/30',
  'from-rose-500/15 via-pink-500/10 to-transparent border-rose-500/30',
];

function getEffectiveShipping(method?: any) {
  if (!method) return { price: 0, maxDays: undefined };
  const firstRate = method.rates && method.rates.length > 0 ? method.rates[0] : null;
  const isFree = !!method.shippingMethod?.isFreeMethod;
  const price = isFree ? 0 : Number(firstRate?.price ?? method.defaultPrice ?? 0);
  const maxDays = firstRate?.deliveryMaxDays ?? method.maxDays;
  return { price, maxDays };
}

export default function CheckoutPage() {
  const { data: defaultAddress, isLoading: isLoadingDefault, refetch: refetchDefault } = useDefaultAddress();
  const { refetch: refetchCart, data } = useCart();
  const { mutate: orderCreate, isPending: isPendingOrder } = useCreateOrder();
  const { data: shippingData } = useShippingOrder(defaultAddress?.provinceId) as any;
  const [step, setStep] = useState<'checkout' | 'success'>('checkout');
  const [paymentMethod, setPaymentMethod] = useState('zarinpal');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [discountId, setDiscountId] = useState<string | null>(null);
  const [shippingSelections, setShippingSelections] = useState<Record<string, string>>({});
  const [storeNotes, setStoreNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoadingDefault && !defaultAddress) setShowAddressModal(true);
  }, [isLoadingDefault, defaultAddress]);

  const storeGroups = useMemo(() => (data?.stores || []).map((store: any) => ({
    storeId: store.storeId,
    storeName: store.storeName,
    items: store.carts || [],
  })), [data]);

  const storesWithShipping = useMemo(() => storeGroups.map((group) => ({
    ...group,
    shippingMethods: shippingData?.find((s: any) => s.id === group.storeId)?.storeShippingMethods || [],
  })), [storeGroups, shippingData]);

  const shippingSummary: StoreShippingSelection[] = useMemo(() => storesWithShipping.map((store) => {
    const method = store.shippingMethods.find((m: any) => m.id === shippingSelections[store.storeId]) || null;
    const { price, maxDays } = getEffectiveShipping(method);
    return {
      storeId: store.storeId,
      storeName: store.storeName,
      methodName: method?.shippingMethod?.name,
      cost: method ? price : null,
      estimatedDays: maxDays,
    };
  }), [storesWithShipping, shippingSelections]);

  const handleSubmitOrder = () => {
    if (isPendingOrder) return; // محافظ دابل‌کلیک

    if (!defaultAddress) {
      toast.error('لطفاً آدرس تحویل را ثبت کنید');
      setShowAddressModal(true);
      return;
    }
    if (storesWithShipping.length === 0) {
      toast.error('سبد خرید شما خالی است');
      return;
    }

    // method باید «الان» در لیست روش‌های همین فروشگاه موجود باشد
    // (با تغییر آدرس/استان، انتخاب قبلی ممکن است دیگر معتبر نباشد)
    const invalid = storesWithShipping.find(
      (s) => !s.shippingMethods.some((m: any) => m.id === shippingSelections[s.storeId]),
    );
    if (invalid) {
      toast.error(`لطفاً شیوه ارسال «${invalid.storeName}» را انتخاب کنید`);
      return;
    }

    const orders = storesWithShipping.map((store) => {
      const method = store.shippingMethods.find((m: any) => m.id === shippingSelections[store.storeId]);
      const { price, maxDays } = getEffectiveShipping(method);
      return {
        storeId: store.storeId,
        shippingId: shippingSelections[store.storeId],
        shippingName: method?.shippingMethod?.name || '',
        shippingCost: String(price), // فقط برای نمایش؛ بک‌اند باید دوباره حساب کند
        note: storeNotes[store.storeId] || '',
        shippingTime: maxDays || '',
      };
    });

    orderCreate(
      { addressId: defaultAddress.id, orders, discountId: discountId || null, paymentMethod },
      {
        onSuccess: (res: any) => {
          const d = res?.data ?? res;
          const payUrl = d?.paymentUrl ?? d?.payUrl ?? d?.url;
          if (payUrl) { window.location.href = payUrl; return; } // درگاه آنلاین
          setOrderNumber(d?.orderNumber ?? d?.order?.orderNumber ?? d?.orders?.[0]?.orderNumber ?? '');
          setStep('success');
          refetchCart();
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message || 'ثبت سفارش ناموفق بود؛ سبد را بررسی کنید'),
      },
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-linear-to-b from-slate-50 via-white to-violet-50/30 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/20" dir="rtl">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StepperPayment currentStep={step === 'success' ? 'payment' : 'shipping'} />

        <AnimatePresence mode="wait">
          {step === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card/80 backdrop-blur-sm border border-border rounded-3xl p-6 sm:p-8 text-center max-w-lg mx-auto shadow-xl overflow-hidden relative"
            >
              <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl" />
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4 text-emerald-500">
                  <Check className="w-7 h-7" />
                </div>
                <h1 className="text-xl font-bold mb-2">سفارش شما با موفقیت ثبت شد!</h1>
                <p className="text-xs text-muted-foreground mb-6">
                  کد پیگیری سفارش: <span className="font-mono font-bold text-foreground select-all">{orderNumber}</span>
                </p>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-right mb-6 space-y-2.5">
                  {['ایمیل تأیید به همراه جزئیات فاکتور برای شما ارسال شد.', 'پیامک وضعیت سفارش و کد رهگیری پستی به‌محض تحویل به پست ارسال می‌شود.', 'می‌توانید مراحل پردازش را از بخش «پیگیری سفارش» در حساب کاربری دنبال کنید.'].map((t, i) => (
                    <p key={i} className="text-[11px] text-foreground font-medium flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      {t}
                    </p>
                  ))}
                </div>
                <div className="flex gap-3 justify-center">
                  <CustomButton link="/profile/orders" color="white" name="پیگیری سفارش" iconEnd={<ShoppingBag className="w-4 h-4" />} />
                  <CustomButton link="/" color="gray" name="بازگشت به فروشگاه" iconEnd={<Store className="w-4 h-4" />} />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-7 space-y-5">
                {/* آدرس */}
                <section className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-5 shadow-sm">
                  <div className="flex justify-between items-center mb-3.5 border-b border-border/60 pb-3">
                    <h2 className="text-xs font-bold flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-violet-500" />
                      محل تحویل مرسوله
                    </h2>
                    {defaultAddress && (
                      <button onClick={() => setShowAddressModal(true)} className="text-[11px] text-violet-600 dark:text-violet-400 hover:underline font-medium flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5" /> افزودن آدرس
                      </button>
                    )}
                  </div>
                  {isLoadingDefault ? (
                    <div className="h-20 bg-muted animate-pulse rounded-xl" />
                  ) : defaultAddress ? (
                    <div className="bg-violet-500/5 border border-violet-500/20 rounded-xl p-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">{defaultAddress.fullName}</span>
                          <span className="text-[10px] bg-violet-500/10 text-violet-600 dark:text-violet-400 px-2 py-0.5 rounded-md font-medium">
                            {defaultAddress.title || 'آدرس اصلی'}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{defaultAddress.address}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {defaultAddress.province.name}، {defaultAddress.city.name} | همراه: {defaultAddress.phone}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-muted/40 border border-dashed border-border rounded-xl p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-2">آدرسی انتخاب نشده است</p>
                      <CustomButton onClick={() => setShowAddressModal(true)} color="white" name="افزودن آدرس جدید" iconEnd={<Plus />} className="bg-linear-to-r from-violet-600 to-indigo-600 text-white" />
                    </div>
                  )}
                </section>

                {/* فروشگاه‌ها */}
                {storesWithShipping.map((store, idx) => {
                  const gradient = storeGradients[idx % storeGradients.length];
                  const selectedMethodId = shippingSelections[store.storeId];
                  return (
                    <section key={store.storeId} className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl overflow-hidden shadow-sm">
                      <div className={cn('bg-linear-to-r border-b px-4 py-3 flex items-center justify-between', gradient)}>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-background/70 flex items-center justify-center shrink-0">
                            <Store className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                          </div>
                          <span className="text-xs font-bold">{store.storeName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-background/60 border border-border/40">
                          <Package className="w-3.5 h-3.5 text-amber-500" />
                          <span>{store.items.length} کالا</span>
                        </div>
                      </div>
                      <div className="p-4 space-y-4">
                        <div className="space-y-1.5">
                          {store.items.map((item: any) => (
                            <div key={item.id} className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-foreground/90 truncate flex-1">{item.product?.title}</span>
                              <span className="text-muted-foreground shrink-0">
                                {item.quantity} عدد{item.variant?.name ? ` (${item.variant.name})` : ''}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-3 border-t border-border/60">
                          <h4 className="text-[11px] font-bold mb-2.5 flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-violet-500" />
                            شیوه ارسال {store.storeName}
                          </h4>
                          {store.shippingMethods.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {store.shippingMethods.map((method: any) => {
                                const { price, maxDays } = getEffectiveShipping(method);
                                const isSelected = selectedMethodId === method.id;
                                return (
                                  <label
                                    key={method.id}
                                    onClick={() => setShippingSelections((prev) => ({ ...prev, [store.storeId]: method.id }))}
                                    className={cn(
                                      'relative flex flex-col justify-between p-3 rounded-xl border cursor-pointer transition-all',
                                      isSelected
                                        ? 'bg-violet-500/10 border-violet-500/50 shadow-sm shadow-violet-500/10'
                                        : 'bg-background border-border hover:border-violet-500/30'
                                    )}
                                  >
                                    <div>
                                      <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="text-[11px] font-bold">{method.shippingMethod?.name}</span>
                                        {method.phrase && (
                                          <span className="text-[9px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-medium shrink-0">
                                            {method.phrase}
                                          </span>
                                        )}
                                      </div>
                                      {method.description && <p className="text-[10px] text-muted-foreground mb-1">{method.description}</p>}
                                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {maxDays ? `تحویل ${method.minDays || 1} تا ${maxDays} روز کاری` : 'زمان نامشخص'}
                                      </p>
                                    </div>
                                    <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center justify-between">
                                      <span className="text-[11px] font-bold text-violet-600 dark:text-violet-400">
                                        {price === 0 ? 'رایگان' : `${price.toLocaleString()} تومان`}
                                      </span>
                                      <div className={cn(
                                        'w-3.5 h-3.5 rounded-full border flex items-center justify-center',
                                        isSelected ? 'border-violet-500 bg-violet-500' : 'border-muted-foreground/40'
                                      )}>
                                        {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                                      </div>
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          ) : defaultAddress ? (
                            <p className="text-[11px] text-rose-500">امکان ارسال به شهر شما وجود ندارد.</p>
                          ) : (
                            <p className="text-[11px] text-rose-500">لطفاً یک آدرس ثبت کنید.</p>
                          )}
                        </div>

                        <textarea
                          rows={2}
                          value={storeNotes[store.storeId] || ''}
                          onChange={(e) => setStoreNotes((prev) => ({ ...prev, [store.storeId]: e.target.value }))}
                          placeholder={`یادداشت برای ${store.storeName} (مثلاً: به صورت حرفه ای بسته بندی شود)...`}
                          className="w-full bg-muted/40 border border-border rounded-xl p-3 text-[11px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500/50 transition-all resize-none"
                        />
                      </div>
                    </section>
                  );
                })}

                {/* پرداخت */}
                <section className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-5 shadow-sm">
                  <h2 className="text-xs font-bold mb-3 flex items-center gap-2 border-b border-border/60 pb-3">
                    <CreditCard className="w-4 h-4 text-violet-500" />
                    شیوه پرداخت
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAYMENT_METHODS.map((pm) => {
                      const isSelected = paymentMethod === pm.id;
                      const IconComponent = pm.icon;
                      return (
                        <label
                          key={pm.id}
                          onClick={() => setPaymentMethod(pm.id)}
                          className={cn(
                            'flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all',
                            isSelected
                              ? 'bg-violet-500/10 border-violet-500/50 shadow-sm shadow-violet-500/10'
                              : 'bg-background border-border hover:border-violet-500/30'
                          )}
                        >
                          <div className={cn('p-2 rounded-lg', isSelected ? 'bg-violet-500 text-white' : 'bg-muted text-muted-foreground')}>
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold">{pm.name}</span>
                              {pm.badge && (
                                <span className="text-[9px] bg-violet-500/10 text-violet-600 dark:text-violet-400 px-1.5 py-0.5 rounded font-medium">
                                  {pm.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{pm.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </section>

                <div className="flex items-center gap-2 text-[11px] text-muted-foreground px-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>اطلاعات شما به صورت امن و رمزنگاری شده پردازش می‌شوند.</span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="sticky top-6">
                  <SummarySection
                    setDiscount={setDiscountId}
                    showDiscountForm
                    pendingOrder={isPendingOrder}
                    btnIcon={<DollarSignIcon className="w-4 h-4" />}
                    onSubmit={handleSubmitOrder}
                    btnName="پرداخت"
                    showPayment
                    showShipping
                    paymentId={paymentMethod}
                    storeShippingSelections={shippingSummary}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AddressModal open={showAddressModal} onClose={() => setShowAddressModal(false)} onSuccess={refetchDefault} />
      </div>
    </div>
  );
}