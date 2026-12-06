import { z } from 'zod';

// ─── اسکیمای هر صفحه (بر اساس ساختارش) ───
const basePageSchema = z.object({
  key: z.string(),
  group: z.string().default('pages'),
  isPublic: z.boolean().default(true),
  maintenanceTime: z.string().optional().nullable()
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


/* ─── آیکون‌های مجاز (برای IconPicker) ─── */
const iconSchema = z.string().min(1, 'آیکون را انتخاب کنید');

/* ─── برند ─── */
export const footerBrandSchema = z.object({
  icon: iconSchema,
  name: z.string().min(2, 'نام سایت الزامی است'),
  tagline: z.string().max(200).optional().or(z.literal('')),
  description: z.string().max(500).optional().or(z.literal('')),
  href: z.string().default('/'),
});

/* ─── تماس ─── */
export const footerContactSchema = z.object({
  address: z.string().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  email: z.string().email('ایمیل معتبر نیست').optional().or(z.literal('')),
});

/* ─── شبکه‌های اجتماعی ─── */
export const footerSocialItemSchema = z.object({
  icon: iconSchema,
  label: z.string().min(1),
  href: z.string().url('لینک معتبر نیست'),
  color: z.enum(['instagram', 'twitter', 'linkedin', 'telegram', 'youtube', 'whatsapp']).default('instagram'),
});
export const footerSocialSchema = z.object({
  items: z.array(footerSocialItemSchema).default([]),
});

/* ─── ستون‌های لینک ─── */
export const footerLinkSchema = z.object({
  label: z.string().min(1, 'عنوان لینک الزامی است'),
  href: z.string().min(1, 'لینک الزامی است'),
});
export const footerSectionSchema = z.object({
  title: z.string().min(1, 'عنوان ستون الزامی است'),
  links: z.array(footerLinkSchema).default([]),
});
export const footerSectionsSchema = z.object({
  items: z.array(footerSectionSchema).default([]),
});

/* ─── نوار اعتماد ─── */
export const footerTrustItemSchema = z.object({
  icon: iconSchema,
  label: z.string().min(1),
  desc: z.string().optional().or(z.literal('')),
  color: z.enum(['emerald', 'cyan', 'violet', 'amber', 'rose']).default('emerald'),
});
export const footerTrustSchema = z.object({
  items: z.array(footerTrustItemSchema).default([]),
});

/* ─── نوار پایانی ─── */
export const footerBottomSchema = z.object({
  copyright: z.string().default('تمامی حقوق محفوظ است'),
  links: z.array(footerLinkSchema).default([]),
});

/* ─── SEO ─── */
export const footerSeoSchema = z.object({
  title: z.string().optional().or(z.literal('')),
  description: z.string().max(160).optional().or(z.literal('')),
  keywords: z.string().optional().or(z.literal('')),
});

export type PageFaqData = z.infer<typeof pageFaqSchema>;
export type PageTermsData = z.infer<typeof pageTermsSchema>;
export type PageAboutData = z.infer<typeof pageAboutSchema>;
export type PageContactData = z.infer<typeof pageContactSchema>;
export type PageReturnsData = z.infer<typeof pageReturnsSchema>;
export type PageGuideData = z.infer<typeof pageGuideSchema>;