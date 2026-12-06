'use client';
import { useFieldArray } from 'react-hook-form';
import { PageSettingsForm } from '@/components/admin/pageSettingsForm';
import { pageTermsSchema } from '@/schemas/setting.schema';
import InputForm from '@/components/inputs/InputForm';
import IconPicker from '@/components/admin/IconPicker';
import { Plus, Trash2 } from 'lucide-react';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';

export default function AdminTermsPage() {
  return (
    <PageSettingsForm
      settingKey="page.terms"
      title="قوانین و مقررات"
      schema={pageTermsSchema}
      defaultValues={{
        key: 'page.terms',
        group: 'pages',
        isPublic: true,
        title: 'قوانین و مقررات',
        description: '',
        sections: [],
        lastUpdated: '',
        contactEmail: '',
          maintenanceTime: undefined
      }}
    >
      {(methods) => <TermsFields {...methods} />}
    </PageSettingsForm>
  );
}

function TermsFields({ register, control, watch, setValue }: any) {
  const { fields, append, remove } = useFieldArray({ control, name: 'sections' });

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
      <InputForm label="آخرین بروزرسانی" name="lastUpdated" register={register} />
      <InputForm label="ایمیل پشتیبانی" name="contactEmail" register={register} />

      <div className="space-y-3 pt-4 border-t">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm">بخش‌ها</h4>
          <button
            type="button"
            onClick={() => append({ title: '', text: '', icon: 'ScrollText' })}
            className="text-xs flex items-center gap-1 text-primary hover:underline"
          >
            <Plus className="w-3 h-3" /> افزودن بخش
          </button>
        </div>
        {fields.map((field, index) => (
          <div key={field.id} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => remove(index)} className="absolute top-2 left-2 text-red-500 hover:bg-red-50 rounded p-1">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان بخش ${index + 1}`} name={`sections.${index}.title`} register={register} />
            <InputForm label={`متن بخش ${index + 1}`} name={`sections.${index}.text`} type="textarea" register={register} />
            <IconPicker
              label={`آیکون بخش ${index + 1}`}
              value={watch(`sections.${index}.icon`)}
              onChange={(v) => setValue(`sections.${index}.icon`, v, { shouldValidate: true })}
            />
          </div>
        ))}
      </div>
    </>
  );
}