'use client';
import CustomButton from '@/components/CustomButton';
import { useTickets, useMarkTicketAsRead, useCreateTicket } from '@/hooks/ticket.hook';
import { TicketStatus, TicketPriority } from '@/services/ticket.service';
import { MessageSquare, Plus, Clock, CheckCircle, AlertCircle, XCircle, Minus, SendHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { useForm } from 'react-hook-form';
import { CreateTicketSchema, TicketFormData } from '@/schemas/ticket.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import InputForm from '@/components/inputs/InputForm';
import SelectCustom from '@/components/inputs/SelectCustom';
import MotionWrapper from '@/components/motion/MotionWrapper';
import UploadMedia from '@/components/upload/UploadMedia';
import PaginationBar from '@/components/admin/PaginationBar';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function TicketsPage() {
  const router = useRouter();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { mutate: createTicket, isPending } = useCreateTicket();
  const [images, setImages] = useState<string[] | null>(null);
  const { handleSubmit, register, reset, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(CreateTicketSchema),
    defaultValues: { title: '', content: '', priority: TicketPriority.MEDIUM },
  });
  const priority = watch('priority');

  const onSubmit = (data: TicketFormData) => {
    const body = { title: data.title, orderId: data.orderId || null, priority: data.priority, content: data.content, images } as any;
    createTicket(body, {
      onSuccess: () => { reset(); setImages(null); setShowCreateModal(false); },
    });
  };

  const { data: tickets, isLoading } = useTickets({});
  const { mutate: markAsRead } = useMarkTicketAsRead();

  const statusConfig = {
    [TicketStatus.PENDING]: { icon: Clock, label: 'در انتظار', className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
    [TicketStatus.WAITING]: { icon: AlertCircle, label: 'در انتظار پاسخ', className: 'bg-violet-500/10 text-violet-600 border-violet-500/20' },
    [TicketStatus.RESOLVED]: { icon: CheckCircle, label: 'حل شده', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
    [TicketStatus.CLOSED]: { icon: XCircle, label: 'بسته شده', className: 'bg-muted text-muted-foreground border-border' },
  };

  const priorityColors = {
    [TicketPriority.LOW]: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    [TicketPriority.MEDIUM]: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    [TicketPriority.HIGH]: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    [TicketPriority.URGENT]: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    [TicketPriority.CRITICAL]: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  };

  const priorityLabels = {
    [TicketPriority.LOW]: 'کم',
    [TicketPriority.MEDIUM]: 'متوسط',
    [TicketPriority.HIGH]: 'بالا',
    [TicketPriority.URGENT]: 'فوری',
    [TicketPriority.CRITICAL]: 'بحرانی',
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-card border border-border rounded-2xl animate-pulse" />)}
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
        <MotionWrapper preset="slideUpBlur" className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black">تیکت‌های من</h1>
              <p className="text-sm text-muted-foreground mt-0.5">{tickets?.pagination.total || 0} تیکت</p>
            </div>
          </div>
          <CustomButton
            color="white"
            name={showCreateModal ? 'بستن' : 'تیکت جدید'}
            iconEnd={showCreateModal ? <Minus className="w-5 h-5" /> : <Plus className="w-4 h-4" />}
            onClick={() => setShowCreateModal((prev) => !prev)}
            className="bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25"
          />
        </MotionWrapper>

        {showCreateModal && (
          <MotionWrapper preset="slideUpBlur">
            <div className="relative bg-card/80 backdrop-blur-sm border border-violet-500/20 rounded-2xl overflow-hidden shadow-lg mb-6">
              <div className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-linear-to-r from-transparent via-violet-500/60 to-transparent" />
              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
                <InputForm name="title" register={register} label="عنوان تیکت" placeholder="مشکل در پرداخت..." error={errors.title} required />
                <SelectCustom
                  children={[
                    { id: 'LOW', name: 'کم' }, { id: 'MEDIUM', name: 'متوسط' }, { id: 'HIGH', name: 'بالا' },
                    { id: 'URGENT', name: 'فوری' }, { id: 'CRITICAL', name: 'بحرانی' },
                  ]}
                  placeHolder="انتخاب کنید"
                  setValue={(res) => setValue('priority', res)}
                  value={priority}
                  label="اولویت"
                  error={errors.priority}
                />
                <InputForm name="content" register={register} label="متن تیکت" placeholder="مشکل خود را کامل توضیح دهید..." error={errors.content} required type="textarea" rows={5} />
                <UploadMedia setUrlMedias={(img: any) => setImages(img.map((i: any) => i.key) || [])} type="image" limit={2} helperText="عکس‌های مرتبط را ارسال کنید" />
                <div className="flex gap-3 pt-4 border-t border-border/50">
                  <CustomButton type="submit" name="ارسال تیکت" color="white" isPending={isPending} disabled={isPending} className="flex-1 bg-linear-to-r from-violet-600 to-indigo-600 text-white" />
                  <CustomButton type="button" name="انصراف" color="gray" onClick={() => setShowCreateModal(false)} />
                </div>
              </form>
            </div>
          </MotionWrapper>
        )}

        {tickets && tickets.tickets.length > 0 ? (
          <MotionWrapper preset="slideUpBlur" staggerChildren={0.08} className="space-y-3">
            {tickets.tickets.map((ticket) => {
              const StatusIcon = statusConfig[ticket.status].icon;
              return (
                <div
                  key={ticket.id}
                  onClick={() => router.push(`/profile/tickets/${ticket.id}`)}
                  className="group bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-4 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5 transition-all cursor-pointer"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {!ticket.isUserRead && <span className="w-2 h-2 rounded-full animate-pulse bg-violet-500" />}
                        <h3 className="text-base font-bold line-clamp-1">{ticket.title}</h3>
                        <Badge variant="outline" className={cn('border', priorityColors[ticket.priority])}>
                          {priorityLabels[ticket.priority]}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono">#{ticket.trackingCode}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{new Date(ticket.createdAt).toLocaleString('fa')}</span>
                        <span className="flex items-center gap-1"><StatusIcon className="w-3 h-3" /> {statusConfig[ticket.status].label}</span>
                        {!ticket.isUserRead && <span className="flex items-center gap-1 text-violet-600 dark:text-violet-400"><MessageSquare className="w-3 h-3" /> پیام جدید</span>}
                      </div>
                    </div>
                    <CustomButton
                      onClick={(e) => { e.stopPropagation(); router.push(`/profile/tickets/${ticket.id}`); }}
                      color="iconBlack"
                      size="sm"
                      tooltip="مشاهده جزئیات"
                      iconEnd={<SendHorizontal className="w-4 h-4 -rotate-45" />}
                      className="border-border hover:bg-violet-500/10 hover:text-violet-600"
                    />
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
                  <MessageSquare className="w-12 h-12 text-violet-500/50" />
                </div>
                <h2 className="text-2xl font-black mb-2">هیچ تیکتی ثبت نشده</h2>
                <p className="text-muted-foreground mb-6">برای ثبت تیکت جدید دکمه بالا را بزنید</p>
                <CustomButton
                  onClick={() => setShowCreateModal(true)}
                  name="ثبت تیکت جدید"
                  color="white"
                  className="bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25"
                />
              </div>
            </div>
          </MotionWrapper>
        )}

        <div className="mt-8"><PaginationBar pagination={tickets?.pagination} /></div>
      </div>
    </div>
  );
}