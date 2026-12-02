'use client';
import { useMemo, useState } from 'react';
import { Plus, Edit3, Trash2, Eye, Globe, Lock } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns-jalali';
import { useSeosAdmin, useDeleteSeo } from '@/hooks/seo.hook';
import { SeoEntity } from '@/services/seo.service';
import DynamicTable from '@/components/DynamicTable';
import SearchBox from '@/components/admin/SearchBox';
import DialogDelete from '@/components/DialogDelete';
import DialogView from '@/components/DialogView';
import CustomButton from '@/components/CustomButton';
import { cn } from '@/lib/utils';

export default function AdminSeoPage() {
  const [selectedSeo, setSelectedSeo] = useState<SeoEntity | null>(null);
  const [seoId, setSeoId] = useState<string | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const searchParams = useSearchParams();

  const filters = useMemo(() => {
    const limit = searchParams.get('limit');
    const page = searchParams.get('page');
    return {
      limit: limit && !isNaN(Number(limit)) ? Number(limit) : undefined,
      page: page && !isNaN(Number(page)) ? Number(page) : undefined,
      search: searchParams.get('search') || undefined,
      group: searchParams.get('group') || undefined,
      isPublic: searchParams.get('isPublic') === 'true' ? true : searchParams.get('isPublic') === 'false' ? false : undefined,
    };
  }, [searchParams]);

  const { data, isLoading } = useSeosAdmin(filters);
  const { mutate: deleteMutate, isPending: deletePending } = useDeleteSeo();

  const columns: ColumnDef<SeoEntity>[] = useMemo(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && 'indeterminate')}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          className="border-admin-border"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          className="border-admin-border"
        />
      )
    },
    {
      accessorKey: 'pagePath',
      header: 'مسیر صفحه',
      cell: ({ row }) => <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400">{row.original.pagePath}</span>
    },
    {
      accessorKey: 'title',
      header: 'عنوان (Title)',
      cell: ({ row }) => <span className="text-xs line-clamp-1">{row.original.title || '-'}</span>
    },
    {
      accessorKey: 'isPublished',
      header: 'انتشار',
      cell: ({ row }) => (
        <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold", row.original.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
          {row.original.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
        </span>
      )
    },
    {
      accessorKey: 'noIndex',
      header: 'سئو (Index)',
      cell: ({ row }) => (
        <span className="text-xs flex items-center gap-1 text-muted-foreground">
          {row.original.noIndex ? <><Lock className="w-3 h-3 text-red-500"/> NoIndex</> : <><Globe className="w-3 h-3 text-emerald-500"/> Index</>}
        </span>
      )
    },
    {
      accessorKey: 'updatedAt',
      header: 'آخرین بروزرسانی',
      cell: ({ row }) => <span className="text-xs">{row.original.updatedAt ? format(new Date(row.original.updatedAt), "yyyy/MM/dd - HH:mm") : '-'}</span>
    },
    {
      id: 'actions',
      header: 'عملیات',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/admin/seo/${row.original.id}`} className="p-2 rounded-lg hover:bg-accent text-muted-foreground transition-colors" title="ویرایش">
            <Edit3 className="w-4 h-4" />
          </Link>
          <CustomButton onClick={() => setSelectedSeo(row.original)} iconStart={<Eye className="w-4 h-4" />} color="icon" className="p-2 rounded-lg hover:bg-accent transition-colors" />
          <CustomButton
            onClick={() => { setOpenDelete(true); setSeoId(row.original.id); }}
            iconStart={<Trash2 className="w-4 h-4" />}
            color="icon"
            className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
          />
        </div>
      )
    },
  ], []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black">مدیریت سئو و صفحات</h2>
          <p className="text-muted-foreground text-sm">مدیریت متادیتاهای سئو و محتوای صفحات ثابت ({data?.pagination?.total || 0})</p>
        </div>
        <Link href="/admin/seo/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-colors">
          <Plus className="w-5 h-5" /> صفحه جدید
        </Link>
      </div>

      <SearchBox
        isOrder={true}
        isPrice={false}
        placeHolder="جستجوی مسیر یا عنوان..."
        selects={[
          {
            children: [
              { id: 'ALL', name: 'همه' },
              { id: 'true', name: 'عمومی' },
              { id: 'false', name: 'مخفی' },
            ], label: 'وضعیت عمومی', placeHolder: 'انتخاب کنید', setValue: 'isPublic'
          }
        ]}
      />

      <DynamicTable
        limitPage={10}
        data={data?.items || []}
        columns={columns}
        totalRows={data?.pagination?.total || 0}
        nextPage={data?.pagination?.nextPage}
        prevPage={data?.pagination?.prevPage}
        isLoading={isLoading}
        onBulkDelete={() => {}}
      />

      <DialogDelete
        closeModal={() => setOpenDelete(false)}
        onDelete={() => {
          seoId && deleteMutate(seoId, { onSuccess: () => { setOpenDelete(false); setSeoId(null); } });
        }}
        open={openDelete}
        helpText="آیا از حذف این رکورد سئو اطمینان دارید؟"
        isPending={deletePending}
      />

      <DialogView
        open={selectedSeo?.id ? true : false}
        onOpenChange={() => setSelectedSeo(null)}
        title="جزئیات سئو"
        desc={`اطلاعات متادیتای صفحه: ${selectedSeo?.pagePath}`}
        options={[
          {
            head: 'متادیتای سئو',
            detail: [
              { name: 'Page Title', value: selectedSeo?.title || '-' },
              { name: 'Description', value: selectedSeo?.description || '-' },
              { name: 'Keywords', value: selectedSeo?.keywords || '-' },
              { name: 'Canonical', value: selectedSeo?.canonical || '-' },
              { name: 'Index', value: selectedSeo?.noIndex ? 'NoIndex ❌' : 'Index ✅' },
              { name: 'Follow', value: selectedSeo?.noFollow ? 'NoFollow ❌' : 'Follow ✅' },
            ]
          },
          {
            head: 'اطلاعات محتوا',
            detail: [
              { name: 'H1 (pageTitle)', value: selectedSeo?.pageTitle || '-' },
              { name: 'محتوا', value: selectedSeo?.content || '-' },
              { name: 'نمایش در فوتر', value: selectedSeo?.showInFooter ? 'بله' : 'خیر' },
              { name: 'ترتیب', value: selectedSeo?.sortOrder?.toString() },
            ]
          }
        ]}
      />
    </div>
  );
}