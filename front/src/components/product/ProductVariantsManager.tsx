'use client';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  X,
  Image as ImageIcon,
  Tag, ChevronDown, ChevronUp,
  Layers,
  Pen,
} from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import InputForm from '../inputs/InputForm';
import AutocompleteCustom from '../inputs/AutoCompleteCustom';
import CustomButton from '../CustomButton';
import ImgTag from '../ImgTag';
import DialogDelete from '../DialogDelete';
import PendingApi from '../PendingApi';
import { cn } from '@/lib/utils';
import { useColors } from '@/hooks/color.hook';
import {
  useAttributeDefinitions,
  useCreateVariant,
  useProductVariants,
  useDeleteVariant,
  useUpdateVariant,
} from '@/hooks/variant.hook';
import { CreateVariantDTO, VariantAttributeInput } from '@/services/variant.service';
import VariantGenerator from '../admin/VariantGenerator';

// ─────────────────────────────────────────────────────────
// Schema
// ─────────────────────────────────────────────────────────
export const VariantFormSchema = z.object({
  name: z.string().min(1, 'نام تنوع الزامی است'),
  colorId: z.string().optional().or(z.literal('')),
  image: z.string().optional().or(z.literal('')),
  attributes: z.array(
    z.object({
      attributeId: z.string(),
      value: z.string().optional(),
    })
  ),
});
export type VariantFormData = z.infer<typeof VariantFormSchema>;

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────
interface ProductVariantsManagerProps {
  productId?: string;
  categoryId?: string;
}

export default function ProductVariantsManager({
  productId,
  categoryId,
}: ProductVariantsManagerProps) {
  // اگر محصول ذخیره نشده باشد، چیزی برای مدیریت وجود ندارد
  if (!productId) {
    return (
      <div className="card p-6 text-center text-sm text-muted-foreground">
        برای مدیریت تنوع‌ها ابتدا محصول را ذخیره کنید.
      </div>
    );
  }
  return (
    <ProductVariantsManagerInner
      productId={productId}
      categoryId={categoryId}
    />
  );
}

