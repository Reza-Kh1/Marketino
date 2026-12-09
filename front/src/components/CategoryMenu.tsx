'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  ChevronLeft, X, Grid3X3, Smartphone, Laptop, Headphones,
  Shirt, Home, Sparkles, Dumbbell, BookOpen, Monitor, Watch,
  Camera, Gamepad2, ChevronDown, Search,
} from 'lucide-react';
import { CategorysTypes } from '@/services/category.service';
import { useCategories } from '@/hooks/category.hook';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone, Laptop, Headphones, Shirt, Home, Sparkles,
  Dumbbell, BookOpen, Monitor, Watch, Camera, Gamepad2,
};

/* ─── توابع کمکی ─── */
const getName = (c: CategorysTypes) => c.name;
const getSlug = (c: CategorysTypes) => c.slug;
const hasChildren = (c: CategorysTypes) => !!(c.children && c.children.length > 0);

/* ═══════════════════════════════════════════════════════
   کامپوننت اصلی
   ═══════════════════════════════════════════════════════ */
export default function CategoryMenu({ className }: { className?: string }) {
  const { data: categoriesData } = useCategories();
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const desktopRef = useRef<HTMLDivElement>(null);

  /* آیتم فعال دسکتاپ */
  const [hoveredId, setHoveredId] = useState<string>('');
  const hovered = useMemo(
    () => categoriesData?.find((c) => c.id === hoveredId) || categoriesData?.[0] || null,
    [hoveredId, categoriesData]
  );

  /* آیتم فعال موبایل */
  const [activeId, setActiveId] = useState<string>('');
  const activeMain = useMemo(
    () => categoriesData?.find((c) => c.id === activeId) || categoriesData?.[0] || null,
    [activeId, categoriesData]
  );

  /* بستن دسکتاپ با کلیک بیرون */
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (desktopRef.current && !desktopRef.current.contains(e.target as Node)) {
        setDesktopOpen(false);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  /* قفل اسکرول در موبایل */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const openMobile = () => {
    setMobileOpen(true);
    if (categoriesData?.length) setActiveId(categoriesData[0].id);
  };

  return (
    <>
      {/* ═════════ دکمه دسکتاپ ═════════ */}
      <div className={cn('relative hidden lg:block', className)} ref={desktopRef}>
        <button
          onMouseEnter={() => setDesktopOpen(true)}
          onClick={() => setDesktopOpen(!desktopOpen)}
          className={cn(
            'flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
            desktopOpen
              ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400 shadow-sm'
              : 'text-foreground/80 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-500/10'
          )}
        >
          <Grid3X3 className="w-4 h-4" />
          <span>دسته‌بندی کالاها</span>
          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 transition-transform duration-200',
              desktopOpen && 'rotate-180'
            )}
          />
        </button>

        {/* ─── مگا منوی دسکتاپ ─── */}
        {desktopOpen && (
          <div
            onMouseLeave={() => setDesktopOpen(false)}
            className={cn(
              'absolute top-full right-0 mt-3 w-[min(94vw,920px)] z-50',
              'bg-card/95 backdrop-blur-2xl border border-border/80 rounded-2xl',
              'shadow-2xl shadow-black/15 overflow-hidden',
              'animate-in fade-in-0 zoom-in-95 duration-200'
            )}
          >
            {/* خط گرادیان بالا */}
            <div className="absolute top-0 inset-x-0 h-px bg-linear-to-l from-transparent via-violet-500/50 to-transparent" />

            <div className="flex h-[min(72vh,520px)]">
              {/* ─── سایدبار ─── */}
              <div className="w-64 border-l border-border/60 bg-muted/30 overflow-y-auto shrink-0 py-2">
                {categoriesData?.map((cat) => {
                  const Icon = (cat.icon && iconMap[cat.icon]) || Grid3X3;
                  const isActive = hovered?.id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onMouseEnter={() => setHoveredId(cat.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-[14px] text-right transition-all relative group',
                        isActive
                          ? 'bg-card text-violet-600 dark:text-violet-400 font-bold'
                          : 'text-foreground/85 hover:bg-card/60 hover:text-foreground'
                      )}
                    >
                      {isActive && (
                        <span className="absolute right-0 top-2 bottom-2 w-1 rounded-l-full bg-violet-500" />
                      )}
                      <span
                        className={cn(
                          'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all',
                          isActive
                            ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
                            : 'bg-muted/60 text-muted-foreground group-hover:bg-violet-500/10 group-hover:text-violet-500'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="flex-1 truncate">{getName(cat)}</span>
                      {hasChildren(cat) && (
                        <ChevronLeft
                          className={cn(
                            'w-3.5 h-3.5 shrink-0 transition-all',
                            isActive ? 'text-violet-500 -translate-x-0.5' : 'opacity-40'
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* ─── پنل محتوا ─── */}
              <div className="flex-1 overflow-y-auto bg-background/50 relative">
                {/* هاله‌های تزئینی */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-violet-500/5 blur-3xl" />
                  <div className="absolute bottom-0 right-1/4 w-48 h-48 rounded-full bg-cyan-500/5 blur-3xl" />
                </div>

                {hovered && (
                  <div className="relative p-6">
                    {/* هدر */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-border/50">
                      <div>
                        <h3 className="font-black text-lg text-foreground">
                          {getName(hovered)}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {hovered.children?.length || 0} زیردسته
                        </p>
                      </div>
                      <Link
                        href={`/products?category=${getSlug(hovered)}`}
                        onClick={() => setDesktopOpen(false)}
                        className="flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-violet-400 hover:gap-2 transition-all"
                      >
                        مشاهده همه
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* گرید زیردسته‌ها */}
                    {hasChildren(hovered) ? (
                      <div className="columns-3 gap-6 space-y-6">
                        {hovered.children!.map((child) => (
                          <div key={child.id} className="break-inside-avoid">
                            <Link
                              href={`/products?category=${getSlug(child)}`}
                              onClick={() => setDesktopOpen(false)}
                              className="font-bold text-[14px] text-foreground hover:text-violet-600 dark:hover:text-violet-400 transition-colors inline-flex items-center gap-1 mb-2 group"
                            >
                              <span className="w-1 h-3.5 rounded-full bg-violet-500/60 group-hover:bg-violet-500 transition-colors" />
                              {getName(child)}
                            </Link>
                            {hasChildren(child) && (
                              <ul className="space-y-1.5 pr-2 border-r border-border/40 mr-0.5">
                                {child.children!.map((grand) => (
                                  <li key={grand.id}>
                                    <Link
                                      href={`/products?category=${getSlug(grand)}`}
                                      onClick={() => setDesktopOpen(false)}
                                      className="block text-[13px] text-muted-foreground hover:text-violet-600 dark:hover:text-violet-400 transition-colors py-0.5 pr-3"
                                    >
                                      {getName(grand)}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Link
                        href={`/products?category=${getSlug(hovered)}`}
                        onClick={() => setDesktopOpen(false)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 text-sm font-bold hover:bg-violet-500/20 transition-all"
                      >
                        مشاهده محصولات این دسته
                        <ChevronLeft className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═════════ دکمه موبایل ═════════ */}
      <button
        onClick={openMobile}
        className={cn(
          'lg:hidden p-2 rounded-xl hover:bg-muted/80 transition-colors',
          className
        )}
        aria-label="دسته‌بندی‌ها"
      >
        <Grid3X3 className="w-5 h-5" />
      </button>

      {/* ═════════ Drawer موبایل ═════════ */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setMobileOpen(false)}
          />

          {/* پنل */}
          <div className="absolute inset-y-0 right-0 w-full max-w-lg bg-background shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* هدر */}
            <div className="flex items-center justify-between px-4 h-14 border-b border-border shrink-0 bg-card/80 backdrop-blur-md">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Grid3X3 className="w-4 h-4 text-violet-500" />
                دسته‌بندی کالاها
              </h2>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl hover:bg-muted transition-colors"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* بدنه */}
            <div className="flex flex-1 overflow-hidden">
              {/* سایدبار */}
              <div className="w-[86px] sm:w-24 border-l border-border bg-muted/30 overflow-y-auto shrink-0 py-2">
                {categoriesData?.map((cat) => {
                  const Icon = (cat.icon && iconMap[cat.icon]) || Grid3X3;
                  const isActive = activeMain?.id === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveId(cat.id)}
                      className={cn(
                        'w-full flex flex-col items-center gap-1.5 py-3 px-1 transition-all relative',
                        isActive
                          ? 'bg-background text-violet-600 dark:text-violet-400'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {isActive && (
                        <div className="absolute right-0 top-2 bottom-2 w-1 rounded-l-full bg-violet-500" />
                      )}
                      <div
                        className={cn(
                          'w-10 h-10 rounded-2xl flex items-center justify-center transition-all',
                          isActive
                            ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400 shadow-sm'
                            : 'bg-muted/50'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={cn(
                          'text-[10px] font-medium text-center leading-tight px-0.5 line-clamp-2',
                          isActive && 'font-bold'
                        )}
                      >
                        {getName(cat)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* محتوا */}
              <div className="flex-1 overflow-y-auto relative">
                <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-violet-500/5 via-transparent to-cyan-500/5" />
                <div className="pointer-events-none absolute top-0 left-0 w-48 h-48 rounded-full bg-violet-500/10 blur-3xl" />
                <div className="pointer-events-none absolute bottom-10 right-0 w-40 h-40 rounded-full bg-cyan-500/10 blur-3xl" />

                {activeMain && (
                  <div className="relative p-3 pb-12">
                    {/* هدر محتوا */}
                    <div className="flex items-center justify-between mb-4 px-1 pb-3 border-b border-border/40">
                      <h3 className="font-bold text-sm text-foreground">
                        {getName(activeMain)}
                      </h3>
                      <Link
                        href={`/products?category=${getSlug(activeMain)}`}
                        onClick={() => setMobileOpen(false)}
                        className="text-[11px] font-bold text-violet-600 dark:text-violet-400 hover:underline"
                      >
                        مشاهده همه
                      </Link>
                    </div>

                    {hasChildren(activeMain) ? (
                      <div className="space-y-1">
                        {activeMain.children!.map((child) => {
                          const isLeaf = !hasChildren(child);
                          if (isLeaf) {
                            return (
                              <Link
                                key={child.id}
                                href={`/products?category=${getSlug(child)}`}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-3 py-2 px-2 rounded-xl hover:bg-violet-500/5 transition-colors"
                              >
                                <CategoryAvatar category={child} size="md" />
                                <span className="font-medium text-sm text-foreground">
                                  {getName(child)}
                                </span>
                                <ChevronLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                              </Link>
                            );
                          }
                          return (
                            <AccordionItem
                              key={child.id}
                              category={child}
                              onClose={() => setMobileOpen(false)}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <Link
                        href={`/products?category=${getSlug(activeMain)}`}
                        onClick={() => setMobileOpen(false)}
                        className="flex flex-col items-center justify-center py-16 gap-3 text-violet-600 dark:text-violet-400"
                      >
                        <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center">
                          <Grid3X3 className="w-8 h-8" />
                        </div>
                        <span className="font-semibold text-sm">مشاهده محصولات این دسته</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   آواتار دسته
   ═══════════════════════════════════════════════════════ */
function CategoryAvatar({
  category,
  size = 'md',
}: {
  category: CategorysTypes;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeCls = {
    sm: 'w-10 h-10',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  }[size];

  return (
    <div
      className={cn(
        sizeCls,
        'rounded-full overflow-hidden bg-muted/40 border border-border/40 shrink-0'
      )}
    >
      {category.image ? (
        <img
          src={category.image}
          alt={getName(category)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-violet-500/15 to-blue-500/10">
          <span className="text-sm font-bold text-violet-600/70">
            {getName(category)[0]}
          </span>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   آکاردئون
   ═══════════════════════════════════════════════════════ */
function AccordionItem({
  category,
  onClose,
}: {
  category: CategorysTypes;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full flex items-center gap-3 py-2 px-2 rounded-xl transition-colors',
          open ? 'bg-violet-500/5' : 'hover:bg-violet-500/5'
        )}
      >
        <CategoryAvatar category={category} size="md" />
        <span className="flex-1 text-right font-medium text-sm text-foreground">
          {getName(category)}
        </span>
        <ChevronLeft
          className={cn(
            'w-4 h-4 text-muted-foreground transition-transform duration-300',
            open ? '-rotate-90' : ''
          )}
        />
      </button>

      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          open ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="pt-2 pb-3">
          <div className="grid grid-cols-3 gap-1.5">
            {category.children!.map((grand) => (
              <Link
                key={grand.id}
                href={`/products?category=${getSlug(grand)}`}
                onClick={onClose}
                className="flex flex-col items-center gap-1.5 group py-2 px-1 rounded-xl hover:bg-violet-500/5 transition-colors"
              >
                <CategoryAvatar category={grand} size="lg" />
                <span className="text-[11px] font-medium text-center text-foreground/90 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors line-clamp-2 leading-tight">
                  {getName(grand)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}