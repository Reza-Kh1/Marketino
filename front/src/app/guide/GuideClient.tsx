'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, ChevronDown } from 'lucide-react';
import DynamicIcon from '@/components/DynamicIcon';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { cn } from '@/lib/utils';

interface Step {
  icon?: string;
  title: string;
  desc: string;
}

interface Tip {
  title: string;
  desc: string;
}

export default function GuideClient({ steps, tips }: { steps: Step[]; tips: Tip[] }) {
  const [openTip, setOpenTip] = useState<number | null>(null);

  return (
    <div className="relative max-w-4xl mx-auto px-4 pb-24">
      {/* ─── Steps Timeline ─── */}
      <div className="relative space-y-5">
        {/* Vertical Line */}
        <div className="absolute right-7 top-0 bottom-0 w-px bg-linear-to-b from-emerald-500/40 via-green-500/20 to-transparent dark:from-emerald-400/30 hidden sm:block" />

        <MotionWrapper
          preset="slideUpBlur"
          triggerOnScroll
          staggerChildren={0.08}
          className="space-y-5"
        >
          {steps.map((step, i) => (
            <div
              key={i}
              className="group relative bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-5 sm:p-6 flex items-start gap-4 sm:gap-5 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300"
            >
              {/* Step Number */}
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-linear-to-br from-emerald-500 to-green-500 rounded-2xl blur-md opacity-30 group-hover:opacity-50 transition-opacity" />
                <div className="relative w-14 h-14 rounded-2xl bg-linear-to-br from-emerald-500/10 to-green-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <DynamicIcon
                    name={step.icon || 'ShoppingCart'}
                    className="w-7 h-7 text-emerald-600 dark:text-emerald-400"
                  />
                </div>
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-linear-to-br from-emerald-500 to-green-500 text-white text-[10px] font-black flex items-center justify-center shadow-md shadow-emerald-500/30 ring-2 ring-card">
                  {i + 1}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <h3 className="font-black text-base sm:text-lg mb-1.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </MotionWrapper>
      </div>

      {/* ─── Tips Section ─── */}
      {tips.length > 0 && (
        <div className="mt-16">
          <MotionWrapper preset="slideUpBlur" delay={0.2} className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Lightbulb className="w-3.5 h-3.5" />
              نکات طلایی
            </div>
            <h2 className="text-2xl sm:text-3xl font-black mt-4">قبل از خرید بخوانید</h2>
            <p className="text-sm text-muted-foreground mt-2">
              چند نکته ساده که تجربه خرید شما را بهتر می‌کند
            </p>
          </MotionWrapper>

          <MotionWrapper
            preset="slideUpBlur"
            triggerOnScroll
            staggerChildren={0.08}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {tips.map((tip, i) => {
              const isOpen = openTip === i;
              return (
                <motion.div
                  key={i}
                  layout="position"
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'group bg-card/80 backdrop-blur-sm border rounded-2xl overflow-hidden transition-colors duration-300',
                    isOpen
                      ? 'border-emerald-500/40 shadow-lg shadow-emerald-500/10 dark:shadow-emerald-500/5'
                      : 'border-border hover:border-emerald-500/30'
                  )}
                >
                  <button
                    onClick={() => setOpenTip(isOpen ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-right hover:bg-accent/50 transition-colors gap-4"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                        isOpen
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-muted text-muted-foreground group-hover:bg-emerald-500/10 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
                      )}>
                        <Lightbulb className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-sm pr-1 leading-relaxed">
                        {tip.title}
                      </span>
                    </div>
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-muted text-muted-foreground"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-2 text-sm text-muted-foreground leading-relaxed border-t border-border/60 mx-5">
                          {tip.desc}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </MotionWrapper>
        </div>
      )}

      {/* ─── CTA Final ─── */}
      <MotionWrapper preset="slideUpBlur" delay={0.3} className="mt-16">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-500 via-green-500 to-teal-600 p-8 sm:p-10 text-white shadow-xl shadow-emerald-500/20">
          <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
          <div className="relative text-center">
            <h3 className="text-xl sm:text-2xl font-black mb-3">
              آماده‌ی شروع خرید هستید؟
            </h3>
            <p className="text-sm text-white/80 mb-6 max-w-md mx-auto">
              هزاران محصول با ضمانت اصالت، ارسال سریع و قیمت رقابتی منتظر شماست.
            </p>
            <a
              href="/products"
              className="inline-flex items-center gap-2 rounded-2xl bg-white text-emerald-700 text-sm font-bold px-6 py-3 shadow-lg hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              شروع خرید
              <motion.span
                animate={{ x: [0, -4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                ←
              </motion.span>
            </a>
          </div>
        </div>
      </MotionWrapper>
    </div>
  );
}