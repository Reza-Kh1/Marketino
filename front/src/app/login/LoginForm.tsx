'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Phone, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAuth } from '@/lib/auth-context';
import InputForm from '@/components/inputs/InputForm';
import CustomButton from '@/components/CustomButton';

// ─────────── اسکیما ───────────
const loginFormSchema = z.object({
    method: z.enum(['email', 'phone']),
    email: z.string().optional(),
    phone: z.string().optional(),
    password: z.string().min(1, 'رمز عبور الزامی است'),
}).superRefine((data, ctx) => {
    if (data.method === 'email') {
        const r = z.string().email('ایمیل معتبر نیست').safeParse(data.email);
        if (!r.success) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: r.error.issues[0]?.message || 'ایمیل معتبر نیست',
                path: ['email'],
            });
        }
    } else {
        const r = z.string().regex(/^09\d{9}$/, 'شماره تلفن معتبر نیست').safeParse(data.phone);
        if (!r.success) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: r.error.issues[0]?.message || 'شماره تلفن معتبر نیست',
                path: ['phone'],
            });
        }
    }
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

type LoginFormType = {
    isModal?: boolean;
    setModal?: () => void;
};

export default function LoginForm({ isModal = false, setModal }: LoginFormType) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { loginEmail, loginPhone, isAuthenticated, isAdmin } = useAuth();

    const returnUrl = searchParams.get('returnUrl');

    // ─────────── فرم ───────────
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginFormSchema),
        defaultValues: {
            method: 'email',
            email: '',
            phone: '',
            password: '',
        },
    });

    const method = watch('method');

    // ─────────── ریدایرکت بعد از لاگین ───────────
    useEffect(() => {
        if (isAuthenticated) {
            if (!isModal) {
                const target = returnUrl || (isAdmin ? '/admin' : '/');
                router.push(target);
            }
            if (setModal) setModal();
        }
    }, [isAuthenticated, isAdmin, router, returnUrl, setModal]);

    // ─────────── سوییچ متد ───────────
    const switchMethod = (next: 'email' | 'phone') => {
        setValue('method', next);
        setValue('password', '');
    };

    // ─────────── ارسال ───────────
    const onSubmit = async (values: LoginFormValues) => {
        try {
            if (values.method === 'email') {
                await loginEmail({
                    email: values.email!,
                    password: values.password,
                });
            } else {
                await loginPhone({
                    phone: values.phone!,
                    password: values.password,
                });
            }
        } catch (err: any) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                'خطا در ورود';
            toast.error(msg);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
        >
            <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-sm">
                {/* ───── Method Tabs ───── */}
                <div className="flex gap-2 mb-6 bg-muted rounded-xl p-1">
                    <button
                        type="button"
                        onClick={() => switchMethod('email')}
                        className={`flex-1 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${method === 'email'
                                ? 'bg-background shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        <Mail className="w-4 h-4" /> ورود با ایمیل
                    </button>
                    <button
                        type="button"
                        onClick={() => switchMethod('phone')}
                        className={`flex-1 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${method === 'phone'
                                ? 'bg-background shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        <Phone className="w-4 h-4" /> ورود با شماره تلفن
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={method}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-4"
                            noValidate
                        >
                            {/* ───── ایمیل / تلفن ───── */}
                            {method === 'email' ? (
                                <InputForm
                                    register={register}
                                    label="ایمیل"
                                    name="email"
                                    type="email"
                                    iconStart={<Mail />}
                                    placeholder="email@example.com"
                                    error={errors.email}
                                />
                            ) : (
                                <InputForm
                                    register={register}
                                    label="شماره تلفن"
                                    name="phone"
                                    iconStart={<Phone />}
                                    placeholder="09123456789"
                                    error={errors.phone}
                                />
                            )}

                            {/* ───── رمز عبور ───── */}
                            <InputForm
                                register={register}
                                label="رمز عبور"
                                name="password"
                                type="password"
                                iconStart={<Lock />}
                                placeholder="••••••••"
                                error={errors.password}
                            />

                            {/* ───── دکمه ورود ───── */}
                            <CustomButton
                                isPending={isSubmitting}
                                name="ورود به بازارچه"
                                type="submit"
                                color="blueRadinat"
                                classDiv="w-full"
                            />
                        </form>
                    </motion.div>
                </AnimatePresence>

                {/* ───── Links ───── */}
                {!isModal && (
                    <div className="mt-6 pt-4 border-t border-border text-center space-y-3">
                        <div>
                            <Link
                                href="/forgot-password"
                                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                            >
                                <Lock className="w-4 h-4" /> فراموشی رمز عبور
                            </Link>
                        </div>
                        <div>
                            <span className="text-muted-foreground text-sm">
                                حساب کاربری ندارید؟
                            </span>
                        </div>
                        <div>
                            <Link
                                href="/register/user"
                                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                            >
                                <UserPlus className="w-4 h-4" /> ثبت نام
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
}