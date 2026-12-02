// src/services/banner.service.ts
import { apiClient } from "@/lib/api-client";
import { PaginationType } from "@/lib/api";
import { BannerPositionType } from "@/schemas/banner.schema";

const BASE_URL = "/banner";

export interface BannerEntity {
    id: string;
    image: string;
    imageMobile: string | null;
    title: string;
    subtitle: string | null;
    sortOrder: number;
    isActive: boolean;
    link: string | null;
    ctaText: string | null;
    ctaColor: string | null;
    ctaBg: string | null;
    campaign: string | null;
    clickCount: number;
    position: BannerPositionType[];
    startsAt: string | null;
    endsAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface PublicBannerEntity {
    id: string;
    image: string;
    imageMobile: string | null;
    title: string;
    sortOrder: number;
    link: string | null;
    ctaBg: string | null;
    ctaColor: string | null;
    ctaText: string | null;
    subtitle: string | null;
    startsAt: string | null;
    endsAt: string | null;
}

export interface AllBannersEntity {
    banners: BannerEntity[];
    pagination: PaginationType;
}

export interface FormBannerDTO {
    title: string;
    subtitle?: string | null;
    image: string;
    imageMobile?: string | null;
    link?: string | null;
    ctaText?: string | null;
    ctaColor?: string | null;
    ctaBg?: string | null;
    campaign?: string | null;
    sortOrder?: number;
    isActive?: boolean;
    position: BannerPositionType[];
    startsAt?: string | null;
    endsAt?: string | null;
}

export const BannerService = {
    // Admin — لیست
    listAdmin: (params?: Record<string, any>) => {
        const cleanFilters = Object.fromEntries(
            Object.entries(params || {})
                .filter(([_, value]) => value !== undefined && value !== null && value !== '')
                .map(([key, value]) => [key, String(value)])
        );
        const queryString = new URLSearchParams(cleanFilters).toString();
        return apiClient.get<AllBannersEntity>(`${BASE_URL}?${queryString}`);
    },

    // Admin — ایجاد
    create: (data: FormBannerDTO) => {
        return apiClient.post<BannerEntity>(BASE_URL, data);
    },

    // Admin — ویرایش
    update: (id: string, data: FormBannerDTO) => {
        return apiClient.put<BannerEntity>(`${BASE_URL}/${id}`, data);
    },

    // Admin — حذف
    delete: (id: string) => {
        return apiClient.delete<{ message: string }>(`${BASE_URL}/${id}`);
    },
};