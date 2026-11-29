'use clinet'
import ImgTag from '@/components/ImgTag'
import MotionWrapper from '@/components/motion/MotionWrapper'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'
import { ArrowRight, Store } from 'lucide-react'
import Link from 'next/link'

export default function HeaderProfile() {
    const { user, isSeller } = useAuth()
    return (
        <MotionWrapper preset="slideUpBlur" className="relative overflow-hidden rounded-[2rem] bg-card border border-border/50 p-6 md:p-10 shadow-sm">
            {/* گرادیانت پس‌زمینه */}
            <div className="absolute top-0 right-0 w-120 h-120 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none" />

            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
                <div className="relative">
                    <div className="w-28 h-28 rounded-full overflow-hidden bg-linear-to-br from-primary to-secondary flex items-center justify-center text-white text-4xl font-black shrink-0 shadow-xl border-4 border-background">
                        {user?.avatar ? (
                            <ImgTag src={user.avatar} figureClass='h-full' alt="avatar" classPlus="w-full h-full object-cover" />
                        ) : (
                            <span className="text-4xl font-black text-white uppercase">
                                {(user?.firstName || user?.username || 'U')[0]}
                            </span>
                        )}
                    </div>
                    <div className="absolute bottom-1 right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-card" title="آنلاین" />
                </div>

                <div className="flex-1 text-center md:text-right mt-2 md:mt-0">
                    <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap mb-2">
                        <h1 className="text-2xl md:text-3xl font-black">{user?.firstName} {user?.lastName}</h1>
                        <span className={cn('px-3 py-1 rounded-full text-xs font-bold ring-1 ring-inset',
                            user?.role === 'admin' || user?.role === 'superAdmin' ? 'bg-red-500/10 text-red-600 ring-red-500/20' :
                                user?.role === 'seller' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                                    'bg-blue-500/10 text-blue-600 ring-blue-500/20'
                        )}>
                            {user?.role === 'admin' || user?.role === 'superAdmin' ? 'مدیر' : user?.role === 'seller' ? 'فروشنده' : 'خریدار'}
                        </span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium mb-4">@{user?.username} | {user?.email}</p>

                    {isSeller && user?.store?.slug && (
                        <Link href={`/stores/${user.store.slug}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-all group">
                            <Store className="w-4 h-4" />
                            فروشگاه من: {user.store.slug}
                            <ArrowRight className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        </Link>
                    )}
                </div>
            </div>
        </MotionWrapper>
    )
}
