'use client';

import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2, ChevronDown, DollarSign, Info, Power, Save, Store as StoreIcon, Trash2, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { useSellerList } from '@/hooks/user.hook';
import { useDiscountsList } from '@/hooks/discount.hook';
import { useDeleteOffer, useSellOffers, useUpdateOffer } from '@/hooks/offer.hook';
import { ProductEntity } from '@/services/product.service';
import { OfferEntity } from '@/services/offer.service';
import SelectCustom from '../inputs/SelectCustom';
import CustomButton from '../CustomButton';
import DialogDelete from '../DialogDelete';
import PriceInput from '../inputs/PriceInput';
import { motion } from 'framer-motion';

type Draft = { price?: string; quantity?: string; sku?: string };

const MAX_PRICE = 9_999_999_999;
const MAX_QTY = 1_000_000;
const BATCH = 20; // سقف items در SellOnProductDto
const KEEP = 'keep';
const NONE = 'none';

const fa = (n: number | string) => Number(n).toLocaleString('fa-IR');
const toNum = (s: string | undefined) => (s === undefined || s.trim() === '' ? NaN : Number(s));
const hex = (h?: string) => (h ? (h.startsWith('#') ? h : `#${h}`) : undefined);

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-border bg-background text-sm tabular-nums ' +
  'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all';

