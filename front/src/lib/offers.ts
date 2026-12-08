import type { ProductOffer, ProductVariantV2 } from '@/types/product-detail';

export const COLOR_KEY = '__color';
export interface Dimension { key: string; label: string }
export type Selection = Record<string, string | null>;
export interface OptionItem { value: string; label: string; hex?: string; state: 'ok' | 'alt' | 'out' }

const toMs = (d?: string | null) => (d ? new Date(d).getTime() : null);

export function toToman(value: string | number): string {
  const n = typeof value === "string" ? Number(value) : value;
  return n.toLocaleString("fa-IR");
}

export function resolveImageUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const base = process.env.NEXT_PUBLIC_CDN_URL ?? "";
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

/** قیمت لحظه‌ای Offer. now=null (قبل از mount) یعنی هنوز هیچ تخفیفی منقضی حساب نمی‌شود */
export function offerPricing(o: ProductOffer, now: number | null) {
  const price = Number(o.price);
  const ends = toMs(o.discount?.endsAt);
  const expired = ends !== null && now !== null && ends <= now;
  const final = expired ? price : Number(o.effectivePrice);
  const hasDiscount = final < price;
  const percent = hasDiscount && price > 0 ? Math.round(((price - final) * 100) / price) : 0;
  return { price, final, hasDiscount, percent, endsAt: hasDiscount ? ends : null };
}


export const sortedOffers = (v: ProductVariantV2, now: number | null) =>
  [...v.offers].sort((a, b) => offerPricing(a, now).final - offerPricing(b, now).final);

const minFinal = (v: ProductVariantV2, now: number | null) =>
  v.offers.length ? Math.min(...v.offers.map((o) => offerPricing(o, now).final)) : Infinity;

export function cheapestOffer(variants: ProductVariantV2[], now: number | null) {
  let best: { variant: ProductVariantV2; offer: ProductOffer; final: number } | null = null;
  for (const variant of variants)
    for (const offer of variant.offers) {
      const { final } = offerPricing(offer, now);
      if (!best || final < best.final) best = { variant, offer, final };
    }
  return best;
}

export function dimValue(v: ProductVariantV2, key: string): string | null {
  return key === COLOR_KEY ? v.colorId : v.attributes.find((a) => a.attribute.key === key)?.value ?? null;
}

/** فقط بُعدهایی که واقعاً بین تنوع‌ها فرق دارند (رنگ اول). یک تنوع تکی ⇒ هیچ picker */
export function getDimensions(variants: ProductVariantV2[]): Dimension[] {
  const dims: Dimension[] = [];
  if (variants.some((v) => v.colorId)) dims.push({ key: COLOR_KEY, label: 'رنگ' });
  const seen = new Set<string>();
  for (const v of variants)
    for (const a of v.attributes) {
      if (a.attribute.key === 'color' || seen.has(a.attribute.key)) continue;
      seen.add(a.attribute.key);
      dims.push({ key: a.attribute.key, label: a.attribute.label });
    }
  return dims.filter((d) => new Set(variants.map((v) => dimValue(v, d.key))).size > 1);
}

export const selectionOf = (v: ProductVariantV2, dims: Dimension[]): Selection =>
  Object.fromEntries(dims.map((d) => [d.key, dimValue(v, d.key)]));

/** تنوع‌هایی که در scope گزینه‌های این بُعد هستند: بُعد اول همه، بقیه فقط هم‌رنگ انتخاب فعلی */
function scopeFor(variants: ProductVariantV2[], dims: Dimension[], sel: Selection, key: string) {
  const primary = dims[0];
  return key === primary.key ? variants : variants.filter((v) => dimValue(v, primary.key) === sel[primary.key]);
}

export function buildOptions(variants: ProductVariantV2[], dims: Dimension[], sel: Selection, dim: Dimension): OptionItem[] {
  const map = new Map<string, OptionItem>();
  for (const v of scopeFor(variants, dims, sel, dim.key)) {
    const value = dimValue(v, dim.key);
    if (!value) continue;
    const item = map.get(value) ?? {
      value, state: 'out' as const,
      label: dim.key === COLOR_KEY ? v.color?.name ?? value : value,
      hex: dim.key === COLOR_KEY ? v.color?.hexCode : undefined,
    };
    if (v.offers.length) {
      const fits = dims.every((d) => d.key === dim.key || !sel[d.key] || dimValue(v, d.key) === sel[d.key]);
      item.state = fits ? 'ok' : item.state === 'ok' ? 'ok' : 'alt';
    }
    map.set(value, item);
  }
  return [...map.values()];
}

/** انتخاب نزدیک‌ترین تنوع: ۱) موجود ۲) بیشترین تطابق با انتخاب‌های قبلی ۳) ارزان‌تر */
export function pickVariant(variants: ProductVariantV2[], dims: Dimension[], cur: Selection, key: string, value: string, now: number | null) {
  const rank = (v: ProductVariantV2) => ({
    stock: v.offers.length ? 1 : 0,
    fit: dims.filter((d) => d.key !== key && cur[d.key] && dimValue(v, d.key) === cur[d.key]).length,
    price: minFinal(v, now),
  });
  return scopeFor(variants, dims, cur, key)
    .filter((v) => dimValue(v, key) === value)
    .sort((a, b) => {
      const ra = rank(a), rb = rank(b);
      return rb.stock - ra.stock || rb.fit - ra.fit || (ra.price < rb.price ? -1 : ra.price > rb.price ? 1 : 0);
    })[0];
}