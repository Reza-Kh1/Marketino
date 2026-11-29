'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowRight, Loader2, Lock, Home, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import OTPInput from './OTPInput';
import InputForm from '@/components/inputs/InputForm';
import CustomButton from '@/components/CustomButton';
import { useForgotPassword, useResetPassword, useSendVerifyEmail, useVerifyEmail, useVerifyResetCode } from '@/hooks/auth.hook';
import { useRouter } from 'next/navigation';

// ─────────────────────────────────────────────
//  اسکیماها
// ─────────────────────────────────────────────
const emailFormSchema = z.object({
    email: z
        .string()
        .min(1, 'ایمیل الزامی است')
        .email('ایمیل معتبر نیست')
        .transform((v) => v.toLowerCase().trim()),
});

const otpFormSchema = z.object({
    code: z
        .string()
        .length(6, 'کد باید ۶ رقم باشد')
        .regex(/^\d{6}$/, 'کد باید فقط شامل عدد باشد'),
});

const passwordFormSchema = z
    .object({
        password: z.string()
            .min(5, 'حداقل ۵ کاراکتر')
            .max(20, 'حداکثر ۲۰ کاراکتر')
            .regex(/[A-Za-z]/, 'باید شامل حرف باشد')
            .regex(/[0-9]/, 'باید شامل عدد باشد'),
        confirmPassword: z.string().min(1, 'تکرار رمز عبور الزامی است'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'رمز عبور و تکرار آن یکسان نیستند',
        path: ['confirmPassword'],
    });

type EmailFormValues = z.infer<typeof emailFormSchema>;
type OtpFormValues = z.infer<typeof otpFormSchema>;
type PasswordFormValues = z.infer<typeof passwordFormSchema>;
type Step = 'form' | 'otp' | 'password';
const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SEC = 120; // ۲ دقیقه
export default function OtpPage() {
    const [step, setStep] = useState<Step>('form');
    const [countdown, setCountdown] = useState(0);
    const router = useRouter()
    const { mutate: mutateForgot, isPending: pendingForgot } = useForgotPassword()
    const { mutate: mutateVerifyResetCode, isPending: pendingVerifyResetCode } = useVerifyResetCode()
    const { mutate: mutateResetPassword, isPending: pendingResetPassword } = useResetPassword()

    const { mutate: mutateSendVerifyEmail, isPending: pendingSendVerifyEmail } = useSendVerifyEmail()
    const { mutate: mutateVerifyEmail, isPending: pendingVerifyEmail } = useVerifyEmail()
    // ⏱ شمارش معکوس
    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [countdown]);

    const formatCountdown = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // ─────────── فرم ۱: ایمیل ───────────
    const { register, formState: { errors }, handleSubmit, getValues, watch } = useForm<EmailFormValues>({
        resolver: zodResolver(emailFormSchema),
        defaultValues: { email: '' },
    });

    const onSendOtp = () => {
        mutateForgot({ email: getValues('email') }, {
            onSuccess: () => {
                setStep('otp');
                otpForm.reset({ code: '' });
                setCountdown(RESEND_COOLDOWN_SEC);
            }
        })
    };

    // ─────────── فرم ۲: OTP ───────────
    const otpForm = useForm<OtpFormValues>({
        resolver: zodResolver(otpFormSchema),
        defaultValues: { code: '' },
    });

    const onVerifyOtp = (values: OtpFormValues) => {
        if (values.code.length !== 6) return
        mutateVerifyResetCode({ code: values.code, email: getValues('email') }, {
            onSuccess: () => {
                setStep('password');
                setCountdown(0);
            }
        })
    }

    // ─────────── فرم ۳: رمز عبور ───────────
    const passwordForm = useForm<PasswordFormValues>({
        resolver: zodResolver(passwordFormSchema),
        defaultValues: { password: '', confirmPassword: '' },
    });

    const onSetPassword = (values: PasswordFormValues) => {
        mutateResetPassword({ code: otpForm.getValues('code'), email: getValues('email'), newPassword: values.password }, {
            onSuccess: () => {
                router.push('/login');
                setStep('otp');
                passwordForm.reset();
                setCountdown(RESEND_COOLDOWN_SEC);
            }
        })
    }

    // 🔙 بازگشت هوشمند
    const handleBack = () => {
        if (step === 'password') {
            setStep('otp');
            passwordForm.reset();
            otpForm.reset({ code: '' });
            setCountdown(RESEND_COOLDOWN_SEC);
        } else if (step === 'otp') {
            setStep('form');
            otpForm.reset({ code: '' });
            setCountdown(0);
        }
    };

    // const isSending = emailForm.formState.isSubmitting;
    const isVerifying = otpForm.formState.isSubmitting;

    return (
        <div className="w-full max-w-md mx-auto">
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
                <AnimatePresence mode="wait">
                    {/* ═══════════ مرحله ۱: فرم ایمیل ═══════════ */}
                    {step === 'form' && (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-violet-500 to-blue-500 flex items-center justify-center mx-auto mb-4">
                                <Mail className="w-7 h-7 text-white" />
                            </div>
                            <h2 className="text-xl font-bold text-center mb-1">
                                ورود با ایمیل
                            </h2>
                            <p className="text-sm text-muted-foreground text-center mb-6">
                                ایمیل خود را وارد کنید تا کد تأیید برایتان ارسال شود
                            </p>
                            <form
                                onSubmit={handleSubmit(onSendOtp)}
                                className="space-y-4"
                                noValidate
                            >
                                <InputForm
                                    register={register}
                                    label='ایمیل'
                                    name='email'
                                    iconStart={<Mail />}
                                    placeholder="email@example.com"
                                    error={errors.email}
                                />
                                <CustomButton
                                    isPending={pendingForgot}
                                    name='ارسال کد تایید'
                                    type='submit'
                                    color='blueRadinat'
                                    classDiv='w-full'
                                />
                            </form>
                        </motion.div>
                    )}

                    {/* ═══════════ مرحله ۲: OTP ═══════════ */}
                    {step === 'otp' && (
                        <motion.div
                            key="otp"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="text-center"
                        >
                            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-4">
                                <Mail className="w-7 h-7 text-white" />
                            </div>

                            <h3 className="text-lg font-bold mb-1">
                                کد تأیید را وارد کنید
                            </h3>
                            <p className="text-sm text-muted-foreground mb-1">
                                کد ۶ رقمی به ایمیل شما ارسال شد
                            </p>
                            <p
                                className="text-sm font-bold text-primary mb-6 font-mono"
                                dir="ltr"
                            >
                                {getValues('email')}
                            </p>

                            <form
                                onSubmit={otpForm.handleSubmit(onVerifyOtp)}
                                noValidate
                            >
                                <Controller
                                    control={otpForm.control}
                                    name="code"
                                    render={({ field, fieldState }) => (
                                        <OTPInput
                                            length={OTP_LENGTH}
                                            value={field.value}
                                            onChange={field.onChange}
                                            onComplete={(code) => {
                                                field.onChange(code);
                                                otpForm.handleSubmit(onVerifyOtp)();
                                            }}
                                            isLoading={isVerifying}
                                            error={fieldState.error?.message}
                                        />
                                    )}
                                />
                                <p className="text-sm text-muted-foreground my-6">
                                    <span className='block'>
                                        ایمیل را دریافت نکردید؟
                                    </span>
                                    لطفاً پوشه‌ی
                                    <span className="font-semibold text-foreground">Spam</span> یا <span className="font-semibold text-foreground">هرزنامه</span> خود را نیز بررسی کنید.
                                </p>
                                {/* ───── شمارش معکوس ───── */}
                                <div className="mt-6 text-sm text-muted-foreground">
                                    {countdown > 0 ? (
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                            ارسال مجدد تا{' '}
                                            <span
                                                className="font-bold text-primary font-mono"
                                                dir="ltr"
                                            >
                                                {formatCountdown(countdown)}
                                            </span>
                                        </span>
                                    ) : (
                                        <CustomButton
                                            isPending={pendingForgot}
                                            name='ارسال دوباره کد'
                                            type='button'
                                            color='gray'
                                            onClick={onSendOtp}
                                            classDiv='w-full'
                                        />
                                    )}
                                </div>
                                <div className='text-right'>
                                    <CustomButton
                                        name='بازگشت'
                                        type='button'
                                        color='white'
                                        iconStart={<Undo2 />}
                                        onClick={handleBack}
                                        classDiv='w-full mt-5'
                                    />
                                </div>
                            </form>
                        </motion.div>
                    )}

                    {/* ═══════════ مرحله ۳: رمز عبور ═══════════ */}
                    {step === 'password' && (
                        <motion.div
                            key="password"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-4">
                                <Lock className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-lg font-bold text-center mb-1">
                                تنظیم رمز عبور
                            </h3>
                            <p className="text-sm text-muted-foreground text-center mb-6">
                                یک رمز عبور امن برای حساب خود انتخاب کنید
                            </p>

                            <form
                                onSubmit={passwordForm.handleSubmit(onSetPassword)}
                                className="space-y-4"
                                noValidate
                            >
                                {/* رمز اصلی */}
                                <div className='grid grid-cols-1 gap-5'>
                                    <InputForm
                                        label='رمز عبور'
                                        name='password'
                                        iconStart={<Lock />}
                                        placeholder="••••••••"
                                        register={passwordForm.register}
                                        error={passwordForm.formState.errors.password}
                                    />
                                    <InputForm
                                        label='تکرار رمز عبور'
                                        name='confirmPassword'
                                        iconStart={<Lock />}
                                        placeholder="••••••••"
                                        register={passwordForm.register}
                                        error={passwordForm.formState.errors.confirmPassword}
                                    />
                                </div>
                                <CustomButton
                                    isPending={pendingResetPassword}
                                    name='تایید رمز'
                                    type='submit'
                                    color='blueRadinat'
                                    classDiv='w-full my-5'
                                />
                                <div className='text-right'>
                                    <CustomButton
                                        name='بازگشت'
                                        type='button'
                                        color='white'
                                        iconStart={<Undo2 />}
                                        onClick={handleBack}
                                        classDiv='w-full mx-auto'
                                    />
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}