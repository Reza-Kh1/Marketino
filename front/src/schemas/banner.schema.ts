// src/schemas/banner.schema.ts
import { z } from 'zod';

export const BANNER_POSITIONS = [
  'HOME',
  'SIDEBAR',
  'MOBILE',
  'OFF',
  'PRODUCT',
  'ALL',
  'STORES'
] as const;

export type BannerPositionType = (typeof BANNER_POSITIONS)[number];

export const bannerSchema = z
  .object({
    title: z.string().min(2, 'عنوان حداقل ۲ کاراکتر باشد'),
    subtitle: z.string().optional(),
    image: z.string().min(1, 'تصویر اصلی الزامی است'),
    imageMobile: z.string().optional(),
    link: z.string().optional(),
    ctaText: z.string().optional(),
    ctaColor: z.string().optional(),
    ctaBg: z.string().optional(),
    campaign: z.string().optional(),
    sortOrder: z.coerce.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
    position: z.array(z.enum(BANNER_POSITIONS)).min(1, 'حداقل یک موقعیت انتخاب شود'),
    startsAt: z.coerce.date().optional(),
    endsAt: z.coerce.date().optional()
  })
  // .refine(
  //   (data) => {      
  //     if (data.startsAt && data.endsAt) {
  //       return data.endsAt > data.startsAt;
  //     }
  //     return true;
  //   },
  //   { message: 'تاریخ پایان باید بعد از تاریخ شروع باشد', path: ['endsAt'] }
  // );

export type BannerFormData = z.infer<typeof bannerSchema>;