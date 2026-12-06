import { Metadata } from 'next';
import { getSiteSetting } from '@/lib/site-setting';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import DynamicIcon from '@/components/DynamicIcon';
import MotionWrapper from '@/components/motion/MotionWrapper';
import MaintenancePage from '../maintenance/page';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteSetting('page.terms');
  return {
    title: data?.title || 'قوانین و مقررات | بازارچه',
    description: data?.description || 'قوانین استفاده از بازارچه',
  };
}

export default async function TermsPage() {
  const data = await getSiteSetting('page.terms');

  if (!data || data?.isPublic === false || !data?.value) {
    return <MaintenancePage timerDate={data?.value.maintenanceTime} />
  }
  
  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      <PageBackground color="rose" />
      <PageHero
        icon="ScrollText"
        title="قوانین"
        titleAccent="و مقررات"
        description={data.description}
        badgeText="شرایط استفاده"
        color="rose"
      />

      <div className="relative max-w-4xl mx-auto px-4 pb-24">
        <MotionWrapper preset="slideUpBlur" triggerOnScroll staggerChildren={0.08} className="space-y-5">
          {data?.value.sections?.map((s: any, i: number) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 hover:border-rose-500/30 transition-colors">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center">
                  <DynamicIcon name={s.icon || 'ScrollText'} className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                </div>
                <h3 className="font-black text-lg">{s.title}</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed">{s.text}</p>
            </div>
          ))}
        </MotionWrapper>

        <MotionWrapper preset="fadeIn" delay={0.4} className="mt-8 bg-card border border-border rounded-2xl p-6 text-center">
          <p className="text-sm text-muted-foreground">
            آخرین بروزرسانی: {data?.value.lastUpdated || 'نامشخص'} | در صورت داشتن سوال با{' '}
            <span className="text-rose-600 dark:text-rose-400 font-bold">{data?.value.contactEmail || 'support@bazarche.ir'}</span> تماس بگیرید.
          </p>
        </MotionWrapper>
      </div>
    </div>
  );
}