'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ClipboardList, ArrowLeft, Package, Search, Truck, CheckCircle, Clock, XCircle, MapPin, Eye, CreditCard, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCancelOrder, useOrders, useCreatePayment } from '@/hooks/order.hook';
import PaginationBar from '@/components/admin/PaginationBar';
import { CheckoutsType } from '@/services/order.service';
import DialogDelete from '@/components/DialogDelete';
import { toast } from 'sonner';
import { useSearchParams } from 'next/navigation';
import MotionWrapper from '@/components/motion/MotionWrapper';

const STATUS_NAMES: Record<string, string> = {
  pending: 'در انتظار', confirmed: 'تأیید شده', processing: 'در حال پردازش',
  shipped: 'ارسال شده', delivered: 'تحویل شده', cancelled: 'لغو شده',
};
const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  confirmed: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
  processing: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
  shipped: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  delivered: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  cancelled: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
};
const STATUS_ICONS: Record<string, React.ElementType> = {
  pending: Clock, confirmed: CheckCircle, processing: Package,
  shipped: Truck, delivered: CheckCircle, cancelled: XCircle,
};

export default function OrdersPage() {
  const [idOrder, setIdOrder] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const { mutate: cancelOrder, isPending } = useCancelOrder();
  const { mutate: createPayment, isPending: isPaying } = useCreatePayment();

  const searchParams = useSearchParams();
  const filters = useMemo(() => {
    const limit = searchParams.get('limit') || undefined;
    const page = searchParams.get('page') || undefined;
    const status = searchParams.get('status') || undefined;
    return {
      limit: limit && !isNaN(Number(limit)) ? Number(limit) : undefined,
      page: page && !isNaN(Number(page)) ? Number(page) : undefined,
      ...(status && { status }),
    };
  }, [searchParams]);

  const { data: orderData, isLoading, refetch } = useOrders(filters);

  const handlePayment = (orderId: string) => {
    createPayment({ id: orderId, data: { method: 'zarinpal' } }, {
      onError: (error: any) => toast.error(error?.response?.data?.message || 'خطا در ایجاد پرداخت'),
    });
  };

  const showPaymentButton = (order: CheckoutsType) =>
    order.paymentStatus === 'pending' && order.status !== 'cancelled' && order.status !== 'returned';

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-5 animate-pulse">
            <div className="h-5 bg-muted rounded w-1/3 mb-3" />
            <div className="h-4 bg-muted rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-linear-to-b from-slate-50 via-white to-violet-50/30 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/20" dir="rtl">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-96 h-96 rounded-full bg-cyan-500/10 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-8">
        <MotionWrapper preset="slideUpBlur" className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <ClipboardList className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">سفارشات من</h1>
              <p className="text-sm text-muted-foreground mt-0.5">مشاهده و پیگیری سفارشات</p>
            </div>
          </div>

          {/* Filter */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-none">
            <Link href="?status=All" onClick={() => setStatusFilter('')} className={cn('px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all', !statusFilter ? 'bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25' : 'bg-card border border-border hover:border-violet-500/30')}>
              همه
            </Link>
            {Object.entries(STATUS_NAMES).map(([key, name]) => (
              <Link href={`?status=${key}`} key={key} onClick={() => setStatusFilter(key)} className={cn('px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all', statusFilter === key ? 'bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25' : 'bg-card border border-border hover:border-violet-500/30')}>
                {name}
              </Link>
            ))}
          </div>
        </MotionWrapper>

        {orderData?.checkouts.length ? (
          <MotionWrapper preset="slideUpBlur" staggerChildren={0.08} className="space-y-4">
            {orderData.checkouts.map((order, i) => {
              const StatusIcon = STATUS_ICONS[order.status] || Package;
              const isPaymentPending = showPaymentButton(order);
              return (
                <div key={order.id} className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-5 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5 transition-all">
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold">#{order.checkoutNumber}</span>
                        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1 border', STATUS_COLORS[order.status])}>
                          <StatusIcon className="w-3 h-3" /> {STATUS_NAMES[order.status] || order.status}
                        </span>
                        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border', order.paymentStatus === 'paid' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : order.paymentStatus === 'pending' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-rose-500/10 text-rose-600 border-rose-500/20')}>
                          {order.paymentStatus === 'paid' ? '✓ پرداخت شده' : order.paymentStatus === 'pending' ? '⏳ در انتظار پرداخت' : '✗ برگشت خورده'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('fa-IR')}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-xl font-black text-violet-600 dark:text-violet-400">
                        {Number(order.totalAmount).toLocaleString('fa')} <span className="text-xs font-medium">تومان</span>
                      </div>
                      <div className="flex gap-2 flex-wrap justify-end">
                        {isPaymentPending && (
                          <button onClick={() => handlePayment(order.id)} disabled={isPaying} className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors flex items-center gap-1">
                            <CreditCard className="w-3 h-3" />
                            {isPaying ? 'در حال پرداخت...' : 'پرداخت'}
                          </button>
                        )}
                        {['pending', 'confirmed'].includes(order.status) && order.paymentStatus !== 'paid' && (
                          <button onClick={() => setIdOrder(order.id)} className="text-xs font-bold px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> لغو
                          </button>
                        )}
                        <Link href={`/profile/orders/${order.id}`} className="text-xs font-bold px-3 py-1.5 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 hover:bg-violet-500/20 transition-colors flex items-center gap-1">
                          <Eye className="w-3 h-3" /> جزئیات
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </MotionWrapper>
        ) : (
          <MotionWrapper preset="slideUpBlur">
            <div className="relative bg-card/80 backdrop-blur-sm border border-border rounded-3xl py-20 px-6 text-center overflow-hidden">
              <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-500/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl" />
              <div className="relative">
                <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-violet-500/10 flex items-center justify-center">
                  <ShoppingBag className="w-12 h-12 text-violet-500/50" />
                </div>
                <h2 className="text-2xl font-black mb-2">سفارشی یافت نشد</h2>
                <p className="text-muted-foreground mb-6">هنوز سفارشی ثبت نکرده‌اید</p>
                <Link href="/products" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 text-white font-bold hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 transition-all">
                  <ArrowLeft className="w-4 h-4" /> شروع خرید
                </Link>
              </div>
            </div>
          </MotionWrapper>
        )}

        <div className="mt-10">
          <PaginationBar pagination={orderData?.pagination} />
        </div>
      </div>

      <DialogDelete
        open={!!idOrder}
        onDelete={() => { if (idOrder) cancelOrder(idOrder, { onSuccess: () => setIdOrder(null) }); }}
        closeModal={() => setIdOrder(null)}
        isPending={isPending}
        helpText="آیا از لغو این سفارش اطمینان دارین؟"
      />
    </div>
  );
}