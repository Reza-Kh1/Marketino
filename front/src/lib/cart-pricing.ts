const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export interface CartLinePricing {
  qty: number;
  unitFinal: number;
  unitOriginal: number;
  lineFinal: number;
  lineOriginal: number;
  hasDiscount: boolean;
  percent: number;
  endsAt: string | null;
  maxQty: number; // سقف موجودی Offer؛ اگر بک‌اند نفرستاد Infinity
}

/** قیمت یک ردیف سبد. مبلغ سرور (totalPrice) منبع حقیقت است؛ Offer فقط fallback */
export function getCartLinePricing(item: any): CartLinePricing {
  const qty = Math.max(1, num(item?.quantity) ?? 1);
  const offer = item?.offer ?? null;

  const serverLine = num(item?.totalPrice);
  const serverDiscount = Math.max(0, num(item?.totalDiscount) ?? 0);

  const unitFromOffer =
    num(offer?.effectivePrice) ?? num(item?.effectivePrice) ?? num(item?.variant?.price) ?? 0;
  const lineFinal = serverLine ?? unitFromOffer * qty;

  const listUnit = num(offer?.price) ?? num(item?.price) ?? 0;
  const lineOriginal =
    serverDiscount > 0 ? lineFinal + serverDiscount : Math.max(lineFinal, listUnit * qty);

  const hasDiscount = lineOriginal > lineFinal;
  const percent = hasDiscount ? Math.round(((lineOriginal - lineFinal) * 100) / lineOriginal) : 0;

  return {
    qty,
    unitFinal: Math.round(lineFinal / qty),
    unitOriginal: Math.round(lineOriginal / qty),
    lineFinal,
    lineOriginal,
    hasDiscount,
    percent,
    endsAt: offer?.discount?.endsAt ?? item?.discount?.endsAt ?? null,
    maxQty: num(offer?.quantity) ?? num(item?.availableQuantity) ?? Infinity,
  };
}