'use client';
import CustomButton from '@/components/CustomButton';
import InputForm from '@/components/inputs/InputForm';
import ProvinceInput from '@/components/inputs/ProvinceInput';
import { useAddresses, useCreateAddress, useDeleteAddress, useSetDefaultAddress, useUpdateAddress } from '@/hooks/address.hook';
import { AddressSchema, FormAddressSchema } from '@/schemas/address.schema';
import { AddressType } from '@/services/address.service';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Check, Edit, MapPin, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { cn } from '@/lib/utils';

export default function AddressesPage() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data: addresses, isLoading, error, refetch } = useAddresses();
  const { mutate: createAddress, isPending: isCreating } = useCreateAddress();
  const { mutate: updateAddress, isPending: isUpdating } = useUpdateAddress();
  const { mutate: deleteAddress, isPending: isDeleting } = useDeleteAddress();
  const { mutate: setDefaultAddress, isPending: isSettingDefault } = useSetDefaultAddress();

  const { handleSubmit, register, reset, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: {
      title: '',
      fullName: '',
      phone: '',
      provinceId: '',
      cityId: '',
      address: '',
      postalCode: '',
      isDefault: true,
    },
  });

  const provinceId = watch('provinceId');
  const cityId = watch('cityId');

  useEffect(() => {
    if (editingId && addresses) {
      const address = addresses.find((addr) => addr.id === editingId);
      if (address) {
        setValue('title', address.title || '');
        setValue('fullName', address.fullName);
        setValue('phone', address.phone);
        setValue('provinceId', address.provinceId);
        setValue('cityId', address.cityId);
        setValue('address', address.address);
        setValue('postalCode', address.postalCode || '');
        setValue('isDefault', address.isDefault);
      }
    }
  }, [editingId, addresses, setValue]);

  const resetForm = () => {
    reset({ title: '', fullName: '', phone: '', provinceId: '', cityId: '', address: '', postalCode: '', isDefault: false });
    setEditingId(null);
    setShowForm(false);
  };

  const onSubmit = (data: FormAddressSchema) => {
    if (editingId) {
      updateAddress({ id: editingId, data }, { onSuccess: () => resetForm() });
    } else {
      createAddress(data, { onSuccess: () => resetForm() });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('آیا از حذف این آدرس اطمینان دارید؟')) deleteAddress(id);
  };

  const handleSetDefault = (id: string) => setDefaultAddress(id);

  const handleEdit = (address: AddressType) => {
    setEditingId(address.id);
    setShowForm(true);
    document.getElementById('address-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancelEdit = () => resetForm();

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="h-32 bg-card border border-border rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-rose-500/10 flex items-center justify-center">
          <AlertTriangle className="w-10 h-10 text-rose-500/50" />
        </div>
        <p className="text-muted-foreground mb-4">خطا در بارگذاری آدرس‌ها</p>
        <button onClick={() => refetch()} className="text-violet-600 dark:text-violet-400 font-bold hover:underline">
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-linear-to-b from-slate-50 via-white to-violet-50/30 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/20" dir="rtl">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <MotionWrapper preset="slideUpBlur" className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black">آدرس‌های من</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {addresses?.length || 0} آدرس ثبت شده
              </p>
            </div>
          </div>
          {!showForm && (
            <CustomButton
              onClick={() => setShowForm(true)}
              name="افزودن آدرس"
              color="white"
              iconEnd={<Plus className="w-4 h-4" />}
              className="bg-linear-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25"
            />
          )}
        </MotionWrapper>

        {/* Form */}
        {(showForm || editingId) && (
          <MotionWrapper preset="slideUpBlur">
            <div
              id="address-form"
              className="relative bg-card/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-violet-500/20 mb-8 overflow-hidden"
            >
              <div className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-violet-500/60 to-transparent" />
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-border/50">
                <h2 className="text-lg font-bold">
                  {editingId ? 'ویرایش آدرس' : 'آدرس جدید'}
                </h2>
                <button
                  onClick={handleCancelEdit}
                  className="w-8 h-8 rounded-lg bg-muted hover:bg-accent flex items-center justify-center transition-colors"
                  type="button"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <InputForm name="title" register={register} label="عنوان (اختیاری)" placeholder="مثال: خانه، محل کار" error={errors.title} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputForm name="fullName" register={register} label="نام کامل" placeholder="نام و نام خانوادگی" error={errors.fullName} required />
                  <InputForm name="phone" register={register} label="شماره تلفن" placeholder="09123456789" error={errors.phone} required />
                </div>
                <ProvinceInput
                  changeCity={(v) => setValue('cityId', v)}
                  changeProvince={(v) => setValue('provinceId', v)}
                  valueCity={cityId}
                  valueProvince={provinceId}
                  errorCity={errors.cityId}
                  errorProvince={errors.provinceId}
                />
                <InputForm name="address" register={register} label="آدرس" placeholder="خیابان، پلاک، واحد" error={errors.address} required type="textarea" rows={3} />
                <InputForm name="postalCode" register={register} label="کد پستی (اختیاری)" placeholder="کد پستی ۱۰ رقمی" error={errors.postalCode} />

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" {...register('isDefault')} className="w-4 h-4 accent-violet-500" />
                  <span className="text-sm font-medium">این آدرس به عنوان پیش‌فرض انتخاب شود</span>
                </label>

                <div className="flex gap-3 pt-4 border-t border-border/50">
                  <CustomButton type="submit" name={editingId ? 'بروزرسانی' : 'ثبت آدرس'} color="white" isPending={isCreating || isUpdating} disabled={isCreating || isUpdating} className="flex-1 bg-linear-to-r from-violet-600 to-indigo-600 text-white" />
                  <CustomButton type="button" name="انصراف" color="gray" onClick={handleCancelEdit} />
                </div>
              </form>
            </div>
          </MotionWrapper>
        )}

        {/* List */}
        {addresses && addresses.length > 0 ? (
          <MotionWrapper preset="slideUpBlur" staggerChildren={0.08} className="space-y-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={cn(
                  'group relative bg-card/80 backdrop-blur-sm p-5 rounded-2xl border transition-all duration-300 overflow-hidden',
                  address.isDefault
                    ? 'border-violet-500/40 shadow-lg shadow-violet-500/5'
                    : 'border-border hover:border-violet-500/30 hover:shadow-md'
                )}
              >
                {address.isDefault && (
                  <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-violet-500/60 to-transparent" />
                )}

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-lg font-bold">{address.title || 'آدرس'}</h3>
                      {address.isDefault && (
                        <span className="inline-flex items-center gap-1 bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs px-3 py-1 rounded-full font-bold border border-violet-500/20">
                          <Check className="w-3 h-3" />
                          پیش‌فرض
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{address.fullName}</p>
                    <p className="text-sm text-muted-foreground dir-ltr">{address.phone}</p>
                    <p className="text-sm">{address.address}</p>
                    <p className="text-sm text-muted-foreground">
                      {address.province.name}، {address.city.name}
                    </p>
                    {address.postalCode && (
                      <p className="text-sm text-muted-foreground dir-ltr">کد پستی: {address.postalCode}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-stretch shrink-0">
                    {!address.isDefault && (
                      <CustomButton
                        onClick={() => handleSetDefault(address.id)}
                        color="icon"
                        size="sm"
                        tooltip="پیش‌فرض"
                        className="border-violet-500/20 text-violet-600 hover:bg-violet-500/10"
                        isPending={isSettingDefault}
                        disabled={isSettingDefault}
                        iconEnd={<Check className="w-3 h-3" />}
                      />
                    )}
                    <CustomButton
                      onClick={() => handleEdit(address)}
                      color="iconBlack"
                      className="border-border hover:bg-violet-500/10 hover:text-violet-600"
                      size="sm"
                      tooltip="ویرایش"
                      iconEnd={<Edit className="w-3 h-3" />}
                    />
                    <CustomButton
                      onClick={() => handleDelete(address.id)}
                      color="iconDelete"
                      size="sm"
                      tooltip="حذف"
                      className="border-border hover:bg-rose-500/10 hover:text-rose-600"
                      isPending={isDeleting}
                      disabled={isDeleting}
                      iconEnd={<Trash2 className="w-3 h-3" />}
                    />
                  </div>
                </div>
              </div>
            ))}
          </MotionWrapper>
        ) : (
          <MotionWrapper preset="slideUpBlur">
            <div className="relative bg-card/80 backdrop-blur-sm border border-border rounded-3xl py-16 px-6 text-center overflow-hidden">
              <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="relative">
                <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-violet-500/10 flex items-center justify-center">
                  <MapPin className="w-10 h-10 text-violet-500/50" />
                </div>
                <h3 className="text-xl font-black mb-2">هیچ آدرسی ثبت نشده</h3>
                <p className="text-muted-foreground text-sm mb-6">اولین آدرس خود را برای ارسال سریع‌تر ثبت کنید</p>
                <CustomButton
                  onClick={() => setShowForm(true)}
                  name="افزودن آدرس"
                  color="white"
                  className="bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25"
                />
              </div>
            </div>
          </MotionWrapper>
        )}
      </div>
    </div>
  );
}