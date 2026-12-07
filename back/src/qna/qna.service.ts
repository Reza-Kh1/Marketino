import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, ReviewApproval } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import pagination from '@/common/utils/pagination';
import { AuthUser, isStaff } from '@/common/types/auth-user';
import { CreateQnaDto, UpdateQnaDto } from './dto/qna.create.dto';
import { SearchQnaDto } from './dto/qna.search.dto';

type Tx = Prisma.TransactionClient;

const MAX_LIMIT = 50;
/** پاسخ فروشنده (که روی این محصول Offer فعال دارد) بدون صف تأیید منتشر شود؟ تصمیم بیزنسی */
const SELLER_REPLY_AUTO_APPROVE = true;

@Injectable()
export class QnaService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  private clamp(limit: unknown, fallback: number) {
    return Math.min(Math.max(Number(limit) || fallback, 1), MAX_LIMIT);
  }

  /** شمارنده‌ی پاسخ‌های تأییدشده روی ردیف پرسش (اتمیک؛ بدون count() در خواندن) */
  private async bumpAnswers(tx: Tx, parentId: string, delta: 1 | -1) {
    await tx.qna.update({ where: { id: parentId }, data: { answerCount: { increment: delta } } });
    if (delta === 1) {
      await tx.qna.updateMany({ where: { id: parentId, answeredAt: null }, data: { answeredAt: new Date() } });
    } else {
      await tx.qna.updateMany({ where: { id: parentId, answerCount: { lte: 0 } }, data: { answerCount: 0, answeredAt: null } });
    }
  }

  // ───────────── write ─────────────
  async create(user: AuthUser, dto: CreateQnaDto) {
    const staff = isStaff(user);
    const isSeller = user.role === 'seller';
    if (isSeller && !dto.parentId) throw new ForbiddenException('فروشنده فقط می‌تواند به پرسش‌ها پاسخ دهد');

    const [product, parent] = await Promise.all([
      this.prisma.product.findFirst({ where: { id: dto.productId, status: 'approved' }, select: { id: true } }),
      dto.parentId
        ? this.prisma.qna.findUnique({ where: { id: dto.parentId }, select: { id: true, productId: true, parentId: true, status: true } })
        : Promise.resolve(null),
    ]);
    if (!product) throw new NotFoundException('محصول مورد نظر پیدا نشد');
    if (dto.parentId) {
      if (!parent || parent.status !== 'approved') throw new NotFoundException('پرسش مورد نظر پیدا نشد');
      if (parent.productId !== dto.productId) throw new BadRequestException('پاسخ باید مربوط به همان محصول باشد');
      if (parent.parentId) throw new BadRequestException('فقط به پرسش اصلی می‌توان پاسخ داد'); // عمق ۱
    }

    // ── فروشنده: باید روی همین محصول Offer فعال داشته باشد؛ هر فروشگاه فقط یک پاسخ ──
    let storeId: string | null = null;
    if (isSeller) {
      const s = user.store;
      if (!s || s.status !== 'approved' || !s.isActive) throw new ForbiddenException('فروشگاه شما فعال نیست');
      const [offer, already] = await Promise.all([
        this.prisma.offer.findFirst({ where: { productId: dto.productId, storeId: s.id, status: 'active' }, select: { id: true } }),
        this.prisma.qna.findFirst({ where: { parentId: dto.parentId!, storeId: s.id }, select: { id: true } }),
      ]);
      if (!offer) throw new ForbiddenException('شما روی این محصول پیشنهاد فعال ندارید');
      if (already) throw new ConflictException('فروشگاه شما قبلاً به این پرسش پاسخ داده است');
      storeId = s.id;
    }

    const status: ReviewApproval =
      staff || (isSeller && SELLER_REPLY_AUTO_APPROVE) ? ReviewApproval.approved : ReviewApproval.pending;

    await this.prisma.$transaction(async (tx) => {
      await tx.qna.create({
        data: { content: dto.content.trim(), productId: dto.productId, parentId: dto.parentId ?? null, userId: user.id, role: user.role, storeId, status },
      });
      if (dto.parentId && status === 'approved') await this.bumpAnswers(tx, dto.parentId, 1);
    });
    return { success: true };
  }

  async update(user: AuthUser, id: string, dto: UpdateQnaDto) {
    const cur = await this.prisma.qna.findUnique({ where: { id }, select: { id: true, userId: true, status: true, parentId: true } });
    if (!cur) throw new NotFoundException('پرسش یا پاسخ پیدا نشد');
    const staff = isStaff(user);
    if (dto.status !== undefined && !staff) throw new ForbiddenException('فقط مدیریت می‌تواند وضعیت را تغییر دهد');
    if (!staff) {
      if (cur.userId !== user.id) throw new ForbiddenException('دسترسی غیرمجاز');
      if (cur.status !== 'pending') throw new ForbiddenException('پس از تأیید قابل ویرایش نیست');
    }
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.qna.update({
        where: { id },
        data: { ...(dto.content !== undefined && { content: dto.content.trim() }), ...(dto.status !== undefined && { status: dto.status }) },
        select: { id: true, status: true, content: true },
      });
      if (cur.parentId && dto.status !== undefined) {
        const was = cur.status === 'approved';
        const now = dto.status === 'approved';
        if (was !== now) await this.bumpAnswers(tx, cur.parentId, now ? 1 : -1);
      }
      return updated;
    });
  }

  async remove(user: AuthUser, id: string) {
    const cur = await this.prisma.qna.findUnique({ where: { id }, select: { id: true, userId: true, status: true, parentId: true } });
    if (!cur) throw new NotFoundException('پرسش یا پاسخ پیدا نشد');
    if (!isStaff(user) && cur.userId !== user.id) throw new ForbiddenException('شما اجازه حذف این مورد را ندارید');
    await this.prisma.$transaction(async (tx) => {
      await tx.qna.delete({ where: { id } }); // replyها cascade
      if (cur.parentId && cur.status === 'approved') await this.bumpAnswers(tx, cur.parentId, -1);
    });
    return { success: true };
  }

  // ───────────── read (public) ─────────────
  /** بدون count(): limit+1 می‌خوانیم تا hasNext بدانیم. فقط نام کوچک نویسنده */
  async findByProduct(productId: string, q: SearchQnaDto) {
    const page = Math.max(Number(q.page) || 1, 1);
    const limit = this.clamp(q.limit, 5);
    const rows = await this.prisma.qna.findMany({
      where: { productId, status: 'approved', parentId: null },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit + 1,
      select: {
        id: true, content: true, role: true, createdAt: true, answerCount: true,
        sender: { select: { firstName: true } },
        replies: {
          where: { status: 'approved' }, orderBy: { createdAt: 'asc' }, take: 3,
          select: { id: true, content: true, role: true, createdAt: true, store: { select: { id: true, name: true, slug: true } } },
        },
      },
    });
    const hasNext = rows.length > limit;
    return { qnas: hasNext ? rows.slice(0, limit) : rows, pagination: { page, limit, hasNext } };
  }

  async findOne(id: string) {
    const qna = await this.prisma.qna.findFirst({
      where: { id, status: 'approved' }, // pending/rejected هرگز عمومی نیست
      select: {
        id: true, content: true, role: true, createdAt: true, answerCount: true, productId: true,
        sender: { select: { firstName: true } },
        replies: {
          where: { status: 'approved' }, orderBy: { createdAt: 'asc' },
          select: { id: true, content: true, role: true, createdAt: true, store: { select: { id: true, name: true, slug: true } } },
        },
      },
    });
    if (!qna) throw new NotFoundException('پرسش یا پاسخ پیدا نشد');
    return qna;
  }

  // ───────────── panel (ادمین: همه | فروشنده: محصولاتی که Offer دارد) ─────────────
  async listForPanel(user: AuthUser, q: SearchQnaDto) {
    const staff = isStaff(user);
    const storeId = staff ? undefined : user.store?.id;
    if (!staff && !storeId) throw new ForbiddenException('شما فروشگاه ندارید');

    const page = Math.max(Number(q.page) || 1, 1);
    const limit = this.clamp(q.limit ?? this.config.get('limit.qna'), 10);

    const where: Prisma.QnaWhereInput = {
      // بازار: پرسش‌های محصولاتی که فروشنده رویشان Offer دارد (نه فقط createdByStoreId)
      ...(storeId && { product: { offers: { some: { storeId } } }, status: 'approved' as const }),
      ...(staff && q.status && q.status !== 'ALL' && { status: q.status }),
      ...(q.parentId && { parentId: q.parentId }),
      ...(q.productId && { productId: q.productId }),
      ...(q.unanswered === 'true' && { parentId: null, answerCount: 0 }),
    };

    const [qnas, total] = await this.prisma.$transaction([
      this.prisma.qna.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: q.order || 'desc' },
        select: {
          id: true, content: true, role: true, status: true, createdAt: true, answerCount: true, parentId: true,
          sender: { select: { id: true, firstName: true, lastName: true } },
          store: { select: { id: true, name: true } },
          parent: { select: { content: true } },
          product: { select: { id: true, title: true, slug: true } },
        },
      }),
      this.prisma.qna.count({ where }),
    ]);
    return { qnas, pagination: pagination(total, page, limit) };
  }
}
