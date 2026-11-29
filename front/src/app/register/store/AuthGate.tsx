'use client';

import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { LogIn, UserPlus, ShieldCheck, Lock, ArrowLeft } from 'lucide-react';
import CustomButton from '@/components/CustomButton';
import { useAuth } from '@/lib/auth-context';

export default function AuthGate({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { isAuthenticated, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-10 h-10 rounded-full border-4 border-emerald-500/30 border-t-emerald-500 animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) {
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

                    {/* آیکون */}
                    <div className="relative flex justify-center mb-5">
                        <motion.div
                            initial={{ scale: 0.8, rotate: -8 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                            className="w-16 h-16 rounded-2xl bg-linear-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30"
                        >
                            <Lock className="w-8 h-8 text-white" />
                        </motion.div>
                    </div>

                    {/* متن */}
                    <div className="relative text-center space-y-3 mb-6">
                        <h2 className="text-xl font-extrabold">برای ثبت‌نام فروشنده باید وارد شوی</h2>
                        <p className="text-sm text-muted-foreground leading-7">
                            برای اینکه بتونی فروشگاهت رو ثبت کنی، اول باید یه حساب کاربری داشته باشی.
                            اگه قبلاً ثبت‌نام کردی، وارد شو؛ اگه نه، توی چند ثانیه حساب بساز و بعد
                            برگرد تا فروشگاهت رو بسازی.
                        </p>
                    </div>

                    {/* مراحل */}
                    <div className="relative rounded-2xl border border-border bg-muted/30 p-4 mb-6 space-y-3">
                        <Step number="۱" text="حساب کاربری بساز یا وارد شو" />
                        <Step number="۲" text="به این صفحه برگرد" />
                        <Step number="۳" text="اطلاعات فروشگاهت رو کامل کن" />
                    </div>

                    {/* دکمه‌ها */}
                    <div className="relative flex flex-col sm:flex-row items-stretch gap-3">
                        <CustomButton
                            link={`/login?redirect=${encodeURIComponent(pathname)}`}
                            name="ورود به حساب"
                            color="blueRadinat"
                            iconStart={<LogIn className="w-4 h-4" />}
                            classDiv="flex-1"
                        />
                        <CustomButton
                            link={`/register/user?redirect=${encodeURIComponent(pathname)}`}
                            name="ثبت‌ نام"
                            color="white"
                            className='w-full'
                            iconStart={<UserPlus className="w-4 h-4" />}
                            classDiv="flex-1"
                        />
                    </div>

                    {/* توجه امنیتی */}
                    <div className="relative mt-6 pt-4 border-t border-border flex items-start gap-2 text-xs text-muted-foreground leading-6">
                        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>
                            اطلاعات شما نزد ما محفوظ است و فقط برای احراز هویت فروشنده استفاده می‌شود.
                        </span>
                    </div>
                </div>
            </motion.div>
        );
    }

    return <>{children}</>;
}

function Step({ number, text }: { number: string; text: string }) {
    return (
        <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0">
                {number}
            </span>
            <span className="text-sm text-foreground">{text}</span>
        </div>
    );
}