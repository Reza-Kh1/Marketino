'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { seoSchema, SeoFormData, SeoFormInput } from '@/schemas/seo.schema';
import { useCreateSeo, useUpdateSeo } from '@/hooks/seo.hook';
import { SeoEntity } from '@/services/seo.service';
import { toast } from 'sonner';
import InputForm from '@/components/inputs/InputForm';
import SelectCustom from '@/components/inputs/SelectCustom';
import CustomButton from '@/components/CustomButton';
import AdminRichEditor from '@/components/inputs/AdminRichEditor';
import UploadMedia from '@/components/upload/UploadMedia';

export const pageSite = [
  { id: 'products', name: 'محصولات' },
  { id: 'home', name: 'خانه' },
  { id: 'defualt', name: 'پیشفرض' },
  { id: 'off', name: 'تخفیف ها' },
  { id: 'stores', name: 'فروشگاه ها' },
  { id: 'about-us', name: 'درباره ما' },
  { id: 'contact-us', name: 'تماس با ما' },
  { id: 'returns', name: 'رویه بازگشت کالا' },
  { id: 'guide', name: 'راهنمای خرید' },
  { id: 'faqs', name: 'سوالات متداول' },
  { id: 'register', name: 'ثبت نام' },
  { id: 'login', name: 'ورود' },
  { id: 'register-store', name: 'ثبت نام فروشنده' },
]


export function SeoForm({ seo }: { seo?: SeoEntity }) {
  const router = useRouter();
  const isEdit = !!seo;
  const [saving, setSaving] = useState(false);

  const { register, reset, setValue, handleSubmit, formState: { errors }, getValues, watch } = useForm<SeoFormInput, any, SeoFormData>({
    resolver: zodResolver(seoSchema),
    defaultValues: {
      pagePath: '',
      isPublished: true,
      showInFooter: false,
      sortOrder: 0,
      noIndex: false,
      noFollow: false,
    }
  });

  const { mutate: createMutate, isPending: pendingCreate } = useCreateSeo();
  const { mutate: updateMutate, isPending: pendingUpdate } = useUpdateSeo();

  const pagePath = watch('pagePath')
  const isPublished = watch('isPublished')
  const showInFooter = watch('showInFooter')
  const noIndex = watch('noIndex')
  const noFollow = watch('noFollow')

  useEffect(() => {
    if (seo) {
      reset({
        pagePath: seo.pagePath,
        pageTitle: seo.pageTitle || null,
        content: seo.content || null,
        isPublished: seo.isPublished,
        showInFooter: seo.showInFooter,
        sortOrder: seo.sortOrder,
        title: seo.title || null,
        description: seo.description || null,
        keywords: seo.keywords || null,
        ogTitle: seo.ogTitle || null,
        ogDescription: seo.ogDescription || null,
        ogImage: seo.ogImage || null,
        canonical: seo.canonical || null,
        noIndex: seo.noIndex,
        noFollow: seo.noFollow,
      });
    }
  }, [seo, reset]);

  const onSubmit = (data: SeoFormData) => {
    try {
      setSaving(true);
      if (isEdit && seo?.id) {
        updateMutate({ id: seo.id, data }, { onSuccess: () => router.push('/admin/seo') });
      } else {
        createMutate(data, { onSuccess: () => router.push('/admin/seo') });
      }
    } catch (err: any) {
      toast.error(err?.message || 'خطا در ذخیره');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, (e) => console.log(e))} className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{isEdit ? 'ویرایش صفحه' : 'ایجاد صفحه جدید'}</h2>
        <CustomButton color="white" type="submit" isPending={pendingCreate || pendingUpdate} name={saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'} iconStart={saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} disabled={saving} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">اطلاعات پایه</h3>
            <SelectCustom
              label="مسیر صفحه (Path)"
              children={pageSite}
              placeHolder='انتخاب اجباری'
              value={pagePath}
              error={errors.pagePath}
              setValue={(e) => setValue('pagePath', e)}
            />
            <InputForm label="عنوان H1 (نمایش در صفحه)" name="pageTitle" register={register} placeholder="درباره ما" />
            <SelectCustom
              label="وضعیت انتشار" placeHolder="انتخاب کنید" value={isPublished ? 'true' : 'false'}
              setValue={(e) => setValue('isPublished', e === 'true')}
              children={[{ id: 'true', name: 'منتشر شده' }, { id: 'false', name: 'پیش‌نویس' }]}
            />
          </div>

          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">محتوا (اختیاری)</h3>
            <AdminRichEditor content={seo?.content ? JSON.parse(seo.content) : null} onChange={val => setValue('content', JSON.stringify(val))} placeholder="محتوای صفحه..." />
          </div>

          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">متادیتای سئو</h3>
            <InputForm label="عنوان (Title)" name="title" register={register} placeholder="فروشگاه مارکتینو" />
            <InputForm label="توضیحات (Description)" name="description" type="textarea" register={register} />
            <InputForm label="کلمات کلیدی (Keywords)" name="keywords" register={register} placeholder="کلمه1, کلمه2" />
            <InputForm label="آدرس Canonical" name="canonical" register={register} placeholder="https://domain.com/page" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">تنظیمات اضافی</h3>
            <InputForm label="ترتیب نمایش" name="sortOrder" type="number" register={register} />
            <SelectCustom label="نمایش در فوتر" placeHolder="انتخاب کنید" value={showInFooter ? 'true' : 'false'} setValue={(e) => setValue('showInFooter', e === 'true')} children={[{ id: 'true', name: 'بله' }, { id: 'false', name: 'خیر' }]} />
            <SelectCustom label="ایندکس (NoIndex)" placeHolder="انتخاب کنید" value={noIndex ? 'true' : 'false'} setValue={(e) => setValue('noIndex', e === 'true')} children={[{ id: 'true', name: 'NoIndex' }, { id: 'false', name: 'Index' }]} />
            <SelectCustom label="فالو (NoFollow)" placeHolder="انتخاب کنید" value={noFollow ? 'true' : 'false'} setValue={(e) => setValue('noFollow', e === 'true')} children={[{ id: 'true', name: 'NoFollow' }, { id: 'false', name: 'Follow' }]} />
          </div>

          <div className="card p-4 space-y-4">
            <h3 className="text-sm font-bold border-b pb-2">شبکه‌های اجتماعی</h3>
            <InputForm label="عنوان OG" name="ogTitle" register={register} />
            <InputForm label="توضیحات OG" name="ogDescription" register={register} />
            <UploadMedia
              boxUploader
              type="image"
              title="تصویر OG"
              limit={1}
              valueEdit={getValues('ogImage') ? [getValues('ogImage')!] : []}
              setUrlMedias={(url) => {
                const newUrl = url?.map((item: any) => item.key);
                setValue('ogImage', newUrl?.[0] || '', { shouldValidate: true });
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 pt-4 border-t">
        <CustomButton color="white" type="submit" isPending={pendingCreate || pendingUpdate} name="ذخیره" iconStart={<Save className="w-5 h-5" />} />
        <CustomButton type="button" color="gray" name="انصراف" iconStart={<X className="w-5 h-5" />} onClick={() => router.push('/admin/seo')} />
      </div>
    </form>
  );
}