'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart, User, X, Package, Heart, Store, LogOut,
  LayoutDashboard, PlusCircle, ClipboardList, ChevronDown,
  Settings, Search, Sparkles, Home, Grid3X3,
  UserCircle, LogIn, Ticket,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { RefObject } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggle } from './ThemeToggle';
import CategoryMenu from './CategoryMenu';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/hooks/cart.hook';
import { cn } from '@/lib/utils';

/* ═══════════════════════════════════════════════════════
   Navbar اصلی
   ═══════════════════════════════════════════════════════ */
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
          {/* ═══════ Desktop Header ═══════ */}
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
                    className="w-full h-10 pr-10 pl-24 rounded-xl bg-accent/50 border-2 border focus:border-violet-500/50 focus:bg-background focus:ring-4 focus:ring-violet-500/5 outline-none text-sm transition-all placeholder:text-muted-foreground/60"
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

          {/* ═══════ Mobile Header ═══════ */}
          <div className="lg:hidden max-w-7xl mx-auto px-3 h-14">
            <div className="flex items-center gap-2 h-full">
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

              <div className="shrink-0">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="h-20 lg:hidden" aria-hidden />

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
   دکمه‌ی مرکزی خانه — متعادل و شیک
   ═══════════════════════════════════════════════════════ */
