'use client';
import CustomButton from '@/components/CustomButton';
import { useTicket, useAddTicketMessage, useMarkTicketAsRead } from '@/hooks/ticket.hook';
import { TicketStatus, TicketPriority } from '@/services/ticket.service';
import { Clock, CheckCircle, XCircle, AlertCircle, Calendar, Hash, Tag, ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ChatPage from '@/components/chat/ChatPage';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const priorityColors = {
  [TicketPriority.LOW]: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  [TicketPriority.MEDIUM]: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  [TicketPriority.HIGH]: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  [TicketPriority.URGENT]: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
  [TicketPriority.CRITICAL]: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
};
const priorityLabels = {
  [TicketPriority.LOW]: 'کم', [TicketPriority.MEDIUM]: 'متوسط', [TicketPriority.HIGH]: 'بالا',
  [TicketPriority.URGENT]: 'فوری', [TicketPriority.CRITICAL]: 'بحرانی',
};
const statusConfig = {
  [TicketStatus.PENDING]: { icon: Clock, label: 'در انتظار', color: 'text-amber-600 dark:text-amber-400' },
  [TicketStatus.WAITING]: { icon: AlertCircle, label: 'در انتظار پاسخ', color: 'text-violet-600 dark:text-violet-400' },
  [TicketStatus.RESOLVED]: { icon: CheckCircle, label: 'حل شده', color: 'text-emerald-600 dark:text-emerald-400' },
  [TicketStatus.CLOSED]: { icon: XCircle, label: 'بسته شده', color: 'text-muted-foreground' },
};

export default function Page() {
  const router = useRouter();
  const { id }: { id: string } = useParams();
  const { data: ticket, isLoading: ticketLoading } = useTicket(id);
  const { mutate: addMessage, isPending: isSending } = useAddTicketMessage();
  const { mutate: markAsRead } = useMarkTicketAsRead();

  useEffect(() => {
    if (!ticket?.isUserRead) markAsRead(id);
  }, [ticket]);

  const onSubmit = (data: any) => {
    addMessage({ id, data: { content: data.message, images: data.images || [] } });
  };

  if (ticketLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="h-96 bg-card border border-border rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
        <p className="text-muted-foreground">تیکت یافت نشد</p>
      </div>
    );
  }

  const StatusIcon = statusConfig[ticket.status].icon;

  return (
    <div className="max-w-4xl pt-3 mx-auto h-[calc(100vh-80px)] flex flex-col" dir="rtl">
      <div className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border p-3 mb-3 shadow-sm">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold line-clamp-1">{ticket.title}</h2>
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap mt-1">
              <span className="flex items-center gap-1"><Hash className="w-3 h-3" />{ticket.trackingCode}</span>
              <span className="flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <Badge variant="outline" className={cn('border', priorityColors[ticket.priority])}>
                  {priorityLabels[ticket.priority]}
                </Badge>
              </span>
              <span className={cn('flex items-center gap-1', statusConfig[ticket.status].color)}>
                <StatusIcon className="w-3 h-3" />
                {statusConfig[ticket.status].label}
              </span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
            <Calendar className="w-3 h-3" />
            {new Date(ticket.createdAt).toLocaleString('fa')}
          </div>
          <CustomButton
            onClick={() => router.back()}
            color="icon"
            size="sm"
            iconEnd={<ArrowLeft className="w-4 h-4" />}
            tooltip="بازگشت"
            className="border-border hover:bg-violet-500/10 hover:text-violet-600"
          />
        </div>
      </div>
      <ChatPage isMe="buyer" pendinBtn={isSending} onSubmit={onSubmit} openChat={ticket.status === TicketStatus.WAITING} isPending={ticketLoading} ticketData={ticket.ticketMessages} />
    </div>
  );
}