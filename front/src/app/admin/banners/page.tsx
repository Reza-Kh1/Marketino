'use client';
import { useMemo, useState } from 'react';
import { CheckCircle, Eye, Trash2, Plus, Edit3, Power, PowerOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import ImgTag from '@/components/ImgTag';
import { useSearchParams } from 'next/navigation';
import DynamicTable from '@/components/DynamicTable';
import { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@/components/ui/checkbox';
import DialogView from '@/components/DialogView';
import { format } from 'date-fns-jalali';
import SearchBox from '@/components/admin/SearchBox';
import CustomButton from '@/components/CustomButton';
import DialogDelete from '@/components/DialogDelete';
import {
  useBannersAdmin,
  useDeleteBanner,
} from '@/hooks/banner.hook';
import { BannerEntity } from '@/services/banner.service';

export default function AdminBannersPage() {
  const [selectedBanner, setSelectedBanner] = useState<BannerEntity | null>(null);
  const [bannerId, setBannerId] = useState<string | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const searchParams = useSearchParams();

  const filters = useMemo(() => {
    const limitParam = searchParams.get('limit');
    const pageParam = searchParams.get('page');
    return {
      limit: limitParam && !isNaN(Number(limitParam)) ? Number(limitParam) : undefined,
      page: pageParam && !isNaN(Number(pageParam)) ? Number(pageParam) : undefined,
      search: searchParams.get('search') || undefined,
      isActive:
        searchParams.get('isActive') && searchParams.get('isActive') !== 'ALL'
          ? searchParams.get('isActive')
          : undefined,
      order: searchParams.get('order') || undefined,
    };
  }, [searchParams]);

  const { data, isLoading } = useBannersAdmin(filters);
  const { mutate: deleteMutate, isPending: deletePending } = useDeleteBanner();
  // const { mutate: toggleMutate, isPending: togglePending } = useToggleBannerActive();

  const columns: ColumnDef<BannerEntity>[] = useMemo(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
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
        ),
      },
      {
        accessorKey: 'image',
        id: 'image',
        header: 'تصویر',
        cell: ({ row }) =>
          row.original.image ? (
            <ImgTag
              alt={row.original.title || '-'}
              src={row.original.image}
              className="w-16 h-10 rounded-lg object-cover"
            />
          ) : (
            '---'
          ),
      },
      {
        accessorKey: 'title',
        id: 'title',
        header: 'عنوان',
        cell: ({ row }) => <span className="text-xs">{row.original.title || '-'}</span>,
      },
      {
        accessorKey: 'subtitle',
        id: 'subtitle',
        header: 'زیرعنوان',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground line-clamp-1">
            {row.original.subtitle || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'position',
        id: 'position',
        header: 'موقعیت',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1 max-w-45">
            {row.original.position?.length ? (
              row.original.position.map((p) => (
                <span
                  key={p}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground whitespace-nowrap"
                >
                  {p}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">-</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'sortOrder',
        id: 'sortOrder',
        header: 'ترتیب',
        cell: ({ row }) => <span className="text-xs">{row.original.sortOrder ?? 0}</span>,
      },
      {
        accessorKey: 'clickCount',
        id: 'clickCount',
        header: 'کلیک',
        cell: ({ row }) => (
          <span className="text-xs">{row.original.clickCount?.toLocaleString() || 0}</span>
        ),
      },
      {
        accessorKey: 'startsAt',
        id: 'startsAt',
        header: 'تاریخ شروع',
        cell: ({ row }) => (
          <span className="text-xs">
            {row.original.startsAt
              ? format(new Date(row.original.startsAt), 'yyyy/MM/dd - HH:mm')
              : '-'}
          </span>
        ),
      },
      {
        accessorKey: 'endsAt',
        id: 'endsAt',
        header: 'تاریخ پایان',
        cell: ({ row }) => (
          <span className="text-xs">
            {row.original.endsAt
              ? format(new Date(row.original.endsAt), 'yyyy/MM/dd - HH:mm')
              : '-'}
          </span>
        ),
      },
      {
        accessorKey: 'isActive',
        id: 'isActive',
        header: 'وضعیت',
        cell: ({ row }) => (
          <span
            className={cn(
              'text-[10px] px-2 py-0.5 rounded-full font-bold',
              row.original.isActive
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-red-100 text-red-700'
            )}
          >
            {row.original.isActive ? 'فعال' : 'غیرفعال'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'عملیات',
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Link
              href={`/admin/banners/${row.original.id}`}
              className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              title="ویرایش"
            >
              <Edit3 className="w-4 h-4" />
            </Link>
            <CustomButton
              onClick={() => setSelectedBanner(row.original)}
              iconStart={<Eye className="w-4 h-4" />}
              color="icon"
              className="p-2 rounded-lg hover:bg-accent transition-colors"
            />
            <CustomButton
              isPending={deletePending}
              onClick={() => {
                setOpenDelete(true);
                setBannerId(row.original.id);
              }}
              iconStart={<Trash2 className="w-4 h-4" />}
              color="icon"
              className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
            />
          </div>
        ),
      },
    ],
    [deletePending]
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black">مدیریت بنرها</h2>
          <p className="text-muted-foreground text-sm">
            ایجاد، ویرایش و مدیریت بنرهای سایت ({data?.pagination?.total || 0})
          </p>
        </div>
        <Link
          href="/admin/banners/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          بنر جدید
        </Link>
      </div>

      {/* SearchBox */}
      <SearchBox
        isPrice={false}
        placeHolder="جستجو بنر"
        selects={[
          {
            children: [
              { id: 'ALL', name: 'همه' },
              { id: 'true', name: 'فعال' },
              { id: 'false', name: 'غیرفعال' },
            ],
            label: 'وضعیت',
            placeHolder: 'انتخاب کنید',
            setValue: 'isActive',
          },
        ]}
      />

      {/* Table */}
      <DynamicTable
        limitPage={10}
        data={data?.banners || []}
        columns={columns}
        totalRows={data?.pagination.total || 0}
        nextPage={data?.pagination.nextPage}
        prevPage={data?.pagination.prevPage}
        isLoading={isLoading}
        onBulkDelete={() => { }}
      />

      {/* Delete Dialog */}
      <DialogDelete
        closeModal={() => setOpenDelete(false)}
        onDelete={() => {
          bannerId &&
            deleteMutate(bannerId, {
              onSuccess: () => {
                setOpenDelete(false);
                setBannerId(null);
              },
            });
        }}
        open={openDelete}
        helpText="آیا از حذف این بنر اطمینان دارید؟"
        isPending={deletePending}
      />

      {/* View Dialog */}
      <DialogView
        open={selectedBanner?.id ? true : false}
        onOpenChange={() => setSelectedBanner(null)}
        title="مشاهده جزئیات بنر"
        desc="اطلاعات کامل بنر"
        options={[
          {
            head: 'اطلاعات اصلی',
            tags: [
              {
                name: 'شناسه بنر',
                value: selectedBanner?.id,
              },
              {
                name: 'تصویر دسکتاپ',
                img: selectedBanner?.image || '/placeholder-image.jpg',
              },
              ...(selectedBanner?.imageMobile
                ? [
                  {
                    name: 'تصویر موبایل',
                    img: selectedBanner?.imageMobile,
                  },
                ]
                : []),
              {
                name: 'وضعیت',
                value: (
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-bold',
                      selectedBanner?.isActive
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    )}
                  >
                    {selectedBanner?.isActive ? 'فعال' : 'غیرفعال'}
                  </span>
                ),
              },
            ],
            detail: [
              { name: 'عنوان', value: selectedBanner?.title || '-' },
              { name: 'زیرعنوان', value: selectedBanner?.subtitle || '-' },
              { name: 'لینک', value: selectedBanner?.link || '-' },
              { name: 'کمپین', value: selectedBanner?.campaign || '-' },
              {
                name: 'ترتیب نمایش',
                value: String(selectedBanner?.sortOrder ?? 0),
              },
            ],
          },
          {
            head: 'دکمه CTA',
            detail: [
              { name: 'متن دکمه', value: selectedBanner?.ctaText || '-' },
              {
                name: 'رنگ متن',
                value: selectedBanner?.ctaColor ? (
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded border"
                      style={{ backgroundColor: selectedBanner.ctaColor }}
                    />
                    <span className="text-xs font-mono">{selectedBanner.ctaColor}</span>
                  </div>
                ) : (
                  '-'
                ),
              },
              {
                name: 'رنگ پس‌زمینه',
                value: selectedBanner?.ctaBg ? (
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded border"
                      style={{ backgroundColor: selectedBanner.ctaBg }}
                    />
                    <span className="text-xs font-mono">{selectedBanner.ctaBg}</span>
                  </div>
                ) : (
                  '-'
                ),
              },
            ],
          },
          {
            head: 'موقعیت‌های نمایش',
            detail: [
              {
                name: 'موقعیت‌ها',
                value: selectedBanner?.position?.length ? (
                  <div className="flex flex-wrap gap-1">
                    {selectedBanner.position.map((p) => (
                      <span
                        key={p}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                ) : (
                  '-'
                ),
              },
              {
                name: 'تعداد کلیک',
                value: selectedBanner?.clickCount?.toLocaleString() || '0',
              },
            ],
          },
          {
            head: 'تاریخ‌ها',
            detail: [
              {
                name: 'تاریخ شروع',
                value: selectedBanner?.startsAt
                  ? format(new Date(selectedBanner.startsAt), 'dd MMMM yyyy ساعت HH:mm')
                  : '-',
              },
              {
                name: 'تاریخ پایان',
                value: selectedBanner?.endsAt
                  ? format(new Date(selectedBanner.endsAt), 'dd MMMM yyyy ساعت HH:mm')
                  : '-',
              },
              {
                name: 'تاریخ ایجاد',
                value:
                  selectedBanner?.createdAt &&
                  format(new Date(selectedBanner.createdAt), 'dd MMMM yyyy ساعت HH:mm'),
              },
              {
                name: 'آخرین بروزرسانی',
                value:
                  selectedBanner?.updatedAt &&
                  format(new Date(selectedBanner.updatedAt), 'dd MMMM yyyy ساعت HH:mm'),
              },
            ],
          },
        ]}
      />
    </div>
  );
}