'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
    Wrench,
    Settings,
    Sparkles,
    Home,
    Search,
    Clock,
    ArrowLeft,
    CheckCircle2,
    Zap,
    ShieldCheck,
    Rocket,
    Heart,
    HeartOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/* ─── چرخ‌دنده‌های پس‌زمینه ─── */
function FloatingGears() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute -top-20 -right-20 text-violet-500/10 dark:text-violet-400/10"
            >
                <Settings size={200} strokeWidth={1} />
            </motion.div>
            <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                className="absolute -bottom-24 -left-16 text-cyan-500/10 dark:text-cyan-400/10"
            >
                <Settings size={240} strokeWidth={1} />
            </motion.div>
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                className="absolute top-1/3 left-8 text-amber-500/8 dark:text-amber-400/8"
            >
                <Settings size={120} strokeWidth={1} />
            </motion.div>
        </div>
    );
}

/* ─── نوار پیشرفت متحرک ─── */
function ProgressBar() {
    return (
        <div className="relative w-full max-w-md mx-auto h-2 rounded-full dark:bg-muted bg-amber-100 overflow-hidden">
            <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-y-0 w-1/2 rounded-full bg-linear-to-l from-violet-500 via-purple-500 to-cyan-500"
            />
        </div>
    );
}

/* ─── شمارنده معکوس ─── */
function CountdownTimer({ minutes = 15 }: { minutes?: number }) {
    const [seconds, setSeconds] = useState(minutes * 60);

    useEffect(() => {
        const t = setInterval(() => {
            setSeconds((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(t);
    }, []);

    // ─── محاسبه واحدها ───
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const pad = (n: number) => String(n).padStart(2, '0');

    // ─── واحدهای فعال (غیرصفر) ───
    const units = [
        { value: days, label: 'روز' },
        { value: hours, label: 'ساعت' },
        { value: mins, label: 'دقیقه' },
        { value: secs, label: 'ثانیه' },
    ].filter((u) => u.value > 0 || u.label === 'ثانیه'); // ثانیه همیشه حداقل نمایش داده میشه

    return (
        <div
            className="flex items-center justify-center gap-2 text-sm font-black flex-wrap"
            dir="ltr"
        >
            {units.map((u, i) => (
                <div key={u.label} className="flex items-center gap-2">
                    {/* کارت عدد */}
                    <div className="flex flex-col items-center gap-0.5 rounded-xl bg-card border border-border px-3 py-2 min-w-12">
                        <span className="text-violet-600 dark:text-violet-400 tabular-nums text-lg leading-none">
                            {pad(u.value)}
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground leading-none">
                            {u.label}
                        </span>
                    </div>

                    {/* جداکننده (به‌جز آخرین واحد) */}
                    {i < units.length - 1 && (
                        <span className="text-muted-foreground/60 animate-pulse text-lg">:</span>
                    )}
                </div>
            ))}
        </div>
    );
}

/* ─── استپ‌های کار ─── */
const STEPS = [
    { icon: Zap, label: 'به‌روزرسانی سرورها', color: 'violet' },
    { icon: ShieldCheck, label: 'بهینه‌سازی امنیت', color: 'emerald' },
    { icon: Rocket, label: 'افزودن قابلیت‌های جدید', color: 'cyan' },
];

const STEP_COLOR = {
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 ring-violet-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 ring-cyan-500/20',
};

function getRemainingMinutes(targetDate?: string): number {
    if (!targetDate) return 0;

    const target = new Date(targetDate).getTime();
    if (isNaN(target)) return 0; // تاریخ نامعتبر

    const diffMs = target - Date.now();
    if (diffMs <= 0) return 0;   // گذشته

    return Math.floor(diffMs / 60000); // میلی‌ثانیه → دقیقه
}

type MaintenancePageType = {
    timerDate?: string
}

export default function MaintenancePage({ timerDate }: MaintenancePageType) {
    const initialMinutes = useMemo(() => getRemainingMinutes(timerDate), [timerDate]);
    return (
        <div
            className="min-h-screen relative overflow-hidden flex items-center justify-center px-4 py-16"
            dir="rtl"
        >
            {/* ─── پس‌زمینه گرادیانی ─── */}
            <div className="absolute inset-0 bg-linear-to-br from-violet-500/5 via-transparent to-cyan-500/5 dark:from-violet-500/10 dark:via-transparent dark:to-cyan-500/8" />

            {/* ─── هاله‌های تزئینی ─── */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-400/10 dark:bg-violet-500/10 blur-3xl" />
                <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-cyan-400/10 dark:bg-cyan-500/10 blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-fuchsia-400/5 dark:bg-fuchsia-500/5 blur-3xl" />
            </div>

            <FloatingGears />

            <div className="relative text-center max-w-2xl w-full">
                {/* ─── آیکون اصلی ─── */}
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className="relative w-56 h-56 mx-auto mb-8"
                >
                    {/* حلقه‌های پالس */}
                    <motion.div
                        animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.05, 0.4] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-0 rounded-full bg-violet-500/20 dark:bg-violet-400/20"
                    />
                    <motion.div
                        animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.1, 0.3] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                        className="absolute inset-4 rounded-full bg-violet-500/30 dark:bg-violet-400/25"
                    />

                    {/* دایره اصلی */}
                    <div className="absolute inset-8 rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/40 ring-4 ring-white/20 dark:ring-white/10 overflow-hidden">
                        <motion.div
                            animate={{ rotate: [0, 15, -15, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        >
                            <Wrench className="w-20 h-20 text-white drop-shadow-lg" strokeWidth={1.5} />
                        </motion.div>
                    </div>

                    {/* آیکون‌های شناور */}
                    <motion.div
                        animate={{ y: [-8, 8, -8], rotate: [-10, 10, -10] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-2 -right-2 w-12 h-12 rounded-2xl bg-cyan-500/15 dark:bg-cyan-500/20 backdrop-blur-sm flex items-center justify-center shadow-lg"
                    >
                        <Sparkles className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                    </motion.div>
                    <motion.div
                        animate={{ y: [8, -8, 8], rotate: [10, -10, 10] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                        className="absolute -bottom-2 -left-2 w-12 h-12 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 backdrop-blur-sm flex items-center justify-center shadow-lg"
                    >
                        <Settings className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </motion.div>
                </motion.div>

                {/* ─── Badge ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400 mb-4"
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    در حال به‌روزرسانی
                </motion.div>

                {/* ─── عنوان ─── */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-2xl sm:text-4xl font-black mb-4 tracking-tight text-slate-900 dark:text-white"
                >
                    سپاس از همراهی شما ،{' '}
                    <span className="bg-linear-to-l from-violet-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
                        در حال آماده‌سازی تجربه‌ای بهتریم
                    </span>
                </motion.h1>

                {/* ─── توضیحات ─── */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-muted-foreground mb-8 leading-relaxed max-w-lg mx-auto"
                >
                    این صفحه در حال حاضر در دست تعمیر و به‌روزرسانیه. تیم فنی ما داره
                    روی بهتر شدن تجربه‌ات کار می‌کنه — به‌زودی برمی‌گردیم! 🚀
                </motion.p>

                {/* ─── نوار پیشرفت + تایمر ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mb-8 space-y-4"
                >
                    <ProgressBar />
                    <div className="flex flex-col md:flex-row items-center justify-center gap-3">
                        <div className='flex gap-3 items-center justify-center'>
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">تخمین زمان باقی‌مانده:</span>

                        </div>
                        <CountdownTimer minutes={Number(initialMinutes) || 1800} />
                    </div>
                </motion.div>

                {/* ─── استپ‌های کار ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10"
                >
                    {STEPS.map((step, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 + i * 0.1 }}
                            className="flex items-center gap-2.5 rounded-xl bg-card border border-border p-3 hover:border-violet-500/30 transition-colors"
                        >
                            <div
                                className={cn(
                                    'w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ring-1',
                                    STEP_COLOR[step.color as keyof typeof STEP_COLOR]
                                )}
                            >
                                <step.icon className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold text-right leading-tight">
                                {step.label}
                            </span>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ─── دکمه‌ها ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                    className="flex flex-col sm:flex-row gap-3 justify-center"
                >
                    <Link href="/" className="w-full sm:w-auto">
                        <Button
                            size="lg"
                            className="gap-2 w-full bg-linear-to-r from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 text-white shadow-lg shadow-violet-500/30 hover:shadow-violet-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            <Home className="w-4 h-4" />
                            بازگشت به خانه
                        </Button>
                    </Link>
                    <Link href="/products" className="w-full sm:w-auto">
                        <Button
                            variant="outline"
                            size="lg"
                            className="gap-2 w-full border-violet-500/30 hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 hover:border-violet-500/50 transition-all"
                        >
                            <Search className="w-4 h-4" />
                            مرور محصولات
                            <ArrowLeft className="w-3.5 h-3.5" />
                        </Button>
                    </Link>
                </motion.div>

                {/* ─── پاورقی ─── */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.1 }}
                    className="mt-10 pt-6 border-t border-border/50"
                >
                    <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                        با تشکر از صبوری شما
                    </p>
                </motion.div>
            </div>
        </div>
    );
}