// users.schema.ts
import { z } from 'zod';

export const userFormSchema = z.object({
  username: z.string().min(3, 'نام کاربری حداقل ۳ کاراکتر است'),
  email: z.string().email('ایمیل نامعتبر است'),
  phone: z.string().optional().or(z.literal('')),
  password: z.string().optional().or(z.literal('')),
  firstName: z.string().optional().or(z.literal('')),
  lastName: z.string().optional().or(z.literal('')),
  avatar: z.string().optional().or(z.literal('')),
  role: z.enum(['buyer', 'seller', 'admin', 'superAdmin']),
  permissions: z.array(z.string()),
  isActive: z.string().optional().or(z.literal('')),
  isVerified: z.string().optional().or(z.literal('')),
  emailVerified: z.string().optional().or(z.literal('')),
});

export type UserFormValues = z.infer<typeof userFormSchema>;