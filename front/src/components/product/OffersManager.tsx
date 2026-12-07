'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
    Plus, Trash2, Edit3, X, Tag, Layers, DollarSign, PackageCheck,
    Pen, Sparkles, Percent, Store, TrendingDown, CheckCircle2,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { format } from 'date-fns-jalali';

import InputForm from '../inputs/InputForm';
import CustomButton from '../CustomButton';
import DialogDelete from '../DialogDelete';
import PendingApi from '../PendingApi';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import { useProductVariants } from '@/hooks/variant.hook';
import {
    useProductOffers,
    useCreateOffer,
    useUpdateOffer,
    useDeleteOffer,
} from '@/hooks/offer.hook';
import { OfferFormData, OfferFormSchema } from '@/schemas/offer.schema';
import { OfferEntity } from '@/services/offer.service';
import { useDiscountsList } from '@/hooks/discount.hook';
import AutocompleteCustom from '../inputs/AutoCompleteCustom';

interface OffersManagerProps {
    productId?: string;
}

export default function OffersManager({ productId }: OffersManagerProps) {
    if (!productId) return null;
    return <OffersManagerInner productId={productId} />;
}

function OffersManagerInner({ productId }: { productId: string }) {
    const { storeId } = useAuth();
    const { data: variants, isLoading: loadingVariants } = useProductVariants(productId);
    const { data: offersData, isLoading: loadingOffers } = useProductOffers(productId);
    const { data: discountData } = useDiscountsList();

    const { mutate: createOffer, isPending: pendingCreate } = useCreateOffer();
    const { mutate: updateOffer, isPending: pendingUpdate } = useUpdateOffer();
    const { mutate: deleteOffer, isPending: pendingDelete } = useDeleteOffer();

    // کدام variant/offer در حال ویرایش است
    const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
    const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
    const [deleteOfferId, setDeleteOfferId] = useState<string | null>(null);

    const offersByVariant = useMemo(() => {
        const map = new Map<string, OfferEntity[]>();
        (offersData?.offers || []).forEach((o) => {
            const arr = map.get(o.variantId) || [];
            arr.push(o);
            map.set(o.variantId, arr);
        });
        return map;
    }, [offersData]);

    const discountOptions = useMemo(
        () =>
            (discountData || []).map((d: any) => ({
                id: d.id,
                name: `${d.code} (${d.type === 'percentage' ? `${d.value}%` : `${Number(d.value).toLocaleString()} تومان`})`,
            })),
        [discountData]
    );

    const resetForm = () => {
        setEditingOfferId(null);
        setEditingVariantId(null);
    };

    if (loadingVariants || loadingOffers) return <PendingApi />;

    if (!variants?.length) {
        return (
            <div className="card p-6 text-center text-sm text-muted-foreground">
                هنوز تنوعی برای این محصول ثبت نشده است.
            </div>
        );
    }

    return (
        <div className="w-full space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-sm font-bold flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    قیمت‌ها و موجودی (Offers)
                </h3>
                <span className="text-xs bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-500/20">
                    {variants.length} تنوع
                </span>
            </div>

            <div className="space-y-5">
                {variants.map((v: any) => {
                    const variantOffers = offersByVariant.get(v.id) || [];
                    const myOffer = variantOffers.find((o) => o.storeId === storeId);
                    const competitors = variantOffers.filter((o) => o.storeId !== storeId);
                    const cheapestCompetitor = competitors
                        .slice()
                        .sort((a, b) => Number(a.effectivePrice) - Number(b.effectivePrice))[0];

                    const isEditingThis = editingVariantId === v.id;

                    return (
                        <div
                            key={v.id}
                            className={cn(
                                'rounded-2xl border bg-white dark:bg-indigo-400/5 shadow-sm overflow-hidden transition-all',
                                isEditingThis
                                    ? 'border-amber-400 ring-2 ring-amber-400/30'
                                    : 'border-slate-200 dark:border-slate-800'
                            )}
                        >
                            {/* ─── هدر Variant ─── */}
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
                                <div className="flex items-center gap-3 min-w-0">
                                    {v.color?.hexCode && (
                                        <span
                                            className="w-4 h-4 rounded-full border border-black/10 dark:border-white/20 shrink-0"
                                            style={{ backgroundColor: v.color.hexCode }}
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <div className="font-bold text-sm truncate">{v.name}</div>
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {v.attributes?.map((a: any) => (
                                                <span
                                                    key={a.id}
                                                    className="text-[10px] px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                                                >
                                                    <span className="text-slate-500">
                                                        {a.attribute?.label}:
                                                    </span>{' '}
                                                    <strong>{a.value}</strong>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs text-slate-500">
                                    {variantOffers.length} فروشنده
                                </div>
                            </div>

                            {/* ─── بدنه: لیست Offerها + فرم ─── */}
                            <div className="p-3 space-y-3">
                                {/* Offerهای رقبا */}
                                {competitors.length > 0 && (
                                    <div className="space-y-2">
                                        <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                                            <Store className="w-3 h-3" />
                                            سایر فروشندگان
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {competitors.map((o) => {
                                                const isCheapest =
                                                    cheapestCompetitor &&
                                                    cheapestCompetitor.id === o.id;
                                                return (
                                                    <div
                                                        key={o.id}
                                                        className={cn(
                                                            'flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs',
                                                            isCheapest
                                                                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'
                                                                : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            {isCheapest && (
                                                                <TrendingDown className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                                            )}
                                                            <span className="truncate font-medium">
                                                                {o.store?.name || 'فروشنده'}
                                                            </span>
                                                        </div>
                                                        <div className="text-left shrink-0">
                                                            <div className="font-black text-sm">
                                                                {Number(o.effectivePrice).toLocaleString()}{' '}
                                                                <span className="text-[10px] font-normal text-slate-500">
                                                                    تومان
                                                                </span>
                                                            </div>
                                                            <div className="text-[10px] text-slate-500">
                                                                موجودی: {o.quantity}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Offer من (اگر وجود دارد) */}
                                {myOffer && !isEditingThis && (
                                    <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30">
                                        <div className="flex items-center gap-2 text-xs text-blue-700 dark:text-blue-300">
                                            <CheckCircle2 className="w-4 h-4" />
                                            <span className="font-bold">قیمت شما</span>
                                            <span
                                                className={cn(
                                                    'text-[10px] px-2 py-0.5 rounded-full border',
                                                    myOffer.status === 'active'
                                                        ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                                                        : 'bg-slate-100 text-slate-600 border-slate-300'
                                                )}
                                            >
                                                {myOffer.status === 'active' ? 'فعال' : myOffer.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <div className="font-black text-sm">
                                                    {Number(myOffer.effectivePrice).toLocaleString()}{' '}
                                                    <span className="text-[10px] font-normal text-slate-500">
                                                        تومان
                                                    </span>
                                                </div>
                                                <div className="text-[10px] text-slate-500">
                                                    موجودی: {myOffer.quantity}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingOfferId(myOffer.id);
                                                        setEditingVariantId(v.id);
                                                    }}
                                                    className="p-2 rounded-lg bg-white dark:bg-slate-900 border hover:bg-amber-50 hover:text-amber-600 transition"
                                                    title="ویرایش"
                                                >
                                                    <Edit3 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteOfferId(myOffer.id)}
                                                    className="p-2 rounded-lg bg-white dark:bg-slate-900 border hover:bg-rose-50 hover:text-rose-600 transition"
                                                    title="حذف"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* فرم ثبت/ویرایش */}
                                {(isEditingThis || (!myOffer && !isEditingThis)) && (
                                    <OfferForm
                                        variantId={v.id}
                                        offer={isEditingThis ? (myOffer ?? null) : null}
                                        discountOptions={discountOptions}
                                        isPending={pendingCreate || pendingUpdate}
                                        onCancel={() => resetForm()}
                                        onSubmit={(data) => {
                                            if (myOffer && isEditingThis) {
                                                updateOffer(
                                                    { id: myOffer.id, data },
                                                    { onSuccess: () => resetForm() }
                                                );
                                            } else {
                                                createOffer(
                                                    {
                                                        variantId: v.id,
                                                        price: data.price,
                                                        quantity: data.quantity,
                                                        sellerSku: data.sellerSku || undefined,
                                                        discountId: data.discountId || null,
                                                    },
                                                    { onSuccess: () => resetForm() }
                                                );
                                            }
                                        }}
                                    />
                                )}

                                {/* اگر offer دارد و ویرایش نمی‌کند و competitor هم نیست */}
                                {!myOffer && !isEditingThis && competitors.length === 0 && (
                                    <div className="text-center text-xs text-slate-500 py-2">
                                        هنوز هیچ قیمتی برای این تنوع ثبت نشده — شما اولین نفر باشید!
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            <DialogDelete
                closeModal={() => setDeleteOfferId(null)}
                open={!!deleteOfferId}
                onDelete={() => {
                    if (deleteOfferId) {
                        deleteOffer(deleteOfferId, {
                            onSuccess: () => setDeleteOfferId(null),
                        });
                    }
                }}
                helpText="حذف قیمت شما برای این تنوع"
                isPending={pendingDelete}
            />
        </div>
    );
}

// ─── فرم ثبت/ویرایش ──────────────────────────────────────
function OfferForm({
    variantId,
    offer,
    discountOptions,
    onSubmit,
    onCancel,
    isPending,
}: {
    variantId: string;
    offer: OfferEntity | null;
    discountOptions: { id: string; name: string }[];
    onSubmit: (data: OfferFormData) => void;
    onCancel: () => void;
    isPending: boolean;
}) {
    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(OfferFormSchema),
        defaultValues: {
            price: offer ? Number(offer.price) : ("" as any),
            quantity: offer ? offer.quantity : ("" as any),
            sellerSku: offer?.sellerSku || "",
            discountId: offer?.discountId || "",
            status: offer?.status || "active",
        },
    });

    useEffect(() => {
        reset({
            price: offer ? Number(offer.price) : ("" as any),
            quantity: offer ? offer.quantity : ("" as any),
            sellerSku: offer?.sellerSku || "",
            discountId: offer?.discountId || "",
            status: offer?.status || "active",
        });
    }, [offer?.id]);

    const discountId = watch("discountId");

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
        >
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                {offer ? (
                    <>
                        <Pen className="w-3 h-3 text-amber-500" /> ویرایش قیمت شما
                    </>
                ) : (
                    <>
                        <Plus className="w-3 h-3 text-emerald-600" /> ثبت قیمت جدید
                    </>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InputForm
                    name="price"
                    label="قیمت (تومان)"
                    register={register}
                    error={errors.price as any}
                    placeholder="مثال: 250000"
                    type="number"
                />
                <InputForm
                    name="quantity"
                    label="موجودی"
                    register={register}
                    error={errors.quantity as any}
                    placeholder="مثال: 10"
                    type="number"
                />
                <InputForm
                    name="sellerSku"
                    label="کد داخلی (اختیاری)"
                    register={register}
                    error={errors.sellerSku}
                    placeholder="SKU"
                />
            </div>

            {discountOptions.length > 0 && (
                <AutocompleteCustom
                    label="تخفیف (اختیاری)"
                    onChange={(val) => setValue("discountId", val)}
                    options={discountOptions}
                    value={discountId || ""}
                    placeholder="انتخاب تخفیف"
                    emptyText="تخفیفی موجود نیست"
                />
            )}

            <div className="flex items-center justify-end gap-2">
                {offer && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        <X className="w-3 h-3" /> انصراف
                    </button>
                )}
                <CustomButton
                    type="submit"
                    color="white"
                    isPending={isPending}
                    name={offer ? "بروزرسانی قیمت" : "ثبت قیمت"}
                    iconEnd={offer ? <Pen className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                />
            </div>
        </form>
    );
}