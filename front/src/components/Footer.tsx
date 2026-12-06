// components/Footer/index.tsx
import { getSiteSetting } from '@/lib/site-setting';
import FooterClient from './FooterClient';

export default async function Footer() {
  const data = await getSiteSetting('footer');
  if (!data) return null;

  return (
    <>
      {/* فقط JSON-LD — نه title، نه meta description */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildOrganizationJsonLd(data)),
        }}
      />
      <FooterClient data={data} />
    </>
  );
}

function buildOrganizationJsonLd(data: any) {
  const brand   = data['footer.brand']   || {};
  const contact = data['footer.contact'] || {};
  const social  = data['footer.social']?.items || [];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bazarche.ir';

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand.name || 'بازارچه',
    url: siteUrl,
    logo: brand.icon
      ? `${siteUrl}/icons/${brand.icon}.png`
      : `${siteUrl}/logo.png`,
    description: brand.description || undefined,
    email: contact.email || undefined,
    telephone: contact.phone || undefined,
    address: contact.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: contact.address,
          addressCountry: 'IR',
        }
      : undefined,
    sameAs: social.map((s: any) => s.href).filter(Boolean),
  };
}