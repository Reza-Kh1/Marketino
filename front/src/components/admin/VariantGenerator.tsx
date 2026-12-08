'use client';

import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import AutocompleteCustom from '../inputs/AutoCompleteCustom';
import CustomButton from '../CustomButton';
import { useColors } from '@/hooks/color.hook';
import { useAttributeDefinitions } from '@/hooks/variant.hook';
import { variantService } from '@/services/variant.service';

/**
 * ساخت خودکار ترکیب‌ها: رنگ‌ها × مقادیر هر ویژگی (جداشده با ویرگول).
 * مثال: رنگ [مشکی، سفید] × سایز "S, M, L" ⇒ ۶ تنوع.
 * POST /variants idempotent است (تنوع تکراری ساخته نمی‌شود، created:false برمی‌گردد)،
 * پس تکرار/ری‌ترای امن است.
 */
const MAX_COMBOS = 60;
const CHUNK = 5; // موازی‌سازی کنترل‌شده تا به rate limit / pool دیتابیس فشار نیاید
const parse = (s?: string): string[] => Array.from(new Set((s ?? '').split(/[,،]/).map((x) => x.trim()).filter(Boolean)));
export default function VariantGenerator({ productId, categoryId }: { productId: string; categoryId?: string }) {
  const qc = useQueryClient();
  const { data: colors } = useColors();
  const { data: attrData } = useAttributeDefinitions({ categoryId, noDetail: 'true' });
  const defs: { id: string; key: string; label: string }[] = attrData?.data ?? [];

  const [colorIds, setColorIds] = useState<string[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const colorOptions = useMemo(
    () =>
      (colors ?? []).map((c: any) => ({
        id: String(c.id),
        name: c.name,
        label: (
          <span
            className="w-4 h-4 rounded-full border border-white/20 shrink-0 inline-block"
            style={{ backgroundColor: c.hexCode?.startsWith('#') ? c.hexCode : `#${c.hexCode}` }}
          />
        ),
      })),
    [colors],
  );

  const combos = useMemo(() => {
    const lists = defs.map((d) => ({ d, vals: parse(values[d.id]) })).filter((x) => x.vals.length);
    if (!colorIds.length && !lists.length) return []; // «تنوع پیش‌فرض» دکمه‌ی جدا دارد

    let attrCombos: { attributeId: string; value: string }[][] = [[]];
    for (const { d, vals } of lists)
      attrCombos = attrCombos.flatMap((prev) => vals.map((v) => [...prev, { attributeId: d.id, value: v }]));

    return (colorIds.length ? colorIds : [null]).flatMap((colorId) =>
      attrCombos.map((attrs) => {
        const colorName = colorId ? colorOptions.find((c) => c.id === colorId)?.name : undefined;
        const name = [colorName, ...attrs.map((a) => a.value)].filter(Boolean).join(' - ') || 'پیش‌فرض';
        return { colorId, attrs, name };
      }),
    );
  }, [defs, values, colorIds, colorOptions]);

  const run = async () => {
    if (!combos.length) return;
    if (combos.length > MAX_COMBOS) return toast.error(`حداکثر ${MAX_COMBOS} ترکیب در هر بار؛ مقادیر را کم کنید`);

    setBusy(true);
    let created = 0, existed = 0, failed = 0;
    for (let i = 0; i < combos.length; i += CHUNK) {
      const res = await Promise.allSettled(
        combos.slice(i, i + CHUNK).map((c) =>
          variantService.create({ productId, name: c.name, colorId: c.colorId, attributes: c.attrs }),
        ),
      );
      res.forEach((r) => {
        if (r.status === 'rejected') failed++;
        else if (r.value.data.created === false) existed++;
        else created++;
      });
    }
    setBusy(false);

    toast[failed ? 'warning' : 'success'](
      `${created} تنوع ساخته شد` + (existed ? `، ${existed} مورد از قبل وجود داشت` : '') + (failed ? `، ${failed} مورد ناموفق` : ''),
    );
    if (!failed) {
      setColorIds([]);
      setValues({});
    }
    qc.invalidateQueries({ queryKey: ['variants'] });
    qc.invalidateQueries({ queryKey: ['products'] });
  };

  return (
    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 space-y-4">
      <h3 className="text-sm font-bold flex items-center gap-2">
        <Wand2 className="w-4 h-4 text-violet-500" /> ساخت سریع چند تنوع
      </h3>

      <AutocompleteCustom
        label="رنگ‌ها (چندتایی)"
        multiple
        options={colorOptions}
        value={colorIds}
        onChange={setColorIds}
        placeholder="انتخاب رنگ‌ها"
      />

      {defs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {defs.map((d) => (
            <label key={d.id} className="space-y-1">
              <span className="text-xs text-slate-600 dark:text-slate-400">{d.label} (با ویرگول جدا کنید)</span>
              <input
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                placeholder="مثال: S, M, L"
                value={values[d.id] ?? ''}
                onChange={(e) => setValues((p) => ({ ...p, [d.id]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          {combos.length ? `${combos.length.toLocaleString('fa-IR')} ترکیب ساخته می‌شود` : 'رنگ یا مقدار ویژگی وارد کنید'}
        </span>
        <CustomButton type="button" color="white" name="ساخت ترکیب‌ها" iconStart={<Wand2 />}
          isPending={busy} disabled={!combos.length} onClick={run} />
      </div>
    </div>
  );
}
