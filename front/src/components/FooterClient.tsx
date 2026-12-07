'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Mail, Phone, MapPin, ChevronLeft, Heart } from 'lucide-react';
import DynamicIcon from '@/components/DynamicIcon';
import { cn } from '@/lib/utils';

const TRUST_COLOR = {
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  cyan:    'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  violet:  'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  amber:   'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  rose:    'bg-rose-500/10 text-rose-600 dark:text-rose-400',
} as const;

const SOCIAL_HOVER: Record<string, string> = {
  instagram: 'hover:bg-gradient-to-br hover:from-pink-500 hover:to-purple-600 hover:text-white',
  twitter:   'hover:bg-sky-500 hover:text-white',
  linkedin:  'hover:bg-blue-600 hover:text-white',
  telegram:  'hover:bg-sky-400 hover:text-white',
  youtube:   'hover:bg-red-600 hover:text-white',
  whatsapp:  'hover:bg-emerald-500 hover:text-white',
};

function CopyrightYear() {
  const [year, setYear] = useState('');
  useEffect(() => {
    setYear(new Date().toLocaleDateString('fa-IR', { year: 'numeric' }));
  }, []);
  return <>{year}</>;
}

export default function FooterClient({ data }: { data: any }) {
  const brand    = data?.['footer.brand']    || {};
  const contact  = data?.['footer.contact']  || {};
  const social   = data?.['footer.social']   || { items: [] };
  const sections = data?.['footer.sections'] || { items: [] };
  const trust    = data?.['footer.trust']    || { items: [] };
  const bottom   = data?.['footer.bottom']   || { copyright: 'تمامی حقوق محفوظ است', links: [] };  
  return (
    <footer className="relative overflow-hidden border-t border-border/50">
      <div className="absolute inset-0 bg-linear-to-b from-card via-card to-muted/40 dark:from-zinc-950 dark:via-zinc-950/95 dark:to-zinc-900/80 -z-10" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-violet-500/5 dark:bg-violet-500/10 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 w-96 h-96 rounded-full bg-cyan-500/5 dark:bg-cyan-500/10 blur-3xl" />
      </div>
      <div className="absolute top-0 inset-x-0 h-px bg-linear-to-l from-transparent via-violet-500/40 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href={brand.href || '/'} className="inline-flex items-center gap-2 group">
              {brand.icon && (
                <DynamicIcon name={brand.icon} className="w-7 h-7 text-violet-600 dark:text-violet-400" />
              )}
              <span className="text-2xl font-black bg-linear-to-l from-violet-600 via-indigo-600 to-purple-600 dark:from-violet-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                {brand.name || 'بازارچه'}
              </span>
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
            </Link>
            {brand.tagline && (
              <p className="mt-2 text-xs font-bold text-violet-600 dark:text-violet-400">{brand.tagline}</p>
            )}
            {brand.description && (
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed max-w-sm">
                {brand.description}
              </p>
            )}

            {/* Contact */}
            <div className="mt-6 space-y-2.5">
              {contact.address && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <span>{contact.address}</span>
                </div>
              )}
              {contact.phone && (
                <a href={`tel:${contact.phone}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <span>{contact.phone}</span>
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <span>{contact.email}</span>
                </a>
              )}
            </div>

            {/* Social */}
            {social.items?.length > 0 && (
              <div className="mt-6 flex items-center gap-2">
                {social.items.map((s: any, i: number) => (
                  <a
                    key={i}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={cn(
                      'w-10 h-10 rounded-xl bg-muted/80 dark:bg-zinc-800/80 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg',
                      SOCIAL_HOVER[s.color] || ''
                    )}
                  >
                    <DynamicIcon name={s.icon} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Sections */}
          {sections.items?.map((section: any, i: number) => (
            <nav key={i} aria-label={section.title}>
              <h4 className="font-bold mb-5 relative inline-block">
                {section.title}
                <span className="absolute -bottom-1.5 right-0 w-8 h-0.5 rounded-full bg-linear-to-l from-violet-500 to-indigo-500" />
              </h4>
              <ul className="space-y-3">
                {section.links?.map((l: any, li: number) => (
                  <li key={li}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground hover:text-violet-600 dark:hover:text-violet-400 transition-colors flex items-center gap-1 group"
                    >
                      <ChevronLeft className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Trust */}
        {trust.items?.length > 0 && (
          <div className="mt-12 p-1 rounded-2xl bg-linear-to-r from-violet-500/10 via-cyan-500/10 to-violet-500/10">
            <div className="rounded-[14px] bg-card/80 dark:bg-zinc-900/80 backdrop-blur-sm p-5 sm:p-6">
              <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {trust.items.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={cn(
                      'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
                      TRUST_COLOR[item.color as keyof typeof TRUST_COLOR] || TRUST_COLOR.violet
                    )}>
                      <DynamicIcon name={item.icon} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm">{item.label}</div>
                      {item.desc && <div className="text-xs text-muted-foreground truncate">{item.desc}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            © <CopyrightYear /> {brand.name || 'بازارچه'}
            <span className="text-muted-foreground/40">|</span>
            {bottom.copyright}
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
          </p>
          <div className="flex items-center gap-4 sm:gap-6 text-sm text-muted-foreground">
            {bottom.links?.map((l: any, i: number) => (
              <Link key={i} href={l.href} className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}