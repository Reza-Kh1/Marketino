import { z } from 'zod';

export const seoSchema = z.object({
  pagePath: z.string().min(1, 'مسیر صفحه الزامی است'),
  pageTitle: z.string().optional().nullable(),
  content: z.string().optional().nullable(),
  isPublished: z.boolean(),
  showInFooter: z.boolean(),
  sortOrder: z.coerce.number().int().min(0),

  title: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  keywords: z.string().optional().nullable(),
  ogTitle: z.string().optional().nullable(),
  ogDescription: z.string().optional().nullable(),
  ogImage: z.string().optional().nullable(),
  canonical: z.string().optional().nullable(),
  noIndex: z.boolean(),
  noFollow: z.boolean(),
});

export type SeoFormInput = z.input<typeof seoSchema>;
export type SeoFormData = z.output<typeof seoSchema>;