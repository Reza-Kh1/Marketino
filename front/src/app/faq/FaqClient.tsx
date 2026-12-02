'use client';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Search, X } from 'lucide-react';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { cn } from '@/lib/utils';

export type FaqItemType = {
  q: string;
  a: string;
  cat?: string;
};

interface Props {
  faqs: FaqItemType[];
}

export default function FaqClient({ faqs }: Props) {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('همه');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // ✅ ساخت دسته‌بندی‌ها یک بار (نه در هر رندر)
  const CATEGORIES = useMemo(
    () => ['همه', ...Array.from(new Set(faqs.map(f => f.cat).filter(Boolean) as string[]))],
    [faqs]
  );

  const filtered = useMemo(() => {
    return faqs.filter(f => {
      const matchSearch = !search || f.q.includes(search) || f.a.includes(search);
      const matchCat = activeCat === 'همه' || f.cat === activeCat;
      return matchSearch && matchCat;
    });
  }, [faqs, search, activeCat]);

  const hasFilter = search.length > 0 || activeCat !== 'همه';

  return (
    <div className="relative max-w-3xl mx-auto px-4 pb-24">
      {/* ─── Search Box ─── */}
      <MotionWrapper preset="slideUpBlur" className="max-w-lg mx-auto mb-8">
        <div className="relative group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground z-10" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="relative w-full h-14 pr-12 pl-12 rounded-2xl border border-border bg-card/80 backdrop-blur-sm shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all text-sm"
            placeholder="جستجو در سوالات..."
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors"
              aria-label="پاک کردن جستجو"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </MotionWrapper>

      {/* ─── Categories ─── */}
      {CATEGORIES.length > 1 && (
        <MotionWrapper preset="slideUpBlur" delay={0.1} className="flex flex-wrap gap-2 mb-10 justify-center">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCat(cat); setOpenIndex(null); }}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300',
                activeCat === cat
                  ? 'bg-linear-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30 scale-105'
                  : 'bg-card border border-border hover:bg-accent hover:border-amber-500/30'
              )}
            >
              {cat}
            </button>
          ))}
        </MotionWrapper>
      )}

      {/* ─── FAQ List ─── */}
      {filtered.length > 0 ? (
        <MotionWrapper
          preset="slideUpBlur"
          triggerOnScroll
          staggerChildren={0.05}
          className="space-y-3"
        >
          {filtered.map((faq, i) => (
            <FAQItem
              key={`${faq.q}-${i}`}
              faq={faq}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </MotionWrapper>
      ) : (
        <MotionWrapper preset="fadeIn" className="text-center py-20">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-muted flex items-center justify-center">
            <HelpCircle className="w-10 h-10 text-muted-foreground/40" />
          </div>
          <p className="text-muted-foreground font-medium">سوالی با این مشخصات یافت نشد</p>
          {hasFilter && (
            <button
              onClick={() => { setSearch(''); setActiveCat('همه'); }}
              className="mt-4 text-sm text-amber-600 dark:text-amber-400 hover:underline font-bold"
            >
              پاک کردن فیلترها
            </button>
          )}
        </MotionWrapper>
      )}
    </div>
  );
}

/* ─── هر آیتم FAQ ─── */
function FAQItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FaqItemType;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.div
      layout="position"
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group bg-card border rounded-2xl overflow-hidden transition-colors duration-300',
        isOpen
          ? 'border-amber-500/40 shadow-lg shadow-amber-500/10 dark:shadow-amber-500/5'
          : 'border-border hover:border-amber-500/30'
      )}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 text-right hover:bg-accent/50 transition-colors gap-4"
        aria-expanded={isOpen}
      >
        <span className="font-bold text-sm sm:text-base pr-2 leading-relaxed">
          {faq.q}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors',
            isOpen
              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              : 'bg-muted text-muted-foreground group-hover:bg-amber-500/10 group-hover:text-amber-600 dark:group-hover:text-amber-400'
          )}
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-2 text-sm text-muted-foreground leading-relaxed border-t border-border/60 mx-5">
              {faq.a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}