'use client';

import { useMemo, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import {
  Plus, Trash2, Save, Loader2, Store, Phone, Share2,
  Link2, Shield, Text, Search, ChevronDown,
} from 'lucide-react';
import InputForm from '@/components/inputs/InputForm';
import IconPicker from '@/components/admin/IconPicker';
import SelectCustom from '@/components/inputs/SelectCustom';
import { useAdminGroupSetting, useUpsertSetting } from '@/hooks/setting.hook';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type FooterForm = {
  footer_brand: { icon: string; name: string; tagline?: string; description?: string; href: string };
  footer_contact: { address?: string; phone?: string; email?: string };
  footer_social: { items: { icon: string; label: string; href: string; color: string }[] };
  footer_sections: { items: { title: string; links: { label: string; href: string }[] }[] };
  footer_trust: { items: { icon: string; label: string; desc?: string; color: string }[] };
  footer_bottom: { copyright: string; links: { label: string; href: string }[] };
  footer_seo: { title?: string; description?: string; keywords?: string };
};

const DEFAULT: FooterForm = {
  footer_brand: { icon: 'Store', name: 'بازارچه', tagline: '', description: '', href: '/' },
  footer_contact: { address: '', phone: '', email: '' },
  footer_social: { items: [] },
  footer_sections: { items: [] },
  footer_trust: { items: [] },
  footer_bottom: { copyright: 'تمامی حقوق محفوظ است', links: [] },
  footer_seo: { title: '', description: '', keywords: '' },
};

const TABS = [
  { id: 'brand',    label: 'برند',         icon: Store },
  { id: 'contact',  label: 'تماس',         icon: Phone },
  { id: 'social',   label: 'شبکه‌ها',      icon: Share2 },
  { id: 'sections', label: 'ستون‌ها',       icon: Link2 },
  { id: 'trust',    label: 'اعتماد',       icon: Shield },
  { id: 'bottom',   label: 'پایین',         icon: Text },
  { id: 'seo',      label: 'SEO',           icon: Search },
] as const;

export default function FooterSettingsForm() {
  const { data, isLoading } = useAdminGroupSetting({ group: 'footer', detail: true });
  const { mutateAsync: upsert, isPending } = useUpsertSetting();
  const [activeTab, setActiveTab] = useState<string>('brand');

  const defaultValues = useMemo<FooterForm>(() => {
    if (!data?.length) return DEFAULT;
    const byKey = data.reduce((acc: Record<string, any>, r: any) => {
      acc[r.key] = r.value;
      return acc;
    }, {});
    return {
      footer_brand:    { ...DEFAULT.footer_brand,    ...(byKey['footer.brand'] || {}) },
      footer_contact:  { ...DEFAULT.footer_contact,  ...(byKey['footer.contact'] || {}) },
      footer_social:   { ...DEFAULT.footer_social,   ...(byKey['footer.social'] || {}) },
      footer_sections: { ...DEFAULT.footer_sections, ...(byKey['footer.sections'] || {}) },
      footer_trust:    { ...DEFAULT.footer_trust,    ...(byKey['footer.trust'] || {}) },
      footer_bottom:   { ...DEFAULT.footer_bottom,   ...(byKey['footer.bottom'] || {}) },
      footer_seo:      { ...DEFAULT.footer_seo,      ...(byKey['footer.seo'] || {}) },
    };
  }, [data]);

  const { register, control, watch, setValue, getValues, reset } = useForm<FooterForm>({ defaultValues });

  // بعد از لود، ریست کن
  useMemo(() => reset(defaultValues), [defaultValues, reset]);

  const socialArr      = useFieldArray({ control, name: 'footer_social.items' });
  const sectionsArr    = useFieldArray({ control, name: 'footer_sections.items' });
  const trustArr       = useFieldArray({ control, name: 'footer_trust.items' });
  const bottomLinksArr = useFieldArray({ control, name: 'footer_bottom.links' });

  const onSave = async () => {
    const values = getValues();
    const payloads = [
      { key: 'footer.brand',    group: 'footer', value: values.footer_brand,    isPublic: true },
      { key: 'footer.contact',  group: 'footer', value: values.footer_contact,  isPublic: true },
      { key: 'footer.social',   group: 'footer', value: values.footer_social,   isPublic: true },
      { key: 'footer.sections', group: 'footer', value: values.footer_sections, isPublic: true },
      { key: 'footer.trust',    group: 'footer', value: values.footer_trust,    isPublic: true },
      { key: 'footer.bottom',   group: 'footer', value: values.footer_bottom,   isPublic: true },
      { key: 'footer.seo',      group: 'footer', value: values.footer_seo,      isPublic: true },
    ];
    try {
      await Promise.all(payloads.map((p) => upsert(p as any)));
      toast.success('تنظیمات فوتر با موفقیت ذخیره شد');
    } catch {
      toast.error('خطا در ذخیره تنظیمات');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin ml-2" />
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black">تنظیمات فوتر</h2>
          <p className="text-sm text-muted-foreground mt-1">
            محتوای فوتر سایت را به‌صورت داینامیک مدیریت کنید
          </p>
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={isPending}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isPending ? 'در حال ذخیره...' : 'ذخیره فوتر'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all',
                activeTab === tab.id
                  ? 'bg-linear-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/30'
                  : 'bg-card border border-border hover:bg-accent'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Brand */}
      {activeTab === 'brand' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <InputForm label="نام سایت" name="footer_brand.name" register={register} placeholder="بازارچه" />
            <InputForm label="شعار کوتاه" name="footer_brand.tagline" register={register} />
          </div>
          <InputForm label="توضیحات" name="footer_brand.description" type="textarea" register={register} />
          <InputForm label="لینک برند" name="footer_brand.href" register={register} placeholder="/" />
          <IconPicker
            label="آیکون برند"
            value={watch('footer_brand.icon')}
            onChange={(v) => setValue('footer_brand.icon', v, { shouldValidate: true })}
          />
        </div>
      )}

      {/* Contact */}
      {activeTab === 'contact' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <InputForm label="آدرس" name="footer_contact.address" register={register} />
          <div className="grid md:grid-cols-2 gap-4">
            <InputForm label="شماره تماس" name="footer_contact.phone" register={register} />
            <InputForm label="ایمیل" name="footer_contact.email" register={register} />
          </div>
        </div>
      )}

      {/* Social */}
      {activeTab === 'social' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">شبکه‌های اجتماعی</h3>
            <button
              type="button"
              onClick={() => socialArr.append({ icon: 'Instagram', label: '', href: '', color: 'instagram' })}
              className="text-xs text-primary flex items-center gap-1 font-bold"
            >
              <Plus className="w-3 h-3" /> افزودن
            </button>
          </div>
          {socialArr.fields.map((_, i) => (
            <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
              <button type="button" onClick={() => socialArr.remove(i)} className="absolute top-2 left-2 text-red-500">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <div className="grid md:grid-cols-2 gap-3">
                <InputForm label="عنوان" name={`footer_social.items.${i}.label`} register={register} />
                <InputForm label="لینک" name={`footer_social.items.${i}.href`} register={register} />
              </div>
              <SelectCustom
                label="پلتفرم"
                placeHolder="انتخاب کنید"
                value={watch(`footer_social.items.${i}.color`)}
                setValue={(e) => setValue(`footer_social.items.${i}.color`, e)}
                children={[
                  { id: 'instagram', name: 'Instagram' },
                  { id: 'twitter',   name: 'Twitter / X' },
                  { id: 'linkedin',  name: 'LinkedIn' },
                  { id: 'telegram',  name: 'Telegram' },
                  { id: 'youtube',   name: 'YouTube' },
                  { id: 'whatsapp',  name: 'WhatsApp' },
                ]}
              />
              <IconPicker
                label="آیکون"
                value={watch(`footer_social.items.${i}.icon`)}
                onChange={(v) => setValue(`footer_social.items.${i}.icon`, v)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Sections */}
      {activeTab === 'sections' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">ستون‌های لینک</h3>
            <button
              type="button"
              onClick={() => sectionsArr.append({ title: '', links: [] })}
              className="text-xs text-primary flex items-center gap-1 font-bold"
            >
              <Plus className="w-3 h-3" /> افزودن ستون
            </button>
          </div>
          {sectionsArr.fields.map((s, si) => (
            <SectionEditor
              key={s.id}
              index={si}
              register={register}
              control={control}
              watch={watch}
              onRemove={() => sectionsArr.remove(si)}
            />
          ))}
        </div>
      )}

      {/* Trust */}
      {activeTab === 'trust' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">نوار اعتماد</h3>
            <button
              type="button"
              onClick={() => trustArr.append({ icon: 'Shield', label: '', desc: '', color: 'emerald' })}
              className="text-xs text-primary flex items-center gap-1 font-bold"
            >
              <Plus className="w-3 h-3" /> افزودن
            </button>
          </div>
          {trustArr.fields.map((_, i) => (
            <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
              <button type="button" onClick={() => trustArr.remove(i)} className="absolute top-2 left-2 text-red-500">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <div className="grid md:grid-cols-2 gap-3">
                <InputForm label="عنوان" name={`footer_trust.items.${i}.label`} register={register} />
                <InputForm label="توضیح" name={`footer_trust.items.${i}.desc`} register={register} />
              </div>
              <SelectCustom
                label="رنگ"
                placeHolder="انتخاب کنید"
                value={watch(`footer_trust.items.${i}.color`)}
                setValue={(e) => setValue(`footer_trust.items.${i}.color`, e)}
                children={[
                  { id: 'emerald', name: 'Emerald' },
                  { id: 'cyan',    name: 'Cyan' },
                  { id: 'violet',  name: 'Violet' },
                  { id: 'amber',   name: 'Amber' },
                  { id: 'rose',    name: 'Rose' },
                ]}
              />
              <IconPicker
                label="آیکون"
                value={watch(`footer_trust.items.${i}.icon`)}
                onChange={(v) => setValue(`footer_trust.items.${i}.icon`, v)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Bottom */}
      {activeTab === 'bottom' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <InputForm label="متن کپی‌رایت" name="footer_bottom.copyright" register={register} />
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-sm">لینک‌های حقوقی</h4>
              <button
                type="button"
                onClick={() => bottomLinksArr.append({ label: '', href: '' })}
                className="text-xs text-primary flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> افزودن
              </button>
            </div>
            {bottomLinksArr.fields.map((_, i) => (
              <div key={i} className="grid md:grid-cols-2 gap-3 mb-3 relative bg-muted/50 rounded-xl p-3">
                <button type="button" onClick={() => bottomLinksArr.remove(i)} className="absolute top-2 left-2 text-red-500">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <InputForm label="عنوان" name={`footer_bottom.links.${i}.label`} register={register} />
                <InputForm label="لینک" name={`footer_bottom.links.${i}.href`} register={register} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEO */}
      {activeTab === 'seo' && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <InputForm label="عنوان SEO" name="footer_seo.title" register={register} />
          <InputForm
            label="توضیحات SEO (حداکثر ۱۶۰ کاراکتر)"
            name="footer_seo.description"
            type="textarea"
            register={register}
          />
          <InputForm label="کلمات کلیدی (با کاما جدا کنید)" name="footer_seo.keywords" register={register} />
        </div>
      )}
    </div>
  );
}

/* ─── ادیتور ستون ─── */
function SectionEditor({
  index, register, control, watch, onRemove,
}: { index: number; register: any; control: any; watch: any; onRemove: () => void }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `footer_sections.items.${index}.links`,
  });

  return (
    <div className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
      <button type="button" onClick={onRemove} className="absolute top-2 left-2 text-red-500">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
      <InputForm
        label="عنوان ستون"
        name={`footer_sections.items.${index}.title`}
        register={register}
        placeholder="خدمات مشتریان"
      />
      <div className="space-y-2 pt-2 border-t border-border/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold">لینک‌ها</span>
          <button
            type="button"
            onClick={() => append({ label: '', href: '' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن لینک
          </button>
        </div>
        {fields.map((l, li) => (
          <div key={l.id} className="grid md:grid-cols-2 gap-2 relative bg-background rounded-lg p-2">
            <button type="button" onClick={() => remove(li)} className="absolute top-1 left-1 text-red-500">
              <Trash2 className="w-3 h-3" />
            </button>
            <InputForm label="عنوان" name={`footer_sections.items.${index}.links.${li}.label`} register={register} />
            <InputForm label="لینک" name={`footer_sections.items.${index}.links.${li}.href`} register={register} />
          </div>
        ))}
      </div>
    </div>
  );
}