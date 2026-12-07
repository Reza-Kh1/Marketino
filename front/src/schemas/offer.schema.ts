import { z } from "zod";

export const OfferFormSchema = z.object({
  price: z.coerce
    .number({ error: "قیمت باید عدد باشد" })
    .min(1, "قیمت باید بزرگ‌تر از صفر باشد")
    .max(9_999_999_999, "قیمت بیش از حد مجاز است"),

  quantity: z.coerce
    .number({ error: "موجودی باید عدد باشد" })
    .int("موجودی باید عدد صحیح باشد")
    .min(0, "موجودی نمی‌تواند منفی باشد")
    .max(1_000_000, "موجودی بیش از حد مجاز است"),

  sellerSku: z
    .string()
    .max(64, "کد داخلی حداکثر ۶۴ کاراکتر")
    .optional()
    .or(z.literal("")),

  discountId: z.string().optional().nullable(),

  status: z.enum(["active", "inactive", "suspended"]).optional(),
});

export type OfferFormData = z.infer<typeof OfferFormSchema>;