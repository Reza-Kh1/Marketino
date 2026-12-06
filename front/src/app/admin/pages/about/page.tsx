'use client';
import { useFieldArray } from 'react-hook-form';
import { PageSettingsForm } from '@/components/admin/pageSettingsForm';
import { pageAboutSchema } from '@/schemas/setting.schema';
import InputForm from '@/components/inputs/InputForm';
import IconPicker from '@/components/admin/IconPicker';
import { Plus, Trash2 } from 'lucide-react';
import SelectCustom from '@/components/inputs/SelectCustom';
import FormDatePicker from '@/components/inputs/FormDatePicker';

export default function AdminAboutPage() {
  return (
    <PageSettingsForm
      settingKey="page.about"
      title="درباره ما"
      schema={pageAboutSchema}
      defaultValues={{
        key: 'page.about',
        group: 'pages',
        isPublic: true,
        title: 'درباره بازارچه',
        description: '',
        values: [],
        stats: [],
        team: [],
        vision: '',
        maintenanceTime: undefined
      }}
    >
      {(methods) => <AboutFields {...methods} />}
    </PageSettingsForm>
  );
}

function AboutFields({ register, control, watch, setValue }: any) {
  const valuesArr = useFieldArray({ control, name: 'values' });
  const statsArr = useFieldArray({ control, name: 'stats' });
  const teamArr = useFieldArray({ control, name: 'team' });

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
      <InputForm label="چشم‌انداز" name="vision" type="textarea" register={register} />

      {/* Values */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">ارزش‌ها</h4>
          <button
            type="button"
            onClick={() => valuesArr.append({ title: '', desc: '', icon: 'Target' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {valuesArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => valuesArr.remove(i)} className="absolute top-2 left-2 text-red-500">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`عنوان ${i + 1}`} name={`values.${i}.title`} register={register} />
            <InputForm label={`توضیحات ${i + 1}`} name={`values.${i}.desc`} type="textarea" register={register} />
            <IconPicker
              label={`آیکون ${i + 1}`}
              value={watch(`values.${i}.icon`)}
              onChange={(v) => setValue(`values.${i}.icon`, v, { shouldValidate: true })}
            />
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">آمار</h4>
          <button
            type="button"
            onClick={() => statsArr.append({ label: '', value: '', icon: 'Users' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {statsArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => statsArr.remove(i)} className="absolute top-2 left-2 text-red-500">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`برچسب ${i + 1}`} name={`stats.${i}.label`} register={register} />
            <InputForm label={`مقدار ${i + 1}`} name={`stats.${i}.value`} register={register} />
            <IconPicker
              label={`آیکون ${i + 1}`}
              value={watch(`stats.${i}.icon`)}
              onChange={(v) => setValue(`stats.${i}.icon`, v, { shouldValidate: true })}
            />
          </div>
        ))}
      </div>

      {/* Team */}
      <div className="space-y-3 pt-4 border-t">
        <div className="flex justify-between items-center">
          <h4 className="font-bold text-sm">تیم</h4>
          <button
            type="button"
            onClick={() => teamArr.append({ name: '', role: '', avatar: '' })}
            className="text-xs text-primary flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> افزودن
          </button>
        </div>
        {teamArr.fields.map((_, i) => (
          <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
            <button type="button" onClick={() => teamArr.remove(i)} className="absolute top-2 left-2 text-red-500">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <InputForm label={`نام ${i + 1}`} name={`team.${i}.name`} register={register} />
            <InputForm label={`نقش ${i + 1}`} name={`team.${i}.role`} register={register} />
            <InputForm label={`آواتار (اختیاری) ${i + 1}`} name={`team.${i}.avatar`} register={register} />
          </div>
        ))}
      </div>
    </>
  );
}