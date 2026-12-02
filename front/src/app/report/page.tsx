// app/(site)/report/page.tsx
import { Metadata } from 'next';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import FormReport from './FormReport';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'گزارش تخلف | بازارچه',
    description:
      'در صورت مشاهده هرگونه تخلف، مشکل یا رفتار نامناسب، از طریق این فرم گزارش دهید. هویت شما محفوظ خواهد ماند.',
    keywords: [
      'گزارش تخلف',
      'ثبت شکایت',
      'فروشگاه اینترنتی',
      'تخلف فروشنده',
      'کالای تقلبی',
      'گران‌فروشی',
      'عدم ارسال کالا',
    ],
    alternates: {
      canonical: '/report',
      languages: { fa: '/fa/report' },
    },
    openGraph: {
      title: 'گزارش تخلف | بازارچه',
      description:
        'در صورت مشاهده هرگونه تخلف، مشکل یا رفتار نامناسب، از طریق این فرم گزارش دهید. هویت شما محفوظ خواهد ماند.',
      type: 'website',
      url: '/report',
      siteName: 'بازارچه',
      locale: 'fa_IR',
      images: [{ url: '/images/og-report.jpg', width: 1200, height: 630, alt: 'گزارش تخلف' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'گزارش تخلف | بازارچه',
      description: 'در صورت مشاهده هرگونه تخلف، از طریق این فرم گزارش دهید.',
      images: ['/images/og-report.jpg'],
    },
    robots: { index: true, follow: true },
  };
}

export default function ReportPage() {
  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      {/* ✅ رنگ rose - ملایم و هماهنگ با فرم */}
      <PageBackground color="rose" />

      <PageHero
        icon="Flag"
        title="گزارش"
        titleAccent="تخلف"
        description="در صورت مشاهده هرگونه تخلف، مشکل یا رفتار نامناسب، از طریق این فرم گزارش دهید. هویت شما محفوظ خواهد ماند."
        badgeText="پشتیبانی و نظارت"
        color="rose"  /* ✅ */
      />

      <div className="relative max-w-2xl mx-auto px-4 pb-24">
        <FormReport />
      </div>

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'خانه', item: '/' },
              { '@type': 'ListItem', position: 2, name: 'گزارش تخلف', item: '/report' },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'گزارش تخلف',
            description:
              'در صورت مشاهده هرگونه تخلف، مشکل یا رفتار نامناسب، از طریق این فرم گزارش دهید. هویت شما محفوظ خواهد ماند.',
            url: '/report',
            about: { '@type': 'Thing', name: 'گزارش تخلف فروشگاه اینترنتی' },
          }),
        }}
      />
    </div>
  );
}