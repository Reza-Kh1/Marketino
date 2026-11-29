// user-edit.page.tsx
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import CustomButton from '@/components/CustomButton';
import MotionWrapper from '@/components/motion/MotionWrapper';
import { useRouter } from 'next/navigation';
import InputForm from '@/components/inputs/InputForm';
import UploadMedia from '@/components/upload/UploadMedia';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';
import { useCreateUserAdmin, useUpdateUserAdmin } from '@/hooks/user.hook';
import { UserDetailEntity, UserRole } from '@/services/user.service';
import SelectCustom from '@/components/inputs/SelectCustom';
import { userFormSchema, UserFormValues } from '@/schemas/users.schema';
import AutocompleteCustom from '@/components/inputs/AutoCompleteCustom';
import { toast } from 'sonner';

export const dataPermissions = [
    { name: 'داشبورد', id: 'dashboard' },
    { name: 'تسویه حساب', id: 'checkouts' },
    { name: 'سفارشات فروشنده', id: 'orders-store' },
    { name: 'سبد خرید', id: 'carts' },
    { name: 'تخفیف ها', id: 'discounts' },
    { name: 'بنر ها', id: 'banners' },
    { name: 'محصولات', id: 'products' },
    { name: 'وریانت', id: 'variant' },
    { name: 'نظرات محصولات', id: 'reviews-product' },
    { name: 'نظرات فروشنده', id: 'reviews-store' },
    { name: 'پرسش و پاسخ', id: 'qna' },
    { name: 'کاربران', id: 'users' },
    { name: 'فروشندگان', id: 'stores' },
    { name: 'دسته بندی', id: 'categories' },
    { name: 'تیکت', id: 'tickets' },
    { name: 'گزارشات', id: 'reports' },
    { name: 'رسانه', id: 'media' },
    { name: 'رنگ', id: 'colors' },
    { name: 'برند', id: 'brand' },
    { name: 'شهر و استان', id: 'city' },
    { name: 'اعلان ها', id: 'notifications' },
    { name: 'تنظیمات', id: 'settings' },
]

