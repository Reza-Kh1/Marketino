// page.tsx
'use client'
import { useEffect } from 'react'
import { useProfileUser, useUpdateUser } from '@/hooks/user.hook'
import InputForm from '@/components/inputs/InputForm'
import { useForm } from 'react-hook-form'
import CustomButton from '@/components/CustomButton'
import MotionWrapper from '@/components/motion/MotionWrapper'
import { useAuth } from '@/lib/auth-context'
import { LockKeyhole, UserCircle2 } from 'lucide-react'
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import LoadingPage from '@/components/LoadingPage'
import { toast } from 'sonner'
import AvatarUploader from './AvatarUploader'
import HeaderProfile from '../HeaderProfile'

const schema = z.object({
    firstName: z.string().min(3, { message: "نام نباید خالی باشد" }),
    lastName: z.string().min(3, { message: "نام خانوادگی نباید خالی باشد" }),
    password: z.string()
        .min(5, 'حداقل ۵ کاراکتر')
        .max(20, 'حداکثر ۲۰ کاراکتر')
        .regex(/[A-Za-z]/, 'باید شامل حرف باشد')
        .regex(/[0-9]/, 'باید شامل عدد باشد')
        .optional()
        .or(z.literal('')),
    password2: z.string()
        .min(5, 'حداقل ۵ کاراکتر')
        .max(20, 'حداکثر ۲۰ کاراکتر')
        .regex(/[A-Za-z]/, 'باید شامل حرف باشد')
        .regex(/[0-9]/, 'باید شامل عدد باشد')
        .optional()
        .or(z.literal('')),
    phone: z.string()
        .optional()
        .refine(
            (val) => !val || /^09[0-9]{9}$/.test(val),
            { message: "شماره تلفن باید ۱۱ رقم و با ۰۹ شروع شود" }
        ),
    avatar: z.string().optional(),
});

export default function ProfilePage() {
    const { register, handleSubmit, reset, formState: { errors }, watch, setValue } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            firstName: "",
            lastName: "",
            phone: "",
            avatar: "",
            password: "",
            password2: ""
        }
    })

    const { refreshUser } = useAuth();
    const { data, isFetching } = useProfileUser()
    const { mutate, isPending } = useUpdateUser()

    useEffect(() => {
        if (data) {
            reset({
                firstName: data?.firstName || '',
                lastName: data?.lastName || '',
                phone: data?.phone || '',
                avatar: data?.avatar || '',
            })
        }
    }, [data, reset])

    if (isFetching) {
        return <LoadingPage />
    }

    const onSubmit = (dto: any) => {
        if (!data?.id) return
        if (dto.password && dto.password !== dto.password2) {
            return toast.error('رمز عبور و تکرار آن مطابقت ندارند')
        }
        const body = {
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
            password: dto.password || undefined,
            avatar: dto.avatar,
        }
        mutate(body, {
            onSuccess: () => {
                refreshUser()
            }
        })
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
            {/* هدر پروفایل */}
            <HeaderProfile />

            <form onSubmit={handleSubmit(onSubmit)}>
                <MotionWrapper preset='slideUpBlur' staggerChildren={0.1} className="space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* ستون آواتار (سمت چپ در دسکتاپ) */}
                        <div className="md:col-span-1">
                            <div className="bg-card border border-border rounded-2xl p-6 h-full flex flex-col justify-center shadow-sm">
                                <AvatarUploader
                                    value={watch('avatar')}
                                    onChange={(url) => setValue('avatar', url, { shouldValidate: true })}
                                />
                            </div>
                        </div>

                        {/* ستون اطلاعات (سمت راست در دسکتاپ) */}
                        <div className="md:col-span-2 space-y-6">
                            {/* اطلاعات شخصی */}
                            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border/50">
                                    <UserCircle2 className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-lg">اطلاعات شخصی</h3>
                                </div>
                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
                                    <InputForm
                                        name='firstName'
                                        label='نام'
                                        autoComplete={false}
                                        placeholder='نام خود را وارد کنید'
                                        register={register}
                                        error={errors.firstName}
                                    />
                                    <InputForm
                                        name='lastName'
                                        label='نام خانوادگی'
                                        autoComplete={false}
                                        placeholder='نام خانوادگی خود را وارد کنید'
                                        register={register}
                                        error={errors.lastName}
                                    />
                                    <div className="sm:col-span-2">
                                        <InputForm
                                            name='phone'
                                            label='شماره تلفن'
                                            register={register}
                                            autoComplete={false}
                                            placeholder='۰۹۱۲۳۴۵۶۷۸۹'
                                            error={errors.phone}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* تغییر رمز عبور */}
                            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                                <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border/50">
                                    <LockKeyhole className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-lg">تغییر رمز عبور</h3>
                                </div>
                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
                                    <InputForm
                                        name='password'
                                        label='رمز عبور جدید'
                                        type="password"
                                        register={register}
                                        autoComplete={false}
                                        placeholder='در صورت نیاز پر کنید'
                                        error={errors.password}
                                    />
                                    <InputForm
                                        name='password2'
                                        label='تکرار رمز عبور جدید'
                                        type="password"
                                        autoComplete={false}
                                        register={register}
                                        placeholder='در صورت نیاز پر کنید'
                                        error={errors.password2}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* دکمه ذخیره */}
                    <div className='flex justify-end pt-4'>
                        <CustomButton
                            isPending={isPending}
                            color='white'
                            type='submit'
                            name='ذخیره تغییرات'
                            iconStart={undefined}
                        />
                    </div>
                </MotionWrapper>
            </form>
        </div>
    )
}