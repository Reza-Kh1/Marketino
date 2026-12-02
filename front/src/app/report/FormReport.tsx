'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertTriangle, CircleAlert, Send, Loader2, ShieldAlert } from 'lucide-react';
import InputForm from '@/components/inputs/InputForm';
import UploadMedia from '@/components/upload/UploadMedia';
import { useCreateReport } from '@/hooks/report.hook';
import { CreateReportDTO } from '@/services/report.service';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { cn } from '@/lib/utils';

const REPORT_TYPES = [
  { value: 'fake', label: 'کالای تقلبی', icon: '🛑' },
  { value: 'price', label: 'گران‌فروشی', icon: '💰' },
  { value: 'notdelivered', label: 'عدم ارسال کالا', icon: '📦' },
  { value: 'defective', label: 'کالای معیوب', icon: '🔧' },
  { value: 'wronginfo', label: 'اطلاعات نادرست', icon: '📝' },
  { value: 'misconduct', label: 'برخورد نامناسب', icon: '😠' },
  { value: 'spam', label: 'هرزنامه', icon: '📢' },
  { value: 'other', label: 'سایر', icon: '📌' },
];

export default function FormReport() {
  const [images, setImages] = useState<string[]>([]);
  const { mutate, isPending } = useCreateReport();

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateReportDTO>({
    defaultValues: { title: '', nameSeller: '', orderCode: '', content: '' },
  });

  const selectedType = watch('title');

  const onSubmit = (data: CreateReportDTO) => {
    mutate({ ...data, images });
  };

  return (
    <MotionWrapper preset="slideUpBlur" duration={0.6}>
      <div className="relative">
        {/* هاله‌ی پشت باکس - ملایم، بدون قرمزی */}
        <div className="absolute -inset-4 bg-linear-to-br from-red-500/8 via-slate-500/5 to-transparent rounded-[2.5rem] blur-2xl -z-10" />

        <form
          onSubmit={handleSubmit(onSubmit, (e) => console.log(e))}
          className={cn(
            'relative overflow-hidden rounded-3xl p-6 sm:p-8',
            // ✅ پس‌زمینه خنثی (شیشه‌ای) - بدون قرمزی
            'bg-linear-to-br from-white/95 via-slate-50/80 to-slate-50/40',
            'dark:from-zinc-900/95 dark:via-zinc-900/80 dark:to-zinc-900/60',
            // حاشیه خنثی با لمس قرمز
            'border border-slate-200/80 dark:border-zinc-800/80',
            'shadow-2xl shadow-slate-900/5 dark:shadow-black/40',
            'hover:border-red-500/30 dark:hover:border-red-500/20 transition-all duration-300'
          )}
        >
          {/* نوار تزئینی بالای فرم - قرمز */}
          <div className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-red-500/60 to-transparent" />

          {/* هاله‌های تزئینی داخل - خیلی ملایم و خنثی */}
          <div className="pointer-events-none absolute -top-32 -right-32 w-64 h-64 rounded-full bg-red-400/5 dark:bg-red-500/5 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-32 w-64 h-64 rounded-full bg-slate-400/5 dark:bg-slate-500/5 blur-3xl" />

          <div className="relative space-y-6">
            {/* ─── عنوان فرم ─── */}
            <div className="flex items-center gap-3 pb-5 border-b border-slate-200/60 dark:border-zinc-800/60">
              <div className="w-11 h-11 rounded-2xl bg-linear-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/20 shrink-0">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-black text-base sm:text-lg text-slate-800 dark:text-zinc-100">
                  فرم گزارش تخلف
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  اطلاعات دقیق شما به ما در رسیدگی سریع‌تر کمک می‌کند
                </p>
              </div>
            </div>

            {/* ─── نوع تخلف ─── */}
            <div>
              <label className="block text-sm font-black mb-3 text-slate-700 dark:text-zinc-300">
                نوع تخلف <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {REPORT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setValue('title', t.value, { shouldValidate: true })}
                    className={cn(
                      'group relative p-3 rounded-xl border text-xs sm:text-sm font-bold text-center transition-all duration-200 overflow-hidden',
                      selectedType === t.value
                        ? 'border-red-500 bg-red-500/10 text-red-700 dark:text-red-400 shadow-md shadow-red-500/10'
                        : 'border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-800/50 hover:bg-red-50 dark:hover:bg-red-900/10 hover:border-red-500/30'
                    )}
                  >
                    <div className="text-lg mb-1 transition-transform group-hover:scale-110">
                      {t.icon}
                    </div>
                    {t.label}
                    {selectedType === t.value && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
              {errors.title && (
                <div className="flex items-center mt-3 gap-1.5 text-red-500">
                  <CircleAlert className="w-4 h-4 shrink-0" />
                  <p className="text-xs font-medium">{errors.title.message}</p>
                </div>
              )}
            </div>

            {/* ─── سفارش و فروشنده ─── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputForm
                error={errors.orderCode}
                label="شماره سفارش"
                name="orderCode"
                placeholder="اختیاری"
                register={register}
              />
              <InputForm
                error={errors.nameSeller}
                label="نام فروشنده"
                name="nameSeller"
                placeholder="اختیاری"
                register={register}
              />
            </div>

            {/* ─── شرح تخلف ─── */}
            <div>
              <InputForm
                error={errors.content}
                label="شرح تخلف"
                name="content"
                type="textarea"
                rows={7}
                register={register}
                placeholder="لطفاً توضیح دهید چه اتفاقی افتاده است..."
              />
              <p className="text-xs text-muted-foreground mt-2">
                توضیحات دقیق به ما کمک می‌کند سریع‌تر به مشکل رسیدگی کنیم.
              </p>
            </div>

            {/* ─── آپلود ─── */}
            <UploadMedia
              isEdit={false}
              type="image"
              limit={2}
              setUrlMedias={(img: any) => setImages(img.map((i: any) => i.key) || [])}
              helperText="فرمت‌های jpg, png - حداکثر ۵ مگابایت"
              title="آپلود تصویر یا اسکرین‌شات (اختیاری)"
            />

            {/* ─── هشدار ─── */}
            <div className="p-4 bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-2xl flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />
              </div>
              <div className="text-sm text-slate-600 dark:text-zinc-400">
                <p className="font-bold mb-1 text-slate-800 dark:text-zinc-200">توجه</p>
                <p className="leading-relaxed text-xs">
                  گزارش نادرست یا سوءاستفاده از این فرم پیگرد قانونی دارد. اطلاعات تماس شما برای پیگیری محفوظ می‌ماند.
                </p>
              </div>
            </div>

            {/* ─── دکمه ارسال ─── */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full h-12 rounded-xl bg-linear-to-r from-red-500 to-rose-600 text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-red-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {isPending ? 'در حال ثبت...' : 'ثبت گزارش'}
            </button>
          </div>
        </form>
      </div>
    </MotionWrapper>
  );
}