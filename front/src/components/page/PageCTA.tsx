// سرور
import MotionWrapper from '@/components/motion/MotionWrapper';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Props {
  title: string;
  description: string;
  href: string;
  buttonText: string;
  color?: 'emerald' | 'blue' | 'violet' | 'rose' | 'amber';
}

const COLOR_MAP = {
  emerald: 'from-emerald-500 via-green-500 to-teal-600 shadow-emerald-500/20 text-emerald-700',
  blue: 'from-blue-500 via-indigo-500 to-blue-600 shadow-blue-500/20 text-blue-700',
  violet: 'from-violet-500 via-purple-500 to-fuchsia-600 shadow-violet-500/20 text-violet-700',
  rose: 'from-rose-500 via-red-500 to-orange-600 shadow-rose-500/20 text-rose-700',
  amber: 'from-amber-500 via-orange-500 to-amber-600 shadow-amber-500/20 text-amber-700',
};

export default function PageCTA({ title, description, href, buttonText, color = 'emerald' }: Props) {
  const c = COLOR_MAP[color];
  return (
    <MotionWrapper preset="slideUpBlur" delay={0.3}>
      <div className={`relative overflow-hidden rounded-3xl bg-linear-to-br ${c.split(' ').slice(0, 3).join(' ')} p-8 sm:p-10 text-white shadow-xl ${c.split(' ')[3]}`}>
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-16 -left-10 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
        <div className="relative text-center">
          <h3 className="text-xl sm:text-2xl font-black mb-3">{title}</h3>
          <p className="text-sm text-white/80 mb-6 max-w-md mx-auto">{description}</p>
          <Link
            href={href}
            className={`inline-flex items-center gap-2 rounded-2xl bg-white ${c.split(' ')[4]} text-sm font-bold px-6 py-3 shadow-lg hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all`}
          >
            {buttonText}
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </MotionWrapper>
  );
}