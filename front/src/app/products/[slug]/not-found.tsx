'use client';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft, PackageSearch, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center px-4" dir="rtl">
      {/* ─── پس‌زمینه گرادیانی ─── */}
      <div className="absolute inset-0 bg-linear-to-br from-violet-500/5 via-transparent to-cyan-500/5 dark:from-violet-500/10 dark:via-transparent dark:to-cyan-500/8" />

      {/* ─── هاله‌های تزئینی ─── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-400/10 dark:bg-violet-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-cyan-400/10 dark:bg-cyan-500/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-fuchsia-400/5 dark:bg-fuchsia-500/5 blur-3xl" />
      </div>

      <div className="relative text-center max-w-md">
        {/* ─── آیکون ۴۰۴ ─── */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="relative w-56 h-56 mx-auto mb-8"
        >
          {/* حلقه‌های پالس */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.1, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full bg-violet-500/20 dark:bg-violet-400/20"
          />
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            className="absolute inset-4 rounded-full bg-violet-500/30 dark:bg-violet-400/25"
          />

          {/* دایره اصلی با آیکون */}
          <div className="absolute inset-8 rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-500/40 ring-4 ring-white/20 dark:ring-white/10">
            <motion.span
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className="text-7xl font-black text-white drop-shadow-lg"
            >
              404
              
            </motion.span>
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
            <PackageSearch className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </motion.div>
        </motion.div>

        {/* ─── Badge ─── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-700 dark:text-violet-400 mb-4"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
          خطای 404
        </motion.div>

        {/* ─── عنوان ─── */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-4xl font-black mb-4 tracking-tight text-slate-900 dark:text-white"
        >
          صفحه‌ای که دنبالش بودی،{' '}
          <span className="bg-linear-to-l from-violet-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            گم شد!
          </span>
        </motion.h1>

        {/* ─── توضیحات ─── */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-muted-foreground mb-8 leading-relaxed"
        >
          متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا به آدرس دیگری منتقل شده است. نگران نباشید، می‌توانید از اینجا ادامه دهید.
        </motion.p>

        {/* ─── دکمه‌ها ─── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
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

        {/* ─── راهنمای کوچک ─── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-10 pt-6 border-t border-border/50"
        >
          <p className="text-xs text-muted-foreground">
            یا می‌توانید از{' '}
            <Link href="/search" className="text-violet-600 dark:text-violet-400 hover:underline font-bold">
              جستجوی پیشرفته
            </Link>{' '}
            استفاده کنید
          </p>
        </motion.div>
      </div>
    </div>
  );
}