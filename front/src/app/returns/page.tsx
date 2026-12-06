import { Metadata } from 'next';
import { getSiteSetting } from '@/lib/site-setting';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import DynamicIcon from '@/components/DynamicIcon';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { AlertTriangle } from 'lucide-react';
import MaintenancePage from '../maintenance/page';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteSetting('page.returns');
  return {
    title: data?.title || 'رویه بازگشت کالا | بازارچه',
    description: data?.description || 'شرایط و مراحل مرجوع کردن کالا',
  };
}

export default async function ReturnsPage() {
  const data = await getSiteSetting('page.returns');

  if (!data || data?.isPublic === false || !data?.value) {
    return <MaintenancePage timerDate={data?.value.maintenanceTime} />
  }

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      <PageBackground color="blue" />
      <PageHero
        icon="RotateCcw"
        title="رویه بازگشت"
        titleAccent="کالا"
        description={data.description}
        badgeText="مرجوعی آسان"
        color="blue"
      />

      <div className="relative max-w-4xl mx-auto px-4 pb-24">
        {/* Conditions */}
        <MotionWrapper preset="slideUpBlur" triggerOnScroll staggerChildren={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-16">
          {data?.value.conditions?.map((c: any, i: number) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 hover:border-blue-500/30 hover:shadow-lg transition-all">
              <div className="flex items-center gap-4 mb-3">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <DynamicIcon name={c.icon || 'Shield'} className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-black text-lg">{c.title}</h3>
              </div>
              <p className="text-muted-foreground leading-relaxed text-sm">{c.desc}</p>
            </div>
          ))}
        </MotionWrapper>

        {/* Steps */}
        {data?.value.steps?.length > 0 && (
          <MotionWrapper preset="slideUpBlur" delay={0.2} className="bg-card border border-border rounded-2xl p-8 mb-8">
            <h2 className="text-xl font-black mb-6">مراحل مرجوع کردن کالا</h2>
            <div className="space-y-4">
              {data?.value.steps.map((s: any, i: number) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 font-black text-blue-600 dark:text-blue-400">
                    {i + 1}
                  </div>
                  <div>
                    <h4 className="font-bold">{s.title}</h4>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </MotionWrapper>
        )}

        {/* Notice */}
        {data?.value.notice && (
          <MotionWrapper preset="slideUpBlur" delay={0.3} className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-amber-800 dark:text-amber-400">نکته مهم</h3>
            </div>
            <p className="text-sm text-amber-700 dark:text-amber-400/80 leading-relaxed">{data?.value.notice}</p>
          </MotionWrapper>
        )}
      </div>
    </div>
  );
}