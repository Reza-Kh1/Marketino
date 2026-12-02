'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  Mail, Phone, MapPin, ChevronLeft,
  Instagram, Twitter, Linkedin,
  Shield, Truck, RefreshCw, Headphones,
  Heart,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const FOOTER_SECTIONS = [
  {
    title: 'خدمات مشتریان',
    links: [
      { label: 'سوالات متداول', href: '/faq' },
      { label: 'راهنمای خرید', href: '/guide' },
      { label: 'رویه بازگشت کالا', href: '/returns' },
      { label: 'گزارش تخلف', href: '/report' },
    ],
  },
  {
    title: 'بازارچه',
    links: [
      { label: 'درباره ما', href: '/about' },
      { label: 'تماس با ما', href: '/contact' },
      { label: 'قوانین و مقررات', href: '/terms' },
      { label: 'فروشنده شوید', href: '/register/store' },
    ],
  },
  {
    title: 'محصولات',
    links: [
      { label: 'همه محصولات', href: '/products' },
    ],
  },
];

const TRUST_ITEMS = [
  { icon: Shield, label: 'پرداخت امن', desc: 'درگاه امن شاپرک', color: 'emerald' },
  { icon: Truck, label: 'ارسال سریع', desc: 'تحویل زیر ۴۸ ساعت', color: 'cyan' },
  { icon: RefreshCw, label: 'ضمانت بازگشت', desc: 'تا ۷ روز مهلت بازگشت', color: 'violet' },
  { icon: Headphones, label: 'پشتیبانی ۲۴/۷', desc: 'پاسخگویی شبانه‌روزی', color: 'amber' },
];

const TRUST_COLOR = {
  emerald: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  cyan: {
    bg: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    text: 'text-cyan-600 dark:text-cyan-400',
  },
  violet: {
    bg: 'bg-violet-500/10 dark:bg-violet-500/15',
    text: 'text-violet-600 dark:text-violet-400',
  },
  amber: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/15',
    text: 'text-amber-600 dark:text-amber-400',
  },
};

const SOCIAL_LINKS = [
  {
    icon: Instagram,
    href: '#',
    label: 'Instagram',
    hover: 'hover:bg-gradient-to-br hover:from-pink-500 hover:to-purple-600 hover:text-white',
  },
  {
    icon: Twitter,
    href: '#',
    label: 'Twitter',
    hover: 'hover:bg-sky-500 hover:text-white',
  },
  {
    icon: Linkedin,
    href: '#',
    label: 'LinkedIn',
    hover: 'hover:bg-blue-600 hover:text-white',
  },
];

function CopyrightYear() {
  const [year, setYear] = useState<string>('');
  useEffect(() => {
    setYear(new Date().toLocaleDateString('fa-IR', { year: 'numeric' }));
  }, []);
  return <>{year}</>;
}

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border/50">
      {/* ─── پس‌زمینه گرادیانی ─── */}
      <div className="absolute inset-0 bg-linear-to-b from-card via-card to-muted/40 dark:from-zinc-950 dark:via-zinc-950/95 dark:to-zinc-900/80 -z-10" />

      {/* ─── هاله‌های تزئینی ─── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 w-96 h-96 rounded-full bg-cyan-500/5 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      {/* ─── نوار بالایی گرادیانی ─── */}
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-l from-transparent via-violet-500/40 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
          {/* ─── Brand Column ─── */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <span className="text-2xl font-black bg-linear-to-l from-violet-600 via-indigo-600 to-purple-600 dark:from-violet-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent group-hover:scale-[1.02] transition-transform">
                بازارچه
              </span>
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-sm">
              بازار آنلاین خرید و فروش کالا با هزاران محصول از بهترین فروشندگان. تجربه یک خرید حرفه‌ای، سریع و مطمئن.
            </p>

            {/* Contact */}
            <div className="mt-6 space-y-2.5">
              {[
                { icon: MapPin, text: 'تهران، خیابان ولیعصر، مرکز تجارت الکترونیک' },
                { icon: Phone, text: '۰۲۱-۴۱۰۰۲۰۰۰' },
                { icon: Mail, text: 'support@bazarche.ir' },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 text-sm text-muted-foreground group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 dark:bg-violet-500/15 flex items-center justify-center shrink-0 group-hover:bg-violet-500/20 group-hover:scale-110 transition-all">
                    <item.icon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <span className="group-hover:text-foreground transition-colors">{item.text}</span>
                </div>
              ))}
            </div>

            {/* Social */}
            <div className="mt-6 flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className={cn(
                    'w-10 h-10 rounded-xl bg-muted/80 dark:bg-zinc-800/80 flex items-center justify-center transition-all duration-300',
                    'hover:scale-110 hover:shadow-lg',
                    social.hover
                  )}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* ─── Link Sections ─── */}
          {FOOTER_SECTIONS.map((s) => (
            <div key={s.title}>
              <h4 className="font-bold mb-5 text-foreground relative inline-block">
                {s.title}
                <span className="absolute -bottom-1.5 right-0 w-8 h-0.5 rounded-full bg-linear-to-l from-violet-500 to-indigo-500" />
              </h4>
              <ul className="space-y-3">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground hover:text-violet-600 dark:hover:text-violet-400 transition-colors flex items-center gap-1 group"
                    >
                      <ChevronLeft className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ─── Trust Bar ─── */}
        <div className="mt-12 p-1 rounded-2xl bg-linear-to-r from-violet-500/10 via-cyan-500/10 to-violet-500/10 dark:from-violet-500/15 dark:via-cyan-500/10 dark:to-violet-500/15">
          <div className="rounded-[14px] bg-card/80 dark:bg-zinc-900/80 backdrop-blur-sm p-5 sm:p-6">
            <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {TRUST_ITEMS.map((item, i) => {
                const c = TRUST_COLOR[item.color as keyof typeof TRUST_COLOR];
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 group cursor-pointer"
                  >
                    <div className={cn(
                      'w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110',
                      c.bg
                    )}>
                      <item.icon className={cn('w-5 h-5', c.text)} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm">{item.label}</div>
                      <div className="text-xs text-muted-foreground truncate">{item.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ─── Bottom Bar ─── */}
        <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            © <CopyrightYear /> بازارچه
            <span className="text-muted-foreground/40">|</span>
            تمامی حقوق محفوظ است
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
          </p>
          <div className="flex items-center gap-4 sm:gap-6 text-sm text-muted-foreground">
            <Link href="/terms" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
              قوانین
            </Link>
            <Link href="/privacy" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
              حریم خصوصی
            </Link>
            <Link href="/contact" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
              تماس
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}