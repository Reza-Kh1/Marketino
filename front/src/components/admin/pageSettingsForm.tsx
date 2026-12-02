// src/components/admin/page-settings-form.tsx
'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Loader2, ArrowRight } from 'lucide-react';
import CustomButton from '../CustomButton';
import { useAdminKeySetting, useUpsertSetting } from '@/hooks/setting.hook';
import { z } from 'zod';
import Link from 'next/link';

interface Props {
  settingKey: string;
  title: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  schema: z.ZodObject<any>;
  defaultValues: any;
  children: (methods: any) => React.ReactNode;
}

export function PageSettingsForm({ settingKey, title, schema, defaultValues, children }: Props) {
  const { data, isFetching } = useAdminKeySetting(settingKey);
  const { mutate: updateMutate, isPending } = useUpsertSetting();

  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { reset, handleSubmit } = methods;

  useEffect(() => {
    if (data?.value) {
      reset({
        ...data.value,
        key: settingKey,
        group: 'pages',
        isPublic: data.isPublic,
      });
    }
  }, [data, reset]);

  const onSubmit = (formData: any) => {
    const { key, group, isPublic, ...value } = formData;
    updateMutate({
      key: key || settingKey,
      group: group || 'pages',
      isPublic: isPublic ?? true,
      value: value,
    });
  };

  if (isFetching) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, (err) => {
      console.log(err)
    })} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className='flex justify-between gap-3 w-full'>
          <div className="flex items-center gap-3">
            <Link href="/admin/pages" className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors">
              <ArrowRight className="w-5 h-5" />
            </Link>
            <h2 className="text-xl font-bold">{title}</h2>
          </div>
          <CustomButton
            type="submit"
            color="white"
            isPending={isPending}
            name={isPending ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
            iconStart={isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          />
        </div>
      </div>
      <div className="card p-6 space-y-4">
        {children(methods)}
      </div>
    </form>
  );
}