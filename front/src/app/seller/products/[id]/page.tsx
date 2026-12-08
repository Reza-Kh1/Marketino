'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Loader2, Edit3, PackagePlus } from 'lucide-react';
import { ProductForm } from '@/components/admin/product-form';
import { useProductAdmin } from '@/hooks/product.hook';

function Header({ isNew, subtitle }: { isNew: boolean; subtitle?: string }) {
  const Icon = isNew ? PackagePlus : Edit3;
  return (
    <div className="flex items-center gap-3">
      <Link href="/admin/products" className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors">
        <ArrowRight className="w-5 h-5" />
      </Link>
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <Icon className="w-7 h-7 text-primary" />
          {isNew ? 'ایجاد محصول جدید' : 'ویرایش محصول'}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isNew ? 'ابتدا اطلاعات محصول را ذخیره کنید؛ سپس تنوع و قیمت قابل تعریف است' : subtitle}
        </p>
      </div>
    </div>
  );
}

export default function EditProductPage() {
  const params = useParams();
  const id = String(params?.id ?? '');
  const isNew = id === 'new';

  const { data, isLoading, isError } = useProductAdmin(isNew ? '' : id);

  if (!isNew && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isNew && (isError || !data)) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">محصول یافت نشد یا اجازه‌ی دسترسی ندارید</p>
        <Link href="/admin/products" className="text-primary hover:underline mt-4 inline-block">
          بازگشت به لیست محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header isNew={isNew} subtitle={data?.title} />
      <ProductForm isStore key={isNew ? 'new' : data!.id} product={isNew ? null : data} />
    </div>
  );
}