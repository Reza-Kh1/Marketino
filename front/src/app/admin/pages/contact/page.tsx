'use client';
import { useFieldArray } from 'react-hook-form';
import { PageSettingsForm } from '@/components/admin/pageSettingsForm';
import { pageContactSchema } from '@/schemas/setting.schema';
import InputForm from '@/components/inputs/InputForm';
import IconPicker from '@/components/admin/IconPicker';
import { Plus, Trash2 } from 'lucide-react';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';

export default function AdminContactPage() {
  return (
    <PageSettingsForm
      settingKey="page.contact"
      title="تماس با ما"
      schema={pageContactSchema}
      defaultValues={{
        title: 'تماس با ما',
        description: '',
        info: [],
        key: 'page.contact',
        group: 'pages',
        isPublic: true,
        maintenanceTime: undefined
      }}
    >
      {(methods) => <ContactFields {...methods} />}
    </PageSettingsForm>
  );
}

// ✅ watch و setValue رو هم دریافت می‌کنیم
function ContactFields({ register, control, watch, setValue }: any) {
  const infoArr = useFieldArray({ control, name: 'info' });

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
          <h4 className="font-bold text-sm">اطلاعات تماس</h4>
          <button
            type="button"
            onClick={() => infoArr.append({ title: '', value: '', sub: '', icon: 'Phone' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {infoArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button
              type="button"
              onClick={() => infoArr.remove(i)}
              className="absolute top-2 left-2 text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان ${i + 1}`} name={`info.${i}.title`} register={register} />
            <InputForm label={`مقدار ${i + 1}`} name={`info.${i}.value`} register={register} />
            <InputForm label={`زیرنویس ${i + 1}`} name={`info.${i}.sub`} register={register} />

            {/* ✅ Icon Picker */}
            <IconPicker
              label={`آیکون ${i + 1}`}
              value={watch(`info.${i}.icon`)}
              onChange={(iconName) =>
                setValue(`info.${i}.icon`, iconName, { shouldValidate: true })
              }
            />
          </div>
        ))}
      </div>
    </>
  );
}