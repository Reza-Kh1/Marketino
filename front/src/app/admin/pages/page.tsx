'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import {
  HelpCircle, Users, RotateCcw, ShieldCheck, ScrollText,
  Edit3, CheckCircle2, AlertCircle, Clock,
} from 'lucide-react';
import { format } from 'date-fns-jalali';
import CustomButton from '@/components/CustomButton';
import { useAdminGroupSetting } from '@/hooks/setting.hook';
import { cn } from '@/lib/utils';

const PAGES = [
  { key: 'page.contact', label: 'تماس با ما', icon: HelpCircle, path: '/admin/pages/contact', accent: 'cyan' },
  { key: 'page.about', label: 'درباره ما', icon: Users, path: '/admin/pages/about', accent: 'violet' },
  { key: 'page.returns', label: 'رویه بازگشت کالا', icon: RotateCcw, path: '/admin/pages/returns', accent: 'amber' },
  { key: 'page.guide', label: 'راهنمای خرید', icon: ShieldCheck, path: '/admin/pages/guide', accent: 'emerald' },
  { key: 'page.terms', label: 'قوانین و مقررات', icon: ScrollText, path: '/admin/pages/terms', accent: 'rose' },
  { key: 'page.faq', label: 'سوالات متداول', icon: HelpCircle, path: '/admin/pages/faq', accent: 'indigo' },
];

// رنگ‌های accent برای تم روشن و تاریک
const ACCENT_STYLES: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
  cyan: {
    bg: 'bg-cyan-50 dark:bg-cyan-500/10',
    text: 'text-cyan-600 dark:text-cyan-400',
    border: 'group-hover:border-cyan-500/30 dark:group-hover:border-cyan-400/30',
    gradient: 'from-cyan-500/5 to-blue-500/5 dark:from-cyan-500/10 dark:to-blue-500/5',
  },
  violet: {
    bg: 'bg-violet-50 dark:bg-violet-500/10',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'group-hover:border-violet-500/30 dark:group-hover:border-violet-400/30',
    gradient: 'from-violet-500/5 to-indigo-500/5 dark:from-violet-500/10 dark:to-indigo-500/5',
  },
  amber: {
    bg: 'bg-amber-50 dark:bg-amber-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'group-hover:border-amber-500/30 dark:group-hover:border-amber-400/30',
    gradient: 'from-amber-500/5 to-orange-500/5 dark:from-amber-500/10 dark:to-orange-500/5',
  },
  emerald: {
    bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'group-hover:border-emerald-500/30 dark:group-hover:border-emerald-400/30',
    gradient: 'from-emerald-500/5 to-teal-500/5 dark:from-emerald-500/10 dark:to-teal-500/5',
  },
  rose: {
    bg: 'bg-rose-50 dark:bg-rose-500/10',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'group-hover:border-rose-500/30 dark:group-hover:border-rose-400/30',
    gradient: 'from-rose-500/5 to-red-500/5 dark:from-rose-500/10 dark:to-red-500/5',
  },
  indigo: {
    bg: 'bg-indigo-50 dark:bg-indigo-500/10',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'group-hover:border-indigo-500/30 dark:group-hover:border-indigo-400/30',
    gradient: 'from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/5',
  },
};

export default function AdminPagesPage() {
  const { data, isLoading } = useAdminGroupSetting({ detail: false, group: 'pages' });

  // ✅ پشتیبانی از هر دو ساختار (آرایه مستقیم یا { items: [...] })
  const items = useMemo(() => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray((data as any)?.items)) return (data as any).items;
    return [];
  }, [data]);

  // ✅ تبدیل به Map برای دسترسی سریع بر اساس key
  const dataMap = useMemo(() => {
    return items.reduce((acc: Record<string, any>, item: any) => {
      if (item?.key) acc[item.key] = item;
      return acc;
    }, {});
  }, [items]);

  const configuredCount = PAGES.filter((p) => !!dataMap[p.key]).length;
  const totalCount = PAGES.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black">مدیریت صفحات</h2>
          <p className="text-sm text-muted-foreground mt-1">
            محتوای صفحات ثابت سایت را ویرایش کنید
          </p>
        </div>

        {/* Progress Badge */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">تنظیم‌شده:</span>
            <span className={cn(
              'font-black text-lg tabular-nums',
              configuredCount === totalCount
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-primary'
            )}>
              {configuredCount} / {totalCount}
            </span>
          </div>
          <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-linear-to-l from-cyan-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${(configuredCount / totalCount) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PAGES.map((page) => {
          const record = dataMap[page.key];
          const isConfigured = !!record;
          const accent = ACCENT_STYLES[page.accent] || ACCENT_STYLES.cyan;
          const Icon = page.icon;

          return (
            <div
              key={page.key}
              className={cn(
                'group relative bg-card border border-border rounded-2xl p-5 overflow-hidden transition-all duration-300',
                'hover:shadow-lg hover:-translate-y-0.5',
                accent.border
              )}
            >
              {/* گرادیانت پس‌زمینه با hover */}
              <div
                aria-hidden
                className={cn(
                  'pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-linear-to-br',
                  accent.gradient
                )}
              />

              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Icon */}
                  <div className={cn(
                    'w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                    accent.bg, accent.text
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Text */}
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm truncate">{page.label}</h3>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5 truncate">
                      {page.key}
                    </p>
                  </div>
                </div>

                {/* Edit Button */}
                <CustomButton
                  color="icon"
                  link={page.path}
                  iconStart={<Edit3 className="w-4 h-4" />}
                  className="shrink-0 opacity-70 group-hover:opacity-100 group-hover:bg-accent transition-all"
                />
              </div>

              {/* Status Badge */}
              {/* Status Badge */}
              <div className="relative mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {isConfigured ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      تنظیم‌شده
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                      <AlertCircle className="w-3.5 h-3.5" />
                      تنظیم‌نشده
                    </span>
                  )}

                  {/* ✅ وضعیت فعال در سایت */}
                  {isConfigured && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border',
                        record?.isPublic
                          ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
                          : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20'
                      )}
                    >
                      <span
                        className={cn(
                          'w-1.5 h-1.5 rounded-full',
                          record?.isPublic
                            ? 'bg-emerald-500 animate-pulse'
                            : 'bg-rose-500'
                        )}
                      />
                      {record?.isPublic ? 'فعال در سایت' : 'غیرفعال'}
                    </span>
                  )}
                </div>

                {isConfigured && record?.updatedAt && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground tabular-nums shrink-0">
                    <Clock className="w-3 h-3" />
                    {format(new Date(record.updatedAt), 'yyyy/MM/dd')}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty / Loading State */}
      {isLoading && (
        <div className="text-center py-8 text-sm text-muted-foreground">
          در حال بارگذاری وضعیت صفحات...
        </div>
      )}
    </div>
  );
}