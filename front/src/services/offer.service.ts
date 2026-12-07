import { apiClient } from "@/lib/api-client";

const BASE_URL = "/offers";

// ─── Types ────────────────────────────────────────────────
export type OfferStatus = "active" | "suspended" | "inactive";

export interface OfferStoreEntity {
  id: string;
  name: string;
  slug: string;
  isVerified?: boolean;
  rating?: { avgRating: number; totalReviews: number } | null;
}

export interface OfferEntity {
  id: string;
  productId: string;
  variantId: string;
  storeId: string;
  price: string;
  effectivePrice: string;
  quantity: number;
  saleCount?: number;
  status: OfferStatus;
  sellerSku?: string | null;
  discountId?: string | null;
  updatedAt: string;
  store?: OfferStoreEntity;
  discount?: {
    id: string;
    code: string;
    type: "percentage" | "fixed";
    value: string | number;
    startsAt?: string | null;
    endsAt?: string | null;
    isActive?: boolean;
  } | null;
}

export interface CreateOfferDTO {
  variantId: string;
  price: number;
  quantity: number;
  sellerSku?: string;
  discountId?: string | null;
  status?: OfferStatus;
  storeId?: string; // فقط ادمین
}

export interface UpdateOfferDTO {
  price?: number;
  quantity?: number;
  sellerSku?: string;
  discountId?: string | null;
  status?: OfferStatus;
}

export interface SearchMyOffersQuery {
  page?: number;
  limit?: number;
  status?: OfferStatus;
  search?: string;
  productId?: string;
  storeId?: string;
}

// پاسخ عمومی: فروشندگان یک محصول
export interface ProductOffersResponse {
  offers: OfferEntity[];
}

export const offerService = {
  /** لیست پیشنهادهای فروش من */
  listMine: (q?: SearchMyOffersQuery) => {
    const clean = Object.fromEntries(
      Object.entries(q || {})
        .filter(([_, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => [k, String(v)])
    );
    const qs = new URLSearchParams(clean).toString();
    return apiClient.get<{ offers: OfferEntity[]; pagination: any }>(
      `${BASE_URL}/me${qs ? `?${qs}` : ""}`
    );
  },

  /** جستجوی کاتالوگ برای فروشنده */
  catalogSearch: (q: {
    q?: string;
    gtin?: string;
    categoryId?: string;
    limit?: number;
    storeId?: string;
  }) => {
    const clean = Object.fromEntries(
      Object.entries(q)
        .filter(([_, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => [k, String(v)])
    );
    const qs = new URLSearchParams(clean).toString();
    return apiClient.get<{ products: any[] }>(`${BASE_URL}/catalog/search?${qs}`);
  },

  /** فروشندگان یک محصول (عمومی) */
  listByProduct: (productId: string) =>
    apiClient.get<ProductOffersResponse>(`${BASE_URL}/product/${productId}`),

  /** ثبت قیمت و موجودی برای یک تنوع */
  create: (data: CreateOfferDTO) =>
    apiClient.post<OfferEntity>(BASE_URL, data),

  /** ویرایش قیمت/موجودی/تخفیف */
  update: (id: string, data: UpdateOfferDTO) =>
    apiClient.put<OfferEntity>(`${BASE_URL}/${id}`, data),

  /** حذف پیشنهاد */
  remove: (id: string) =>
    apiClient.delete<{ success: boolean }>(`${BASE_URL}/${id}`),

  /** فروش روی محصول (batch) */
  sell: (data: {
    productId: string;
    discountId?: string | null;
    storeId?: string;
    items: Array<{
      variantId?: string;
      colorId?: string | null;
      attributes?: { attributeId: string; value: string }[];
      name?: string;
      price: number;
      quantity: number;
      sellerSku?: string;
    }>;
  }) => apiClient.post<{ success: boolean; count: number }>(`${BASE_URL}/sell`, data),
};