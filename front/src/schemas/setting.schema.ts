import { z } from 'zod';

// ─── اسکیمای هر صفحه (بر اساس ساختارش) ───
const basePageSchema = z.object({
  key: z.string(),
  group: z.string().default('pages'),
  isPublic: z.boolean().default(true),
});

export const pageFaqSchema = basePageSchema.extend({
  title: z.string().min(1, 'عنوان الزامی است'),
  description: z.string().optional(),
  faqs: z.array(z.object({
    q: z.string().min(1, 'سوال الزامی است'),
    a: z.string().min(1, 'پاسخ الزامی است'),
    cat: z.string().optional(),
  })),
});

export const pageReturnsSchema = basePageSchema.extend({
  title: z.string().min(1),
  description: z.string().optional(),
  conditions: z.array(z.object({
    title: z.string(),
    desc: z.string(),
    icon: z.string().optional(), // 👈 اضافه شد
  })),
  steps: z.array(z.object({
    title: z.string(),
    desc: z.string(),
  })),
  notice: z.string().optional(),
});

export const pageContactSchema = basePageSchema.extend({
  title: z.string().min(1, 'عنوان الزامی است'),
  description: z.string().optional(),
  info: z.array(z.object({
    title: z.string(),
    value: z.string(),
    sub: z.string().optional(),
    icon: z.string().optional(),
  })),
});

// ─── درباره ما ───
export const pageAboutSchema = basePageSchema.extend({
  title: z.string().min(1),
  description: z.string().optional(),
  values: z.array(z.object({
    title: z.string(),
    desc: z.string(),
    icon: z.string().optional(), // 👈
  })),
  stats: z.array(z.object({
    label: z.string(),
    value: z.string(),
    icon: z.string().optional(), // 👈
  })),
  team: z.array(z.object({
    name: z.string(),
    role: z.string(),
    avatar: z.string().optional(),
  })),
  vision: z.string().optional(),
});

// ─── راهنمای خرید ───
export const pageGuideSchema = basePageSchema.extend({
  title: z.string().min(1),
  description: z.string().optional(),
  steps: z.array(z.object({
    title: z.string(),
    desc: z.string(),
    icon: z.string().optional(), // 👈
  })),
  tips: z.array(z.object({
    title: z.string(),
    desc: z.string(),
  })).optional(), // برای نکات پایین صفحه
});

// ─── قوانین و مقررات ───
export const pageTermsSchema = basePageSchema.extend({
  title: z.string().min(1),
  description: z.string().optional(),
  sections: z.array(z.object({
    title: z.string(),
    text: z.string(),
    icon: z.string().optional(), // 👈
  })),
  lastUpdated: z.string().optional(),
  contactEmail: z.string().optional(),
});

export type PageFaqData = z.infer<typeof pageFaqSchema>;
export type PageTermsData = z.infer<typeof pageTermsSchema>;
export type PageAboutData = z.infer<typeof pageAboutSchema>;
export type PageContactData = z.infer<typeof pageContactSchema>;
export type PageReturnsData = z.infer<typeof pageReturnsSchema>;
export type PageGuideData = z.infer<typeof pageGuideSchema>;