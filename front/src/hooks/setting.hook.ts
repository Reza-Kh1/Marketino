// src/hooks/setting.hook.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SettingService, SettingEntity, SettingUpsertDto, AdminSettingDto } from "@/services/setting.service";
import { toast } from "sonner";

const SETTING_KEYS = {
    all: ["settings"] as const,
    lists: () => [...SETTING_KEYS.all, "list"] as const,
    listGroup: (group: string) => [...SETTING_KEYS.lists(), "group", group] as const,
    adminListGroup: (params: AdminSettingDto) => [...SETTING_KEYS.lists(), "admin-group", params] as const,
    details: () => [...SETTING_KEYS.all, "detail"] as const,
    publicKey: (key: string) => [...SETTING_KEYS.details(), "public-key", key] as const,
    adminKey: (key: string) => [...SETTING_KEYS.details(), "admin-key", key] as const,
} as const;

/* ─── Public ─── */

export function usePublicGroupSetting(group: string) {
    return useQuery<SettingEntity[]>({
        queryKey: SETTING_KEYS.listGroup(group),
        queryFn: () => SettingService.getPublicGroupSettings(group),
        enabled: !!group,
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
}

export function usePublicKeySetting(key: string) {
    return useQuery<SettingEntity>({
        queryKey: SETTING_KEYS.publicKey(key),
        queryFn: () => SettingService.getPublicKeySetting(key),
        enabled: !!key,
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
}

/* ─── Admin ─── */

export function useAdminGroupSetting(params: AdminSettingDto) {
    return useQuery<SettingEntity[]>({
        queryKey: SETTING_KEYS.adminListGroup(params),
        queryFn: () => SettingService.getAdminGroupSettings(params),
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
}

export function useAdminKeySetting(key: string) {
    return useQuery<SettingEntity>({
        queryKey: SETTING_KEYS.adminKey(key),
        queryFn: () => SettingService.getAdminKeySettings(key),
        enabled: !!key,
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
}

export function useUpsertSetting() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (dto: SettingUpsertDto) => SettingService.upsert(dto),
        onSuccess: (_data, variables) => {
            // اینوالیدیت کردن همه لیست‌ها و جزئیات مربوط به این کلید
            queryClient.invalidateQueries({ queryKey: SETTING_KEYS.all });
            queryClient.invalidateQueries({ queryKey: SETTING_KEYS.adminKey(variables.key) });
            toast.success("تنظیمات با موفقیت ذخیره شد");
        },
        onError: (error: any) => {
            const messages = error?.response?.data?.message;
            const list = Array.isArray(messages) ? messages : [messages ?? "خطای نامشخص"];
            list.forEach((msg) => toast.error(msg, { position: "top-center" }));
        },
    });
}

/**
 * حذف تنظیم بر اساس key (ادمین)
 */
export function useDeleteSetting() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (key: string) => SettingService.delete(key),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SETTING_KEYS.all });
            toast.success("تنظیمات با موفقیت حذف شد");
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "خطا در حذف تنظیمات");
        },
    });
}