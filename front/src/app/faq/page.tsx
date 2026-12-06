import { Metadata } from 'next';
import { getSiteSetting } from '@/lib/site-setting';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import FaqClient from './FaqClient';
import MaintenancePage from '../maintenance/page';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteSetting('page.faq');
  return {
    title: data?.title || 'سوالات متداول | بازارچه',
    description: data?.description || 'پاسخ سوالات پرتکرار شما',
  };
}

export default async function FAQPage() {
  const data = await getSiteSetting('page.faq');
  if (!data || data?.isPublic === false || !data?.value) {
    return <MaintenancePage timerDate={data?.value.maintenanceTime} />
  }

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      <PageBackground color="amber" />
      <PageHero
        icon="MessageCircleQuestion"
        title="سوالات"
        titleAccent="متداول"
        description={data?.description}
        badgeText="مرکز راهنمایی"
        color="amber"
      />
      <FaqClient faqs={data?.value.faqs || []} />
    </div>
  );
}