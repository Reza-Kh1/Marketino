import type { ProductDetailV2 } from '@/types/product-detail';
import { offerPricing } from '@/lib/offers';
import { resolveImageUrl } from '@/lib/utils-product';

/** جلوگیری از شکستن <script> با عنوان‌های فروشنده (XSS) */
export const safeJsonLd = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');

const rial = (toman: number) => Math.round(toman * 10); // دیتابیس تومان؛ schema.org با IRR

export function buildProductJsonLd(p: ProductDetailV2, site: string) {
  const now = Date.now();
  const url = `${site}/products/${p.slug}`;
  const rows = p.variants
    .flatMap((v) => v.offers.map((o) => ({ v, o, pr: offerPricing(o, now) })))
    .sort((a, b) => a.pr.final - b.pr.final);

  const condition = p.condition === 'used' ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition';
  const offerNodes = rows.slice(0, 20).map(({ v, o, pr }) => ({
    '@type': 'Offer', url, sku: o.id, name: v.name,
    price: rial(pr.final), priceCurrency: 'IRR',
    availability: 'https://schema.org/InStock', itemCondition: condition,
    ...(pr.endsAt ? { priceValidUntil: new Date(pr.endsAt).toISOString() } : {}),
    seller: { '@type': 'Organization', name: o.store.name, url: `${site}/stores/${o.store.slug}` },
  }));

  const offers = rows.length
    ? {
        '@type': 'AggregateOffer', priceCurrency: 'IRR', offerCount: rows.length,
        lowPrice: rial(rows[0].pr.final), highPrice: rial(rows[rows.length - 1].pr.final),
        availability: 'https://schema.org/InStock', offers: offerNodes,
      }
    : { '@type': 'Offer', url, priceCurrency: 'IRR', price: rial(Number(p.minPrice) || 0), availability: 'https://schema.org/OutOfStock' };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product', '@id': `${url}#product`, url,
        name: p.title, description: p.description,
        image: p.images.map((i) => resolveImageUrl(i.url)),
        ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand.name } } : {}),
        category: p.category.name,
        offers,
        // Google فقط با reviewCount>0 می‌پذیرد
        ...(p.reviewCount > 0
          ? {
              aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount },
              review: p.reviews.map((r) => ({
                '@type': 'Review',
                author: { '@type': 'Person', name: `${r.user.firstName ?? ''} ${r.user.lastName ?? ''}`.trim() || 'کاربر' },
                datePublished: r.createdAt,
                reviewBody: r.body,
                reviewRating: { '@type': 'Rating', ratingValue: r.rating },
              })),
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'خانه', item: site },
          ...p.breadcrumbs.map((b, i) => ({ '@type': 'ListItem', position: i + 2, name: b.name, item: `${site}/main/${b.slug}` })),
          { '@type': 'ListItem', position: p.breadcrumbs.length + 2, name: p.title, item: url },
        ],
      },
    ],
  };
}