export default function UserForm({ user }: { user?: UserDetailEntity }) {
    const router = useRouter();
    const { mutate: updateUser, isPending } = useUpdateUserAdmin();
    const { mutate: createUser, isPending: pendingCreate } = useCreateUserAdmin();

    const {
        register,
        reset,
        setValue,
        watch,
        getValues,
        handleSubmit,
        formState: { errors },
    } = useForm<UserFormValues>({
        resolver: zodResolver(userFormSchema),
        defaultValues: {
            username: '',
            email: '',
            phone: '',
            password: '',
            firstName: '',
            lastName: '',
            avatar: '',
            role: 'buyer',
            permissions: [],
            isActive: 'true',
            isVerified: 'false',
            emailVerified: 'false',
        },
    });

    const role = watch('role');
    const isActive = watch('isActive');
    const isVerified = watch('isVerified');
    const emailVerified = watch('emailVerified');
    const permissions = watch('permissions');

    useEffect(() => {
        if (user) {
            reset({
                username: user.username || '',
                email: user.email || '',
                phone: user.phone || '',
                password: '',
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                avatar: user.avatar || '',
                role: user.role || 'buyer',
                permissions: user.permissions || [],
                isActive: user.isActive ? 'true' : 'false',
                isVerified: user.isVerified ? 'true' : 'false',
                emailVerified: user.emailVerified ? 'true' : 'false',
            });
        }
    }, [user, reset]);

    const onSubmit = (data: UserFormValues) => {
        const body = {
            username: data.username,
            email: data.email,
            phone: data.phone || undefined,
            firstName: data.firstName || undefined,
            lastName: data.lastName || undefined,
            avatar: data.avatar || undefined,
            role: data.role as UserRole,
            permissions: data.permissions || [],
            isActive: data.isActive === 'true',
            isVerified: data.isVerified === 'true',
            emailVerified: data.emailVerified === 'true',
            ...(data.password && { password: data.password }),
        };
        if (user?.id) {
            updateUser(
                { id: user.id, data: body },
                {
                    onSuccess: () => {
                        router.push('/admin/users');
                    },
                }
            );
        } else {
            if (!body.password) {
                toast.error('پسورد اجباری است')
                return
            }
            createUser(
                { data: body },
                {
                    onSuccess: () => {
                        router.push('/admin/users');
                    },
                }
            );
        }

    };

    const onError = (err: any) => {
        console.log(err);
    };

    const getValidArray = (value: string | undefined): string[] => {
        return value ? [value] : [];
    };

    return (
        <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold">ویرایش کاربر</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        اطلاعات کاربر را ویرایش کنید
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {user?.id &&
                        <Badge variant="outline" className="mr-auto">
                            {user?.role === 'buyer' && 'خریدار'}
                            {user?.role === 'seller' && 'فروشنده'}
                            {user?.role === 'admin' && 'ادمین'}
                            {user?.role === 'superAdmin' && 'سوپر ادمین'}
                        </Badge>
                    }
                    <CustomButton
                        name={isPending || pendingCreate ? 'در حال ثبت...' : user?.id ? 'بروزرسانی کاربر' : 'ایجاد کاربر'}
                        disabled={isPending || pendingCreate}
                        type="submit"
                        iconStart={
                            isPending ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Save className="w-5 h-5" />
                            )
                        }
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info */}
                    <div className="card p-4 space-y-4">
                        <InputForm
                            label="نام کاربری"
                            name="username"
                            placeholder="مثال: ali_rezaei"
                            register={register}
                            required
                            error={errors.username}
                        />
                        <InputForm
                            label="ایمیل"
                            name="email"
                            placeholder="example@email.com"
                            register={register}
                            required
                            error={errors.email}
                        />
                        <InputForm
                            label="شماره تلفن"
                            name="phone"
                            placeholder="09123456789"
                            register={register}
                            error={errors.phone}
                        />
                        <AutocompleteCustom
                            multiple
                            onChange={(value) => setValue('permissions', value)}
                            value={permissions || []}
                            label="دسترسی های کاربر"
                            options={dataPermissions}
                            placeholder={'انتخاب دسترسی'}
                            emptyText="اطلاعاتی یافت نشد!"
                        />
                        <InputForm
                            label="پسورد جدید (در صورت خالی بودن تغییر نمی‌کند)"
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            register={register}
                            error={errors.password}
                        />
                    </div>

                    {/* Personal Info */}
                    <div className="card p-4 space-y-4 grid grid-cols-2 gap-2">
                        <InputForm
                            label="نام"
                            name="firstName"
                            placeholder="مثال: علی"
                            register={register}
                            error={errors.firstName}
                        />
                        <InputForm
                            label="نام خانوادگی"
                            name="lastName"
                            placeholder="مثال: رضایی"
                            register={register}
                            error={errors.lastName}
                        />
                    </div>

                    {/* Avatar */}
                    <div className="card p-4">
                        <UploadMedia
                            boxUploader
                            type="image"
                            limit={1}
                            valueEdit={getValidArray(getValues('avatar'))}
                            setUrlMedias={(url) => {
                                const newUrl = url?.map((item: any) => item.key);
                                if (newUrl && newUrl.length > 0) {
                                    setValue('avatar', newUrl[0]);
                                }
                            }}
                            helperText="تصویر آواتار با اندازه 256*256 باید باشد و حجم آن بیش از 100kb نباشد."
                        />
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <MotionWrapper
                        staggerChildren={0.1}
                        preset="slideUpBlur"
                        className="bg-card border border-border rounded-2xl p-6"
                    >
                        <h3 className="font-black text-sm mb-4">راهنمای سریع</h3>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <span className="text-emerald-500">✓</span>
                                نقش کاربر را با دقت انتخاب کنید
                            </li>
                            <li className="flex gap-2">
                                <span className="text-emerald-500">✓</span>
                                دسترسی‌ها را با کاما (,) جدا کنید
                            </li>
                            <li className="flex gap-2">
                                <span className="text-emerald-500">✓</span>
                                کاربر غیرفعال نمی‌تواند وارد سیستم شود
                            </li>
                            <li className="flex gap-2">
                                <span className="text-emerald-500">✓</span>
                                پسورد را تنها در صورت نیاز تغییر دهید
                            </li>
                        </ul>
                    </MotionWrapper>

                    {/* Role & Permissions */}
                    <div className="card p-4 space-y-4">
                        <SelectCustom
                            error={errors.role}
                            children={[
                                { id: 'buyer', name: 'خریدار' },
                                { id: 'seller', name: 'فروشنده' },
                                { id: 'admin', name: 'ادمین' },
                                { id: 'superAdmin', name: 'سوپر ادمین' },
                            ]}
                            placeHolder="انتخاب کنید"
                            value={role}
                            label="نقش کاربر"
                            setValue={(e) => setValue('role', e as UserRole)}
                        />
                        <InputForm
                            label="آیدی کاربر"
                            name="id"
                            value={user?.id}
                            disabled
                        />
                    </div>

                    {/* Status */}
                    <div className="card p-4 space-y-4">
                        <SelectCustom
                            error={errors.isActive}
                            children={[
                                { id: 'true', name: 'فعال' },
                                { id: 'false', name: 'غیرفعال' },
                            ]}
                            placeHolder=""
                            value={isActive}
                            label="وضعیت فعالیت"
                            setValue={(e) => setValue('isActive', e)}
                        />
                        <SelectCustom
                            error={errors.isVerified}
                            children={[
                                { id: 'true', name: 'تایید شده' },
                                { id: 'false', name: 'تایید نشده' },
                            ]}
                            placeHolder=""
                            value={isVerified}
                            label="وضعیت تایید"
                            setValue={(e) => setValue('isVerified', e)}
                        />
                        <SelectCustom
                            error={errors.emailVerified}
                            children={[
                                { id: 'true', name: 'تایید شده' },
                                { id: 'false', name: 'تایید نشده' },
                            ]}
                            placeHolder=""
                            value={emailVerified}
                            label="تایید ایمیل"
                            setValue={(e) => setValue('emailVerified', e)}
                        />
                    </div>

                    {/* Meta Info (read-only) */}
                    <div className="card p-4 space-y-4">
                        <InputForm
                            label="تاریخ ایجاد"
                            name="createdAt"
                            value={
                                user?.createdAt
                                    ? new Date(user.createdAt).toLocaleDateString('fa-IR')
                                    : '-'
                            }
                            disabled
                        />
                        <InputForm
                            label="آخرین ورود"
                            name="lastLogin"
                            value={
                                user?.lastLogin
                                    ? new Date(user.lastLogin).toLocaleDateString('fa-IR')
                                    : '-'
                            }
                            disabled
                        />
                        <InputForm
                            label="تنظیم پسورد"
                            name="hasSetPassword"
                            value={user?.hasSetPassword ? 'بله' : 'خیر'}
                            disabled
                        />
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-4 pt-4 border-t border-border">
                <CustomButton
                    color="white"
                    type="submit"
                    name={isPending || pendingCreate ? 'در حال ثبت...' : user?.id ? 'بروزرسانی کاربر' : 'ایجاد کاربر'}
                    disabled={isPending || pendingCreate} iconStart={
                        isPending ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Save className="w-5 h-5" />
                        )
                    }
                />
                <CustomButton
                    type="button"
                    color="gray"
                    name="انصراف"
                    iconEnd={<ArrowLeft className="w-5 h-5" />}
                    onClick={() => router.push('/admin/users')}
                />
            </div>
        </form>
    );
}