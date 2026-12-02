// src/components/BannerCarousel.tsx
'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade, Keyboard } from 'swiper/modules';
import type { Swiper as SwiperClass } from 'swiper';
import { ChevronLeft, ChevronRight, ArrowLeft, Sparkles } from 'lucide-react';
import { PublicBannerEntity } from '@/services/banner.service';
import ImgTag from './ImgTag';
import { cn } from '@/lib/utils';

// استایل‌های Swiper
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';

interface Props {
  position: PublicBannerEntity[] | [] | null;
  className?: string;
}

export function BannerCarousel({ position, className }: Props) {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!position || position.length === 0) return null;

  const banners = position;
  const isSingle = banners.length === 1;

  return (
    <section
      className={cn(
        'relative w-full overflow-hidden',
        // پس‌زمینه گرادیانی سازگار با تم شب/روز (مثل Hero صفحه محصولات)
        // 'bg-linear-to-br from-cyan-500/8 via-transparent to-violet-500/8',
        // 'dark:from-cyan-500/12 dark:via-transparent dark:to-violet-500/10',
        className
      )}
    >
      {/* هاله‌های تزئینی پس‌زمینه */}
      {/* <div className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-3xl" /> */}
      {/* <div className="pointer-events-none absolute -bottom-28 -right-16 w-80 h-80 rounded-full bg-fuchsia-400/12 dark:bg-fuchsia-500/8 blur-3xl" /> */}

      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="relative group">
          <Swiper
            modules={[Autoplay, Pagination, Navigation, EffectFade, Keyboard]}
            onSwiper={(s) => (swiperRef.current = s)}
            onSlideChange={(s) => setActiveIndex(s.realIndex)}
            slidesPerView={1}
            spaceBetween={16}
            loop={!isSingle}
            autoplay={
              isSingle
                ? false
                : { delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true }
            }
            pagination={
              isSingle
                ? false
                : {
                  clickable: true,
                  bulletClass: 'banner-bullet',
                  bulletActiveClass: 'banner-bullet-active',
                }
            }
            navigation={
              isSingle
                ? false
                : {
                  nextEl: '.banner-next',
                  prevEl: '.banner-prev',
                }
            }
            keyboard={{ enabled: true }}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg shadow-cyan-500/10 dark:shadow-cyan-500/5"
          >
            {banners.map((banner, i) => (
              <SwiperSlide key={banner.id}>
                <BannerSlide banner={banner} index={i} active={activeIndex === i} />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* دکمه‌های ناوبری سفارشی — فقط اگر بیش از یک بنر باشد */}
          {!isSingle && (
            <>
              <button
                type="button"
                aria-label="بنر قبلی"
                className="banner-prev absolute top-1/2 -translate-y-1/2 right-3 sm:right-5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/85 dark:bg-slate-900/70 backdrop-blur-md border border-border/60 shadow-lg flex items-center justify-center text-slate-700 dark:text-white hover:bg-white dark:hover:bg-slate-900 hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="بنر بعدی"
                className="banner-next absolute top-1/2 -translate-y-1/2 left-3 sm:left-5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/85 dark:bg-slate-900/70 backdrop-blur-md border border-border/60 shadow-lg flex items-center justify-center text-slate-700 dark:text-white hover:bg-white dark:hover:bg-slate-900 hover:scale-105 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* نشانگرهای سفارشی (اگر بیش از یک بنر) */}
        {!isSingle && (
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-label={`رفتن به بنر ${i + 1}`}
                onClick={() => swiperRef.current?.slideToLoop(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  activeIndex === i
                    ? 'w-8 bg-cyan-600 dark:bg-cyan-400'
                    : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─────────── اسلاید تک ─────────── */

function BannerSlide({
  banner,
  index,
  active,
}: {
  banner: PublicBannerEntity;
  index: number;
  active: boolean;
}) {
  const hasOverlay = !!(banner.ctaText || banner.subtitle || banner.title);
  const href = banner.link || '#';

  return (
    <div className="relative w-full aspect-16/7 sm:aspect-21/8 lg:aspect-24/8 bg-muted">
      {/* لایه تصویر */}
  <Link href={href} className="absolute inset-0 block" aria-label={banner.title}>
  <picture className="block absolute inset-0">
    <source
      media="(max-width: 768px)"
      srcSet={banner.imageMobile || banner.image}
    />
    <ImgTag
      src={banner.image}
      alt={banner.title}
      loading={index === 0 ? 'eager' : 'lazy'}
      priority={index === 0}
      figureClass="absolute inset-0 w-full h-full"
      className="w-full! h-full! object-cover! transition-transform duration-700 ease-out"
    />
  </picture>
  {hasOverlay && (
    <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 to-transparent" />
  )}
</Link>

      {/* محتوا با انیمیشن stagger هنگام فعال شدن اسلاید */}
      {hasOverlay && (
        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={banner.id}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
              }}
              className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 lg:p-12 pointer-events-none"
            >
              {/* Badge کوچک بالا */}
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
                  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
                }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="mb-3 sm:mb-4 self-start"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-bold text-white">
                  <Sparkles className="w-3 h-3" />
                  پیشنهاد ویژه
                </span>
              </motion.div>

              {/* عنوان */}
              {banner.title && (
                <motion.h2
                  variants={{
                    hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
                    visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
                  }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="text-white text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight max-w-2xl drop-shadow-lg"
                >
                  {banner.title}
                </motion.h2>
              )}

              {/* زیرعنوان */}
              {banner.subtitle && (
                <motion.p
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="text-white/85 text-sm sm:text-base mt-2 max-w-xl leading-relaxed line-clamp-2"
                >
                  {banner.subtitle}
                </motion.p>
              )}

              {/* دکمه CTA */}
              {banner.ctaText && (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 16, scale: 0.95 },
                    visible: { opacity: 1, y: 0, scale: 1 },
                  }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-4 sm:mt-5 self-start pointer-events-auto"
                >
                  <Link
                    href={href}
                    className="group/cta inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold shadow-lg transition-all hover:scale-[1.03] active:scale-[0.98]"
                    style={{
                      backgroundColor: banner.ctaBg || '#0ea5e9',
                      color: banner.ctaColor || '#ffffff',
                    }}
                  >
                    {banner.ctaText}
                    <ArrowLeft className="w-4 h-4 transition-transform group-hover/cta:-translate-x-1" />
                  </Link>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}