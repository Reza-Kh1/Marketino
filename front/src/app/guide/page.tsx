import { Metadata } from 'next';
import { getSiteSetting } from '@/lib/site-setting';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import GuideClient from './GuideClient';
import MaintenancePage from '../maintenance/page';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteSetting('page.guide');
  return {
    title: data?.title || 'راهنمای خرید | بازارچه',
    description: data?.description || 'راهنمای کامل خرید از بازارچه',
  };
}

export default async function GuidePage() {
  const data = await getSiteSetting('page.guide');

  if (!data || data?.isPublic === false || !data?.value) {
    return <MaintenancePage timerDate={data?.value.maintenanceTime} />
  }

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      <PageBackground color="emerald" />
      <PageHero
        icon="ShoppingCart"
        title="راهنمای"
        titleAccent="خرید"
        description={data?.description}
        badgeText="راهنمای گام‌به‌گام"
        color="emerald"
      />
      <GuideClient steps={data?.value.steps || []} tips={data?.value.tips || []} />
    </div>
  );
}