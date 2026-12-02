'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, X, Plus } from 'lucide-react';
import { BannerEntity } from '@/services/banner.service';
import {
  BannerFormData,
  BannerPositionType,
  bannerSchema,
  BANNER_POSITIONS,
} from '@/schemas/banner.schema';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateBanner, useUpdateBanner } from '@/hooks/banner.hook';
import { toast } from 'sonner';
import CustomButton from '@/components/CustomButton';
import InputForm from '@/components/inputs/InputForm';
import UploadMedia from '@/components/upload/UploadMedia';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';
import AutocompleteCustom from '@/components/inputs/AutoCompleteCustom';

interface BannerFormProps {
  banner?: BannerEntity | null;
}

const options = [
  { name: 'خانه', id: 'HOME' },
  { name: 'سایدبار', id: 'SIDEBAR' },
  { name: 'موبایل', id: 'MOBILE' },
  { name: 'تخفیف', id: 'OFF' },
  { name: 'محصولات', id: 'PRODUCT' },
  { name: 'تمام بخش ها', id: 'ALL' },
  { name: 'فروشگاه', id: 'STORES' },
]

export function BannerForm({ banner }: BannerFormProps) {
  const router = useRouter();
  const isEdit = !!banner;
  const [saving, setSaving] = useState(false);

  const {
    register,
    reset,
    setValue,
    watch,
    getValues,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      isActive: true,
      position: ['ALL'],
      sortOrder: 0,
      startsAt: undefined,
      endsAt: undefined,
    },
  });

  const isActive = watch('isActive');
  const positions = watch('position') || [];

  const { mutate: createBanner, isPending: pendingCreate } = useCreateBanner();
  const { mutate: updateBanner, isPending: pendingUpdate } = useUpdateBanner();

  // مقداردهی اولیه در حالت ویرایش
  useEffect(() => {
    if (banner) {
      reset({
        title: banner.title || '',
        subtitle: banner.subtitle || '',
        image: banner.image || '',
        imageMobile: banner.imageMobile || '',
        link: banner.link || '',
        ctaText: banner.ctaText || '',
        ctaColor: banner.ctaColor || '',
        ctaBg: banner.ctaBg || '',
        campaign: banner.campaign || '',
        sortOrder: banner.sortOrder ?? 0,
        isActive: banner.isActive,
        position: (banner.position || []) as BannerPositionType[],
        startsAt: banner.startsAt ? new Date(banner.startsAt) : undefined,
        endsAt: banner.endsAt ? new Date(banner.endsAt) : undefined,
      });
    }
  }, [banner, reset]);

  // تابع مشابه منطق تخفیف: اگر startsAt در آینده بود، isActive=false
  function isValidStartDate(date: Date): boolean {
    const now = new Date();
    return date.getTime() > now.getTime();
  }

  const onSubmit = (data: BannerFormData) => {
    try {
      setSaving(true);

      const payload = {
        title: data.title,
        subtitle: data.subtitle || null,
        image: data.image,
        imageMobile: data.imageMobile || null,
        link: data.link || null,
        ctaText: data.ctaText || null,
        ctaColor: data.ctaColor || null,
        ctaBg: data.ctaBg || null,
        campaign: data.campaign || null,
        sortOrder: Number(data.sortOrder) || 0,
        isActive: data.startsAt ? !isValidStartDate(data.startsAt) : data.isActive,
        position: data.position,
        startsAt: data.startsAt ? data.startsAt.toISOString() : null,
        endsAt: data.endsAt ? data.endsAt.toISOString() : null,
      };
      if (isEdit && banner?.id) {
        updateBanner(
          { id: banner.id, data: payload },
          { onSuccess: () => router.push('/admin/banners') }
        );
      } else {
        createBanner(payload, {
          onSuccess: () => router.push('/admin/banners'),
        });
      }
    } catch (err: any) {
      toast.error(err?.message || 'خطا در ذخیره بنر');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, (e) => console.log(e))} className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{isEdit ? 'ویرایش بنر' : 'ایجاد بنر جدید'}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isEdit ? 'اطلاعات بنر را ویرایش کنید' : 'اطلاعات بنر جدید را وارد کنید'}
          </p>
        </div>
        <CustomButton
          color="white"
          type="submit"
          isPending={pendingCreate || pendingUpdate}
          name={saving ? 'در حال ذخیره...' : isEdit ? 'بروزرسانی بنر' : 'ایجاد بنر'}
          iconStart={
            saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />
          }
          disabled={saving}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-4 space-y-4">
            <InputForm
              label="عنوان بنر"
              name="title"
              placeholder="مثال: تخفیف ویژه تابستانه"
              register={register}
              error={errors.title}
            />
            <InputForm
              label="زیرعنوان"
              name="subtitle"
              placeholder="مثال: تا ۵۰٪ تخفیف"
              register={register}
              error={errors.subtitle}
            />
            <InputForm
              label="لینک"
              name="link"
              placeholder="/products?category=sale"
              register={register}
              error={errors.link}
            />
            <InputForm
              label="کمپین"
              name="campaign"
              placeholder="summer-sale-2026"
              register={register}
              error={errors.campaign}
            />
            {errors.position && (
              <p className="text-xs text-red-500">{errors.position.message}</p>
            )}
          </div>

          {/* CTA */}
          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-bold">دکمه CTA</h3>
            <InputForm
              label="متن دکمه"
              name="ctaText"
              placeholder="خرید کنید"
              register={register}
              error={errors.ctaText}
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">رنگ متن</label>
                <input
                  type="color"
                  {...register('ctaColor')}
                  className="w-full h-10 rounded-lg border border-border bg-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">رنگ پس‌زمینه</label>
                <input
                  type="color"
                  {...register('ctaBg')}
                  className="w-full h-10 rounded-lg border border-border bg-transparent"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="card p-4">
            <UploadMedia
              boxUploader
              title='تصویر دسکتاپ بنر'
              type="image"
              limit={1}
              valueEdit={getValues('image') ? [getValues('image')] : []}
              setUrlMedias={(url) => {
                const newUrl = url?.map((item: any) => item.key);
                setValue('image', newUrl?.[0] || '', { shouldValidate: true });
              }}
              helperText=" پیشنهاد: 1920×600"
            />
            {errors.image && <p className="text-xs text-red-500 mt-2">{errors.image.message}</p>}
          </div>
          <div className="card p-4">
            <UploadMedia
              title='تصویر موبایل بنر  (اختیاری)'
              boxUploader
              type="image"
              limit={1}
              valueEdit={getValues('imageMobile') ? [getValues('imageMobile')!] : []}
              setUrlMedias={(url) => {
                const newUrl = url?.map((item: any) => item.key);
                setValue('imageMobile', newUrl?.[0] || '');
              }}
              helperText="پیشنهاد: 750×600"
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <SelectCustom
            children={[
              { id: 'true', name: 'فعال' },
              { id: 'false', name: 'غیرفعال' },
            ]}
            placeHolder="انتخاب کنید"
            setValue={(e) => setValue('isActive', e === 'true')}
            value={String(isActive)}
            label="وضعیت"
            error={errors.isActive}
          />

          <div className="card p-4 space-y-3">
            <label className="block text-sm font-medium">موقعیت‌های نمایش</label>
            <div className="flex flex-wrap gap-2">
              <AutocompleteCustom
                multiple
                onChange={(value) => setValue('position', value)}
                value={positions || []}
                label="موقعیت"
                options={options}
                placeholder={'انتخاب موقعیت'}
                emptyText="اطلاعاتی یافت نشد!"
              />
            </div>
          </div>

          <InputForm
            label="ترتیب نمایش (Sort Order)"
            name="sortOrder"
            type="number"
            register={register}
          />

          {/* تاریخ‌ها با FormDatePicker */}
          <div className="card p-4 space-y-4">
            <FormDatePicker
              name="startsAt"
              control={control}
              includeTime
              placeholder="تاریخ و زمان شروع"
              label="تاریخ شروع"
            />
            <FormDatePicker
              name="endsAt"
              control={control}
              includeTime
              placeholder="تاریخ و زمان پایان"
              label="تاریخ پایان"
            />
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center gap-4 pt-4 border-t border-border">
        <CustomButton
          color="white"
          type="submit"
          isPending={pendingCreate || pendingUpdate}
          name={saving ? 'در حال ذخیره...' : isEdit ? 'بروزرسانی بنر' : 'ایجاد بنر'}
          iconStart={
            saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />
          }
          disabled={saving}
        />
        <CustomButton
          type="button"
          color="gray"
          name="انصراف"
          iconStart={<X className="w-5 h-5" />}
          onClick={() => router.push('/admin/banners')}
        />
      </div>
    </form>
  );
}