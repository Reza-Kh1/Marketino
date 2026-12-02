'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart, User, Menu, X, Package, Heart, Store, LogOut,
  LayoutDashboard, PlusCircle, ClipboardList, ChevronDown,
  Settings, Search, Sparkles,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { useCart } from '@/hooks/cart.hook';
import CategoryMenu from './CategoryMenu';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isSeller, isAdmin, logout } = useAuth();
  const { data: cartData } = useCart();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // بستن منو موبایل با تغییر مسیر
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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

  return (
    <header className="sticky top-0 z-50" dir="rtl">
      {/* ─── نوار بالا با گرادیانت رنگی ─── */}
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-l from-transparent via-violet-500/40 to-transparent" />

      <div className="bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center gap-2 sm:gap-3">
          {/* ─── Logo ─── */}
          <Link href="/" className="shrink-0 group flex items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 bg-linear-to-br from-violet-500 to-indigo-600 rounded-lg blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
              <div className="relative w-9 h-9 rounded-lg bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>
            <span className="text-lg sm:text-2xl font-black bg-linear-to-l from-violet-600 via-indigo-600 to-purple-600 dark:from-violet-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent group-hover:scale-105 transition-transform">
              بازارچه
            </span>
          </Link>

          <CategoryMenu />

          {/* ─── Desktop Nav ─── */}
          <nav className="hidden lg:flex items-center gap-0.5 mx-2">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap',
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

          {/* ─── Search (Desktop) ─── */}
          <div className="hidden md:flex flex-1 max-w-lg mx-auto">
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

          {/* ─── Actions ─── */}
          <div className="flex items-center gap-0.5 sm:gap-1 ms-auto">
            <ThemeToggle />

            {isAuthenticated && (
              <Link
                href="/profile/wishlist"
                className="p-2 rounded-xl hover:bg-rose-500/10 transition-all hidden sm:flex relative group"
                aria-label="علاقه‌مندی‌ها"
              >
                <Heart className="w-5 h-5 text-muted-foreground group-hover:text-rose-500 transition-colors" />
              </Link>
            )}

            {user && (
              <Link
                href="/profile/cart"
                className="p-2 rounded-xl hover:bg-violet-500/10 transition-all relative group"
                aria-label="سبد خرید"
              >
                <ShoppingCart className="w-5 h-5 text-muted-foreground group-hover:text-violet-500 transition-colors" />
                {Number(cartData?.totalItems) > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-linear-to-br from-violet-500 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shadow-md shadow-violet-500/30 ring-2 ring-background">
                    {Number(cartData?.totalItems) > 99 ? '99+' : Number(cartData?.totalItems)}
                  </span>
                )}
              </Link>
            )}

            {/* ─── User Menu ─── */}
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
                  <span className="hidden sm:block text-sm font-medium truncate max-w-20">
                    {user.firstName || user.username}
                  </span>
                  <ChevronDown className={cn('w-3.5 h-3.5 text-muted-foreground transition-transform hidden sm:block', userMenuOpen && 'rotate-180')} />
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
                      {/* هدر کاربر */}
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

                      {/* لینک‌های اصلی */}
                      <div className="p-1.5">
                        {[
                          { href: '/profile', icon: User, label: 'پروفایل من' },
                          { href: '/profile/orders', icon: Package, label: 'سفارشات من' },
                          { href: '/profile/wishlist', icon: Heart, label: 'علاقه‌مندی‌ها', mobile: true },
                        ].map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setUserMenuOpen(false)}
                            className={cn(
                              'flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 text-sm transition-colors',
                              item.mobile && 'sm:hidden'
                            )}
                          >
                            <item.icon className="w-4 h-4 text-muted-foreground" />
                            {item.label}
                          </Link>
                        ))}
                      </div>

                      {/* پنل فروشنده */}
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

                      {/* پنل مدیریت */}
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

                      {/* خروج */}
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
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-linear-to-r from-violet-500 to-indigo-600 text-white text-sm font-bold hover:shadow-lg hover:shadow-violet-500/25 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">ورود / ثبت‌نام</span>
              </Link>
            )}

            {/* دکمه منوی موبایل */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-accent transition-colors"
              aria-label="منو"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ─── Mobile Menu ─── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden bg-background/95 backdrop-blur-xl border-t border-border/50 overflow-hidden"
          >
            <div className="p-4 space-y-3">
              {/* Search */}
              <form onSubmit={(e) => { e.preventDefault(); handleSearch(searchValue); }} className="relative w-full group">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="جستجوی محصول..."
                  className="w-full h-11 pr-10 pl-24 rounded-xl bg-accent/50 border-2 border-transparent focus:border-violet-500/50 focus:bg-background focus:ring-4 focus:ring-violet-500/5 outline-none text-sm transition-all"
                />
                <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                  {searchValue && (
                    <button type="button" onClick={() => setSearchValue('')} className="p-1.5 rounded-lg hover:bg-muted">
                      <X className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!searchValue.trim() || isSearching}
                    className="px-3 py-1.5 rounded-lg bg-linear-to-r from-violet-500 to-indigo-600 text-white text-xs font-bold disabled:opacity-40 transition-all"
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

              {/* Nav Links */}
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'block px-4 py-3 rounded-xl font-medium transition-colors',
                    pathname === l.href
                      ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
                      : 'hover:bg-accent'
                  )}
                >
                  {l.label}
                </Link>
              ))}

              <hr className="border-border/50" />

              {isAuthenticated && (
                <>
                  <Link href="/profile/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-accent transition-colors">
                    <Package className="w-5 h-5 text-muted-foreground" /> سفارشات من
                  </Link>
                  <Link href="/profile/wishlist" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-accent transition-colors">
                    <Heart className="w-5 h-5 text-muted-foreground" /> علاقه‌مندی‌ها
                  </Link>
                </>
              )}

              {isSeller && (
                <Link href="/seller" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 font-bold transition-colors">
                  <Store className="w-5 h-5" /> پنل فروشنده
                </Link>
              )}

              {isAdmin && (
                <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 font-bold transition-colors">
                  <LayoutDashboard className="w-5 h-5" /> پنل مدیریت
                </Link>
              )}

              {isAuthenticated && (
                <button
                  onClick={() => { setMenuOpen(false); logout(); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 transition-colors w-full"
                >
                  <LogOut className="w-5 h-5" /> خروج
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}