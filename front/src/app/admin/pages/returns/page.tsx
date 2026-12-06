'use client';
import { useFieldArray } from 'react-hook-form';
import { PageSettingsForm } from '@/components/admin/pageSettingsForm';
import { pageReturnsSchema } from '@/schemas/setting.schema';
import InputForm from '@/components/inputs/InputForm';
import IconPicker from '@/components/admin/IconPicker';
import { Plus, Trash2 } from 'lucide-react';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';

export default function AdminReturnsPage() {
  return (
    <PageSettingsForm
      settingKey="page.returns"
      title="رویه بازگشت کالا"
      schema={pageReturnsSchema}
      defaultValues={{
        key: 'page.returns',
        group: 'pages',
        isPublic: true,
        title: 'رویه بازگشت کالا',
        description: '',
        conditions: [],
        steps: [],
        notice: '',
        maintenanceTime: undefined
      }}
    >
      {(methods) => <ReturnsFields {...methods} />}
    </PageSettingsForm>
  );
}

// ✅ watch و setValue رو هم از methods دریافت کن
function ReturnsFields({ register, control, watch, setValue }: any) {
  const conditionsArr = useFieldArray({ control, name: 'conditions' });
  const stepsArr = useFieldArray({ control, name: 'steps' });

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
      <InputForm label="نکته مهم" name="notice" type="textarea" register={register} />

      {/* Conditions */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">شرایط مرجوعی</h4>
          <button
            type="button"
            onClick={() => conditionsArr.append({ title: '', desc: '', icon: 'Shield' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {conditionsArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button
              type="button"
              onClick={() => conditionsArr.remove(i)}
              className="absolute top-2 left-2 text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان ${i + 1}`} name={`conditions.${i}.title`} register={register} />
            <InputForm label={`توضیحات ${i + 1}`} name={`conditions.${i}.desc`} type="textarea" register={register} />

            {/* ✅ Icon Picker */}
            <IconPicker
              label={`آیکون ${i + 1}`}
              value={watch(`conditions.${i}.icon`)}
              onChange={(iconName) =>
                setValue(`conditions.${i}.icon`, iconName, { shouldValidate: true })
              }
            />
          </div>
        ))}
      </div>

      {/* Steps */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">مراحل</h4>
          <button
            type="button"
            onClick={() => stepsArr.append({ title: '', desc: '' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {stepsArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button
              type="button"
              onClick={() => stepsArr.remove(i)}
              className="absolute top-2 left-2 text-red-500"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان مرحله ${i + 1}`} name={`steps.${i}.title`} register={register} />
            <InputForm label={`توضیحات مرحله ${i + 1}`} name={`steps.${i}.desc`} type="textarea" register={register} />
          </div>
        ))}
      </div>
    </>
  );
}