function ProductVariantsManagerInner({
  productId,
  categoryId,
}: {
  productId: string;
  categoryId?: string;
}) {
  // ─── Data ─────────────────────────────────────────────
  const { data: colorData, isLoading: loadingColor } = useColors();
  const { data: attributeData, isLoading: loadingAttributes } =
    useAttributeDefinitions({ categoryId, noDetail: 'true' });
  const { data: variantsData, isLoading: loadingVariants } =
    useProductVariants(productId);
  const [open, setOpen] = useState(false);
  // ─── Mutations ────────────────────────────────────────
  const { mutate: createMutate, isPending: pendingCreate } = useCreateVariant();
  const { mutate: updateMutate, isPending: pendingUpdate } = useUpdateVariant();
  const { mutate: deleteMutate, isPending: pendingDelete } = useDeleteVariant();

  // ─── Local state ──────────────────────────────────────
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // ─── Form ─────────────────────────────────────────────
  const {
    register,
    reset,
    setValue,
    watch,
    getValues,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<VariantFormData>({
    resolver: zodResolver(VariantFormSchema),
    defaultValues: {
      name: '',
      colorId: '',
      image: '',
      attributes: [],
    },
  });

  const { fields, replace } = useFieldArray({
    control,
    name: 'attributes',
  });

  const colorId = watch('colorId');

  // ─── ساخت لیست پیش‌فرض ویژگی‌ها بر اساس دسته‌بندی ─────
  const defaultAttributes = useMemo(() => {
    const list = attributeData?.data || [];
    return list.map((att: any) => ({ attributeId: att.id, value: '' }));
  }, [attributeData]);

  // هر زمان که تعریف ویژگی‌ها تغییر کرد، فقط اگر در حالت «ایجاد» بودیم، فرم را همگام کن
  useEffect(() => {
    if (editingId) return;
    // فقط بخش attributes را جایگزین کن، بقیه مقادیر حفظ شوند
    const current = getValues('attributes') || [];
    const same = current.length === defaultAttributes.length &&
      current.every((c, i) => c.attributeId === defaultAttributes[i].attributeId);
    if (same) return;
    if (current.length === defaultAttributes.length) return;
    replace(defaultAttributes);
  }, [defaultAttributes, editingId, replace, getValues]);

  // ─── Reset ────────────────────────────────────────────
  const resetForm = () => {
    reset({
      name: '',
      colorId: '',
      image: '',
      attributes: defaultAttributes,
    });
    setEditingId(null);
  };

  // ─── Edit ─────────────────────────────────────────────
  const startEdit = (id: string) => {
    const target = variantsData?.find((item: any) => item.id === id);
    if (!target) return;

    const mergedAttributes =
      attributeData?.data?.map((att: any) => {
        const existing = target.attributes?.find(
          (a: any) => a.attributeId === att.id
        );
        return {
          attributeId: att.id,
          value: existing?.value || '',
        };
      }) || [];

    reset({
      name: target.name || '',
      colorId: target.colorId || '',
      image: target.image || '',
      attributes: mergedAttributes,
    });
    setEditingId(id);
  };

  // ─── Submit ───────────────────────────────────────────
  const onSubmit = (data: VariantFormData) => {

    const cleanedAttributes: VariantAttributeInput[] = (data.attributes || [])
      .filter((a): a is { attributeId: string; value: string } =>
        typeof a.value === 'string' && a.value.trim() !== ''
      )
      .map((a) => ({ attributeId: a.attributeId, value: a.value.trim() }));

    const body: CreateVariantDTO = {
      name: data.name.trim(),
      colorId: data.colorId || null,
      image: data.image?.trim() || undefined,
      attributes: cleanedAttributes,
      productId,
    };

    if (editingId) {
      updateMutate({ id: editingId, data: body }, { onSuccess: resetForm });
    } else {
      createMutate(body, { onSuccess: resetForm });
    }
  };

  // ─── Color options ────────────────────────────────────
  const colorOptions = useMemo(() => {
    return (colorData || []).map((c: any) => ({
      id: String(c.id),
      name: c.name,
      label: (
        <span
          className="w-4 h-4 rounded-full border border-white/20 shadow-sm shrink-0 inline-block"
          style={{
            backgroundColor: c.hexCode?.startsWith('#')
              ? c.hexCode
              : `#${c.hexCode}`,
          }}
        />
      ),
    }));
  }, [colorData]);

  // ─── Render ───────────────────────────────────────────
  return (
    <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 card text-slate-800 dark:text-slate-100 space-y-8">
      {loadingVariants && <PendingApi />}

      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-slate-200 dark:border-slate-800 text-right cursor-pointer group"
        aria-expanded={open}
      >
        <div>
          <h2 className="text-xl font-extrabold flex items-center gap-2 text-slate-900 dark:text-white">
            <Layers className="w-6 h-6 text-blue-600 dark:text-blue-500" />
            مدیریت تنوع‌های محصول (Variants)
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="inline-flex"
            >
              <ChevronDown className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            </motion.span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            برای هر تنوع، رنگ و ویژگی‌ها را تعریف کنید. قیمت و موجودی از بخش «Offers» مدیریت می‌شود.
          </p>
        </div>
        <span className="bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs px-3 py-1.5 rounded-full font-bold border border-blue-200 dark:border-blue-500/20">
          تعداد تنوع‌ها: {variantsData?.length || 0}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="variants-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            style={{ willChange: 'height' }}
            className="overflow-hidden"
          >
            <div className="space-y-8 pt-2">

              {/* Form */}
              <div className="bg-slate-50/80 dark:bg-accent/20 p-4 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-6">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-300 flex items-center gap-2">
                  {editingId ? (
                    <Edit3 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  ) : (
                    <Plus className="w-4 h-4 text-emerald-600 dark:text-green-400" />
                  )}
                  {editingId ? 'ویرایش تنوع انتخاب شده' : 'افزودن تنوع جدید'}
                </h3>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputForm
                      name="name"
                      label="نام تنوع (فارسی)"
                      register={register}
                      error={errors.name}
                      placeholder="مثال: قرمز - سایز XL"
                    />
                    <AutocompleteCustom
                      label="انتخاب رنگ"
                      onChange={(val) => setValue('colorId', val, { shouldValidate: true })}
                      options={colorOptions}
                      value={colorId}
                      placeholder={loadingColor ? 'صبر کنید ...' : 'انتخاب کنید'}
                      emptyText="هیچ رنگی یافت نشد"
                    />
                    <InputForm
                      name="image"
                      label="آدرس عکس (اختیاری)"
                      register={register}
                      error={errors.image}
                      placeholder="https://..."
                    />
                  </div>

                  {errors.colorId && (
                    <p className="text-xs text-rose-500 -mt-2">
                      {errors.colorId.message}
                    </p>
                  )}

                  {/* Attributes */}
                  {loadingAttributes ? (
                    <div className="text-xs text-slate-500 py-2">
                      در حال بارگذاری ویژگی‌ها...
                    </div>
                  ) : fields.length > 0 ? (
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
                      <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                        مقادیر ویژگی‌ها
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {fields.map((field, index) => {
                          const attInfo = attributeData?.data?.find(
                            (a: any) => a.id === field.attributeId
                          );
                          return (
                            <div key={field.id} className="space-y-1">
                              <input
                                type="hidden"
                                autoComplete="off"
                                {...register(
                                  `attributes.${index}.attributeId` as const
                                )}
                              />
                              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                {attInfo?.label}
                                {attInfo?.key ? ` (${attInfo.key})` : ''}
                              </label>
                              <input
                                type="text"
                                autoComplete="off"
                                placeholder={`مقدار ${attInfo?.label || ''}`}
                                {...register(`attributes.${index}.value` as const)}
                                className={cn(
                                  'w-full px-4 py-3 rounded-xl border border-border bg-background',
                                  'focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50',
                                  'transition-all duration-200',
                                  'disabled:opacity-50 disabled:cursor-not-allowed'
                                )}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="flex cursor-pointer items-center gap-1 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm transition-colors"
                      >
                        <X className="w-4 h-4" />
                        انصراف
                      </button>
                    )}
                    <CustomButton
                      type="button"
                      color="white"
                      onClick={handleSubmit(onSubmit)}
                      isPending={pendingCreate || pendingUpdate}
                      name={editingId ? 'بروزرسانی تنوع' : 'افزودن تنوع'}
                      iconEnd={
                        editingId ? (
                          <Pen className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              <VariantGenerator productId={productId} categoryId={categoryId} />

              {!variantsData?.length && (
                <CustomButton type="button" color="gray" name="تنوع پیش‌فرض (بدون رنگ و ویژگی)"
                  onClick={() => createMutate({ name: 'پیش‌فرض', colorId: null, attributes: [], productId })} />
              )}
              {/* List */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  لیست تنوع‌های ایجاد شده
                </h3>

                {!variantsData?.length ? (
                  <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl">
                    <p className="text-slate-500 text-sm">هیچ تنوعی اضافه نشده است.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 dir-rtl">
                    {variantsData.map((v: any) => {
                      const colorHex = v.color?.hexCode
                        ? v.color.hexCode.startsWith('#')
                          ? v.color.hexCode
                          : `#${v.color.hexCode}`
                        : null;
                      const isEditingThis = editingId === v.id;

                      return (
                        <div
                          key={v.id}
                          className={cn(
                            'relative overflow-hidden p-3 rounded-2xl border transition-all duration-200',
                            isEditingThis
                              ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-500/10 ring-2 ring-blue-500/30'
                              : 'border-slate-200 dark:border-slate-800/90 bg-white dark:bg-indigo-400/5 hover:border-slate-300 dark:hover:border-slate-700/80 shadow-sm dark:shadow-md'
                          )}
                        >
                          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                            {/* Info */}
                            <div className="flex items-start sm:items-center gap-4 min-w-0">
                              {v.image && v.image !== 'adad' ? (
                                <ImgTag
                                  src={v.image}
                                  alt={v.name}
                                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700/80 shrink-0 shadow-inner"
                                />
                              ) : (
                                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                                  <ImageIcon className="w-6 h-6 text-slate-400 dark:text-slate-600" />
                                </div>
                              )}
                              <div className="space-y-1.5 min-w-0">
                                <div className="font-bold text-base text-slate-900 dark:text-white truncate">
                                  {v.name}
                                </div>
                                <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500 dark:text-slate-400">
                                  {v.color && (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                                      {colorHex && (
                                        <span
                                          className="w-3 h-3 rounded-full border border-black/10 dark:border-white/20 shrink-0"
                                          style={{ backgroundColor: colorHex }}
                                        />
                                      )}
                                      <span>{v.color.name}</span>
                                    </span>
                                  )}
                                </div>
                                {v.attributes?.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {v.attributes.map((att: any) => (
                                      <span
                                        key={att.id}
                                        className="text-[11px] bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 flex items-center gap-1"
                                      >
                                        <span className="text-slate-500 dark:text-slate-500">
                                          {att.attribute?.label ||
                                            att.attribute?.key}
                                          :
                                        </span>
                                        <strong className="text-slate-800 dark:text-slate-200">
                                          {att.value}
                                        </strong>
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-200 dark:border-slate-800/80 shrink-0">
                              {isEditingThis ? (
                                <CustomButton
                                  color="iconDelete"
                                  iconStart={<X className="w-4 h-4" />}
                                  onClick={resetForm}
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => startEdit(v.id)}
                                  className="p-2.5 rounded-xl cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                                  title="ویرایش"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(v.id)}
                                className="p-2.5 rounded-xl cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-500 transition-colors"
                                title="حذف"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )
        }
      </AnimatePresence>
      {/* Delete dialog */}
      <DialogDelete
        closeModal={() => setDeleteTarget(null)}
        open={!!deleteTarget}
        helpText="حذف نوع محصول"
        isPending={pendingDelete}
        onDelete={() => {
          if (!deleteTarget) return;
          deleteMutate(deleteTarget, {
            onSuccess: () => {
              // اگر در حال ویرایش همین بود، فرم ریست شود
              if (editingId === deleteTarget) resetForm();
              setDeleteTarget(null);
            },
          });
        }}
      />
    </div >
  );
}