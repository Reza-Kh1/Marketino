'use client';
import ImgTag from '@/components/ImgTag';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { ArrowLeft, Store, Sparkles, Shield, User as UserIcon } from 'lucide-react';
import Link from 'next/link';

export default function HeaderProfile() {
  const { user, isSeller } = useAuth();

  const roleLabel = user?.role === 'admin' || user?.role === 'superAdmin' ? 'مدیر' : user?.role === 'seller' ? 'فروشنده' : 'خریدار';
  const RoleIcon = user?.role === 'admin' || user?.role === 'superAdmin' ? Shield : user?.role === 'seller' ? Store : UserIcon;
  const roleColor = user?.role === 'admin' || user?.role === 'superAdmin' 
    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20' 
    : user?.role === 'seller' 
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' 
      : 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20';

  return (
    <MotionWrapper preset="slideUpBlur" className="relative overflow-hidden rounded-[2rem] bg-card border border-border/50 p-6 md:p-8 shadow-sm">
      {/* هاله‌های تزئینی */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 dark:bg-violet-500/15 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 dark:bg-cyan-500/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none" />

      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
        {/* آواتار */}
        <div className="relative shrink-0">
          <div className="w-28 h-28 rounded-full overflow-hidden bg-linear-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-black shadow-xl shadow-violet-500/30 border-4 border-background">
            {user?.avatar ? (
              <ImgTag src={user.avatar} figureClass="h-full" alt="avatar" classPlus="w-full h-full object-cover" />
            ) : (
              <span className="uppercase">{(user?.firstName || user?.username || 'U')[0]}</span>
            )}
          </div>
          {/* نشان آنلاین */}
          <div className="absolute bottom-1 right-1 w-7 h-7 bg-emerald-500 rounded-full border-4 border-card flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          </div>
        </div>

        {/* اطلاعات */}
        <div className="flex-1 text-center md:text-right mt-2 md:mt-0">
          <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap mb-2">
            <h1 className="text-2xl md:text-3xl font-black">
              {user?.firstName} {user?.lastName}
            </h1>
            <span className={cn('px-3 py-1 rounded-full text-xs font-bold ring-1 ring-inset inline-flex items-center gap-1', roleColor)}>
              <RoleIcon className="w-3 h-3" />
              {roleLabel}
            </span>
          </div>
          <p className="text-sm text-muted-foreground font-medium mb-4">
            @{user?.username} <span className="mx-1 opacity-40">|</span> {user?.email}
          </p>

          {isSeller && user?.store?.slug && (
            <Link 
              href={`/stores/${user.store.slug}`} 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold hover:bg-violet-500/20 transition-all group border border-violet-500/20"
            >
              <Store className="w-4 h-4" />
              فروشگاه من: {user.store.slug}
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          )}
        </div>
      </div>
    </MotionWrapper>
  );
}