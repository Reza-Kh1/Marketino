import { Metadata } from 'next';
import { getSiteSetting } from '@/lib/site-setting';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import DynamicIcon from '@/components/DynamicIcon';
import MotionWrapper from '@/components/motion/MotionWrapper';
import ContactForm from './ContactForm';
import { MapPin } from 'lucide-react';
import MaintenancePage from '../maintenance/page';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteSetting('page.contact');
  return {
    title: data?.title || 'تماس با ما | بازارچه',
    description: data?.description || 'راه‌های ارتباط با تیم پشتیبانی بازارچه',
  };
}

export default async function ContactPage() {
  const data = await getSiteSetting('page.contact');
  if (!data || data?.isPublic === false || !data?.value) {
    return <MaintenancePage timerDate={data?.value.maintenanceTime} />
  }

  const info = data?.value.info || [];

  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      <PageBackground color="cyan" />
      <PageHero
        icon="MessageCircle"
        title="تماس"
        titleAccent="با ما"
        description={data?.description}
        badgeText="پشتیبانی"
        color="cyan"
      />

      <div className="relative max-w-6xl mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Info */}
          <MotionWrapper preset="slideUpBlur" staggerChildren={0.1} className="space-y-4">
            {info.map((item: any, i: number) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4 hover:border-cyan-500/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-cyan-500/10 to-blue-500/10 flex items-center justify-center shrink-0">
                  <DynamicIcon name={item.icon || 'Phone'} className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">{item.title}</h3>
                  <p className="text-sm font-mono" dir="ltr">{item.value}</p>
                  {item.sub && <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>}
                </div>
              </div>
            ))}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="bg-accent rounded-xl h-48 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MapPin className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <span className="text-sm">نقشه موقعیت مکانی</span>
                </div>
              </div>
            </div>
          </MotionWrapper>

          <MotionWrapper preset="slideUpBlur" delay={0.2}>
            <ContactForm />
          </MotionWrapper>
        </div>
      </div>
    </div>
  );
}