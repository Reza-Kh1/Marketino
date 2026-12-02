import IconPicker from '@/components/admin/IconPicker';
import { Trash2 } from 'lucide-react';
import InputForm from './InputForm';
import { useFieldArray } from 'react-hook-form';

function ReturnsFields({ register, control, watch, setValue }: any) {
  const conditionsArr = useFieldArray({ control, name: 'conditions' });

  return (
    <>
      {/* ... */}
      {conditionsArr.fields.map((_, i) => (
        <div key={i} className="bg-muted/50 rounded-xl p-4 space-y-3 relative">
          <button type="button" onClick={() => conditionsArr.remove(i)} className="absolute top-2 left-2 text-red-500">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <InputForm label={`عنوان ${i + 1}`} name={`conditions.${i}.title`} register={register} />
          <InputForm label={`توضیحات ${i + 1}`} name={`conditions.${i}.desc`} type="textarea" register={register} />
          
          {/* 👈 آیکون‌پیکر */}
          <IconPicker
            label={`آیکون ${i + 1}`}
            value={watch(`conditions.${i}.icon`)}
            onChange={(iconName) => setValue(`conditions.${i}.icon`, iconName, { shouldValidate: true })}
          />
        </div>
      ))}
    </>
  );
}