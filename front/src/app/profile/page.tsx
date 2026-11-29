// page.tsx
'use client';
import { motion } from 'framer-motion';
import {
  User, ShoppingBag, Heart, Wallet, ClipboardList, Settings,
  LogOut, Store, Package, ArrowRight, BellRing, MapPinHouse,
  ShoppingCart, Headset, MessagesSquare, TrendingUp, Sparkles
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { useProfileUser } from '@/hooks/user.hook';
import LoadingPage from '@/components/LoadingPage';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MotionWrapper from '@/components/motion/MotionWrapper';
import HeaderProfile from './HeaderProfile';

export default function ProfilePage() {
  const { user, isAuthenticated, isSeller, logout } = useAuth();
  const router = useRouter();
  const { isFetching } = useProfileUser();

  if (isFetching) return <LoadingPage />;

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
          <User className="w-12 h-12 text-muted-foreground/50" />
        </div>
        <h1 className="text-2xl font-black mb-2">وارد نشده‌اید</h1>
        <p className="text-muted-foreground mb-8">برای مشاهده پروفایل، لطفاً وارد حساب خود شوید</p>
        <Link href="/login" className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
          ورود به حساب
        </Link>
      </div>
    );
  }

  const menuItems = [
    { href: '/profile/cart', icon: ShoppingCart, label: 'سبد خرید', desc: 'مشاهده سبد خرید شما', color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { href: '/profile/orders', icon: ShoppingBag, label: 'سفارشات من', desc: 'پیگیری و مشاهده سفارشات', color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { href: '/profile/wishlist', icon: Heart, label: 'علاقه‌مندی‌ها', desc: 'محصولات نشان‌شده', color: 'text-red-500', bg: 'bg-red-500/10' },
    { href: '/profile/addresses', icon: MapPinHouse, label: 'آدرس‌ها', desc: 'مدیریت آدرس‌های ثبت شده', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { href: '/profile/tickets', icon: Headset, label: 'پشتیبانی', desc: 'ارتباط با تیم پشتیبانی', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { href: '/profile/setting', icon: Settings, label: 'تنظیمات حساب', desc: 'ویرایش اطلاعات شخصی', color: 'text-slate-500', bg: 'bg-slate-500/10' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">

      {/* 1. Header Profile */}
      <HeaderProfile />

      {/* 2. Stats (اگر آمار داری اینجا قرار بده، فعلا با اعداد فرضی) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { label: 'سفارشات', value: '۱۲', icon: ClipboardList, color: 'from-blue-500 to-cyan-500' },
          { label: 'علاقه‌مندی‌ها', value: '۸', icon: Heart, color: 'from-rose-500 to-pink-500' },
          { label: 'امتیاز باشگاه', value: '۴۸۰', icon: Sparkles, color: 'from-amber-400 to-orange-500' },
          { label: 'اعلان‌ها', value: '۳ جدید', icon: BellRing, color: 'from-purple-500 to-indigo-500' },
        ].map((card, i) => (
          <div key={i} className="bg-card border border-border/50 rounded-2xl p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={cn('w-12 h-12 rounded-xl bg-linear-to-br flex items-center justify-center shrink-0 shadow-inner', card.color)}>
              <card.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-xl font-black">{card.value}</div>
              <div className="text-xs text-muted-foreground font-medium">{card.label}</div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* 3. Menu Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
      >
        {menuItems.map((item, i) => (
          <Link key={item.href} href={item.href}
            className="group relative bg-card border border-border/50 rounded-2xl p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-linear-to-bl from-primary/5 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300", item.bg)}>
              <item.icon className={cn("w-6 h-6", item.color)} />
            </div>
            <h3 className="font-bold mb-1 group-hover:text-primary transition-colors">{item.label}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
          </Link>
        ))}
      </motion.div>

      {/* 4. Seller Dashboard Widget */}
      {isSeller && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 shrink-0">
                <TrendingUp className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-black text-emerald-950 dark:text-emerald-50 mb-1">پنل مدیریت فروشگاه</h2>
                <p className="text-sm text-emerald-700/70 dark:text-emerald-300/70">مدیریت محصولات، سفارشات و آمار فروشگاه شما</p>
              </div>
            </div>
            <Link href="/seller" className="px-6 py-3 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-600 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 shrink-0">
              ورود به داشبورد
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      )}

      {/* 5. Logout Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="flex justify-center pt-4"
      >
        <button
          onClick={() => { logout(); router.replace('/'); }}
          className="flex items-center gap-2 px-8 py-3 rounded-full bg-red-500/10 text-red-600 font-bold text-sm hover:bg-red-500 hover:text-white transition-all duration-300"
        >
          <LogOut className="w-4 h-4" />
          خروج از حساب کاربری
        </button>
      </motion.div>

    </div>
  );
}