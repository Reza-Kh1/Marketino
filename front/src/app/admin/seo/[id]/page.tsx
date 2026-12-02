'use client';
import { useParams } from 'next/navigation';
import { ArrowRight, Loader2, Edit3, FileCode2 } from 'lucide-react';
import Link from 'next/link';
import { SeoForm } from './SeoForm';
import { useSeoAdmin } from '@/hooks/seo.hook';

export default function EditSeoPage() {
  const params = useParams();
  const id = (params?.id)?.toString() || '';

  if (id === 'new') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/admin/seo" className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors">
            <ArrowRight className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2"><FileCode2 className="w-7 h-7 text-primary" /> ایجاد صفحه جدید</h1>
            <p className="text-sm text-muted-foreground mt-1">تنظیمات سئو و محتوای صفحه را وارد کنید</p>
          </div>
        </div>
        <SeoForm />
      </div>
    );
  }

  const { data, isFetching, isError } = useSeoAdmin(id);

  if (isFetching) return <div className="flex items-center justify-center min-h-100"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (isError || !data) return <div className="text-center py-20 text-muted-foreground">صفحه یافت نشد</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/seo" className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2"><Edit3 className="w-7 h-7 text-primary" /> ویرایش تنظیمات</h1>
          <p className="text-sm text-muted-foreground mt-1">{data.pagePath}</p>
        </div>
      </div>
      <SeoForm seo={data} />
    </div>
  );
}