'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { z } from 'zod';
import { DoorOpen, Mail, Lock, User } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import InputForm from '@/components/inputs/InputForm';
import CustomButton from '@/components/CustomButton';

// ─────────── اسکیما ───────────
const registerFormSchema = z
    .object({
        firstName: z
            .string()
            .min(2, 'نام باید حداقل ۲ کاراکتر باشد')
            .max(50, 'نام حداکثر ۵۰ کاراکتر')
            .or(z.literal('')),
        lastName: z
            .string()
            .min(2, 'نام خانوادگی باید حداقل ۲ کاراکتر باشد')
            .max(50, 'نام خانوادگی حداکثر ۵۰ کاراکتر')
            .or(z.literal('')),
        username: z
            .string()
            .min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد')
            .max(30, 'نام کاربری حداکثر ۳۰ کاراکتر')
            .regex(/^[a-zA-Z0-9_]+$/, 'فقط حروف انگلیسی، عدد و _ مجاز است'),
        email: z
            .string()
            .min(1, 'ایمیل الزامی است')
            .email('ایمیل معتبر نیست')
            .transform((v) => v.toLowerCase().trim()),
        password: z
            .string()
            .min(5, 'حداقل ۵ کاراکتر')
            .max(20, 'حداکثر ۲۰ کاراکتر')
            .regex(/[A-Za-z]/, 'باید شامل حرف باشد')
            .regex(/[0-9]/, 'باید شامل عدد باشد'),
        confirmPassword: z.string().min(1, 'تکرار رمز عبور الزامی است'),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'رمز عبور و تکرار آن مطابقت ندارند',
        path: ['confirmPassword'],
    });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

type RegisterFormBuyerType = {
    isModal?: boolean;
    setModal?: () => void;
};

export default function RegisterFormBuyer({
    isModal = false,
    setModal,
}: RegisterFormBuyerType) {
    const router = useRouter();
    const { register: registerUser, isAuthenticated } = useAuth();

    // ─────────── ریدایرکت بعد از لاگین ───────────
    useEffect(() => {
        if (!isModal && isAuthenticated) router.push('/');
        if (isModal && isAuthenticated && setModal) setModal();
    }, [isAuthenticated, router, isModal, setModal]);

    // ─────────── فرم ───────────
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerFormSchema),
        defaultValues: {
            firstName: '',
            lastName: '',
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
    });

    // ─────────── ارسال ───────────
    const onSubmit = async (values: RegisterFormValues) => {
        try {
            await registerUser({
                username: values.username,
                email: values.email,
                password: values.password,
                firstName: values.firstName,
                lastName: values.lastName,
            });

            if (!isModal) router.push('/');
            if (setModal) setModal();
        } catch (err: any) {
            const msg =
                err?.response?.data?.message ||
                err?.message ||
                'خطا در ثبت‌نام';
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
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-4"
                    noValidate
                >
                    {/* ───── نام و نام خانوادگی ───── */}
                    <div className="grid grid-cols-2 gap-4">
                        <InputForm
                            register={register}
                            label="نام"
                            name="firstName"
                            iconStart={<User />}
                            placeholder="نام شما"
                            error={errors.firstName}
                        />
                        <InputForm
                            register={register}
                            label="نام خانوادگی"
                            name="lastName"
                            iconStart={<User />}
                            placeholder="نام خانوادگی"
                            error={errors.lastName}
                        />
                    </div>

                    {/* ───── نام کاربری ───── */}
                    <InputForm
                        register={register}
                        label="نام کاربری"
                        name="username"
                        iconStart={<User />}
                        placeholder="username"
                        error={errors.username}
                    />

                    {/* ───── ایمیل ───── */}
                    <InputForm
                        register={register}
                        label="ایمیل"
                        name="email"
                        type="email"
                        iconStart={<Mail />}
                        placeholder="email@example.com"
                        error={errors.email}
                    />

                    {/* ───── رمز عبور ───── */}
                    <InputForm
                        register={register}
                        label="رمز عبور"
                        name="password"
                        type="password"
                        iconStart={<Lock />}
                        placeholder="حداقل ۶ کاراکتر"
                        error={errors.password}
                    />

                    {/* ───── تکرار رمز ───── */}
                    <InputForm
                        register={register}
                        label="تکرار رمز عبور"
                        name="confirmPassword"
                        type="password"
                        iconStart={<Lock />}
                        placeholder="تکرار رمز عبور"
                        error={errors.confirmPassword}
                    />

                    {/* ───── دکمه ───── */}
                    <CustomButton
                        isPending={isSubmitting}
                        type="submit"
                        color="blueRadinat"
                        name="ثبت نام"
                        classDiv="w-full"
                    />
                </form>

                {/* ───── Links ───── */}
                {!isModal && (
                    <div className="mt-6 pt-4 border-t border-border text-center space-y-3">
                        <div>
                            <span className="text-muted-foreground text-sm">
                                قبلاً ثبت‌نام کرده‌اید؟
                            </span>
                        </div>
                        <div>
                            <Link
                                href="/login"
                                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                            >
                                <DoorOpen className="w-4 h-4" /> ورود
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
}