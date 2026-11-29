import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import pagination from '@/common/utils/pagination';
import {
  CreateSeoDto,
  GetSeoDto,
  SearchSeoDto,
  UpdateSeoDto,
} from './dto/seo.dto';

@Injectable()
export class SeoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  // نرمال‌سازی مسیر: /Products/ → /products
  private normalizePath(path: string): string {
    if (!path) return '/';
    const p = path.trim().toLowerCase().replace(/\/+$/, '');
    return p === '' ? '/' : p;
  }

  async getAll(query: SearchSeoDto) {
    const { limit, order, page = 1, search, noIndex, noFollow } = query;
    const limitPage =
      Number(limit) || Number(this.configService.get('limit.setting'));
    const skip = (page - 1) * limitPage;

    const where: Prisma.SeoMetadataWhereInput = {};

    if (noIndex !== undefined) where.noIndex = noIndex;
    if (noFollow !== undefined) where.noFollow = noFollow;

    if (search) {
      where.OR = [
        { pagePath: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.seoMetadata.findMany({
        where,
        skip,
        take: limitPage,
        orderBy: { createdAt: order },
      }),
      this.prisma.seoMetadata.count({ where }),
    ]);

    return { items, pagination: pagination(total, page, limitPage) };
  }

  async get(dto: GetSeoDto) {
    const pagePath = this.normalizePath(dto.pagePath);

    const seo = await this.prisma.seoMetadata.findUnique({
      where: { pagePath },
      select: {
        pagePath: true,
        title: true,
        description: true,
        keywords: true,
        ogImage: true,
        canonical: true,
        noIndex: true,
        noFollow: true,
      },
    });

    if (!seo) {
      // اگر صفحه سئو ندارد، مقادیر خالی برگردان (برای فرانت راحت‌تر است)
      return {
        pagePath,
        title: null,
        description: null,
        keywords: null,
        ogImage: null,
        canonical: null,
        noIndex: false,
        noFollow: false,
      };
    }

    return seo;
  }

  async getById(id: string) {
    const seo = await this.prisma.seoMetadata.findUnique({ where: { id } });
    if (!seo) throw new NotFoundException('اطلاعات سئو یافت نشد');
    return seo;
  }

  async create(dto: CreateSeoDto) {
    const pagePath = this.normalizePath(dto.pagePath);

    const exists = await this.prisma.seoMetadata.findUnique({
      where: { pagePath },
    });
    if (exists) {
      throw new BadRequestException('برای این مسیر قبلاً سئو ثبت شده است');
    }

    return this.prisma.seoMetadata.create({
      data: { ...dto, pagePath },
    });
  }

  async update(id: string, dto: UpdateSeoDto) {
    await this.getById(id); // چک وجود

    // اگر pagePath تغییر کرده، نرمال‌سازی شود
    const data: Prisma.SeoMetadataUpdateInput = { ...dto };
    if (dto.pagePath) {
      data.pagePath = this.normalizePath(dto.pagePath);

      // چک تکرار pagePath جدید
      const exists = await this.prisma.seoMetadata.findFirst({
        where: { pagePath: data.pagePath as string, NOT: { id } },
      });
      if (exists) {
        throw new BadRequestException('این مسیر قبلاً ثبت شده است');
      }
    }

    return this.prisma.seoMetadata.update({
      where: { id },
      data,
    });
  }

  async upsertByPath(dto: CreateSeoDto) {
    const pagePath = this.normalizePath(dto.pagePath);
    return this.prisma.seoMetadata.upsert({
      where: { pagePath },
      create: { ...dto, pagePath },
      update: { ...dto, pagePath },
    });
  }

  async delete(id: string) {
    await this.getById(id);
    return this.prisma.seoMetadata.delete({ where: { id } });
  }
}