import { apiClient } from "@/lib/api-client";
import { PaginationType } from "@/lib/api";

const BASE_URL = "/seo";

export interface SeoEntity {
  id: string;
  pagePath: string;
  pageTitle: string | null;
  content: string | null;
  isPublished: boolean;
  showInFooter: boolean;
  sortOrder: number;
  title: string | null;
  description: string | null;
  keywords: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  canonical: string | null;
  jsonLd: Record<string, any> | null;
  noIndex: boolean;
  noFollow: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AllSeoEntity {
  items: SeoEntity[];
  pagination: PaginationType;
}

export interface FormSeoDTO {
  pagePath: string;
  pageTitle?: string | null;
  content?: string | null;
  isPublished?: boolean;
  showInFooter?: boolean;
  sortOrder?: number;
  title?: string | null;
  description?: string | null;
  keywords?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  canonical?: string | null;
  jsonLd?: Record<string, any> | null;
  noIndex?: boolean;
  noFollow?: boolean;
}

export const SeoService = {
  // دریافت لیست ادمین
  listAdmin: (params?: Record<string, any>) => {
    const cleanFilters = Object.fromEntries(
      Object.entries(params || {})
        .filter(([_, value]) => value !== undefined && value !== null && value !== '')
        .map(([key, value]) => [key, String(value)])
    );
    const queryString = new URLSearchParams(cleanFilters).toString();
    return apiClient.get<AllSeoEntity>(`${BASE_URL}?${queryString}`);
  },

  // دریافت تکی برای ادمین
  getById: (id: string) => {
    return apiClient.get<SeoEntity>(`${BASE_URL}/${id}`);
  },

  // دریافت عمومی بر اساس مسیر (طبق تغییر جدید شما)
  getByPath: (path: string) => {
    // اگر مسیر با / شروع نشود، اضافه می‌کنیم
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return apiClient.get<SeoEntity>(`${BASE_URL}/path/${normalizedPath}`);
  },

  create: (data: FormSeoDTO) => {
    return apiClient.post<SeoEntity>(BASE_URL, data);
  },

  update: (id: string, data: FormSeoDTO) => {
    return apiClient.put<SeoEntity>(`${BASE_URL}/${id}`, data);
  },

  delete: (id: string) => {
    return apiClient.delete<{ message: string }>(`${BASE_URL}/${id}`);
  },
};