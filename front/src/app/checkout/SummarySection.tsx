"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    DollarSign, Truck, ShieldCheck, ArrowLeft, ChevronDown, ChevronUp,
    CreditCard, CheckCircle2, Receipt, ArrowRightLeft,
    Banknote, Wallet, Tag, X,
    ShoppingBag
} from "lucide-react";
import CustomButton from "@/components/CustomButton";
import MotionWrapper from "@/components/motion/MotionWrapper";
import { useCart, useDeleteFromCart, useUpdateCart } from "@/hooks/cart.hook";
import { useValidateDiscount } from "@/hooks/discount.hook";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getCartLinePricing } from "@/lib/cart-pricing";
import { toToman } from "@/lib/offers";

const PAYMENT_METHODS = [
    { id: 'zarinpal', name: 'پرداخت آنلاین', description: 'درگاه‌های عضو شتاب', icon: CreditCard, badge: 'پیشنهادی' },
    { id: 'wallet', name: 'کیف پول', description: 'کسر از موجودی کیف پول', icon: Wallet, badge: 'سریع‌ترین' },
    { id: 'card', name: 'کارت به کارت', description: 'واریز به شماره حساب', icon: ArrowRightLeft, badge: null },
    { id: 'cod', name: 'پرداخت در محل', description: 'پرداخت هنگام تحویل', icon: Banknote, badge: 'ویژه تهران' },
];

export interface StoreShippingSelection {
    storeId: string;
    storeName: string;
    methodName?: string;
    cost: number | null;
    estimatedDays?: number | string;
}

