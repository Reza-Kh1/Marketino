'use client';

import {
  LayoutDashboard, Users, Store, Package, ClipboardList, Tag,
  ArrowRight, Shield, Star,
  Settings, Menu, X, Image, Grid3X3, MessageSquare,
  Bell,
  Ribbon,
  ShoppingCart,
  ImageUp,
  Headset,
  MailQuestion,
  ShieldAlert,
  ArrowUpNarrowWide,
  Paintbrush,
  GitCompare,
  Building2,
  Wallet,
  ArrowLeftRight,
  PackageSearch,
  SearchCheck,
  LayoutTemplate
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
const FULL_MENU = [
  { href: '/admin', label: 'داشبورد', icon: LayoutDashboard, permission: 'dashboard' },
  { href: '/admin/wallet', label: 'کیف پول', icon: Wallet, permission: null },
  { href: '/admin/finance', label: 'تراکنش ها', icon: ArrowLeftRight, permission: null },
  { href: '/admin/checkouts', label: 'سفارشات', icon: ClipboardList, permission: 'checkouts' },
  { href: '/admin/orders', label: 'سفارش فروشنده', icon: PackageSearch, permission: 'orders-store' },
  { href: '/admin/carts', label: 'سبد خرید', icon: ShoppingCart, permission: 'carts' },
  { href: '/admin/discounts', label: 'تخفیف‌ها', icon: Tag, permission: 'discounts' },
  { href: '/admin/products', label: 'محصولات', icon: Package, permission: 'products' },
  { href: '/admin/variant', label: 'تنوع محصول (Variant)', icon: GitCompare, permission: 'variant' },
  { href: '/admin/reviews', label: 'نظرات محصولات', icon: Star, permission: 'reviews-product' },
  { href: '/admin/store-reviews', label: 'نظرات فروشندگان', icon: ArrowUpNarrowWide, permission: 'reviews-store' },
  { href: '/admin/qna', label: 'پرسش و پاسخ', icon: MailQuestion, permission: 'qna' },
  { href: '/admin/users', label: 'کاربران', icon: Users, permission: 'users' },
  { href: '/admin/store', label: 'فروشندگان', icon: Store, permission: 'stores' },
  { href: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Grid3X3, permission: 'categories' },
  { href: '/admin/tickets', label: 'تیکت‌ها', icon: Headset, permission: 'tickets' },
  { href: '/admin/report', label: 'گزارش تخلف', icon: ShieldAlert, permission: 'reports' },
  { href: '/admin/media', label: 'رسانه ها', icon: ImageUp, permission: 'media' },
  { href: '/admin/colors', label: 'رنگ ها', icon: Paintbrush, permission: 'colors' },
  { href: '/admin/brand', label: 'برند', icon: Ribbon, permission: 'brand' },
  { href: '/admin/province', label: 'شهر و استان', icon: Building2, permission: 'city' },
  { href: '/admin/banners', label: 'بنرها', icon: Image, permission: 'banners' },
  { href: '/admin/seo', label: 'سئو صفحات', icon: SearchCheck, permission: 'seo' },
  { href: '/admin/pages', label: 'اطلاعات صفحات', icon: LayoutTemplate, permission: 'pages' },
  { href: '/admin/notifications', label: 'اعلان‌ها', icon: Bell, permission: 'notifications' },
  { href: '/admin/settings', label: 'تنظیمات', icon: Settings, permission: 'settings' },
];

export const dataPermissions = [
  { name: 'داشبورد', id: 'dashboard' },
  { name: 'تسویه حساب', id: 'checkouts' },
  { name: 'سفارشات فروشنده', id: 'orders-store' },
  { name: 'سبد خرید', id: 'carts' },
  { name: 'تخفیف ها', id: 'discounts' },
  { name: 'محصولات', id: 'products' },
  { name: 'وریانت', id: 'variant' },
  { name: 'نظرات محصولات', id: 'reviews-product' },
  { name: 'نظرات فروشنده', id: 'reviews-store' },
  { name: 'پرسش و پاسخ', id: 'qna' },
  { name: 'کاربران', id: 'users' },
  { name: 'فروشندگان', id: 'stores' },
  { name: 'دسته بندی', id: 'categories' },
  { name: 'تیکت', id: 'tickets' },
  { name: 'گزارشات', id: 'reports' },
  { name: 'رسانه', id: 'media' },
  { name: 'رنگ', id: 'colors' },
  { name: 'برند', id: 'brand' },
  { name: 'شهر و استان', id: 'city' },
  { name: 'بنر ها', id: 'banners' },
  { name: 'سئو صفحات', id: 'seo' },
  { name: 'اطلاعات صفحات', id: 'pages' },
  { name: 'اعلان ها', id: 'notifications' },
  { name: 'تنظیمات', id: 'settings' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, permissions, user, isAdmin } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredMenu = FULL_MENU.filter(item => {
    if (user?.role === 'superAdmin') return true
    if (item.permission === null) return false;
    return permissions.includes(item.permission);
  });

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>;
  }

  if (!isAuthenticated || !isAdmin) return null;

  const sidebar = (
    <nav className="flex flex-col gap-1">
      {filteredMenu.map(item => (
        <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-colors',
            pathname === item.href
              ? 'bg-primary text-primary-foreground'
              : 'hover:bg-accent text-muted-foreground',
          )}>
          <item.icon className="w-5 h-5" /> {item.label}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-background antialiased" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-red-500 to-rose-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black">پنل مدیریت</h1>
              <p className="text-sm text-muted-foreground">
                {isAdmin ? 'مدیر اصلی • دسترسی کامل' : 'دسترسی محدود'}
              </p>
            </div>
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl hover:bg-accent transition-colors">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile overlay */}
          {mobileOpen && (
            <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileOpen(false)}>
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
              <div className="absolute top-0 right-0 w-72 h-full bg-card border-l border-border p-6 pt-20 overflow-y-auto"
                onClick={e => e.stopPropagation()}>
                {sidebar}
                <Link href="/" className="flex items-center gap-2 mt-6 px-4 py-3 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ArrowRight className="w-4 h-4" /> بازگشت به سایت
                </Link>
              </div>
            </div>
          )}

          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            {sidebar}
            <Link href="/" className="flex items-center gap-2 mt-6 px-4 py-3 text-sm text-muted-foreground hover:text-primary transition-colors">
              <ArrowRight className="w-4 h-4" /> بازگشت به سایت
            </Link>
          </aside>

          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