export default function ProductPricing({ product, isStore = false }: { product: ProductEntity; isStore?: boolean }) {
  const { storeId: myStoreId, isAdmin } = useAuth();
  const staffMode = isAdmin && !isStore;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);   // ← پیش‌فرض بسته

  const { data: sellers } = useSellerList(staffMode);
  const { data: discounts } = useDiscountsList();
  const sell = useSellOffers();
  const update = useUpdateOffer();
  const remove = useDeleteOffer();

  const [adminStore, setAdminStore] = useState<string>(product.store?.id ?? '');
  const storeId = staffMode ? adminStore : myStoreId ?? '';

  const [draft, setDraft] = useState<Record<string, Draft>>({});
  const [discountChoice, setDiscountChoice] = useState<string>(KEEP);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const variants = product.variants ?? [];

  // پیشنهاد فروشگاه هدف برای هر تنوع
  const mine = useMemo(() => {
    const m = new Map<string, OfferEntity>();
    variants.forEach((v) => v.offers?.forEach((o) => o.storeId === storeId && m.set(v.id, o)));
    return m;
  }, [variants, storeId]);

  // فقط تخفیف PRODUCT همین فروشگاه (بک‌اند loadDiscount همین را می‌پذیرد)
  const discountOptions = useMemo(
    () =>
      (discounts ?? [])
        .filter((d: any) => (!d.status || d.status === 'PRODUCT') && d.storeId === storeId)
        .map((d: any) => ({
          id: d.id as string,
          name: `${d.code} (${d.type === 'percentage' ? `${d.value}%` : `${fa(d.value)} تومان`})`,
        })),
    [discounts, storeId],
  );

  const pricedCount = variants.filter((v) => mine.has(v.id)).length;
  const dirtyCount = variants.filter((v) => draft[v.id]).length;

  const patch = (variantId: string, p: Draft) => setDraft((d) => ({ ...d, [variantId]: { ...d[variantId], ...p } }));

  const changeStore = (id: string) => {
    setAdminStore(id);
    setDraft({});
    setDiscountChoice(KEEP);
  };

  const save = async () => {
    if (!storeId) return toast.error('ابتدا فروشگاه را انتخاب کنید');

    // ردیف‌ها را بر اساس discountId نهایی گروه‌بندی می‌کنیم؛ چون /offers/sell یک discountId برای کل batch می‌گیرد
    // و روی ردیف‌های موجود بازنویسی‌اش می‌کند (حالت «حفظ تخفیف فعلی» نباید تخفیف را بی‌صدا حذف کند).
    const groups = new Map<string | null, any[]>();
    for (const v of variants) {
      const d = draft[v.id];
      if (!d) continue;
      const cur = mine.get(v.id);
      const price = toNum(d.price ?? (cur ? String(Number(cur.price)) : undefined));
      const quantity = toNum(d.quantity ?? (cur ? String(cur.quantity) : undefined));

      if (!Number.isFinite(price) || price < 1 || price > MAX_PRICE) return toast.error(`قیمت «${v.name}» نامعتبر است`);
      if (!Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QTY)
        return toast.error(`موجودی «${v.name}» باید عدد صحیح بین ۰ تا ${fa(MAX_QTY)} باشد`);

      const key = discountChoice === KEEP ? cur?.discountId ?? null : discountChoice === NONE ? null : discountChoice;
      const sku = (d.sku ?? cur?.sellerSku ?? '').trim();
      const list = groups.get(key) ?? [];
      list.push({ variantId: v.id, price, quantity, sellerSku: sku || undefined });
      groups.set(key, list);
    }
    if (!groups.size) return;

    setSaving(true);
    try {
      let count = 0;
      for (const [discountId, items] of Array.from(groups))
        for (let i = 0; i < items.length; i += BATCH) {
          const chunk = items.slice(i, i + BATCH);
          await sell.mutateAsync({
            productId: product.id,
            discountId,
            ...(staffMode && { storeId }), // فقط staff
            items: chunk,
          });
          count += chunk.length;
        }
      toast.success(`${fa(count)} قیمت ذخیره شد`);
      setDraft({});
      await qc.invalidateQueries({ queryKey: ['products'] });
    } catch {
      /* toast خطا در onErrorِ هوک نشان داده شده؛ draft دست‌نخورده می‌ماند تا کاربر دوباره تلاش کند */
    } finally {
      setSaving(false);
    }
  };

  if (!variants.length) {
    return (
      <div className="card p-6 text-center text-sm text-muted-foreground">
        هنوز تنوعی برای این محصول ساخته نشده. ابتدا از بخش «تنوع‌ها» حداقل یک تنوع بسازید
        (اگر محصول رنگ/ویژگی ندارد، «تنوع پیش‌فرض» را بزنید).
      </div>
    );
  }

  return (
    <div className="card p-4 sm:p-6 space-y-5">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className={cn("w-full flex flex-wrap items-center justify-between gap-3 text-right cursor-pointer group", !open ? 'm-0' : 'mb-5')}
      >
        <h3 className="text-sm font-bold flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-600" />
          قیمت و موجودی
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="inline-flex"
          >
            <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </motion.span>
        </h3>
        <span className="text-xs bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-500/20">
          {fa(pricedCount)} از {fa(variants.length)} تنوع قیمت دارد
        </span>
      </button>

      <motion.div
        initial={false}
        animate={
          open
            ? { height: 'auto', opacity: 1 }
            : { height: 0, opacity: 0 }
        }
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="overflow-hidden"
      >
        <div className="space-y-5 pt-4">


          {product.status !== 'approved' && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              محصول هنوز «تأیید شده» نیست؛ قیمت‌ها ذخیره می‌شوند ولی تا زمان تأیید در سایت نمایش داده نمی‌شوند.
            </div>
          )}

          {/* انتخاب فروشگاه (فقط ادمین) */}
          {staffMode && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <StoreIcon className="w-3.5 h-3.5" /> قیمت‌گذاری به نام کدام فروشگاه؟
              </div>
              <SelectCustom
                value={adminStore}
                setValue={changeStore}
                placeHolder="انتخاب فروشگاه"
                children={(sellers ?? []).map((s: any) => ({ id: s.id, name: s.storeName ?? s.storeSlug ?? s.id }))}
              />
              {!adminStore && (
                <p className="text-[11px] text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> بدون انتخاب فروشگاه، ثبت قیمت ممکن نیست.
                </p>
              )}
            </div>
          )}

          {/* تخفیف */}
          {!!storeId && (
            <SelectCustom
              label="تخفیف برای ردیف‌هایی که ذخیره می‌کنید"
              value={discountChoice}
              setValue={setDiscountChoice}
              placeHolder="انتخاب"
              children={[
                { id: KEEP, name: 'حفظ تخفیف فعلی هر ردیف' },
                { id: NONE, name: 'بدون تخفیف' },
                ...discountOptions,
              ]}
            />
          )}

          {/* ردیف‌ها */}
          <div className={cn('space-y-3', !storeId && 'opacity-50 pointer-events-none')}>
            {variants.map((v) => {
              const cur = mine.get(v.id);
              const d = draft[v.id];
              const others = (v.offers ?? []).filter((o) => o.storeId !== storeId);
              const cheapest = others.length ? Math.min(...others.map((o) => Number(o.effectivePrice))) : null;
              const price = d?.price ?? (cur ? String(Number(cur.price)) : '');
              const qty = d?.quantity ?? (cur ? String(cur.quantity) : '');
              const sku = d?.sku ?? cur?.sellerSku ?? '';

              return (
                <div
                  key={v.id}
                  className={cn(
                    'rounded-2xl border p-3 space-y-3 transition-colors',
                    d ? 'border-amber-400 bg-amber-50/40 dark:bg-amber-500/5' : 'border-slate-200 dark:border-slate-800',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {v.color?.hexCode && (
                        <span className="w-4 h-4 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: hex(v.color.hexCode) }} />
                      )}
                      <span className="font-bold text-sm truncate">{v.name}</span>
                      {v.attributes?.map((a) => (
                        <span key={a.id} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          {a.attribute?.label}: <strong>{a.value}</strong>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px]">
                      {cur ? (
                        <span className={cn('px-2 py-0.5 rounded-full border', cur.status === 'active'
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                          : 'bg-slate-100 text-slate-600 border-slate-300')}>
                          {cur.status === 'active' ? 'فعال' : cur.status === 'suspended' ? 'مسدود (مدیریت)' : 'غیرفعال'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full border border-dashed text-slate-500">بدون قیمت</span>
                      )}
                      {cheapest !== null && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                          <TrendingDown className="w-3 h-3" /> کمترین قیمت دیگران: {fa(cheapest)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">قیمت (تومان)</span>
                      <PriceInput
                        value={price}
                        onChange={(raw) => patch(v.id, { price: raw })}   // ← raw فقط رقم است
                        className={inputCls}
                        placeholder="مثال: 250000"
                        min={1}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">موجودی</span>
                      <input type="number" inputMode="numeric" min={0} className={inputCls} value={qty}
                        onChange={(e) => patch(v.id, { quantity: e.target.value })} placeholder="مثال: 10" />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">کد داخلی (SKU)</span>
                      <input type="text" maxLength={64} className={inputCls} value={sku}
                        onChange={(e) => patch(v.id, { sku: e.target.value })} />
                    </label>
                    <div className="flex items-center gap-1.5 justify-end">
                      {cur && (
                        <>
                          <button type="button" title={cur.status === 'active' ? 'غیرفعال کردن' : 'فعال کردن'}
                            disabled={update.isPending || (!staffMode && cur.status === 'suspended')}
                            onClick={() => update.mutate({ id: cur.id, data: { status: cur.status === 'active' ? 'inactive' : 'active' } })}
                            className={cn("p-2 rounded-lg border hover:bg-amber-50 hover:text-amber-600 transition disabled:opacity-40", cur.status !== 'active' ? 'text-amber-600' : '')}>
                            <Power className="w-4 h-4" />
                          </button>
                          <button type="button" title="حذف قیمت" onClick={() => setDeleteId(cur.id)}
                            className="p-2 rounded-lg border hover:bg-rose-50 hover:text-rose-600 transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* نوار ذخیره */}
          <div className="sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-2xl border bg-background/95 backdrop-blur p-3 shadow-lg">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              {dirtyCount ? (
                <><AlertTriangle className="w-4 h-4 text-amber-500" /> {fa(dirtyCount)} ردیف ذخیره‌نشده</>
              ) : (
                <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> همه‌چیز ذخیره است</>
              )}
            </span>
            <div className="flex gap-2">
              {dirtyCount > 0 && <CustomButton type="button" color="gray" name="لغو تغییرات" onClick={() => setDraft({})} />}
              <CustomButton type="button" color="white" name="ذخیره‌ی قیمت‌ها" iconStart={<Save />}
                isPending={saving} disabled={!dirtyCount || !storeId} onClick={save} />
            </div>
          </div>
        </div></motion.div>
      <DialogDelete
        open={!!deleteId}
        closeModal={() => setDeleteId(null)}
        helpText="حذف قیمت این فروشگاه برای این تنوع"
        isPending={remove.isPending}
        onDelete={() => deleteId && remove.mutate(deleteId, { onSuccess: () => setDeleteId(null) })}
      />
    </div>
  );
}
