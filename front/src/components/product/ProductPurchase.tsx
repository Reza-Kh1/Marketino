"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Check, PackageX, ShoppingCart, Store } from "lucide-react";
import type { ProductVariantV2 } from "@/types/product-detail";
import {
  buildOptions, cheapestOffer, getDimensions, offerPricing, pickVariant, selectionOf, sortedOffers, COLOR_KEY,
} from "@/lib/offers";
import { toToman } from "@/lib/utils-product";
import { cn } from "@/lib/utils";
import { useAddToCart, useCart } from "@/hooks/cart.hook";
import CustomButton from "../CustomButton";
import DiscountBox from "./DiscountBox";
import Countdown from "./Countdown";

const MAX_QTY = 10;
const MAX_TIMEOUT = 2 ** 31 - 1; // سقف setTimeout

const isLight = (hex?: string) => {
  const h = (hex ?? "").replace("#", "");
  if (h.length < 6) return true;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.5;
};

export default function ProductPurchase({ productId, variants }: { productId: string; variants: ProductVariantV2[] }) {
  const { mutate: addToCart, isPending } = useAddToCart();
  const { data: cartData } = useCart();

  // null تا بعد از mount ⇒ هیدریشن امن
  const [now, setNow] = useState<number | null>(null);
  const dims = useMemo(() => getDimensions(variants), [variants]);
  const [variantId, setVariantId] = useState(() => (cheapestOffer(variants, null)?.variant ?? variants[0]).id);
  const [pickedOfferId, setPickedOfferId] = useState<string | null>(null); // فقط وقتی کاربر فروشنده دیگر را زد
  const [quantity, setQuantity] = useState(1);

  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const offers = useMemo(() => sortedOffers(variant, now), [variant, now]);
  const offer = offers.find((o) => o.id === pickedOfferId) ?? offers[0] ?? null;
  const pr = offer ? offerPricing(offer, now) : null;
  const bestFinal = offers[0] ? offerPricing(offers[0], now).final : 0;
  const selection = useMemo(() => selectionOf(variant, dims), [variant, dims]);

  // رندر مجدد دقیقاً هنگام انقضای نزدیک‌ترین تخفیف → قیمت به اصلی برمی‌گردد و لیست دوباره مرتب می‌شود
  useEffect(() => {
    const t0 = Date.now();
    if (now === null) setNow(t0);
    const next = variants
      .flatMap((v) => v.offers)
      .map((o) => (o.discount?.endsAt ? new Date(o.discount.endsAt).getTime() : 0))
      .filter((t) => t > t0)
      .sort((a, b) => a - b)[0];
    if (!next) return;
    const id = setTimeout(() => setNow(Date.now()), Math.min(next - t0 + 500, MAX_TIMEOUT));
    return () => clearTimeout(id);
  }, [variants, now]);

  const onPick = (key: string, value: string) => {
    const v = pickVariant(variants, dims, selection, key, value, now);
    if (!v) return;
    setVariantId(v.id);
    setPickedOfferId(null); // تنوع عوض شد ⇒ دوباره ارزان‌ترین
    setQuantity(1);
  };

  const onPickOffer = (id: string, stock: number) => {
    setPickedOfferId(id);
    setQuantity((q) => Math.min(q, stock, MAX_QTY));
  };

  const maxQty = Math.min(offer?.quantity ?? 1, MAX_QTY);
  const inCart = !!offer && (cartData?.stores?.some((s) => s.carts.some((c) => c.offerId === offer.id)) ?? false);
  const lowStock = !!offer && offer.quantity <= 5;

  const buy = () => offer && addToCart({ productId, offerId: offer.id, quantity });
  const label = !offer ? "ناموجود" : inCart ? "در سبد شماست" : "افزودن به سبد";

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── انتخاب رنگ و ویژگی‌ها ── */}
      {dims.map((dim) => {
        const options = buildOptions(variants, dims, selection, dim);
        const current = options.find((o) => o.value === selection[dim.key]);
        return (
          <div key={dim.key} className="space-y-2 sm:space-y-3">
            <span className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
              انتخاب {dim.label} :
              <span className="text-cyan-600 dark:text-cyan-400 font-medium">{current?.label}</span>
            </span>
            <div className="flex flex-wrap gap-2.5 sm:gap-3" role="radiogroup" aria-label={dim.label}>
              {options.map((o) => {
                const active = selection[dim.key] === o.value;
                const common = cn(
                  "transition-all",
                  o.state === "out" && "opacity-30 cursor-not-allowed",
                  o.state === "alt" && !active && "opacity-60",
                );
                return dim.key === COLOR_KEY ? (
                  <button
                    key={o.value} type="button" role="radio" aria-checked={active}
                    disabled={o.state === "out"} title={o.label} onClick={() => onPick(dim.key, o.value)}
                    style={{ backgroundColor: o.hex }}
                    className={cn(
                      "relative w-9 h-9 sm:w-11 sm:h-11 rounded-lg border shadow-lg flex items-center justify-center",
                      active ? "ring-1 ring-offset-1 ring-cyan-500 scale-110" : "ring-1 ring-slate-200/50 dark:ring-slate-700/50 hover:scale-105",
                      common,
                    )}
                  >
                    {active && <Check className={cn("w-4 h-4 drop-shadow", isLight(o.hex) ? "text-slate-800" : "text-white")} />}
                  </button>
                ) : (
                  <button
                    key={o.value} type="button" role="radio" aria-checked={active}
                    disabled={o.state === "out"} onClick={() => onPick(dim.key, o.value)}
                    className={cn(
                      "min-w-12 h-10 sm:h-12 px-3 sm:px-4 rounded-lg sm:rounded-xl border-2 font-black text-xs sm:text-sm",
                      active
                        ? "border-cyan-700 bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 scale-105"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400",
                      common, o.state === "out" && "line-through",
                    )}
                  >
                    {o.value}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* ── کارت خرید ── */}
      <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-cyan-500/30 bg-white dark:bg-slate-900/60 backdrop-blur-xl shadow-lg space-y-4 sm:space-y-5">
        {offer && pr ? (
          <>
            {pr.hasDiscount && pr.endsAt && (
              <DiscountBox
                originalPrice={pr.price} finalPrice={pr.final} percent={pr.percent}
                countdownSlot={<Countdown key={offer.id} targetDate={new Date(pr.endsAt)} />}
              />
            )}
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] sm:text-xs text-slate-400 block mb-1">
                  {offer.id === offers[0].id ? "کمترین قیمت این انتخاب" : "قیمت فروشنده انتخابی"}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl sm:text-3xl font-black bg-linear-to-r from-cyan-500 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                    {toToman(pr.final)}
                  </span>
                  <span className="text-xs font-bold text-slate-500 dark:text-cyan-400/80">تومان</span>
                  {pr.hasDiscount && (
                    <span className="text-xs sm:text-sm text-slate-400 line-through decoration-rose-500/60 mr-1.5">{toToman(pr.price)}</span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
                  <Store className="w-3 h-3" /> فروشنده:
                  <Link href={`/stores/${offer.store.slug}`} className="font-bold text-slate-700 dark:text-cyan-400 hover:underline">
                    {offer.store.name}
                  </Link>
                </p>
              </div>

              <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950/60 shrink-0">
                <button type="button" aria-label="کم کردن" onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 sm:px-4 hover:bg-slate-200 dark:hover:bg-slate-800 font-bold text-sm">-</button>
                <span className="px-3 py-2 sm:px-4 font-bold text-sm tabular-nums">{quantity.toLocaleString("fa-IR")}</span>
                <button type="button" aria-label="زیاد کردن" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="px-3 py-2 sm:px-4 hover:bg-slate-200 dark:hover:bg-slate-800 font-bold text-sm">+</button>
              </div>
            </div>

            {lowStock && (
              <p className="text-[11px] sm:text-xs text-amber-500 font-medium">
                تنها {offer.quantity.toLocaleString("fa-IR")} عدد باقی مانده
              </p>
            )}
          </>
        ) : (
          <p className="text-sm font-bold text-slate-500">این تنوع فعلاً از هیچ فروشنده‌ای موجود نیست؛ گزینه دیگری انتخاب کنید.</p>
        )}

        <CustomButton
          onClick={buy} isPending={isPending} classDiv="w-full" name={label} type="button" color="neon"
          disabled={!offer || inCart}
          iconEnd={offer ? <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" /> : <PackageX className="w-4 h-4 sm:w-5 sm:h-5" />}
        />
      </div>

      {/* ── فروشنده‌های همین تنوع ── */}
      {offers.length > 0 && (
        <section aria-label="فروشندگان" className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/30 p-3 sm:p-4">
          <h3 className="text-sm font-bold mb-3">
            فروشندگان این انتخاب ({offers.length.toLocaleString("fa-IR")})
          </h3>
          <div role="radiogroup" className="space-y-2">
            {offers.map((o, i) => {
              const p = offerPricing(o, now);
              const active = offer?.id === o.id;
              const diff = p.final - bestFinal;
              return (
                <button
                  key={o.id} type="button" role="radio" aria-checked={active}
                  onClick={() => onPickOffer(o.id, o.quantity)}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-right transition-colors",
                    active ? "border-cyan-500 bg-cyan-500/5" : "border-slate-200 dark:border-slate-800 hover:border-slate-400",
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                      <span className="truncate">{o.store.name}</span>
                      {o.store.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-label="فروشنده تأییدشده" />}
                      {i === 0 && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 rounded-md px-1.5 py-0.5">کمترین قیمت</span>}
                    </div>
                    {o.quantity <= 5 && (
                      <span className="text-[10px] text-amber-500">{o.quantity.toLocaleString("fa-IR")} عدد باقی مانده</span>
                    )}
                  </div>
                  <div className="text-left shrink-0">
                    <div className="flex items-baseline gap-1 justify-end">
                      <span className="text-sm font-black tabular-nums">{toToman(p.final)}</span>
                      <span className="text-[10px] text-slate-500">تومان</span>
                    </div>
                    {p.hasDiscount && (
                      <div className="flex items-center gap-1.5 justify-end text-[10px]">
                        <span className="line-through text-slate-400">{toToman(p.price)}</span>
                        <span className="font-bold text-rose-600 bg-rose-500/10 rounded px-1">٪{p.percent.toLocaleString("fa-IR")}</span>
                      </div>
                    )}
                    {i > 0 && diff > 0 && <div className="text-[10px] text-slate-400">+{toToman(diff)} بیشتر</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ── نوار خرید موبایل ── */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 p-2 bg-white/95 dark:bg-[#03050c]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800/80 z-50 flex items-center justify-between gap-3 shadow-2xl">
        <div>
          <span className="text-[10px] text-slate-400 block">{offer ? offer.store.name : "قیمت"}</span>
          {pr && (
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-slate-900 dark:text-cyan-400">{toToman(pr.final)}</span>
              <span className="text-[10px] font-bold text-cyan-500">تومان</span>
              {pr.hasDiscount && (
                <span className="text-[10px] font-bold text-rose-600 bg-rose-500/10 px-1.5 py-0.5 rounded-md">٪{pr.percent.toLocaleString("fa-IR")}</span>
              )}
            </div>
          )}
        </div>
        <CustomButton
          onClick={buy} isPending={isPending} classDiv="w-full" className="mr-auto" name={label} type="button" color="neon"
          disabled={!offer || inCart} iconEnd={<ShoppingCart className="w-4 h-4" />}
        />
      </div>
    </div>
  );
}