'use client'
import Link from 'next/link';
import { ArrowRight, Edit3, Loader2, Plus } from 'lucide-react';
import { useParams } from 'next/navigation';
import UserForm from './UserForm';
import { useUserAdmin } from '@/hooks/user.hook';

export default function page() {
    const params = useParams()
    if (params?.id === 'create-new-user') {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/users"
                        className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors"
                    >
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black flex items-center gap-2">
                            ثبت کاربر
                        </h1>
                    </div>
                </div>
                <UserForm />
            </div>
        )
    }
    const { isFetching, isError, data } = useUserAdmin((params?.id)?.toString() || '', true)
    if (isFetching) {
        return (
            <div className="flex items-center justify-center min-h-100">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }
    if (isError || !data) {
        return (
            <div className="text-center py-20">
                <p className="text-muted-foreground">{isError || 'فروشگاه یافت نشد'}</p>
                <Link href="/admin/users" className="text-primary hover:underline mt-4 inline-block">
                    بازگشت به لیست کاربران
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Link
                    href="/admin/store"
                    className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center hover:bg-accent transition-colors"
                >
                    <ArrowRight className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-black flex items-center gap-2">
                        <Edit3 className="w-7 h-7 text-primary" />
                        کاربر
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">{data.username}</p>
                </div>
            </div>
            <UserForm user={data} />
        </div>
    )
}
