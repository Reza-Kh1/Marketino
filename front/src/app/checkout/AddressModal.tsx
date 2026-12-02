'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Plus } from 'lucide-react';
import { AddressSchema, FormAddressSchema } from '@/schemas/address.schema';
import InputForm from '@/components/inputs/InputForm';
import CustomButton from '@/components/CustomButton';
import { useCreateAddress } from '@/hooks/address.hook';
import { toast } from 'sonner';
import ProvinceInput from '@/components/inputs/ProvinceInput';

export default function AddressModal({ open, onClose, onSuccess }: any) {
  const { mutate: createAddress, isPending } = useCreateAddress();
  const form = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: { title: '', fullName: '', phone: '', provinceId: '', cityId: '', address: '', postalCode: '', isDefault: true, description: '' },
  });

  const cityId = form.watch('cityId');
  const provinceId = form.watch('provinceId');

  useEffect(() => { if (open) form.reset(); }, [open]);

  const handleSubmit = (formData: FormAddressSchema) => {
    createAddress({ ...formData, isDefault: true }, {
      onSuccess: () => { onSuccess?.(); onClose(); },
      onError: (error: any) => toast.error(error?.response?.data?.message || 'خطا در ثبت آدرس'),
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-card/95 backdrop-blur-xl border border-violet-500/20 rounded-2xl p-5 w-full max-w-2xl shadow-2xl shadow-violet-500/10 max-h-[90vh] overflow-y-auto"
          >
            <div className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-violet-500/60 to-transparent" />

            <div className="flex justify-between items-center mb-3 border-b border-border/60 pb-3">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-violet-500" />
                </div>
                ثبت آدرس تحویل
              </h2>
              <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-muted-foreground mb-4 leading-relaxed">
              برای ادامه ثبت سفارش، یک آدرس تحویل ثبت کنید. این آدرس به عنوان پیش‌فرض ذخیره می‌شود.
            </p>

            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <InputForm name="title" register={form.register} label="عنوان" placeholder="خانه" error={form.formState.errors.title} />
                <InputForm name="fullName" register={form.register} label="نام تحویل‌گیرنده" placeholder="نام کامل" error={form.formState.errors.fullName} />
                <InputForm name="phone" register={form.register} label="شماره تماس" placeholder="0912..." error={form.formState.errors.phone} />
                <InputForm name="postalCode" register={form.register} label="کد پستی" placeholder="۱۰ رقمی" error={form.formState.errors.postalCode} />
                <ProvinceInput classDiv="col-span-2" changeCity={(v) => form.setValue('cityId', v)} changeProvince={(v) => form.setValue('provinceId', v)} valueCity={cityId} valueProvince={provinceId} errorCity={form.formState.errors.cityId} errorProvince={form.formState.errors.provinceId} />
              </div>
              <InputForm name="address" register={form.register} className="resize-none!" label="آدرس دقیق" placeholder="خیابان، کوچه، پلاک، واحد" error={form.formState.errors.address} type="textarea" rows={2} />
              <div className="flex gap-2 pt-1">
                <CustomButton type="submit" color="white" iconEnd={<Plus />} name={isPending ? 'در حال ثبت...' : 'ثبت آدرس'} isPending={isPending} className="text-xs py-2 bg-linear-to-r from-violet-600 to-indigo-600 text-white" />
                <CustomButton type="button" onClick={onClose} color="gray" name="انصراف" />
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}