export function SummarySection({ storeShippingSelections = [], onSubmit, showPayment = false, showShipping = false, showDiscountForm = false, btnName, paymentId, btnIcon, pendingOrder, setDiscount }: any) {
    const { data: cartData } = useCart();
    const { isPending: pendingDelete } = useDeleteFromCart();
    const { isPending: pendingUpdate } = useUpdateCart();
    const [showAllItems, setShowAllItems] = useState(false);
    const { mutate: discountMutate, isPending: pendingValidate } = useValidateDiscount();
    const [couponCode, setCouponCode] = useState("");
    const [appliedDiscount, setAppliedDiscount] = useState<any>(null);
    const [couponError, setCouponError] = useState("");

    const baseCartItems = useMemo(() => (cartData?.stores || []).flatMap((s: any) => s.carts || []), [cartData]);
    const baseTotalPrice = Number(cartData?.totalPrice || 0);
    const totalItems = cartData?.totalItems || 0;

    // لیست و جمع همیشه از خود سبد؛ کوپن جدا نشان داده می‌شود (جلوگیری از شمارش دوباره‌ی تخفیف)
    const cartItems = baseCartItems;
    const totalPrice = appliedDiscount ? Number(appliedDiscount.totalAfterDiscount) : baseTotalPrice;
    const currentPayment = PAYMENT_METHODS.find((i) => i.id === paymentId) || PAYMENT_METHODS[0];

    const totalShippingCost = useMemo(() => storeShippingSelections.reduce((sum: number, s: any) => sum + (s.cost || 0), 0), [storeShippingSelections]);
    const hasIncompleteShipping = showShipping && storeShippingSelections.some((s: any) => s.cost === null);

    const { originalPrice, productsDiscount } = useMemo(() => {
        return cartItems.reduce((acc: { originalPrice: number; productsDiscount: number }, item: any) => {
            const p = getCartLinePricing(item);
            acc.originalPrice += p.lineOriginal;
            acc.productsDiscount += p.lineOriginal - p.lineFinal;
            return acc;
        }, { originalPrice: 0, productsDiscount: 0 });
    }, [cartItems]);

    const couponSavings = appliedDiscount ? Number(appliedDiscount.discountAmount || 0) : 0;
    const payableAmount = Math.max(0, totalPrice) + totalShippingCost;
    const visibleItems = showAllItems ? cartItems : cartItems.slice(0, 6);

    // سبد عوض شد (تعداد/قیمت/تخفیف فروشنده) ⇒ نتیجه‌ی قبلی کوپن معتبر نیست
    const lastBaseTotal = useRef(baseTotalPrice);
    useEffect(() => {
        if (lastBaseTotal.current !== baseTotalPrice && appliedDiscount) {
            setAppliedDiscount(null);
            setDiscount?.(null);
            toast.info("سبد خرید تغییر کرد؛ کد تخفیف را دوباره اعمال کنید.");
        }
        lastBaseTotal.current = baseTotalPrice;
    }, [baseTotalPrice]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleApplyCoupon = (e: React.FormEvent) => {
        e.preventDefault();
        setCouponError("");
        if (!couponCode.trim()) return;
        discountMutate({ code: couponCode.trim(), stores: cartData?.stores }, {
            onSuccess: (res: any) => {
                const data = res?.data ?? res;
                if (!data) { const m = "کد تخفیف معتبر نیست."; setCouponError(m); toast.error(m); return; }
                if (!data.eligible) { const m = data.minOrderAmount ? `این کد فقط برای خرید بالای ${Number(data.minOrderAmount).toLocaleString()} تومان معتبر است.` : "این کد قابل استفاده نیست."; setCouponError(m); toast.error(m); return; }
                setAppliedDiscount(data);
                setCouponCode("");
                setDiscount?.(data.discountId || data.id || data.code || couponCode.toUpperCase());
            },
            onError: (err: any) => { const m = err?.response?.data?.message || "کد تخفیف معتبر نیست."; setCouponError(m); toast.error(m); },
        });
    };

    const handleRemoveCoupon = () => { setAppliedDiscount(null); setCouponError(""); setDiscount?.(null); };

    return (
        <MotionWrapper delay={0.5} preset="slideLTR">
            <div className="relative bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-5 shadow-lg shadow-violet-500/5 overflow-hidden">
                <div className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-violet-500/50 to-transparent" />

                {/* هدر */}
                <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                    <h3 className="font-black text-lg flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-violet-500" />
                        خلاصه سفارش
                    </h3>
                    <span className="text-xs bg-violet-500/10 text-violet-600 dark:text-violet-400 px-2.5 py-1 rounded-full font-bold">
                        {totalItems} کالا
                    </span>
                </div>

                {/* پرداخت */}
                {showPayment && (
                    <div className="bg-linear-to-br from-violet-500/10 via-purple-500/5 to-transparent border border-violet-500/20 rounded-xl p-3.5 mb-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold flex items-center gap-1.5">
                                <currentPayment.icon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                                {currentPayment.name}
                            </span>
                            {currentPayment.badge && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md">
                                    <CheckCircle2 className="w-3 h-3" /> {currentPayment.badge}
                                </span>
                            )}
                        </div>
                        <p className="pt-1 border-t border-violet-500/10 text-[11px] text-muted-foreground mt-2">{currentPayment.description}</p>
                    </div>
                )}

                {/* ارسال */}
                {showShipping && storeShippingSelections.length > 0 && (
                    <div className="bg-linear-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/20 rounded-xl p-3.5 mb-4">
                        <div className="flex items-center gap-1.5 text-xs font-bold mb-2">
                            <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            روش ارسال فروشگاه‌ها
                        </div>
                        <div className="divide-y divide-amber-500/10">
                            {storeShippingSelections.map((s: any) => (
                                <div key={s.storeId} className="flex items-center justify-between gap-2 py-1.5 first:pt-0.5 text-[11px]">
                                    <div className="min-w-0">
                                        <p className="font-semibold truncate">{s.storeName}</p>
                                        <p className="text-muted-foreground">{s.methodName || 'انتخاب نشده'} {s.estimatedDays && `• ${s.estimatedDays} روز`}</p>
                                    </div>
                                    <span className="font-black text-amber-600 dark:text-amber-400 shrink-0">
                                        {s.cost === null ? '—' : s.cost === 0 ? 'رایگان' : `${s.cost.toLocaleString()} تومان`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* لیست کالاها */}
                <div className="space-y-2.5 divide-y divide-border/40 text-xs mb-3">
                    {visibleItems.map((item: any) => (
                        <div key={item.id} className="pt-2.5 first:pt-0 flex items-center justify-between gap-2">
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{item.product.title}</p>
                                <span className="text-[10px] text-muted-foreground">{item.quantity} عدد {item.variant?.name && `(${item.variant.name})`}</span>
                            </div>
                            <div className="font-bold shrink-0 tabular-nums">{toToman(getCartLinePricing(item).lineFinal)} تومان</div>
                        </div>
                    ))}
                </div>

                {cartItems.length > 6 && (
                    <button type="button" onClick={() => setShowAllItems(!showAllItems)} className="w-full flex items-center justify-center gap-1 text-xs text-violet-600 dark:text-violet-400 font-bold py-1.5 mb-3 hover:bg-violet-500/5 rounded-xl transition-colors">
                        {showAllItems ? <><span>بستن</span><ChevronUp className="w-4 h-4" /></> : <><span>{cartItems.length - 6} کالای دیگر</span><ChevronDown className="w-4 h-4" /></>}
                    </button>
                )}

                {/* کد تخفیف */}
                {showDiscountForm && (
                    <div className="border-t border-border pt-3 mb-3">
                        {!appliedDiscount ? (
                            <div className="relative flex items-center bg-muted/40 focus-within:bg-background border border-border focus-within:border-violet-500/50 focus-within:ring-2 focus-within:ring-violet-500/20 rounded-2xl p-1.5 transition-all">
                                <Tag className="w-4 h-4 text-muted-foreground mr-2" />
                                <input
                                    type="text"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === "Enter") handleApplyCoupon(e as any); }}
                                    placeholder="کد تخفیف..."
                                    className="w-full bg-transparent text-xs font-semibold focus:outline-none uppercase tracking-wider"
                                />
                                {couponCode && (
                                    <button type="button" onClick={() => setCouponCode("")} className="p-1 text-muted-foreground hover:text-foreground">
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                                <button
                                    onClick={handleApplyCoupon}
                                    disabled={!couponCode.trim()}
                                    className="px-4 py-2 bg-linear-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold rounded-xl hover:from-violet-700 hover:to-indigo-700 disabled:opacity-40 transition-all shrink-0"
                                >
                                    {pendingValidate ? '...' : 'اعمال'}
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl text-xs">
                                <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                                    <Tag className="w-3.5 h-3.5" />
                                    کد {appliedDiscount.code} اعمال شد
                                </span>
                                <button type="button" onClick={handleRemoveCoupon} className="text-muted-foreground hover:text-rose-500">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                        {couponError && <p className="text-[11px] text-rose-500 mt-1.5 font-medium">{couponError}</p>}
                    </div>
                )}

                {appliedDiscount && (cartData?.stores?.length ?? 0) > 0 && (
                    <div className="mt-2 rounded-xl border border-violet-500/20 bg-violet-500/5 p-3 space-y-1.5">
                        <p className="text-[11px] font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5" /> سهم هر فروشگاه
                        </p>
                        <div className="divide-y divide-violet-500/10">
                            {(cartData?.stores || []).map((store: any) => {
                                const match = appliedDiscount.stores.find((s: any) => s.storeId === store.storeId);
                                const storeDiscount = Number(match?.discountAmount || 0);
                                return (
                                    <div key={store.storeId} className="flex items-center justify-between gap-2 py-1 text-[11px]">
                                        <span className="text-muted-foreground truncate">{store.storeName}</span>
                                        {storeDiscount > 0 ? <span className="font-bold text-violet-600 dark:text-violet-400">{storeDiscount.toLocaleString()} تومان</span> : <span className="text-muted-foreground/70">بدون تخفیف</span>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* قیمت‌ها */}
                <div className="space-y-2.5 text-sm border-t border-border pt-4">
                    <div className="flex justify-between text-muted-foreground text-xs">
                        <span>مجموع کالاها ({totalItems})</span>
                        <span className="text-foreground font-semibold">{originalPrice.toLocaleString()} تومان</span>
                    </div>

                    {productsDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600 bg-emerald-500/10 p-2 rounded-xl text-xs font-bold items-center">
                            <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" /> سود روی کالاها</span>
                            <span>{productsDiscount.toLocaleString()} تومان</span>
                        </div>
                    )}

                    {appliedDiscount && couponSavings > 0 && (
                        <div className="flex justify-between text-violet-600 bg-violet-500/10 p-2 rounded-xl text-xs font-bold items-center">
                            <span className="flex items-center gap-1.5"><Tag className="w-3.5 h-3.5" /> سود با کد {appliedDiscount.code}</span>
                            <span>{couponSavings.toLocaleString()} تومان</span>
                        </div>
                    )}

                    {showShipping && (
                        <div className="flex justify-between text-muted-foreground text-xs">
                            <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> هزینه ارسال</span>
                            <span className="text-foreground font-bold">
                                {hasIncompleteShipping ? 'در انتظار' : totalShippingCost === 0 ? 'رایگان' : `${totalShippingCost.toLocaleString()} تومان`}
                            </span>
                        </div>
                    )}

                    <div className="flex justify-between text-base font-black border-t border-border pt-3 mt-3">
                        <span>مبلغ پرداختی</span>
                        <span className="text-violet-600 dark:text-violet-400">{payableAmount.toLocaleString()} تومان</span>
                    </div>
                </div>

                <div className="gap-2 flex flex-col mt-6">
                    <CustomButton classDiv="w-full" className="w-full bg-linear-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25" onClick={onSubmit} iconEnd={btnIcon || <ShoppingBag className="w-4 h-4" />} name={btnName || "ادامه سفارش"}
                        color="violet" isPending={pendingDelete || pendingUpdate || pendingValidate || pendingOrder} />
                    <CustomButton classDiv="w-full" className="w-full" iconEnd={<ArrowLeft className="w-4 h-4" />} name="بازگشت به فروشگاه" link="/products"
                        color="violetOutline" />
                </div>

                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>ضمانت اصالت کالا و بازگشت وجه</span>
                </div>
            </div>
        </MotionWrapper>
    );
}