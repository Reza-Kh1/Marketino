'use client';
import { useFieldArray } from 'react-hook-form';
import { PageSettingsForm } from '@/components/admin/pageSettingsForm';
import { pageGuideSchema } from '@/schemas/setting.schema';
import InputForm from '@/components/inputs/InputForm';
import IconPicker from '@/components/admin/IconPicker';
import { Plus, Trash2 } from 'lucide-react';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';

export default function AdminGuidePage() {
  return (
    <PageSettingsForm
      settingKey="page.guide"
      title="راهنمای خرید"
      schema={pageGuideSchema}
      defaultValues={{
        key: 'page.guide',
        group: 'pages',
        isPublic: true,
        title: 'راهنمای خرید',
        description: '',
        steps: [],
        tips: [],
        maintenanceTime: undefined
      }}
    >
      {(methods) => <GuideFields {...methods} />}
    </PageSettingsForm>
  );
}

function GuideFields({ register, control, watch, setValue }: any) {
  const stepsArr = useFieldArray({ control, name: 'steps' });
  const tipsArr = useFieldArray({ control, name: 'tips' });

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

      {/* Steps */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">مراحل خرید</h4>
          <button
            type="button"
            onClick={() => stepsArr.append({ title: '', desc: '', icon: 'ShoppingCart' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {stepsArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => stepsArr.remove(i)} className="absolute top-2 left-2 text-red-500">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان مرحله ${i + 1}`} name={`steps.${i}.title`} register={register} />
            <InputForm label={`توضیحات مرحله ${i + 1}`} name={`steps.${i}.desc`} type="textarea" register={register} />
            <IconPicker
              label={`آیکون مرحله ${i + 1}`}
              value={watch(`steps.${i}.icon`)}
              onChange={(v) => setValue(`steps.${i}.icon`, v, { shouldValidate: true })}
            />
          </div>
        ))}
      </div>

      {/* Tips */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">نکات مهم</h4>
          <button
            type="button"
            onClick={() => tipsArr.append({ title: '', desc: '' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {tipsArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => tipsArr.remove(i)} className="absolute top-2 left-2 text-red-500">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان نکته ${i + 1}`} name={`tips.${i}.title`} register={register} />
            <InputForm label={`توضیحات نکته ${i + 1}`} name={`tips.${i}.desc`} type="textarea" register={register} />
          </div>
        ))}
      </div>
    </>
  );
}