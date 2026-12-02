// سرور - بدون use client
import DynamicIcon from '@/components/DynamicIcon';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { Sparkles, LucideIcon } from 'lucide-react';

interface Props {
  icon: string;            // نام آیکون (مثلاً 'ShoppingCart')
  title: string;           // عنوان اصلی
  titleAccent?: string;    // بخش رنگی عنوان
  description?: string;
  badgeText?: string;
  color?: 'amber' | 'emerald' | 'blue' | 'violet' | 'rose' | 'cyan';
}

const COLOR_MAP = {
  amber: {
    grad: 'from-amber-400 via-orange-500 to-amber-600',
    shadow: 'shadow-amber-500/30',
    text: 'from-amber-500 via-orange-500 to-amber-600',
    badge: 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
  emerald: {
    grad: 'from-emerald-400 via-green-500 to-teal-600',
    shadow: 'shadow-emerald-500/30',
    text: 'from-emerald-500 via-green-500 to-teal-600',
    badge: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  blue: {
    grad: 'from-blue-400 via-indigo-500 to-blue-600',
    shadow: 'shadow-blue-500/30',
    text: 'from-blue-500 via-indigo-500 to-blue-600',
    badge: 'border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400',
  },
  violet: {
    grad: 'from-violet-400 via-purple-500 to-fuchsia-600',
    shadow: 'shadow-violet-500/30',
    text: 'from-violet-500 via-purple-500 to-fuchsia-600',
    badge: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-400',
  },
  rose: {
    grad: 'from-rose-400 via-red-500 to-orange-600',
    shadow: 'shadow-rose-500/30',
    text: 'from-rose-500 via-red-500 to-orange-600',
    badge: 'border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400',
  },
  cyan: {
    grad: 'from-cyan-400 via-blue-500 to-teal-600',
    shadow: 'shadow-cyan-500/30',
    text: 'from-cyan-500 via-blue-500 to-teal-600',
    badge: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:text-cyan-400',
  },
};

export default function PageHero({ icon, title, titleAccent, description, badgeText, color = 'amber' }: Props) {
  const c = COLOR_MAP[color];

  return (
    <section className="relative py-20 sm:py-24">
      <div className="relative max-w-3xl mx-auto px-4 text-center">
        <MotionWrapper preset="slideUpBlur" duration={0.6}>
          {/* Icon */}
          <div className="relative inline-block mb-8">
            <div className={`absolute inset-0 bg-linear-to-br ${c.grad} rounded-3xl blur-2xl opacity-40 dark:opacity-30`} />
            <div className={`relative w-24 h-24 rounded-3xl bg-linear-to-br ${c.grad} flex items-center justify-center shadow-2xl ${c.shadow} ring-4 ring-white/50 dark:ring-white/10`}>
              <DynamicIcon name={icon} className="w-12 h-12 text-white" />
            </div>
          </div>

          {/* Badge */}
          {badgeText && (
            <div className={`inline-flex items-center gap-1.5 rounded-full border ${c.badge} px-3 py-1 text-xs font-bold mb-4`}>
              <Sparkles className="w-3.5 h-3.5" />
              {badgeText}
            </div>
          )}

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-5 tracking-tight text-slate-900 dark:text-white">
            {title}{' '}
            {titleAccent && (
              <span className={`bg-linear-to-l ${c.text} bg-clip-text text-transparent`}>
                {titleAccent}
              </span>
            )}
          </h1>

          {/* Description */}
          {description && (
            <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              {description}
            </p>
          )}
        </MotionWrapper>
      </div>
    </section>
  );
}