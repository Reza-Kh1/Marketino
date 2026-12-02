import { apiClient } from "@/lib/api-client";

const BASE_URL = "/setting";

export interface SettingEntity {
    id: string;
    key: string;
    group: string;
    value: any;
    isPublic: boolean;
    updatedAt: string;
}

export interface SettingUpsertDto {
    key: string;
    group: string;
    value: any;
    isPublic: boolean;
}

export interface AdminSettingDto {
    detail?: boolean
    group?: string
}

export const SettingService = {
    getPublicGroupSettings: (group: string) => {
        return apiClient.get<SettingEntity[]>(`${BASE_URL}/public/group/${group}`);
    },

    getPublicKeySetting: (key: string) => {
        return apiClient.get<SettingEntity>(`${BASE_URL}/public/key/${key}`);
    },

    getAdminGroupSettings: (params: AdminSettingDto) => {
        const clean = Object.fromEntries(Object.entries(params || {}).filter(([_, v]) => v !== undefined && v !== null));
        const qs = new URLSearchParams(clean).toString();        
        return apiClient.get<SettingEntity[]>(`${BASE_URL}/admin/group/?${qs}`);
    },

    getAdminKeySettings: (key: string) => {
        return apiClient.get<SettingEntity>(`${BASE_URL}/admin/key/${key}`);
    },

    upsert(value: SettingUpsertDto) {
        return apiClient.post(`${BASE_URL}`, value);
    },

    delete(key: string) {
        return apiClient.delete(`${BASE_URL}/${key}`);
    },
};