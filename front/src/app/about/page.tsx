// app/(site)/about/page.tsx
import { Metadata } from 'next';
import { getSiteSetting } from '@/lib/site-setting';
import PageBackground from '@/components/page/PageBackground';
import PageHero from '@/components/page/PageHero';
import PageCTA from '@/components/page/PageCTA';
import DynamicIcon from '@/components/DynamicIcon';
import MotionWrapper from '@/components/motion/MotionWrapper';

interface ValueItem {
  icon?: string;
  title: string;
  desc: string;
}

interface StatItem {
  icon?: string;
  label: string;
  value: string;
}

interface TeamMember {
  name: string;
  role: string;
  avatar?: string;
}

interface AboutData {
  title?: string;
  description?: string;
  value: {
    values?: ValueItem[];
    stats?: StatItem[];
    team?: TeamMember[];
    vision?: string;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const data = (await getSiteSetting('page.about')) as AboutData | null;
  return {
    title: data?.title ? `${data.title} | بازارچه` : 'درباره ما | بازارچه',
    description: data?.description || 'درباره بازارچه و تیم ما',
    openGraph: {
      title: data?.title || 'درباره بازارچه',
      description: data?.description || 'درباره بازارچه و تیم ما',
      type: 'website',
      url: '/about',
      locale: 'fa_IR',
    },
  };
}

export default async function AboutPage() {
  const data = (await getSiteSetting('page.about')) as AboutData | null;

  // اگر صفحه تنظیم نشده یا غیرفعاله
  if (!data || !data.value || (data as any).isPublic === false) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h1 className="text-2xl font-black mb-2">صفحه یافت نشد</h1>
          <p className="text-muted-foreground">این صفحه در حال حاضر در دسترس نیست.</p>
        </div>
      </div>
    );
  }

  const values = data?.value.values || [];
  const stats = data.value.stats || [];
  const team = data.value.team || [];
  const vision = data.value?.vision;
  return (
    <div className="min-h-screen relative overflow-hidden" dir="rtl">
      <PageBackground color="violet" />

      <PageHero
        icon="Users"
        title="درباره"
        titleAccent="بازارچه"
        description={data.description}
        badgeText="داستان ما"
        color="violet"
      />

      {/* ─── Values ─── */}
      {values.length > 0 && (
        <section className="relative py-12 bg-card/30">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-black text-center mb-12">ارزش‌های ما</h2>
            <MotionWrapper
              preset="slideUpBlur"
              triggerOnScroll
              staggerChildren={0.1}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {values.map((v, i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-2xl p-6 text-center hover:border-violet-500/30 hover:shadow-lg transition-all"
                >
                  <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-violet-500/10 to-purple-500/10 flex items-center justify-center mx-auto mb-4">
                    <DynamicIcon
                      name={v.icon || 'Target'}
                      className="w-7 h-7 text-violet-600 dark:text-violet-400"
                    />
                  </div>
                  <h3 className="font-black text-lg mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </MotionWrapper>
          </div>
        </section>
      )}

      {/* ─── Stats ─── */}
      {stats.length > 0 && (
        <section className="relative py-16">
          <div className="max-w-4xl mx-auto px-4">
            <MotionWrapper
              preset="slideUpBlur"
              triggerOnScroll
              staggerChildren={0.1}
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
            >
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="text-center p-6 bg-card border border-border rounded-2xl hover:border-violet-500/30 transition-colors"
                >
                  <div className="mb-2 flex justify-center">
                    <DynamicIcon
                      name={stat.icon || 'Users'}
                      className="w-8 h-8 text-violet-600 dark:text-violet-400"
                    />
                  </div>
                  <div className="text-3xl font-black text-violet-600 dark:text-violet-400">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </div>
              ))}
            </MotionWrapper>
          </div>
        </section>
      )}

      {/* ─── Team ─── */}
      {team.length > 0 && (
        <section className="relative py-16 bg-card/30">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-black text-center mb-12">تیم ما</h2>
            <MotionWrapper
              preset="slideUpBlur"
              triggerOnScroll
              staggerChildren={0.1}
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
            >
              {team.map((member, i) => (
                <div key={i} className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-linear-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/30 text-white text-xl font-black">
                    {member.avatar || member.name?.slice(0, 2)}
                  </div>
                  <h3 className="font-bold">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.role}</p>
                </div>
              ))}
            </MotionWrapper>
          </div>
        </section>
      )}

      {/* ─── Vision ─── */}
      {vision && (
        <section className="relative py-16">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-black mb-6">چشم‌انداز ما</h2>
            <p className="text-muted-foreground leading-relaxed">{vision}</p>
          </div>
        </section>
      )}

      {/* ─── CTA ─── */}
      <div className="relative max-w-4xl mx-auto px-4 pb-16">
        <PageCTA
          title="آماده‌ی خرید هستید؟"
          description="هزاران محصول با ضمانت اصالت منتظر شماست."
          href="/products"
          buttonText="شروع خرید"
          color="violet"
        />
      </div>
    </div>
  );
}