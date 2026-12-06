/**
 * AppService - سرویس اصلی برنامه
 * منطق صفحه اصلی، جستجو و sitemap
 */
import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) { }

  /**
   * دریافت داده‌های صفحه اصلی
   * شامل محصولات ویژه، آخرین محصولات، بنرهای فعال و دسته‌بندی‌ها
   */
  async getHomePageData() {
    // دریافت همزمان تمام داده‌های مورد نیاز صفحه اصلی
  }

  /**
   * تولید Sitemap برای موتورهای جستجو
   */
  async generateSitemap(lang: string = 'fa') {
    const baseUrl = process.env.SITE_URL || 'http://localhost:3000';
    const isEn = lang === 'en';

    const [products, categories, sellers] = await Promise.all([
      this.prisma.product.findMany({
        where: { status: 'approved' },
        select: { slug: true, updatedAt: true },
      }),
      this.prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      this.prisma.user.findMany({
        where: { role: 'seller', store: { status: 'approved' }, isActive: true },
        select: { store: { select: { name: true } }, updatedAt: true },
      }),
    ]);

    const urls: string[] = [];

    // صفحات ثابت
    urls.push(this.buildUrl(baseUrl, '', 'daily', '1.0'));
    urls.push(this.buildUrl(baseUrl, '/products', 'daily', '0.8'));
    urls.push(this.buildUrl(baseUrl, '/blog', 'weekly', '0.6'));

    // محصولات
    for (const p of products) {
      const slug = isEn && p.slug;
      urls.push(this.buildUrl(baseUrl, `/products/${slug}`, 'weekly', '0.9', p.updatedAt));
    }

    // دسته‌بندی‌ها
    for (const c of categories) {
      const slug = isEn && c.slug;
      urls.push(this.buildUrl(baseUrl, `/categories/${slug}`, 'daily', '0.7', c.updatedAt));
    }

    // فروشنده‌ها
    for (const s of sellers) {
      if (s.store?.name) {
        urls.push(this.buildUrl(baseUrl, `/shops/${encodeURIComponent(s.store.name)}`, 'weekly', '0.5'));
      }
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;
  }

  /**
   * Sitemap Index
   */
  async generateSitemapIndex() {
    const baseUrl = process.env.SITE_URL || 'http://localhost:3000';
    return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${baseUrl}/sitemap-fa.xml</loc></sitemap>
  <sitemap><loc>${baseUrl}/sitemap-en.xml</loc></sitemap>
</sitemapindex>`;
  }

  /**
   * ساخت یک URL برای sitemap
   */
  private buildUrl(base: string, path: string, changefreq: string, priority: string, lastmod?: Date): string {
    const lastmodStr = lastmod ? `<lastmod>${lastmod.toISOString().split('T')[0]}</lastmod>` : '';
    return `  <url>
    <loc>${this.escapeXml(base + path)}</loc>
    ${lastmodStr}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  }

  /**
   * Escape XML special characters
   */
  private escapeXml(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
}
