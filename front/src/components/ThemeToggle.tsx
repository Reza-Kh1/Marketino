'use client';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-10 h-10" />;

  const isDark = theme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label="تغییر تم"
      className={cn(
        'relative w-10 h-10 rounded-xl cursor-pointer flex items-center justify-center transition-all duration-300 group overflow-hidden',
        'bg-violet-500/5 dark:bg-violet-500/10',
        'hover:bg-violet-500/15 dark:hover:bg-violet-500/20',
        'hover:scale-105 active:scale-95',
        'border border-transparent hover:border-violet-500/20',
      )}
    >
      {/* هاله گرادیانی در hover */}
      <div className="absolute inset-0 bg-linear-to-br from-violet-500/10 via-transparent to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.div
            key="sun"
            initial={{ rotate: -90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <Sun className="w-4.5 h-4.5 text-amber-500 dark:text-amber-400" />
          </motion.div>
        ) : (
          <motion.div
            key="moon"
            initial={{ rotate: 90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -90, scale: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <Moon className="w-4.5 h-4.5 text-violet-950 dark:text-violet-400" />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}