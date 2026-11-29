// users-admin.page.tsx
'use client';

import { useMemo, useState } from 'react';
import {
  User as UserIcon,
  Edit,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Users,
  ShieldCheck,
  ShieldX,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import PendingApi from '@/components/PendingApi';
import DynamicTable from '@/components/DynamicTable';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ColumnDef } from '@tanstack/react-table';
import { Checkbox } from '@/components/ui/checkbox';
import DialogView from '@/components/DialogView';
import SearchBox from '@/components/admin/SearchBox';
import { useSearchParams } from 'next/navigation';
import TooltipCustom from '@/components/TooltipCustom';
import { Badge } from '@/components/ui/badge';
import ImgTag from '@/components/ImgTag';
import { useUsersAdmin, useToggleUserActive } from '@/hooks/user.hook';
import { UserResponseEntity, UserRole } from '@/services/user.service';
import CustomButton from '@/components/CustomButton';
import AutocompleteCustom from '@/components/inputs/AutoCompleteCustom';
import { dataPermissions } from './[id]/UserForm';

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  buyer: {
    label: 'خریدار',
    className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  seller: {
    label: 'فروشنده',
    className: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
  admin: {
    label: 'ادمین',
    className: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
  },
  superAdmin: {
    label: 'سوپر ادمین',
    className: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  },
};

export default function AdminUsersPage() {
  const [modalMode, setModalMode] = useState<'view' | null>(null);
  const [selectUser, setSelectUser] = useState<UserResponseEntity | null>(null);
  const { mutate: toggleActiveMutate, isPending: pendingToggle } = useToggleUserActive();
  const { refresh } = useRouter();
  const searchParams = useSearchParams();

  const closeModal = () => {
    setModalMode(null);
    setSelectUser(null);
  };

  const filters = useMemo(() => {
    const limitParam = searchParams.get('limit');
    const pageParam = searchParams.get('page');
    const orderParam = searchParams.get('order');
    const searchParam = searchParams.get('search');
    const sortByParam = searchParams.get('sortBy');
    const roleParam = searchParams.get('role');
    const isActiveParam = searchParams.get('isActive');
    const isVerifiedParam = searchParams.get('isVerified');

    return {
      limit: limitParam && !isNaN(Number(limitParam)) ? Number(limitParam) : undefined,
      order: orderParam === 'asc' || orderParam === 'desc' ? (orderParam as 'asc' | 'desc') : undefined,
      page: pageParam && !isNaN(Number(pageParam)) ? Number(pageParam) : undefined,
      ...(roleParam && roleParam !== 'ALL' && { role: roleParam }),
      ...(isActiveParam && isActiveParam !== 'ALL' && { isActive: isActiveParam }),
      ...(isVerifiedParam && isVerifiedParam !== 'ALL' && { isVerified: isVerifiedParam }),
      ...(searchParam && { search: searchParam }),
    };
  }, [searchParams]);

  const { data: usersData, isError, isFetching } = useUsersAdmin(filters);

  const columns: ColumnDef<UserResponseEntity>[] = useMemo(
    () => [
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
        ),
      },
      {
        accessorKey: 'avatar',
        id: 'avatar',
        header: 'آواتار',
        cell: ({ row }) =>
          row.original.avatar ? (
            <ImgTag
              src={row.original.avatar}
              alt={row.original.username}
              className="w-10 h-10 rounded-full object-cover border border-admin-border"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-admin-border">
              <UserIcon className="w-5 h-5 text-muted-foreground" />
            </div>
          ),
      },
      {
        accessorKey: 'username',
        id: 'username',
        header: 'نام کاربری',
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="text-sm font-medium">{row.original.username}</span>
            <span className="text-[10px] text-muted-foreground">
              {row.original.firstName || row.original.lastName
                ? `${row.original.firstName ?? ''} ${row.original.lastName ?? ''}`
                : '-'}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'email',
        id: 'email',
        header: 'ایمیل',
        cell: ({ row }) => <span className="text-xs">{row.original.email || '-'}</span>,
      },
      {
        accessorKey: 'phone',
        id: 'phone',
        header: 'تلفن',
        cell: ({ row }) => <span className="text-xs">{row.original.phone || '-'}</span>,
      },
      {
        accessorKey: 'role',
        id: 'role',
        header: 'نقش',
        cell: ({ row }) => {
          const role = row.original.role;
          const config = roleConfig[role];
          return (
            <span
              className={cn(
                'text-xs px-2 py-1 rounded-full border inline-flex items-center gap-1',
                config?.className || 'bg-gray-500/10 text-gray-600 dark:text-gray-400'
              )}
            >
              {config?.label || role || '-'}
            </span>
          );
        },
      },
      {
        accessorKey: 'isVerified',
        id: 'isVerified',
        header: 'تایید',
        cell: ({ row }) => (
          <Badge variant={row.original.isVerified ? 'default' : 'secondary'} className="text-[10px]">
            {row.original.isVerified ? 'تایید شده' : 'تایید نشده'}
          </Badge>
        ),
      },
      {
        accessorKey: 'isActive',
        id: 'isActive',
        header: 'فعال',
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? 'default' : 'destructive'} className="text-[10px]">
            {row.original.isActive ? 'فعال' : 'غیرفعال'}
          </Badge>
        ),
      },
      {
        accessorKey: 'createdAt',
        id: 'createdAt',
        header: 'تاریخ ایجاد',
        cell: ({ row }) => (
          <span className="text-xs">
            {new Date(row.original.createdAt).toLocaleDateString('fa-IR') || '-'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'عملیات',
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <TooltipCustom placeHolder={row.original.isActive ? 'غیرفعال کردن' : 'فعال کردن'}>
              <Button
                onClick={() => toggleActiveMutate(row.original.id)}
                disabled={pendingToggle}
                variant="ghost"
                size="sm"
                className={cn(
                  'h-8 w-8 p-0 cursor-pointer',
                  row.original.isActive ? 'hover:bg-red-500/20' : 'hover:bg-green-500/20'
                )}
              >
                {row.original.isActive ? (
                  <ShieldX className="w-4 h-4 text-red-500" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                )}
              </Button>
            </TooltipCustom>

            <TooltipCustom placeHolder="ویرایش">
              <Link href={`/admin/users/${row.original.id}`}>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-admin-destructive/20">
                  <Edit className="w-4 h-4" />
                </Button>
              </Link>
            </TooltipCustom>

            <TooltipCustom placeHolder="مشاهده">
              <Button
                onClick={() => {
                  setSelectUser(row.original);
                  setModalMode('view');
                }}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 hover:bg-admin-destructive/20"
              >
                <Eye className="w-4 h-4" />
              </Button>
            </TooltipCustom>
          </div>
        ),
      },
    ],
    [usersData]
  );

  if (isError)
    return (
      <div className="text-center py-20">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
        <button onClick={refresh} className="text-primary font-bold">
          تلاش مجدد
        </button>
      </div>
    );

  if (isFetching) return <PendingApi />;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black mb-1">مدیریت کاربران</h2>
          <p className="text-muted-foreground text-sm">
            {usersData?.pagination?.total || 0} کاربر
          </p>
        </div>
        <Link href="/admin/users/create-new-user">
          <CustomButton
            color="white"
            name="ایجاد کاربر جدید"
            iconStart={<Plus className="w-4 h-4" />}
          />
        </Link>
      </div>

      <SearchBox
        selects={[
          {
            label: 'نقش کاربر',
            placeHolder: 'انتخاب کنید',
            setValue: 'role',
            children: [
              { id: 'ALL', name: 'نمایش همه' },
              { id: 'buyer', name: 'خریدار' },
              { id: 'seller', name: 'فروشنده' },
              { id: 'admin', name: 'ادمین' },
              { id: 'superAdmin', name: 'سوپر ادمین' },
            ],
          },
          {
            label: 'وضعیت فعالیت',
            placeHolder: 'انتخاب کنید',
            setValue: 'isActive',
            children: [
              { id: 'ALL', name: 'نمایش همه' },
              { id: 'true', name: 'فعال' },
              { id: 'false', name: 'غیرفعال' },
            ],
          },
          {
            label: 'وضعیت تایید',
            placeHolder: 'انتخاب کنید',
            setValue: 'isVerified',
            children: [
              { id: 'ALL', name: 'نمایش همه' },
              { id: 'true', name: 'تایید شده' },
              { id: 'false', name: 'تایید نشده' },
            ],
          }
        ]}
        inputs={[
          { label: 'جستجو', name: 'search', placeholder: 'نام کاربری، ایمیل یا تلفن ...' },
        ]}
      />

      <DynamicTable
        data={usersData?.users || []}
        columns={columns}
        totalRows={usersData?.pagination?.total || 0}
        isLoading={isFetching}
        onBulkDelete={() => { }}
        nextPage={usersData?.pagination?.nextPage}
        prevPage={usersData?.pagination?.prevPage}
      />

      <DialogView
        open={modalMode === 'view'}
        title="جزئیات کاربر"
        setOpen={closeModal}
        options={[
          {
            head: 'اطلاعات اصلی',
            detail: [
              { name: 'شناسه', value: selectUser?.id || '-' },
              { name: 'آواتار', img: selectUser?.avatar || '-' },
              { name: 'نام کاربری', value: selectUser?.username || '-' },
              { name: 'ایمیل', value: selectUser?.email || '-' },
              { name: 'تلفن', value: selectUser?.phone || '-' },
              { name: 'نام', value: selectUser?.firstName || '-' },
              { name: 'نام خانوادگی', value: selectUser?.lastName || '-' },
              {
                name: 'نقش',
                value: selectUser?.role ? roleConfig[selectUser.role]?.label || selectUser.role : '-',
              },
              { name: 'فعال', value: selectUser?.isActive ? 'فعال' : 'غیرفعال' },
              { name: 'تایید شده', value: selectUser?.isVerified ? 'بله' : 'خیر' },
              { name: 'ایمیل تایید شده', value: selectUser?.emailVerified ? 'بله' : 'خیر' },
              { name: 'تنظیم پسورد', value: selectUser?.hasSetPassword ? 'بله' : 'خیر' },
              { name: 'تاریخ ایجاد', value: selectUser?.createdAt ? new Date(selectUser.createdAt).toLocaleDateString('fa-IR') : '-' },
              { name: 'آخرین ورود', value: selectUser?.lastLogin ? new Date(selectUser.lastLogin).toLocaleDateString('fa-IR') : '-' },
              {
                name: 'لیست دسترسی ها',
                value:
                  <AutocompleteCustom
                    multiple
                    onChange={() => { }}
                    disabled
                    value={selectUser?.permissions || []}
                    label=""
                    options={dataPermissions}
                    placeholder={'انتخاب دسترسی'}
                    emptyText='بدون دسترسی'
                  />
              },
            ],
          },
        ]}
      />
    </div>
  );
}