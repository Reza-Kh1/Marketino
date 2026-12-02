import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SeoService, FormSeoDTO, AllSeoEntity, SeoEntity } from "@/services/seo.service";
import { toast } from "sonner";

const SEO_KEYS = {
  all: ["seos"] as const,
  lists: () => [...SEO_KEYS.all, "list"] as const,
  listWithFilters: (filters: Record<string, any>) => [...SEO_KEYS.lists(), filters] as const,
  details: () => [...SEO_KEYS.all, "detail"] as const,
  detail: (id: string) => [...SEO_KEYS.details(), id] as const,
  publicPath: (path: string) => [...SEO_KEYS.all, "public", path] as const,
} as const;

export function useSeosAdmin(filter?: Record<string, any>) {
  return useQuery<AllSeoEntity>({
    queryKey: SEO_KEYS.listWithFilters(filter || {}),
    queryFn: () => SeoService.listAdmin(filter),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useSeoAdmin(id: string) {
  return useQuery<SeoEntity>({
    queryKey: SEO_KEYS.detail(id),
    queryFn: () => SeoService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

// هوک عمومی برای گرفتن سئو در سمت کلاینت یا سرور
export function usePublicSeo(path: string) {
  return useQuery<SeoEntity>({
    queryKey: SEO_KEYS.publicPath(path),
    queryFn: () => SeoService.getByPath(path),
    enabled: !!path,
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useCreateSeo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: FormSeoDTO) => SeoService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEO_KEYS.all });
      toast.success("سئو با موفقیت ایجاد شد");
    },
    onError: (error: any) => {
      const messages = error?.response?.data?.message;
      const list = Array.isArray(messages) ? messages : [messages ?? "خطای نامشخص"];
      list.forEach((msg) => toast.error(msg, { position: "top-center" }));
    },
  });
}

export function useUpdateSeo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormSeoDTO }) =>
      SeoService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEO_KEYS.all });
      toast.success("سئو با موفقیت بروزرسانی شد");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "خطا در بروزرسانی سئو");
    },
  });
}

export function useDeleteSeo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => SeoService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEO_KEYS.all });
      toast.success("سئو با موفقیت حذف شد");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "خطا در حذف سئو");
    },
  });
}