function CenterHomeButton({
  href,
  active,
  onTap,
}: {
  href: string;
  active: boolean;
  onTap: () => void;
}) {
  return (
    <Link
      href={href}
      aria-label="خانه"
      onClick={onTap}
      className="relative flex flex-col items-center justify-center gap-0.5 -mt-4 group"
    >
      <motion.span
        whileTap={{ scale: 0.92 }}
        className={cn(
          'relative flex items-center justify-center w-11 h-11 rounded-xl',
          'bg-linear-to-br from-violet-500 to-indigo-600',
          'shadow-lg shadow-violet-500/40',
          'ring-4 ring-background',
          'transition-all duration-300'
        )}
      >
        {/* بازتاب نور بالا */}
        <span className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/25 via-transparent to-transparent" />

        <Home
          className={cn(
            'w-5 h-5 text-white relative z-10 transition-transform duration-300',
            active && 'scale-110'
          )}
          strokeWidth={2.5}
          fill={active ? 'currentColor' : 'none'}
        />

        {/* پالس ملایم فقط وقتی فعال */}
        {active && (
          <motion.span
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-2xl bg-violet-500/30"
          />
        )}
      </motion.span>
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════
   آیتم Bottom Bar
   ═══════════════════════════════════════════════════════ */
function BottomNavItem({
  href,
  icon: Icon,
  label,
  badge,
  active,
  onClick,
  onTap,
  ripple,
}: {
  href?: string;
  icon: any;
  label: string;
  badge?: number;
  active: boolean;
  onClick?: () => void;
  onTap?: () => void;
  ripple?: boolean;
}) {
  const sharedClass =
    'relative flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 overflow-hidden min-w-[3rem]';

  const content = (
    <>
      {/* هاله‌ی فعال */}
      <AnimatePresence>
        {active && (
          <motion.span
            layoutId="bottom-nav-pill"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="absolute inset-0 rounded-xl bg-violet-500/10 dark:bg-violet-500/15 border border-violet-500/15"
          />
        )}
      </AnimatePresence>

      {/* Ripple */}
      <AnimatePresence>
        {ripple && (
          <motion.span
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full bg-violet-500/25 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <div className="relative">
        <Icon
          className={cn(
            'w-5 h-5 transition-all duration-300',
            active
              ? 'text-violet-600 dark:text-violet-400 scale-105'
              : 'text-muted-foreground'
          )}
          strokeWidth={active ? 2.5 : 2}
          fill={active ? 'currentColor' : 'none'}
          fillOpacity={active ? 0.15 : 0}
        />

        {badge !== undefined && badge > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-sm ring-2 ring-background"
          >
            {badge > 99 ? '99+' : badge}
          </motion.span>
        )}
      </div>

      <span
        className={cn(
          'text-[9px] font-bold whitespace-nowrap transition-all duration-300',
          active
            ? 'text-violet-600 dark:text-violet-400'
            : 'text-muted-foreground/80'
        )}
      >
        {label}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className={sharedClass} aria-label={label}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href!} onClick={onTap} className={sharedClass} aria-label={label}>
      {content}
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════
   Bottom Navigation Bar — «جزیره‌ی نور»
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
  userPopupRef: RefObject<HTMLDivElement | null>;
  user: any;
  isSeller: boolean;
  isAdmin: boolean;
  logout: () => void;
}) {
  const pathname = usePathname();
  const [activeRipple, setActiveRipple] = useState<string | null>(null);

  const handleTap = (key: string) => {
    setActiveRipple(key);
    setTimeout(() => setActiveRipple(null), 550);
  };

  /* تشخیص آیتم فعال */
  const isProfileActive = pathname.startsWith('/profile') || pathname.startsWith('/login');
  const isStoresActive = pathname === '/stores' || pathname.startsWith('/stores/');
  const isHomeActive = pathname === '/';
  const isCartActive = pathname.startsWith('/profile/cart');
  const isCategoriesActive = pathname === '/categories' || pathname.startsWith('/categories/');

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 pointer-events-none"
      dir="rtl"
      aria-label="ناوبری موبایل"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* محو نرم بالای نوار */}
      <div className="absolute -top-20 inset-x-0 h-20 bg-gradient-to-t from-background/80 via-background/30 to-transparent pointer-events-none" />

      {/* Island شناور */}
      <div className="relative px-3 pb-3 pointer-events-auto">
        <div className="max-w-md mx-auto relative">

          {/* هاله‌ی نوری بنفش زیر کارت (عمق معلق بودن) */}
          <div className="absolute inset-x-6 -bottom-2 h-8 bg-violet-500/25 dark:bg-violet-500/30 blur-2xl rounded-full pointer-events-none" />

          {/* کارت شیشه‌ای اصلی */}
          <div
            className={cn(
              'relative flex items-center justify-around px-1.5 h-[64px] rounded-2xl overflow-visible',
              'bg-card/75 dark:bg-card/60',
              'backdrop-blur-2xl backdrop-saturate-150',
              'border border-border/60 dark:border-white/10',
              'shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)]'
            )}
          >
            {/* خط درخشان بالای کارت */}
            <div className="absolute top-0 inset-x-8 h-px bg-linear-to-l from-transparent via-violet-500/60 to-transparent rounded-full" />

            {/* ═══ ۱) پروفایل / ورود ═══ */}
            <div className="relative" ref={userPopupRef}>
              <IslandItem
                icon={isAuthenticated ? UserCircle : LogIn}
                label={isAuthenticated ? 'پروفایل' : 'ورود'}
                active={isProfileActive}
                onClick={() => {
                  handleTap('profile');
                  setUserPopupOpen(!userPopupOpen);
                }}
                ripple={activeRipple === 'profile'}
                color="cyan"
              />

              <AnimatePresence>
                {userPopupOpen && (
                  <ProfilePopup
                    isAuthenticated={isAuthenticated}
                    user={user}
                    isSeller={isSeller}
                    isAdmin={isAdmin}
                    logout={logout}
                    onClose={() => setUserPopupOpen(false)}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* ═══ ۲) فروشگاه ═══ */}
            <IslandItem
              href="/stores"
              icon={Store}
              label="فروشگاه"
              active={isStoresActive}
              onTap={() => handleTap('stores')}
              ripple={activeRipple === 'stores'}
              color="amber"
            />

            {/* ═══ ۳) خانه (مرکزی — شناور) ═══ */}
            <CenterIslandButton
              href="/"
              active={isHomeActive}
              onTap={() => handleTap('home')}
            />

            {/* ═══ ۴) سبد خرید ═══ */}
            <IslandItem
              href="/profile/cart"
              icon={ShoppingCart}
              label="سبد خرید"
              badge={cartCount}
              active={isCartActive}
              onTap={() => handleTap('cart')}
              ripple={activeRipple === 'cart'}
              color="rose"
            />

            {/* ═══ ۵) دسته‌بندی ═══ */}
            <IslandItem
              href="/categories"
              icon={Grid3X3}
              label="دسته‌بندی"
              active={isCategoriesActive}
              onTap={() => handleTap('categories')}
              ripple={activeRipple === 'categories'}
              color="emerald"
            />
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════
   آیتم‌های Island — با هاله‌ی نوری از پشت شیشه
   ═══════════════════════════════════════════════════════ */
const ISLAND_COLORS = {
  cyan: {
    glow: 'bg-cyan-500/30',
    ring: 'border-cyan-500/30',
    dot: 'bg-cyan-500',
    text: 'text-cyan-600 dark:text-cyan-400',
  },
  amber: {
    glow: 'bg-amber-500/30',
    ring: 'border-amber-500/30',
    dot: 'bg-amber-500',
    text: 'text-amber-600 dark:text-amber-400',
  },
  rose: {
    glow: 'bg-rose-500/30',
    ring: 'border-rose-500/30',
    dot: 'bg-rose-500',
    text: 'text-rose-600 dark:text-rose-400',
  },
  emerald: {
    glow: 'bg-emerald-500/30',
    ring: 'border-emerald-500/30',
    dot: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
} as const;

function IslandItem({
  href,
  icon: Icon,
  label,
  badge,
  active,
  onClick,
  onTap,
  ripple,
  color = 'cyan',
}: {
  href?: string;
  icon: any;
  label: string;
  badge?: number;
  active: boolean;
  onClick?: () => void;
  onTap?: () => void;
  ripple?: boolean;
  color?: keyof typeof ISLAND_COLORS;
}) {
  const c = ISLAND_COLORS[color];

  const content = (
    <>
      {/* هاله‌ی نوری پشت شیشه (از پایین می‌زنه بیرون) */}
      <AnimatePresence>
        {active && (
          <motion.span
            initial={{ opacity: 0, scaleY: 0.5 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.5 }}
            transition={{ duration: 0.3 }}
            className={cn(
              'absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-6 rounded-full blur-xl',
              c.glow
            )}
          />
        )}
      </AnimatePresence>

      {/* خط نور بالای دکمه‌ی فعال */}
      <AnimatePresence>
        {active && (
          <motion.span
            layoutId="island-active-line"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className={cn(
              'absolute -top-[1px] left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full',
              c.dot,
              'shadow-[0_0_8px_currentColor]'
            )}
          />
        )}
      </AnimatePresence>

      {/* Ripple */}
      <AnimatePresence>
        {ripple && (
          <motion.span
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className={cn(
              'absolute inset-0 rounded-full pointer-events-none',
              c.glow
            )}
          />
        )}
      </AnimatePresence>

      {/* آیکون */}
      <div className="relative flex flex-col items-center justify-center gap-0.5">
        <div className="relative">
          <Icon
            className={cn(
              'w-5 h-5 transition-all duration-300',
              active ? cn(c.text, 'scale-110') : 'text-muted-foreground'
            )}
            strokeWidth={active ? 2.5 : 2}
            fill={active ? 'currentColor' : 'none'}
            fillOpacity={active ? 0.2 : 0}
          />

          {/* Badge */}
          {badge !== undefined && badge > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-sm ring-2 ring-card"
            >
              {badge > 99 ? '99+' : badge}
            </motion.span>
          )}
        </div>

        {/* برچسب */}
        <span
          className={cn(
            'text-[9px] font-bold whitespace-nowrap transition-all duration-300',
            active ? c.text : 'text-muted-foreground/75'
          )}
        >
          {label}
        </span>
      </div>
    </>
  );

  const cls = cn(
    'relative flex flex-col items-center justify-center px-2.5 py-2 rounded-xl transition-all duration-200 overflow-visible',
    'min-w-[3rem]'
  );

  if (onClick) {
    return (
      <button onClick={onClick} className={cls} aria-label={label}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href!} onClick={onTap} className={cls} aria-label={label}>
      {content}
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════
   دکمه‌ی مرکزی — «قلب جزیره»
   ═══════════════════════════════════════════════════════ */
function CenterIslandButton({
  href,
  active,
  onTap,
}: {
  href: string;
  active: boolean;
  onTap: () => void;
}) {
  return (
    <Link
      href={href}
      aria-label="خانه"
      onClick={onTap}
      className="relative flex items-center justify-center -my-5 mx-1 group"
    >
      {/* هاله‌ی پالس پشت دکمه */}
      <motion.span
        animate={
          active
            ? { scale: [1, 1.3, 1], opacity: [0.4, 0.15, 0.4] }
            : { scale: 1, opacity: 0.15 }
        }
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-2xl bg-violet-500 blur-xl"
      />

      {/* حلقه‌ی نور بالای دکمه (فقط فعال) */}
      <AnimatePresence>
        {active && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -inset-1 rounded-[18px] border border-violet-400/40 dark:border-violet-400/30"
          />
        )}
      </AnimatePresence>

      {/* دکمه اصلی */}
      <motion.span
        whileTap={{ scale: 0.9 }}
        className={cn(
          'relative flex items-center justify-center w-12 h-12 rounded-2xl',
          'bg-linear-to-br from-violet-500 via-purple-500 to-indigo-600',
          'shadow-lg shadow-violet-500/50',
          'ring-4 ring-background',
          'transition-all duration-300'
        )}
      >
        {/* درخشش بالا */}
        <span className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/35 via-white/5 to-transparent" />

        {/* حلقه‌ی داخلی (بازتاب شیشه) */}
        <span className="absolute inset-1 rounded-xl border border-white/15" />

        <Home
          className={cn(
            'w-5 h-5 text-white relative z-10 transition-transform duration-300 drop-shadow-md',
            active && 'scale-110'
          )}
          strokeWidth={2.5}
          fill={active ? 'currentColor' : 'none'}
          fillOpacity={active ? 0.25 : 0}
        />

        {/* نقطه‌ی زیر آیکون (فقط فعال) */}
        {active && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white shadow-[0_0_6px_white]"
          />
        )}
      </motion.span>

      {/* بازتاب نرم زیر دکمه روی کارت */}
      <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-10 h-2 rounded-full bg-violet-500/25 blur-md pointer-events-none" />
    </Link>
  );
}

/* ═══════════════════════════════════════════════════════
   Popup پروفایل — هماهنگ با جزیره
   ═══════════════════════════════════════════════════════ */
function ProfilePopup({
  isAuthenticated,
  user,
  isSeller,
  isAdmin,
  logout,
  onClose,
}: {
  isAuthenticated: boolean;
  user: any;
  isSeller: boolean;
  isAdmin: boolean;
  logout: () => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="absolute bottom-full mb-5 right-1/2 translate-x-1/2 w-64 bg-card/95 backdrop-blur-2xl border border-border/80 rounded-2xl shadow-2xl shadow-black/20 overflow-hidden z-50"
    >
      {/* هاله‌ی نوری بالای پاپ‌آپ */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-8 bg-cyan-500/20 blur-2xl rounded-full pointer-events-none" />

      {/* فلش پایین */}
      <span className="absolute -bottom-1.5 right-1/2 translate-x-1/2 w-3 h-3 bg-card border-r border-b border-border/80 rotate-45" />

      {isAuthenticated && user ? (
        <>
          <div className="p-3 border-b border-border/60 bg-linear-to-l from-cyan-500/10 via-transparent to-transparent">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-linear-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-cyan-500/30">
                  {(user.firstName || user.username || '?')[0].toUpperCase()}
                </div>
                <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-card" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm truncate">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-[11px] text-muted-foreground truncate">
                  {user.email}
                </div>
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
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400 text-sm transition-colors"
              >
                <it.icon className="w-4 h-4 text-muted-foreground" />
                {it.label}
              </Link>
            ))}
          </div>

          {(isSeller || isAdmin) && (
            <div className="p-1.5 border-t border-border/60 space-y-0.5">
              {isSeller && (
                <Link
                  href="/seller"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold transition-colors"
                >
                  <Store className="w-4 h-4" /> پنل فروشنده
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" /> پنل مدیریت
                </Link>
              )}
            </div>
          )}

          <div className="p-1.5 border-t border-border/60">
            <button
              onClick={() => { onClose(); logout(); }}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-medium transition-colors w-full"
            >
              <LogOut className="w-4 h-4" /> خروج
            </button>
          </div>
        </>
      ) : (
        <div className="p-4 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-linear-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-500/25 mb-3">
            <UserCircle className="w-6 h-6 text-white" />
          </div>
          <h4 className="font-bold text-sm mb-1">خوش آمدید</h4>
          <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
            برای دسترسی به سفارشات و پروفایل وارد شوید
          </p>
          <Link
            href="/login"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-linear-to-r from-violet-500 to-indigo-600 text-white text-sm font-bold shadow-md shadow-violet-500/25 active:scale-95 transition-all"
          >
            <LogIn className="w-4 h-4" /> ورود / ثبت‌نام
          </Link>
        </div>
      )}
    </motion.div>
  );
}