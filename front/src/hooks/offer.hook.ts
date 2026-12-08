import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  offerService,
  CreateOfferDTO,
  UpdateOfferDTO,
  OfferEntity,
  SearchMyOffersQuery,
} from "@/services/offer.service";
import { toast } from "sonner";

const OFFER_KEYS = {
  all: ["offers"] as const,
  mine: (q?: SearchMyOffersQuery) => [...OFFER_KEYS.all, "mine", q] as const,
  byProduct: (productId: string) => [...OFFER_KEYS.all, "byProduct", productId] as const,
  catalog: (q: any) => [...OFFER_KEYS.all, "catalog", q] as const,
};

// ─── خواندن ────────────────────────────────────────────────
export function useMyOffers(q?: SearchMyOffersQuery) {
  return useQuery({
    queryKey: OFFER_KEYS.mine(q),
    queryFn: () => offerService.listMine(q),
    staleTime: 30 * 1000,
  });
}

export function useProductOffers(productId?: string) {
  return useQuery({
    queryKey: OFFER_KEYS.byProduct(productId || ""),
    queryFn: () => offerService.listByProduct(productId!),
    enabled: !!productId,
    staleTime: 30 * 1000,
  });
}

export function useCatalogSearch(q: { q?: string; gtin?: string; categoryId?: string; limit?: number; storeId?: string }) {
  return useQuery({
    queryKey: OFFER_KEYS.catalog(q),
    queryFn: () => offerService.catalogSearch(q),
    enabled: !!(q.q?.trim() || q.gtin?.trim()),
    staleTime: 60 * 1000,
  });
}

// ─── نوشتن ────────────────────────────────────────────────
function errorToast(error: any, fallback: string) {
  const messages = error?.response?.data?.message;
  const list = Array.isArray(messages) ? messages : [messages ?? fallback];
  list.forEach((msg: string) => toast.error(msg, { position: "top-center" }));
}

export function useCreateOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateOfferDTO) => offerService.create(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: OFFER_KEYS.all });
      qc.invalidateQueries({ queryKey: ['products'] });
      if (vars.variantId) {
        // برای تضمین رفرش لیست
      }
      toast.success("قیمت با موفقیت ثبت شد");
    },
    onError: (e) => errorToast(e, "خطا در ثبت قیمت"),
  });
}

export function useUpdateOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOfferDTO }) =>
      offerService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: OFFER_KEYS.all });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success("پیشنهاد با موفقیت ویرایش شد");
    },
    onError: (e) => errorToast(e, "خطا در ویرایش"),
  });
}

export function useDeleteOffer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => offerService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: OFFER_KEYS.all });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success("پیشنهاد حذف شد");
    },
    onError: (e) => errorToast(e, "خطا در حذف"),
  });
}

export function useSellOffers() {
  return useMutation({
    mutationFn: (data: Parameters<typeof offerService.sell>[0]) =>
      offerService.sell(data).then((r) => r.data),
    onError: (e) => errorToast(e, 'خطا در ثبت قیمت‌ها'),
  });
}