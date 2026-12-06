'use client';
import { useFieldArray } from 'react-hook-form';
import { PageSettingsForm } from '@/components/admin/pageSettingsForm';
import { pageFaqSchema } from '@/schemas/setting.schema';
import InputForm from '@/components/inputs/InputForm';
import { Plus, Trash2 } from 'lucide-react';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';

export default function AdminFaqPage() {
  return (
    <PageSettingsForm
      settingKey="page.faq"
      title="سوالات متداول"
      schema={pageFaqSchema}
      defaultValues={{
        key: 'page.faq',
        group: 'pages',
        title: 'سوالات متداول',
        description: 'پاسخ سوالات پرتکرار شما در این صفحه جمع‌آوری شده است',
        faqs: [], // آرایه خالی
        isPublic: true,
        maintenanceTime: undefined
      }}
    >
      {(methods) => <FaqFields {...methods} />}
    </PageSettingsForm>
  );
}

function FaqFields({ register, control, watch, setValue }: any) {
  const faqsArr = useFieldArray({ control, name: 'faqs' });

  return (
    <>
      <div className='grid md:grid-cols-2 grid-col-1 gap-3 justify-between items-center'>
        <SelectCustom
          placeHolder='نمایش در سایت'
          label="نمایش در سایت"
          value={String(watch('isPublic'))}
          setValue={(e) => setValue('isPublic', e === 'true')}
          children={[
            { id: 'true', name: 'نمایش داده شود' },
            { id: 'false', name: 'مخفی باشد' },
          ]}
        />
        <FormDatePicker
          name="maintenanceTime"
          control={control}
          includeTime
          placeholder="تاریخ در حال تعمیر"
          label="تاریخ تعمیر"
        />
      </div>
      <InputForm label="عنوان صفحه" name="title" register={register} />
      <InputForm label="توضیحات" name="description" type="textarea" register={register} />

      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">لیست سوالات</h4>
          <button type="button" onClick={() => faqsArr.append({ q: '', a: '', cat: '' })} className="text-xs text-primary flex items-center gap-1">
            <Plus className="w-3 h-3" /> افزودن سوال
          </button>
        </div>
        {faqsArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => faqsArr.remove(i)} className="absolute top-2 left-2 text-red-500">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`سوال ${i + 1}`} name={`faqs.${i}.q`} register={register} />
            <InputForm label={`پاسخ ${i + 1}`} name={`faqs.${i}.a`} type="textarea" register={register} />
            <InputForm label={`دسته‌بندی (اختیاری) ${i + 1}`} name={`faqs.${i}.cat`} register={register} placeholder="مثلاً: ثبت‌نام، پرداخت" />
          </div>
        ))}
      </div>
    </>
  );
}