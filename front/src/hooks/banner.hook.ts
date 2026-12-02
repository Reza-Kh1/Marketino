// src/hooks/banner.hook.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BannerService,
  FormBannerDTO,
  AllBannersEntity,
  PublicBannerEntity,
} from "@/services/banner.service";
import { BannerPositionType } from "@/schemas/banner.schema";
import { toast } from "sonner";

const BANNER_KEYS = {
  all: ["banners"] as const,
  lists: () => [...BANNER_KEYS.all, "list"] as const,
  listWithFilters: (filters: Record<string, any>) =>
    [...BANNER_KEYS.lists(), filters] as const
} as const;

/* ---------------- Admin ---------------- */

export function useBannersAdmin(filter?: Record<string, any>) {
  return useQuery<AllBannersEntity>({
    queryKey: BANNER_KEYS.listWithFilters(filter || {}),
    queryFn: () => BannerService.listAdmin(filter),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useCreateBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: FormBannerDTO) => BannerService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANNER_KEYS.all });
      toast.success("بنر با موفقیت ایجاد شد");
    },
    onError: (error: any) => {
      const messages = error?.response?.data?.message;
      const list = Array.isArray(messages) ? messages : [messages ?? "خطای نامشخص"];
      list.forEach((msg) => toast.error(msg, { position: "top-center" }));
    },
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormBannerDTO }) =>
      BannerService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANNER_KEYS.all });
      toast.success("بنر با موفقیت بروزرسانی شد");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "خطا در بروزرسانی بنر");
    },
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => BannerService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANNER_KEYS.all });
      toast.success("بنر با موفقیت حذف شد");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "خطا در حذف بنر");
    },
  });
}