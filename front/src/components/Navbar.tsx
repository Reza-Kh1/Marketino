'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart, User, X, Package, Heart, Store, LogOut,
  LayoutDashboard, PlusCircle, ClipboardList, ChevronDown,
  Settings, Search, Sparkles, Home, Headphones, Grid3X3,
  UserCircle, LogIn, Ticket,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { useCart } from '@/hooks/cart.hook';
import CategoryMenu from './CategoryMenu';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [userPopupOpen, setUserPopupOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userPopupRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isSeller, isAdmin, logout } = useAuth();
  const { data: cartData } = useCart();

  /* بستن منوها با کلیک بیرون */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (userPopupRef.current && !userPopupRef.current.contains(e.target as Node)) {
        setUserPopupOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (q: string) => {
    if (q.trim()) {
      setIsSearching(true);
      router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      setSearchValue('');
      setTimeout(() => setIsSearching(false), 500);
    }
  };

  const navLinks = [
    { href: '/products', label: 'محصولات' },
    { href: '/stores', label: 'فروشگاه‌ها' },
    { href: '/products?tag=تخفیف', label: 'تخفیف‌ها', highlight: true },
  ];

  const cartCount = Number(cartData?.totalItems) || 0;

  return (
    <>
      <header className="sticky top-0 z-50" dir="rtl">
        <div className="absolute top-0 inset-x-0 h-px bg-linear-to-l from-transparent via-violet-500/40 to-transparent" />

        <div className="bg-background/80 backdrop-blur-xl border-b border-border/50">
          {/* ─── Desktop Header ─── */}
          <div className="hidden lg:block max-w-7xl mx-auto px-4 h-16">
            <div className="flex items-center gap-3 h-full">
              <Link href="/" className="shrink-0 group flex items-center gap-2">
                <div className="relative">
                  <div className="absolute inset-0 bg-linear-to-br from-violet-500 to-indigo-600 rounded-lg blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
                  <div className="relative w-9 h-9 rounded-lg bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                </div>
                <span className="text-2xl font-black bg-linear-to-l from-violet-600 via-indigo-600 to-purple-600 dark:from-violet-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent group-hover:scale-105 transition-transform">
                  بازارچه
                </span>
              </Link>

              <CategoryMenu />

              <nav className="flex items-center gap-0.5 mx-2">
                {navLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={cn(
                      'px-3 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap',
                      pathname === l.href
                        ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400 shadow-sm'
                        : l.highlight
                          ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/10'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    )}
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>

              <div className="flex flex-1 max-w-lg mx-auto">
                <form onSubmit={(e) => { e.preventDefault(); handleSearch(searchValue); }} className="relative w-full group">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-violet-500 transition-colors" />
                  <input
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder="جستجوی محصول، برند یا دسته‌بندی..."
                    className="w-full h-10 pr-10 pl-24 rounded-xl bg-accent/50 border-2 border-transparent focus:border-violet-500/50 focus:bg-background focus:ring-4 focus:ring-violet-500/5 outline-none text-sm transition-all placeholder:text-muted-foreground/60"
                  />
                  <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                    {searchValue && (
                      <button type="button" onClick={() => setSearchValue('')} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                        <X className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={!searchValue.trim() || isSearching}
                      className="px-3 py-1.5 rounded-lg bg-linear-to-r from-violet-500 to-indigo-600 text-white text-xs font-bold hover:shadow-lg hover:shadow-violet-500/25 disabled:opacity-40 transition-all"
                    >
                      {isSearching ? (
                        <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.2" />
                          <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                        </svg>
                      ) : 'جستجو'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="flex items-center gap-1 ms-auto">
                <ThemeToggle />

                {isAuthenticated && (
                  <Link href="/profile/wishlist" className="p-2 rounded-xl hover:bg-rose-500/10 transition-all relative group" aria-label="علاقه‌مندی‌ها">
                    <Heart className="w-5 h-5 text-muted-foreground group-hover:text-rose-500 transition-colors" />
                  </Link>
                )}

                {user && (
                  <Link href="/profile/cart" className="p-2 rounded-xl hover:bg-violet-500/10 transition-all relative group" aria-label="سبد خرید">
                    <ShoppingCart className="w-5 h-5 text-muted-foreground group-hover:text-violet-500 transition-colors" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-linear-to-br from-violet-500 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shadow-md shadow-violet-500/30 ring-2 ring-background">
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* User Menu Desktop */}
                {isAuthenticated && user ? (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className={cn(
                        'flex items-center gap-2 p-1 pr-2 rounded-xl transition-all',
                        userMenuOpen ? 'bg-violet-500/10' : 'hover:bg-accent'
                      )}
                    >
                      <div className="w-8 h-8 rounded-full bg-linear-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-violet-500/30 ring-2 ring-background">
                        {(user.firstName || user.username || '?')[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium truncate max-w-20">
                        {user.firstName || user.username}
                      </span>
                      <ChevronDown className={cn('w-3.5 h-3.5 text-muted-foreground transition-transform', userMenuOpen && 'rotate-180')} />
                    </button>

                    <AnimatePresence>
                      {userMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.96 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute top-full left-0 mt-2 w-64 bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-xl shadow-black/10 overflow-hidden z-50"
                        >
                          <div className="p-3 border-b border-border bg-linear-to-l from-violet-500/10 via-transparent to-transparent">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
                                {(user.firstName || user.username || '?')[0].toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-sm truncate">{user.firstName} {user.lastName}</div>
                                <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                              </div>
                            </div>
                          </div>

                          <div className="p-1.5">
                            {[
                              { href: '/profile', icon: User, label: 'پروفایل من' },
                              { href: '/profile/orders', icon: Package, label: 'سفارشات من' },
                              { href: '/profile/wishlist', icon: Heart, label: 'علاقه‌مندی‌ها' },
                            ].map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 text-sm transition-colors"
                              >
                                <item.icon className="w-4 h-4 text-muted-foreground" />
                                {item.label}
                              </Link>
                            ))}
                          </div>

                          {isSeller && (
                            <div className="p-1.5 border-t border-border">
                              <div className="px-3 py-1 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                                پنل فروشنده
                              </div>
                              {[
                                { href: '/seller', icon: Store, label: 'داشبورد', primary: true },
                                { href: '/seller/products', icon: PlusCircle, label: 'محصولات من' },
                                { href: '/seller/orders', icon: ClipboardList, label: 'سفارشات' },
                                { href: '/seller/settings', icon: Settings, label: 'تنظیمات' },
                              ].map((item) => (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={() => setUserMenuOpen(false)}
                                  className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 text-sm transition-colors',
                                    item.primary && 'text-violet-600 dark:text-violet-400 font-bold'
                                  )}
                                >
                                  <item.icon className="w-4 h-4 text-muted-foreground" />
                                  {item.label}
                                </Link>
                              ))}
                            </div>
                          )}

                          {isAdmin && (
                            <div className="p-1.5 border-t border-border">
                              <Link
                                href="/admin"
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold transition-colors"
                              >
                                <LayoutDashboard className="w-4 h-4" />
                                پنل مدیریت
                              </Link>
                            </div>
                          )}

                          <div className="p-1.5 border-t border-border">
                            <button
                              onClick={() => { setUserMenuOpen(false); logout(); }}
                              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm transition-colors w-full"
                            >
                              <LogOut className="w-4 h-4" />
                              خروج
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-violet-500 to-indigo-600 text-white text-sm font-bold hover:shadow-lg hover:shadow-violet-500/25 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    <User className="w-4 h-4" />
                    ورود / ثبت‌نام
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════
              Mobile Header — سرچ راست + ThemeToggle چپ
              ═══════════════════════════════════════════════════════ */}
          <div className="lg:hidden max-w-7xl mx-auto px-3 h-14">
            <div className="flex items-center gap-2 h-full">
              {/* Search — سمت راست */}
              <form
                onSubmit={(e) => { e.preventDefault(); handleSearch(searchValue); }}
                className="flex-1 relative group"
              >
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-violet-500 transition-colors" />
                <input
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="جستجو در بازارچه..."
                  className="w-full h-9 pr-9 pl-9 rounded-xl bg-accent/60 border border-border/50 focus:border-violet-500/50 focus:bg-background focus:ring-2 focus:ring-violet-500/10 outline-none text-sm transition-all placeholder:text-muted-foreground/60"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => setSearchValue('')}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-muted transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </form>

              {/* ThemeToggle — سمت چپ */}
              <div className="shrink-0">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer برای Bottom Bar */}
      <div className="h-20 lg:hidden" aria-hidden />

      {/* Bottom Navigation Bar */}
      <MobileBottomNav
        cartCount={cartCount}
        isAuthenticated={isAuthenticated}
        userPopupOpen={userPopupOpen}
        setUserPopupOpen={setUserPopupOpen}
        userPopupRef={userPopupRef}
        user={user}
        isSeller={isSeller}
        isAdmin={isAdmin}
        logout={logout}
      />
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   Bottom Navigation Bar — بازطراحی کامل
   چیدمان (از راست به چپ در RTL):
   [پروفایل/ورود] [فروشگاه‌ها] [خانه *وسط*] [سبد خرید] [دسته‌بندی]
   ═══════════════════════════════════════════════════════ */
function MobileBottomNav({
  cartCount,
  isAuthenticated,
  userPopupOpen,
  setUserPopupOpen,
  userPopupRef,
  user,
  isSeller,
  isAdmin,
  logout,
}: {
  cartCount: number;
  isAuthenticated: boolean;
  userPopupOpen: boolean;
  setUserPopupOpen: (v: boolean) => void;
  userPopupRef: React.RefObject<HTMLDivElement>;
  user: any;
  isSeller: boolean;
  isAdmin: boolean;
  logout: () => void;
}) {
  const pathname = usePathname();

  /* آیتم‌ها به ترتیب RTL (اول = راست) */
  const items = [
    {
      key: 'profile',
      type: 'popup' as const,
      icon: isAuthenticated ? UserCircle : LogIn,
      label: isAuthenticated ? 'پروفایل' : 'ورود',
    },
    {
      key: 'stores',
      type: 'link' as const,
      href: '/stores',
      icon: Store,
      label: 'فروشگاه',
    },
    {
      key: 'home',
      type: 'link' as const,
      href: '/',
      icon: Home,
      label: 'خانه',
      isCenter: true,
    },
    {
      key: 'cart',
      type: 'link' as const,
      href: '/profile/cart',
      icon: ShoppingCart,
      label: 'سبد خرید',
      badge: cartCount,
    },
    {
      key: 'categories',
      type: 'link' as const,
      href: '/categories',
      icon: Grid3X3,
      label: 'دسته‌بندی',
    },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50"
      dir="rtl"
      aria-label="ناوبری اصلی موبایل"
    >
      {/* گرادیانت محو بالای نوار */}
      <div className="absolute -top-8 inset-x-0 h-8 bg-gradient-to-t from-background via-background/60 to-transparent pointer-events-none" />

      <div className="relative bg-background/90 backdrop-blur-2xl border-t border-border/60 shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.15)] dark:shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.5)]">
        {/* خط گرادیانی بالای نوار */}
        <div className="absolute top-0 inset-x-0 h-px bg-linear-to-l from-transparent via-violet-500/30 to-transparent" />

        <div className="max-w-md mx-auto px-3 h-[68px] flex items-end justify-between relative">
          {items.map((item) => {
            /* ─── پروفایل با Popup ─── */
            if (item.type === 'popup') {
              return (
                <div key={item.key} className="relative flex-1 flex justify-center" ref={userPopupRef}>
                  <BottomItem
                    icon={item.icon}
                    label={item.label}
                    active={pathname.startsWith('/profile') || pathname.startsWith('/login')}
                    onClick={() => setUserPopupOpen(!userPopupOpen)}
                  />

                  {/* Popup حساب کاربری */}
                  <AnimatePresence>
                    {userPopupOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute bottom-full mb-4 right-1/2 translate-x-1/2 w-64 bg-card/98 backdrop-blur-2xl border border-border rounded-2xl shadow-2xl shadow-black/25 overflow-hidden z-50"
                      >
                        {/* فلش پایین */}
                        <span className="absolute -bottom-2 right-1/2 translate-x-1/2 w-4 h-4 bg-card/98 border-r border-b border-border rotate-45" />

                        {isAuthenticated && user ? (
                          <>
                            <div className="p-3 border-b border-border bg-linear-to-l from-violet-500/10 via-transparent to-transparent">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-full bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                  {(user.firstName || user.username || '?')[0].toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-bold text-sm truncate">{user.firstName} {user.lastName}</div>
                                  <div className="text-[11px] text-muted-foreground truncate">{user.email}</div>
                                </div>
                              </div>
                            </div>

                            <div className="p-1.5">
                              {[
                                { href: '/profile', icon: User, label: 'پروفایل من' },
                                { href: '/profile/orders', icon: Package, label: 'سفارشات' },
                                { href: '/tickets', icon: Ticket, label: 'پشتیبانی' },
                              ].map((it) => (
                                <Link
                                  key={it.href}
                                  href={it.href}
                                  onClick={() => setUserPopupOpen(false)}
                                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 text-sm transition-colors"
                                >
                                  <it.icon className="w-4 h-4 text-muted-foreground" />
                                  {it.label}
                                </Link>
                              ))}
                            </div>

                            {isSeller && (
                              <div className="p-1.5 border-t border-border">
                                <Link
                                  href="/seller"
                                  onClick={() => setUserPopupOpen(false)}
                                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold transition-colors"
                                >
                                  <Store className="w-4 h-4" /> پنل فروشنده
                                </Link>
                              </div>
                            )}

                            {isAdmin && (
                              <div className="p-1.5 border-t border-border">
                                <Link
                                  href="/admin"
                                  onClick={() => setUserPopupOpen(false)}
                                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold transition-colors"
                                >
                                  <LayoutDashboard className="w-4 h-4" /> پنل مدیریت
                                </Link>
                              </div>
                            )}

                            <div className="p-1.5 border-t border-border">
                              <button
                                onClick={() => { setUserPopupOpen(false); logout(); }}
                                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm transition-colors w-full"
                              >
                                <LogOut className="w-4 h-4" /> خروج
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="p-3 space-y-2">
                            <p className="text-xs text-muted-foreground text-center pb-1">
                              برای دسترسی به سفارشات و پروفایل وارد شوید
                            </p>
                            <Link
                              href="/login"
                              onClick={() => setUserPopupOpen(false)}
                              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-linear-to-r from-violet-500 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-500/25 active:scale-95 transition-all"
                            >
                              <LogIn className="w-4 h-4" /> ورود / ثبت‌نام
                            </Link>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            /* ─── خانه (وسط، برجسته) ─── */
            if (item.isCenter) {
              const isActive = pathname === item.href;
              return (
                <div key={item.key} className="flex-1 flex justify-center">
                  <Link
                    href={item.href!}
                    aria-label={item.label}
                    className="relative -mt-4 flex flex-col items-center justify-center group"
                  >
                    {/* حلقه پس‌زمینه */}
                    <span className="absolute inset-0 rounded-2xl bg-violet-500/20 blur-xl scale-110 opacity-60 group-hover:opacity-100 transition-opacity" />

                    {/* دکمه اصلی */}
                    <span
                      className={cn(
                        'relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-xl active:scale-95',
                        isActive
                          ? 'bg-linear-to-br from-violet-500 via-purple-500 to-indigo-600 shadow-violet-500/50 ring-4 ring-violet-500/20'
                          : 'bg-linear-to-br from-violet-500/90 to-indigo-600/90 shadow-violet-500/30 group-hover:shadow-violet-500/50'
                      )}
                    >
                      {/* پالس */}
                      {isActive && (
                        <span className="absolute inset-0 rounded-2xl bg-violet-500/40 animate-ping opacity-40" />
                      )}
                      <Home className="w-6 h-6 text-white relative z-10" />
                    </span>

                    {/* نشانگر فعال */}
                    {isActive && (
                      <span className="mt-0.5 w-1 h-1 rounded-full bg-violet-500 animate-pulse" />
                    )}
                  </Link>
                </div>
              );
            }

            /* ─── آیتم‌های معمولی ─── */
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <div key={item.key} className="flex-1 flex justify-center">
                <BottomItem
                  icon={item.icon!}
                  label={item.label}
                  active={isActive}
                  href={item.href}
                  badge={item.badge}
                />
              </div>
            );
          })}
        </div>

        {/* Safe area برای iPhone */}
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>
    </nav>
  );
}

/* ─── آیتم پایه Bottom Bar ─── */
function BottomItem({
  icon: Icon,
  label,
  active,
  href,
  onClick,
  badge,
}: {
  icon: any;
  label: string;
  active: boolean;
  href?: string;
  onClick?: () => void;
  badge?: number;
}) {
  const content = (
    <>
      {/* هاله پس‌زمینه فعال */}
      <AnimatePresence>
        {active && (
          <motion.span
            layoutId="bottom-nav-active"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute inset-0 rounded-xl bg-violet-500/10 dark:bg-violet-500/15"
          />
        )}
      </AnimatePresence>

      <div className="relative flex flex-col items-center justify-center gap-0.5">
        <div className="relative">
          <Icon
            className={cn(
              'w-5 h-5 transition-all duration-300',
              active
                ? 'text-violet-600 dark:text-violet-400 scale-110'
                : 'text-muted-foreground group-hover/item:text-foreground group-hover/item:scale-105'
            )}
          />
          {badge !== undefined && badge > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-linear-to-br from-rose-500 to-pink-600 text-white text-[9px] font-bold flex items-center justify-center shadow-md ring-2 ring-background">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </div>
        <span
          className={cn(
            'text-[9px] font-bold whitespace-nowrap transition-colors duration-300',
            active ? 'text-violet-600 dark:text-violet-400' : 'text-muted-foreground'
          )}
        >
          {label}
        </span>
      </div>
    </>
  );

  const sharedClass = cn(
    'group/item relative flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-colors',
    'active:scale-95'
  );

  if (onClick) {
    return (
      <button onClick={onClick} className={sharedClass} aria-label={label}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href!} className={sharedClass} aria-label={label}>
      {content}
    </Link>
  );
}