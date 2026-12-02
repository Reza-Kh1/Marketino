'use client';

import { useParams } from 'next/navigation';
import { ArrowRight, Loader2, Edit3, ImagePlus } from 'lucide-react';
import Link from 'next/link';
import { useBannersAdmin } from '@/hooks/banner.hook';
import { BannerForm } from './BannerForm';

export default function EditBannerPage() {
  const params = useParams();
  const id = (params?.id)?.toString() || '';
  if (id === 'new') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/banners"
            className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <ImagePlus className="w-7 h-7 text-primary" />
              ایجاد بنر جدید
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              بنر جدید را با جزئیات کامل ثبت کنید
            </p>
          </div>
        </div>
        <BannerForm />
      </div>
    );
  }

  // چون endpoint GET /banner/:id در بک‌اند نداریم، از لیست کش‌شده می‌گیریم
  const { data, isFetching, isError } = useBannersAdmin({ page: 1, limit: 1000 });
  const banner = data?.banners?.find((b) => b.id === id);

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !banner) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">بنر یافت نشد</p>
        <Link href="/admin/banners" className="text-primary hover:underline mt-4 inline-block">
          بازگشت به لیست بنرها
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/banners"
          className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors"
        >
          <ArrowRight className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Edit3 className="w-7 h-7 text-primary" />
            ویرایش بنر
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{banner.title}</p>
        </div>
      </div>
      <BannerForm banner={banner} />
    </div>
  );
}