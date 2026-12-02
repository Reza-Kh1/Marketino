'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ArrowLeft, RefreshCw, Sparkles, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import ProductCard from '@/components/product/ProductCard';
import PaginationBar from '@/components/admin/PaginationBar';
import { useFetchWishlistIds, useWishlist } from '@/hooks/wishList.hook';
import { useSearchParams } from 'next/navigation';

export default function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const pages = useSearchParams().get('page');
  const { data: wishListData, isLoading } = useWishlist(Number(pages || 1));
  const { refetch, isFetching } = useFetchWishlistIds();

  const total = wishListData?.pagination?.total || 0;
  const hasItems = (wishListData?.items?.length || 0) > 0;

  return (
    <div className="min-h-screen relative overflow-hidden bg-linear-to-b from-slate-50 via-white to-violet-50/30 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/20" dir="rtl">
      {/* ─── هاله‌های تزئینی ─── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* ─── Header ─── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-linear-to-br from-rose-500 to-pink-500 rounded-2xl blur-lg opacity-40" />
                <div className="relative w-12 h-12 rounded-2xl bg-linear-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
                  <Heart className="w-6 h-6 text-white fill-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                  علاقه‌مندی‌های من
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {total > 0
                    ? `${total.toLocaleString('fa-IR')} محصول در لیست علاقه‌مندی‌های شما`
                    : 'لیست علاقه‌مندی‌های شما'}
                </p>
              </div>
            </div>

            {isAuthenticated && hasItems && (
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card border border-border hover:border-violet-500/30 hover:bg-accent transition-all text-sm font-bold"
              >
                <RefreshCw className={cn('w-4 h-4', isFetching && 'animate-spin text-violet-500')} />
                بروزرسانی
              </button>
            )}
          </div>

          {/* ─── محتوا ─── */}
          {isLoading ? (
            /* ─── Loading Skeleton ─── */
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-card border border-border overflow-hidden">
                  <div className="aspect-4/3 bg-muted animate-pulse" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    <div className="h-6 bg-muted rounded animate-pulse w-1/3 mt-3" />
                  </div>
                </div>
              ))}
            </div>
          ) : hasItems ? (
            /* ─── Product Grid ─── */
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {wishListData?.items?.map((item, i) => (
                <motion.div
                  key={item.product?.id || i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                >
                  <ProductCard product={item.product} />
                </motion.div>
              ))}
            </div>
          ) : (
            /* ─── Empty State ─── */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-linear-to-br from-violet-500/10 via-rose-500/5 to-transparent rounded-[2.5rem] blur-2xl -z-10" />
              <div className="relative bg-card/80 backdrop-blur-sm border border-border rounded-3xl p-10 sm:p-16 text-center overflow-hidden">
                {/* هاله داخل */}
                <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-rose-400/10 dark:bg-rose-500/5 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-violet-400/10 dark:bg-violet-500/5 blur-3xl" />

                <div className="relative">
                  {/* آیکون با پالس */}
                  <div className="relative w-24 h-24 mx-auto mb-6">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.1, 0.3] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-full bg-rose-500/20"
                    />
                    <div className="relative w-24 h-24 rounded-full bg-linear-to-br from-rose-500/10 to-pink-500/10 border border-rose-500/20 flex items-center justify-center">
                      <Heart className="w-12 h-12 text-rose-500/50" />
                    </div>
                    <motion.div
                      animate={{ y: [-4, 4, -4], rotate: [-10, 10, -10] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-amber-500/15 flex items-center justify-center"
                    >
                      <Sparkles className="w-4 h-4 text-amber-500" />
                    </motion.div>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black mb-3">
                    هنوز چیزی{' '}
                    <span className="bg-linear-to-l from-rose-500 via-pink-500 to-violet-500 bg-clip-text text-transparent">
                      ذخیره نکردی!
                    </span>
                  </h2>
                  <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
                    محصولاتی که دوست داری رو با کلیک روی قلب کنارشون، اینجا ذخیره کن تا بعداً راحت پیداشون کنی.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      href="/products"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-bold px-6 py-3 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      مرور محصولات
                    </Link>
                    <Link
                      href="/"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card hover:bg-accent text-sm font-bold px-6 py-3 transition-colors"
                    >
                      صفحه اصلی
                      <ArrowLeft className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── Pagination ─── */}
          {hasItems && (
            <div className="mt-10">
              <PaginationBar pagination={wishListData?.pagination} />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}