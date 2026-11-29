'use client';

import { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { z } from 'zod';
import {
    Mail, Store, Briefcase, Phone, CreditCard, Building2,
    MapPin, ShieldCheck, ScrollText, AlertCircle, User,
    CheckCircle2,
    Clock, AlertTriangle, Headphones, RefreshCw,
    Home,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import InputForm from '@/components/inputs/InputForm';
import CustomButton from '@/components/CustomButton';
import SelectCustom from '@/components/inputs/SelectCustom';
import ProvinceInput from '@/components/inputs/ProvinceInput';
import TermsModal from './TermsModal';
import { useCreateStore, useMyReq } from '@/hooks/store.hook';
import LoadingPage from '@/components/LoadingPage';

const slugify = (s: string) => {
    const base = s
        .trim()
        .toLowerCase()
        .replace(/[\s_]+/g, '-')
        .replace(/[^\w\-]+/g, '')   // فارسی‌ها حذف می‌شن
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    if (base.length < 2) {
        return `store-${Date.now().toString(36)}`;
    }
    return base;
};

const sellerFormSchema = z
    .object({
        email: z
            .string()
            .min(1, 'ایمیل الزامی است')
            .email('ایمیل معتبر نیست')
            .transform((v) => v.toLowerCase().trim()),
        phone: z
            .string()
            .min(1, 'شماره تلفن الزامی است')
            .regex(/^09\d{9}$/, 'شماره موبایل با 09 شروع شود و ۱۱ رقم باشد'),

        storeName: z
            .string()
            .min(2, 'نام فروشگاه حداقل ۲ کاراکتر')
            .max(80, 'نام فروشگاه حداکثر ۸۰ کاراکتر'),

        slug: z
            .string()
            .min(2, 'اسلاگ نامعتبر است')
            .regex(/^[a-z0-9-]+$/, 'فقط حروف کوچک انگلیسی، عدد و -'),

        businessType: z.enum(['individual', 'company'], {
            message: 'نوع کسب‌وکار را انتخاب کنید',
        }),
        nationalId: z
            .string()
            .regex(/^\d{10}$/, 'کد ملی باید ۱۰ رقم باشد')
            .optional()
            .or(z.literal('')),
        economicCode: z
            .string()
            .regex(/^\d{10,14}$/, 'کد شرکت باید ۱۰ تا ۱۴ رقم باشد')
            .optional()
            .or(z.literal('')),

        provinceId: z.string().min(1, 'استان را انتخاب کنید'),
        cityId: z.string().min(1, 'شهر را انتخاب کنید'),

        acceptTerms: z.literal(true, {
            message: 'پذیرش قوانین و مقررات الزامی است',
        }),
    })
    .refine(
        (d) => d.businessType !== 'individual' || (d.nationalId && d.nationalId.length === 10),
        { message: 'برای فروشنده حقیقی، کد ملی الزامی است', path: ['nationalId'] },
    )
    .refine(
        (d) => d.businessType !== 'company' || (d.economicCode && d.economicCode.length >= 10),
        { message: 'برای فروشنده حقوقی، کد شرکت الزامی است', path: ['economicCode'] },
    );

type SellerFormValues = z.infer<typeof sellerFormSchema>;

export default function RegisterFormSeller() {
    const [serverError, setServerError] = useState('');
    const [termsOpen, setTermsOpen] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const { user } = useAuth()
    const [done, setDone] = useState(false);
    const [submittedStoreName, setSubmittedStoreName] = useState('');
    const { mutate: createStore, isPending: pendingCreate } = useCreateStore();
    const { data: myReq } = useMyReq()

    const {
        register, handleSubmit, watch, setValue,
        formState: { errors },
    } = useForm<SellerFormValues>({
        resolver: zodResolver(sellerFormSchema),
        defaultValues: {
            email: '', phone: '',
            storeName: '', slug: '',
            businessType: undefined as any,
            nationalId: '', economicCode: '',
            provinceId: '', cityId: '',
            acceptTerms: false as any,
        },
    });

    const storeName = watch('storeName');
    const businessType = watch('businessType');
    const provinceId = watch('provinceId');
    const cityId = watch('cityId');

    useMemo(() => {
        if (storeName) setValue('slug', slugify(storeName), { shouldValidate: false });
    }, [storeName, setValue]);

    const onSubmit = async (values: SellerFormValues) => {
        if (!user?.id) return
        setServerError('');
        try {
            const body = {
                email: values.email,
                phone: values.phone,
                name: values.storeName,
                slug: values.slug,
                businessType: values.businessType,
                nationalId: values.nationalId || undefined,
                economicCode: values.economicCode || undefined,
                provinceId: values.provinceId,
                cityId: values.cityId,
                ownerId: user?.id,
            }
            createStore(body, {
                onSuccess: () => {
                    setDone(true)
                    setSubmittedStoreName(values.storeName)
                    toast.success('فروشگاه شما ثبت شد؛ پس از تأیید ادمین می‌توانید اطلاعات را تکمیل کنید 🎉');
                }
            })
        } catch (err: any) {
            const msg = err?.response?.data?.message || err?.message || 'خطا در ثبت‌نام';
            setServerError(msg);
            toast.error(msg);
        }
    };

    const onError = (err: any) => {
        console.log(err);

    }

    if (done) {
        return <RegisterSuccessBox storeName={submittedStoreName} />;
    }

    if (myReq?.statusReason) {
        return <RegisterErrorBox message={myReq.statusReason} />
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl mx-auto">
            <div className="relative bg-card border border-border rounded-3xl p-5 sm:p-7 shadow-lg shadow-emerald-500/5 overflow-hidden">
                <div className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-56 h-56 rounded-full bg-teal-500/10 blur-3xl" />
                <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-5" noValidate>
                    {/* ─── اطلاعات فروشگاه ─── */}
                    <SectionLabel icon={<Briefcase className="w-4 h-4" />} text="اطلاعات فروشگاه" />
                    <InputForm
                        register={register}
                        label="نام فروشگاه"
                        name="storeName"
                        iconStart={<Store />}
                        placeholder="مثلاً: فروشگاه دیجیتال مرکزی"
                        error={errors.storeName}
                    />
                    <SelectCustom
                        label="نوع کسب‌وکار"
                        placeHolder="انتخاب کنید..."
                        value={businessType}
                        error={errors.businessType}
                        children={[
                            { id: 'individual', name: 'حقیقی (شخص)' },
                            { id: 'company', name: 'حقوقی (شرکت)' },
                        ]}
                        setValue={(e) => setValue('businessType', e as 'individual' | 'company')}
                    />

                    {businessType === 'individual' && (
                        <InputForm
                            register={register}
                            label="کد ملی"
                            name="nationalId"
                            iconStart={<CreditCard />}
                            placeholder="۱۰ رقم"
                            error={errors.nationalId}
                        />
                    )}

                    {businessType === 'company' && (
                        <InputForm
                            register={register}
                            label="کد شرکت (شناسه ملی / اقتصادی)"
                            name="economicCode"
                            iconStart={<Building2 />}
                            placeholder="۱۰ تا ۱۴ رقم"
                            error={errors.economicCode}
                        />
                    )}

                    {/* ─── تماس ─── */}
                    <SectionLabel icon={<Phone className="w-4 h-4" />} text="اطلاعات تماس" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <InputForm
                            register={register}
                            label="ایمیل"
                            name="email"
                            type="email"
                            iconStart={<Mail />}
                            placeholder="email@example.com"
                            error={errors.email}
                        />
                        <InputForm
                            register={register}
                            label="شماره موبایل"
                            name="phone"
                            type="phone"
                            iconStart={<Phone />}
                            placeholder="09123456789"
                            error={errors.phone}
                        />
                    </div>

                    {/* ─── مکان ─── */}
                    <SectionLabel icon={<MapPin className="w-4 h-4" />} text="موقعیت مکانی" />

                    <ProvinceInput
                        valueProvince={provinceId}
                        valueCity={cityId}
                        changeProvince={(v) => setValue('provinceId', v)}
                        changeCity={(v) => setValue('cityId', v)}
                        errorProvince={errors.provinceId}
                        errorCity={errors.cityId}
                    />

                    {/* ─── قوانین ─── */}
                    <div className="rounded-2xl border border-border bg-muted/30 p-4">
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={accepted}
                                onChange={(e) => {
                                    setAccepted(e.target.checked);
                                    setValue('acceptTerms', e.target.checked as true, { shouldValidate: true });
                                }}
                                className="mt-1 w-4 h-4 accent-emerald-500"
                            />
                            <span className="text-sm text-muted-foreground leading-6">
                                <ScrollText className="w-4 h-4 inline ml-1 text-emerald-600" />
                                <button
                                    type="button"
                                    onClick={() => setTermsOpen(true)}
                                    className="font-bold cursor-pointer text-emerald-600 hover:underline"
                                >
                                    قوانین و مقررات
                                </button>{' '}
                                فروشندگان را خوانده‌ام و می‌پذیرم.
                            </span>
                        </label>
                        {errors.acceptTerms && (
                            <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                {errors.acceptTerms.message as string}
                            </p>
                        )}
                    </div>

                    {/* ─── توجه ─── */}
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 flex gap-3">
                        <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm leading-6 text-amber-700 dark:text-amber-300">
                            پس از تکمیل ثبت‌نام، فروشگاه شما در وضعیت <b>«در انتظار تأیید»</b> قرار می‌گیرد.
                            حداکثر تا ۴۸ ساعت کاری توسط ادمین بررسی می‌شود و پس از تأیید، می‌توانید
                            اطلاعات فروشگاه (لوگو، بنر، توضیحات و ...) را از پنل فروشنده تکمیل کنید.
                        </p>
                    </div>

                    {serverError && (
                        <p className="text-red-500 text-sm text-center">{serverError}</p>
                    )}

                    <CustomButton
                        isPending={pendingCreate}
                        name="ثبت‌نام و ارسال برای تأیید"
                        type="submit"
                        color="blueRadinat"
                        classDiv="w-full pt-2"
                    />
                </form>
            </div>

            <TermsModal
                open={termsOpen}
                onClose={() => setTermsOpen(false)}
                onAccept={() => {
                    setAccepted(true);
                    setValue('acceptTerms', true as true, { shouldValidate: true });
                }}
            />
        </motion.div>
    );
}

function SectionLabel({ icon, text }: { icon: React.ReactNode; text: string }) {
    return (
        <div className="flex items-center gap-2 pt-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                {icon}
            </span>
            <span className="text-sm font-bold text-foreground">{text}</span>
            <div className="flex-1 h-px bg-border" />
        </div>
    );
}

export function RegisterSuccessBox({
    storeName,
}: {
    storeName?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg mx-auto"
        >
            <div className="relative bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-lg shadow-emerald-500/5 overflow-hidden">
                {/* هاله‌ها */}
                <div className="pointer-events-none absolute -top-24 -right-24 w-56 h-56 rounded-full bg-emerald-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-56 h-56 rounded-full bg-teal-500/10 blur-3xl" />

                {/* آیکون موفقیت */}
                <div className="relative flex justify-center mb-5">
                    <motion.div
                        initial={{ scale: 0.6, rotate: -12 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                        className="w-20 h-20 rounded-full bg-linear-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30"
                    >
                        <CheckCircle2 className="w-10 h-10 text-white" />
                    </motion.div>
                </div>

                {/* متن */}
                <div className="relative text-center space-y-3 mb-6">
                    <h2 className="text-xl font-extrabold">ثبت‌نام شما با موفقیت انجام شد 🎉</h2>
                    <p className="text-sm text-muted-foreground leading-7">
                        {storeName ? (
                            <>
                                فروشگاه <b className="text-foreground">«{storeName}»</b> با موفقیت ثبت شد و
                                در حال حاضر در وضعیت <b className="text-amber-500">«در انتظار تأیید»</b> قرار دارد.
                            </>
                        ) : (
                            <>
                                فروشگاه شما با موفقیت ثبت شد و در حال حاضر در وضعیت{' '}
                                <b className="text-amber-500">«در انتظار تأیید»</b> قرار دارد.
                            </>
                        )}
                    </p>
                </div>

                {/* کارت وضعیت */}
                <div className="relative rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 mb-6 flex gap-3">
                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                        <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                            در انتظار بررسی ادمین
                        </p>
                        <p className="text-xs text-muted-foreground leading-6">
                            تیم پشتیبانی حداکثر تا <b>۴۸ ساعت کاری</b> مدارک و اطلاعات فروشگاه شما را بررسی
                            می‌کند. پس از تأیید، از طریق ایمیل و پیامک به شما اطلاع داده می‌شود و
                            می‌توانید وارد پنل فروشنده شوید.
                        </p>
                    </div>
                </div>

                {/* مراحل بعدی */}
                <div className="relative rounded-2xl border border-border bg-muted/30 p-4 mb-6 space-y-3">
                    <p className="text-xs font-bold text-muted-foreground">در این مدت چه کاری می‌توانید انجام دهید؟</p>
                    <Step text="اطلاعات فروشگاه را آماده کنید" />
                    <Step text="لوگو و بنر فروشگاه را آماده کنید" />
                    <Step text="توضیحات و عکس مربوط به محصولات خود را آماده کنید" />
                </div>

                {/* توجه */}
                <div className="relative flex items-start gap-2 text-xs text-muted-foreground leading-6 mb-6">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>
                        اطلاعات شما نزد ما محفوظ است. در صورت نیاز به تغییر اطلاعات، می‌توانید پس از
                        تأیید از پنل فروشنده اقدام کنید.
                    </span>
                </div>

                {/* دکمه */}
                <div className="relative">
                    <CustomButton
                        link="/"
                        name="بازگشت به صفحه اصلی"
                        color="blueRadinat"
                        iconStart={<Home className="w-4 h-4" />}
                        classDiv="w-full"
                    />
                </div>
            </div>
        </motion.div>
    );
}

function Step({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-md bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <Store className="w-3 h-3" />
            </span>
            <span className="text-xs text-foreground">{text}</span>
        </div>
    );
}

export function RegisterErrorBox({
    message = 'متأسفانه در ثبت‌نام شما مشکلی پیش آمده است.',
    onRetry,
    supportPhone = '021-12345678',
    supportEmail = 'support@marketino.com',
    supportLink = '/contact',
}: {
    message?: string;
    onRetry?: () => void;
    supportPhone?: string;
    supportEmail?: string;
    supportLink?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md mx-auto"
        >
            <div className="relative bg-card border border-red-500/30 rounded-2xl p-5 sm:p-6 shadow-lg shadow-red-500/5 overflow-hidden">
                {/* هاله */}
                <div className="pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full bg-red-500/10 blur-3xl" />

                {/* هدر */}
                <div className="relative flex items-start gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-extrabold text-base text-foreground">ثبت‌نام انجام نشد</h3>
                        <p className="text-sm text-muted-foreground leading-6">{message}</p>
                    </div>
                </div>

                {/* راه‌های پیگیری */}
                <div className="relative rounded-xl border border-border bg-muted/30 p-3.5 mb-4 space-y-2.5">
                    <p className="text-xs font-bold text-muted-foreground mb-1">
                        برای پیگیری با پشتیبانی در ارتباط باشید:
                    </p>

                    <a
                        href={supportLink}
                        className="flex items-center gap-2.5 text-sm text-foreground hover:text-emerald-600 transition-colors"
                    >
                        <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                            <Headphones className="w-4 h-4" />
                        </span>
                        گفت‌وگو با پشتیبانی آنلاین
                    </a>

                    <a
                        href={`tel:${supportPhone}`}
                        className="flex items-center gap-2.5 text-sm text-foreground hover:text-emerald-600 transition-colors"
                        dir="ltr"
                    >
                        <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                            <Phone className="w-4 h-4" />
                        </span>
                        {supportPhone}
                    </a>

                    <a
                        href={`mailto:${supportEmail}`}
                        className="flex items-center gap-2.5 text-sm text-foreground hover:text-emerald-600 transition-colors"
                        dir="ltr"
                    >
                        <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                            <Mail className="w-4 h-4" />
                        </span>
                        {supportEmail}
                    </a>
                </div>

                {/* نکته */}
                <p className="relative text-xs text-muted-foreground leading-6 mb-4">
                    لطفاً پیش از تماس، متن خطا و اطلاعات وارد شده را در دسترس داشته باشید تا
                    پشتیبانی سریع‌تر بتواند مشکل را بررسی کند.
                </p>

                {/* دکمه‌ها */}
                <div className="relative flex items-center gap-2">
                    {onRetry && (
                        <CustomButton
                            type="button"
                            name="تلاش مجدد"
                            color="blueRadinat"
                            iconStart={<RefreshCw className="w-4 h-4" />}
                            onClick={onRetry}
                            classDiv="flex-1"
                        />
                    )}
                    <CustomButton
                        link={supportLink}
                        name="تماس با پشتیبانی"
                        color="white"
                        iconStart={<Headphones className="w-4 h-4" />}
                        classDiv="flex-1"
                    />
                </div>
            </div>
        </motion.div>
    );
}