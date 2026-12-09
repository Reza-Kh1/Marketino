'use client';

import { KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2, ChevronDown, Clock, DollarSign, Info, Percent, Power, Save, Store as StoreIcon, Tag, Trash2, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { useSellerList } from '@/hooks/user.hook';
import { useDiscountsList } from '@/hooks/discount.hook';
import { useDeleteOffer, useUpdateOffer } from '@/hooks/offer.hook';
import { ProductEntity } from '@/services/product.service';
import { offerService, OfferEntity, UpdateOfferDTO } from '@/services/offer.service';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import SelectCustom from '../inputs/SelectCustom';
import CustomButton from '../CustomButton';
import DialogDelete from '../DialogDelete';
import PriceInput from '../inputs/PriceInput';

// ───────────── types ─────────────
type Draft = { price?: string; quantity?: string; sku?: string };

/** خروجی GET /discounts/list (فیلدهای تاریخ نیاز به تغییر کوچک بک‌اند دارند) */
type Discount = {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: string | number;
  isActive: boolean;
  storeId: string | null;
  startsAt?: string;
  endsAt?: string;
  description?: string | null;
  maxDiscount?: string | number | null;
};

type DiscountState = 'active' | 'scheduled' | 'expired' | 'disabled' | 'unknown';
type Variant = NonNullable<ProductEntity['variants']>[number];

const MAX_PRICE = 9_999_999_999;
const MAX_QTY = 1_000_000;
const BATCH = 20; // سقف items در SellOnProductDto
const NONE = 'none';

const STATE_UI: Record<DiscountState, { label: string; chip: string }> = {
  active: { label: 'فعال', chip: 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  scheduled: { label: 'هنوز شروع نشده', chip: 'border-dashed border-sky-400 text-sky-600 dark:text-sky-400 opacity-75' },
  expired: { label: 'منقضی شده', chip: 'border-dashed border-slate-400 text-slate-500 opacity-60' },
  disabled: { label: 'غیرفعال', chip: 'border-dashed border-slate-400 text-slate-500 opacity-60' },
  unknown: { label: 'زمان‌بندی نامشخص', chip: 'border-dashed border-amber-400 text-amber-600' },
};

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-border bg-background text-sm tabular-nums ' +
  'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all disabled:opacity-50';

// ───────────── helpers ─────────────
const fa = (n: number | string) => Number(n).toLocaleString('fa-IR');
const faDate = (s?: string) => (s ? new Date(s).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
const toNum = (s: string | undefined) => (s === undefined || s.trim() === '' ? NaN : Number(s));
const hex = (h?: string) => (h ? (h.startsWith('#') ? h : `#${h}`) : undefined);
const valueText = (d: Discount) => (d.type === 'percentage' ? `${fa(d.value)}٪` : `${fa(d.value)} تومان`);

function stateOf(d: Discount, now: number): DiscountState {
  if (!d.isActive) return 'disabled';
  if (!d.startsAt || !d.endsAt) return 'unknown';
  if (new Date(d.startsAt).getTime() > now) return 'scheduled';
  if (new Date(d.endsAt).getTime() < now) return 'expired';
  return 'active';
}

/** فقط پیش‌نمایش؛ مطابق pricing.util بک‌اند (floor). منبع حقیقت سرور است */
function priceAfter(price: number, d: Discount) {
  const raw = d.type === 'percentage' ? (price * Number(d.value)) / 100 : Number(d.value);
  return price - Math.min(price, Math.floor(raw + 1e-6));
}

function showError(e: any) {
  const m = e?.response?.data?.message;
  (Array.isArray(m) ? m : [m ?? 'خطا در ذخیره']).forEach((x: string) => toast.error(x, { position: 'top-center' }));
}

// ───────────── کد تخفیف + پاپ‌آپ اطلاعات ─────────────
function DiscountChip({ discount, state }: { discount: Discount; state: DiscountState }) {  
  const ui = STATE_UI[state];
  const rows: [string, string][] = [
    ['وضعیت', ui.label],
    ['مقدار', valueText(discount)],
    ['شروع', faDate(discount.startsAt)],
    ['پایان', faDate(discount.endsAt)],
  ];
  return (
    <Popover>
      <PopoverTrigger asChild>
        {/* type=button ضروری است: این کامپوننت داخل فرم محصول رندر می‌شود */}
        <button type="button" className={cn('inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer', ui.chip)}>
          {state === 'scheduled' ? <Clock className="w-3.5 h-3.5" /> : <Tag className="w-3.5 h-3.5" />}
          <span dir="ltr">{discount.code}</span>
          <span className="font-normal">{ui.label}</span>
          <Info className="w-3 h-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 text-xs space-y-2" align="start" dir="rtl">
        <p className="font-bold text-sm text-right" dir="ltr">{discount.code}</p>
        <dl className="space-y-1.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        {discount.description && <p className="border-t pt-2 leading-5">{discount.description}</p>}
        {Number(discount.maxDiscount) > 0 && (
          <p className="border-t pt-2 text-amber-600 leading-5">سقف تخفیف روی تخفیف محصول اعمال نمی‌شود.</p>
        )}
      </PopoverContent>
    </Popover>
  );
}

// ───────────── main ─────────────
export default function ProductPricing({ product, isStore = false }: { product: ProductEntity; isStore?: boolean }) {
  const { storeId: myStoreId, isAdmin } = useAuth();
  const staffMode = isAdmin && !isStore;
  const qc = useQueryClient();

  const { data: sellers } = useSellerList(staffMode);
  const { data: discountData } = useDiscountsList();
  const update = useUpdateOffer();
  const remove = useDeleteOffer();  
  const [open, setOpen] = useState(false);
  const [adminStore, setAdminStore] = useState<string>(product.store?.id ?? '');
  const storeId = staffMode ? adminStore : myStoreId ?? '';

  const [draft, setDraft] = useState<Record<string, Draft>>({});
  const [picked, setPicked] = useState<Record<string, string>>({}); // انتخاب‌شده در سلکتور ولی هنوز اعمال‌نشده
  const [bulk, setBulk] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null); // variantId | 'discounts' | 'prices'

  // برای اینکه «شروع نشده → فعال» بدون رفرش دیده شود
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const variants: Variant[] = product.variants ?? [];

  const mine = useMemo(() => {
    const m = new Map<string, OfferEntity>();
    (product.variants ?? []).forEach((v) => v.offers?.forEach((o) => o.storeId === storeId && m.set(v.id, o)));
    return m;
  }, [product.variants, storeId]);

  const discounts = useMemo(
    () => ((discountData ?? []) as unknown as Discount[]).filter((d) => d.storeId === storeId),
    [discountData, storeId],
  );
  const discountById = useMemo(() => new Map(discounts.map((d) => [d.id, d])), [discounts]);

  /** تخفیف منقضی قابل انتخاب نیست، مگر اینکه همین الان روی ردیف باشد */
  const optionsFor = (currentId?: string | null) => {
    const list = discounts
      .filter((d) => d.id === currentId || stateOf(d, now) !== 'expired')
      .map((d) => {
        const s = stateOf(d, now);
        return { id: d.id, name: `${d.code} (${valueText(d)})${s === 'active' || s === 'unknown' ? '' : `، ${STATE_UI[s].label}`}` };
      });
    if (currentId && !discountById.has(currentId)) list.push({ id: currentId, name: 'تخفیف فعلی' });
    return [{ id: NONE, name: 'بدون تخفیف' }, ...list];
  };

  const currentDiscount = (v: Variant) => mine.get(v.id)?.discountId ?? NONE;
  const pickedDiscount = (v: Variant) => picked[v.id] ?? currentDiscount(v);
  const isLocked = (v: Variant) => !staffMode && mine.get(v.id)?.status === 'suspended';
  const hasPrice = (v: Variant) => mine.has(v.id) || (!!draft[v.id]?.price && !!draft[v.id]?.quantity);

  const pendingDiscounts = variants.filter((v) => !isLocked(v) && pickedDiscount(v) !== currentDiscount(v));
  const applicable = pendingDiscounts.filter(hasPrice);
  const dirty = variants.filter((v) => draft[v.id] && !isLocked(v));
  const busy = savingKey !== null;

  const patch = (id: string, p: Draft) => setDraft((d) => ({ ...d, [id]: { ...d[id], ...p } }));

  const changeStore = (id: string) => {
    setAdminStore(id);
    setDraft({});
    setPicked({});
    setBulk('');
  };

  /** تخفیف کلی فقط سلکتورها را ست می‌کند؛ ثبت با دکمه‌ی اعمال است */
  const changeBulk = (id: string) => {
    setBulk(id);
    setPicked(Object.fromEntries(variants.filter((v) => !isLocked(v)).map((v) => [v.id, id])));
  };

  /**
   * ذخیره‌ی ردیف‌ها.
   * پیشنهاد موجود ⇒ PUT فقط با فیلدهای تغییرکرده؛ موجودیِ دست‌نخورده هرگز ارسال نمی‌شود
   * (وگرنه مقدار قدیمی صفحه، فروش‌های جدید را برمی‌گرداند و overselling می‌شود).
   * پیشنهاد جدید ⇒ POST /offers/sell
   */
  const save = async (rows: Variant[], withDiscount: boolean, key: string) => {
    if (!storeId) return toast.error('ابتدا فروشگاه را انتخاب کنید');

    const updates: { variantId: string; offerId: string; data: UpdateOfferDTO & { expectedQuantity?: number } }[] = [];
    const creates = new Map<string | null, { variantId: string; price: number; quantity: number; sellerSku?: string }[]>();

    // اول اعتبارسنجی همه، بعد ارسال
    for (const v of rows) {
      const d = draft[v.id] ?? {};
      const cur = mine.get(v.id);
      const price = toNum(d.price ?? (cur ? String(Number(cur.price)) : undefined));
      const quantity = toNum(d.quantity ?? (cur ? String(cur.quantity) : undefined));
      if (!Number.isFinite(price) || price < 1 || price > MAX_PRICE) return toast.error(`قیمت «${v.name}» نامعتبر است`);
      if (!Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QTY)
        return toast.error(`موجودی «${v.name}» باید عدد صحیح بین ۰ تا ${fa(MAX_QTY)} باشد`);

      const choice = pickedDiscount(v);
      const discountId = choice === NONE ? null : choice;

      if (cur) {
        const data: UpdateOfferDTO & { expectedQuantity?: number } = {};
        if (d.price !== undefined && price !== Number(cur.price)) data.price = price;
        if (d.quantity !== undefined && quantity !== cur.quantity) {
          data.quantity = quantity;
          data.expectedQuantity = cur.quantity; // قفل خوش‌بینانه (نیاز به پچ بک‌اند)
        }
        if (d.sku !== undefined) data.sellerSku = d.sku.trim();
        if (withDiscount && choice !== currentDiscount(v)) data.discountId = discountId;
        updates.push({ variantId: v.id, offerId: cur.id, data });
      } else {
        const group = withDiscount ? discountId : null;
        const list = creates.get(group) ?? [];
        list.push({ variantId: v.id, price, quantity, sellerSku: d.sku?.trim() || undefined });
        creates.set(group, list);
      }
    }

    setSavingKey(key);
    const done: string[] = [];
    try {
      for (const u of updates) {
        if (Object.keys(u.data).length) await offerService.update(u.offerId, u.data);
        done.push(u.variantId);
      }
      for (const [discountId, items] of Array.from(creates)) {
        for (let i = 0; i < items.length; i += BATCH) {
          const chunk = items.slice(i, i + BATCH);
          await offerService.sell({ productId: product.id, discountId, ...(staffMode && { storeId }), items: chunk });
          done.push(...chunk.map((c) => c.variantId));
        }
      }
      toast.success(withDiscount ? `تخفیف ${fa(done.length)} تنوع اعمال شد` : `${fa(done.length)} تنوع ذخیره شد`);
    } catch (e) {
      showError(e);
      if (done.length) toast.warning(`${fa(done.length)} تنوع قبل از خطا ذخیره شد`);
    } finally {
      // اول داده‌ی تازه، بعد پاک کردن draft ردیف‌های موفق (تا مقدار قدیمی چشمک نزند)
      await qc.invalidateQueries({ queryKey: ['products'] });
      const drop = <T,>(obj: Record<string, T>) => Object.fromEntries(Object.entries(obj).filter(([id]) => !done.includes(id)));
      setDraft(drop);
      if (withDiscount) setPicked(drop);
      setSavingKey(null);
    }
  };

  /** داخل فرم محصول هستیم: Enter نباید کل محصول را submit کند */
  const blockEnter = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault();
  };

  if (!variants.length) {
    return (
      <div className="card p-6 text-center text-sm text-muted-foreground">
        برای قیمت‌گذاری، ابتدا از بخش «تنوع‌ها» حداقل یک تنوع بسازید.
      </div>
    );
  }

  return (
    <div className="card p-4 sm:p-6" onKeyDown={blockEnter}>
      <button type="button" onClick={() => setOpen((p) => !p)} aria-expanded={open}
        className="w-full flex flex-wrap items-center justify-between gap-3 text-right cursor-pointer">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-600" />
          قیمت، موجودی و تخفیف
          <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform', open && 'rotate-180')} />
        </h3>
        <span className="text-xs px-3 py-1 rounded-full border border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
          {fa(variants.filter((v) => mine.has(v.id)).length)} از {fa(variants.length)} تنوع قیمت دارد
        </span>
      </button>

      {/* overflow-clip (نه hidden) تا نوار sticky کار کند */}
      <motion.div initial={false} animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.3 }} className={cn('overflow-clip', !open && 'invisible')}>
        <div className="space-y-4 pt-5">
          {product.status !== 'approved' && (
            <p className="flex gap-2 rounded-xl border border-amber-300/60 bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
              <Info className="w-4 h-4 shrink-0" />
              قیمت‌ها ذخیره می‌شوند، ولی تا زمان تأیید محصول در سایت نمایش داده نمی‌شوند.
            </p>
          )}

          {staffMode && (
            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-bold">
                <StoreIcon className="w-3.5 h-3.5" /> قیمت‌گذاری به نام کدام فروشگاه؟
              </span>
              <SelectCustom value={adminStore} setValue={changeStore} placeHolder="انتخاب فروشگاه"
                children={(sellers ?? []).map((s: any) => ({ id: s.id, name: s.storeName ?? s.storeSlug ?? s.id }))} />
            </div>
          )}

          {!!storeId && (
            <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-end rounded-xl border border-dashed p-3">
              <SelectCustom label="تخفیف کلی (روی سلکتور همه‌ی تنوع‌ها ست می‌شود)" value={bulk} setValue={changeBulk}
                placeHolder="انتخاب تخفیف" children={optionsFor()} />
            </div>
          )}

          <div className={cn('space-y-3', !storeId && 'opacity-50 pointer-events-none')}>
            {variants.map((v) => {
              const cur = mine.get(v.id);
              const d = draft[v.id];
              const locked = isLocked(v);
              const price = d?.price ?? (cur ? String(Number(cur.price)) : '');
              const qty = d?.quantity ?? (cur ? String(cur.quantity) : '');
              const sku = d?.sku ?? cur?.sellerSku ?? '';
              const others = (v.offers ?? []).filter((o) => o.storeId !== storeId);
              const cheapest = others.length ? Math.min(...others.map((o) => Number(o.effectivePrice))) : null;

              const choice = pickedDiscount(v);
              const changed = choice !== currentDiscount(v);
              // اطلاعات زیر مربوط به تخفیفِ «ثبت‌شده» است؛ انتخاب اعمال‌نشده جداگانه پیش‌نمایش می‌شود
              const applied = cur?.discountId ? discountById.get(cur.discountId) : undefined;
              const shown = changed ? discountById.get(choice) : applied;
              const state = shown ? stateOf(shown, now) : null;
              const base = Number(price) || 0;
              const after = shown && base ? priceAfter(base, shown) : base;
              const live = state === 'active';

              return (
                <div key={v.id} className={cn('rounded-2xl border p-3 space-y-3', d || changed ? 'border-amber-400' : 'border-slate-200 dark:border-slate-800')}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      {v.color?.hexCode && <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: hex(v.color.hexCode) }} />}
                      <span className="font-bold text-sm">{v.name}</span>
                      {v.attributes?.map((a) => (
                        <span key={a.id} className="text-[10px] px-2 py-0.5 rounded border">{a.attribute?.label}: <strong>{a.value}</strong></span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="text-slate-500">
                        {!cur ? 'بدون قیمت' : cur.status === 'active' ? 'فعال' : cur.status === 'suspended' ? 'مسدود (مدیریت)' : 'غیرفعال'}
                      </span>
                      {cheapest !== null && (
                        <span className="flex items-center gap-1 text-sky-600"><TrendingDown className="w-3 h-3" />کمترین قیمت دیگران: {fa(cheapest)}</span>
                      )}
                      {cur && (
                        <>
                          <button type="button" title={cur.status === 'active' ? 'غیرفعال کردن' : 'فعال کردن'}
                            disabled={busy || update.isPending || locked}
                            onClick={() => update.mutate({ id: cur.id, data: { status: cur.status === 'active' ? 'inactive' : 'active' } })}
                            className="p-1.5 rounded-lg border hover:text-amber-600 disabled:opacity-40 cursor-pointer">
                            <Power className="w-4 h-4" />
                          </button>
                          <button type="button" title="حذف قیمت" disabled={busy || locked} onClick={() => setDeleteId(cur.id)}
                            className="p-1.5 rounded-lg border hover:text-rose-600 disabled:opacity-40 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">قیمت اصلی (تومان)</span>
                      <PriceInput value={price} onChange={(raw) => patch(v.id, { price: raw })} className={inputCls} min={1} disabled={locked || busy} />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">موجودی</span>
                      <input type="number" inputMode="numeric" min={0} className={inputCls} value={qty} disabled={locked || busy}
                        onChange={(e) => patch(v.id, { quantity: e.target.value })} />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">کد داخلی (SKU)</span>
                      <input type="text" maxLength={64} className={inputCls} value={sku} disabled={locked || busy}
                        onChange={(e) => patch(v.id, { sku: e.target.value })} />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 gap-2 items-end">
                    <SelectCustom label="تخفیف این تنوع" value={choice} disable={locked || busy}
                      setValue={(id: string) => setPicked((p) => ({ ...p, [v.id]: id }))}
                      placeHolder="انتخاب تخفیف" children={optionsFor(cur?.discountId)} />
                  </div>

                  {changed && (
                    <p className="text-[11px] text-amber-600">
                      {hasPrice(v) ? 'هنوز ثبت نشده است. برای ثبت، «ذخیره‌ی قیمت و موجودی» را بزنید.' : 'برای اعمال تخفیف، اول قیمت و موجودی را وارد کنید.'}
                    </p>
                  )}

                  {!changed && cur?.discountId && !applied && (
                    <p className="text-[11px] text-slate-500">این تنوع تخفیف دارد، ولی جزئیات آن در دسترس نیست.</p>
                  )}

                  {shown && state && (
                    <div className={cn('flex flex-wrap items-center justify-between gap-2 rounded-xl p-2.5',
                      live ? 'bg-emerald-500/10' : 'border border-dashed')}>
                      <DiscountChip discount={shown} state={state} />
                      {base > 0 && (
                        <div className={cn('flex flex-wrap items-baseline gap-2 text-xs', !live && 'opacity-60')}>
                          <span className={cn('text-slate-500', live && 'line-through')}>{fa(base)}</span>
                          <span className={cn('font-black text-sm', live && 'text-emerald-600')}>{fa(after)} تومان</span>
                          {!live && (
                            <span className="text-[11px]">
                              {state === 'scheduled' ? `از ${faDate(shown.startsAt)}` : 'قیمت بعد از تخفیف (فعلاً اعمال نمی‌شود)'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-background p-3 shadow-lg">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              {dirty.length || pendingDiscounts.length ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  {fa(dirty.length)} ردیف ذخیره‌نشده، {fa(pendingDiscounts.length)} تخفیف اعمال‌نشده
                </>
              ) : (
                <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> همه‌چیز ذخیره است</>
              )}
            </span>
            <div className="flex gap-2">
              {(dirty.length > 0 || pendingDiscounts.length > 0) && (
                <CustomButton type="button" color="gray" name="لغو تغییرات" disabled={busy}
                  onClick={() => { setDraft({}); setPicked({}); setBulk(''); }} />
              )}
              <CustomButton type="button" color="white" name="ذخیره‌ی قیمت و موجودی" iconStart={<Save />}
                isPending={savingKey === 'prices'}
                disabled={busy || (!dirty.length && !pendingDiscounts.length) || !storeId}
                onClick={() => {
                  const rows = variants.filter((v) => !isLocked(v) && (draft[v.id] || pickedDiscount(v) !== currentDiscount(v)));
                  save(rows, true, 'prices');
                }} />
            </div>
          </div>
        </div>
      </motion.div>

      <DialogDelete open={!!deleteId} closeModal={() => setDeleteId(null)}
        helpText="حذف قیمت این فروشگاه برای این تنوع" isPending={remove.isPending}
        onDelete={() => deleteId && remove.mutate(deleteId, { onSuccess: () => setDeleteId(null) })} />
    </div>
  );
}
