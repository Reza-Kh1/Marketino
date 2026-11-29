import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateProfileDto, UpdateUserDto, UserFilterDto } from './dto/user.dto';
import { UserRole } from '@prisma/client';
import pagination from '@/common/utils/pagination';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) { }

  /**
   * دریافت کاربر با شناسه (بدون رمز عبور)
   */
  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true, username: true, email: true, firstName: true, lastName: true,
        phone: true, avatar: true, role: true, store: { select: { commissionRate: true, id: true, slug: true } },
        isActive: true, isVerified: true, emailVerified: true,
        hasSetPassword: true, lastLogin: true, createdAt: true, updatedAt: true, permissions: true
      },
    });
    if (!user) throw new NotFoundException('کاربر یافت نشد');
    return user;
  }


  async getSellerList() {
    const sellers = await this.prisma.user.findMany({
      where: { role: 'seller' },
      select: {
        id: true,
        store: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sellers.map(s => ({
      id: s.store?.id,
      storeName: s.store?.name,
      storeSlug: s.store?.slug,
    }));
  }

  async createUser(body: CreateUserDto) {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = body.password ? await bcrypt.hash(body.password, salt) : undefined
    return this.prisma.user.create({
      data: {
        ...body,
        password: hashedPassword
      }
    })
  }

  async updateUser(userId: string, body: UpdateUserDto) {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = body.password ? await bcrypt.hash(body.password, salt) : undefined
    return this.prisma.user.update({
      where: {
        id: userId
      },
      data: {
        ...body,
        password: hashedPassword
      }
    })
  }


  async findAll(filters: UserFilterDto) {
    const { isActive, isVerified, limit, order, page = 1, role, search } = filters
    const limitPage = Number(limit) || Number(this.configService.get('limit.users'))
    const skip = (page - 1) * limitPage;
    const where: any = {};

    if (role) where.role = role;
    if (isActive || isActive !== undefined) where.isActive = isActive;
    if (isVerified || isVerified !== undefined) where.isVerified = isVerified;
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true, username: true, email: true, firstName: true, lastName: true,
          phone: true, avatar: true, role: true, permissions: true,
          isActive: true, isVerified: true, createdAt: true, lastLogin: true,
        },
        skip, take: limitPage, orderBy: { createdAt: order },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, pagination: pagination(total, page, limitPage) };
  }

  /**
   * به‌روزرسانی پروفایل کاربر
   */
  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(dto.password || '', salt);
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...dto,
        phone: dto?.phone || undefined,
        password: dto.password ? hashedPassword : undefined
      },
      select: {
        id: true, username: true, email: true, firstName: true, lastName: true,
        phone: true, avatar: true, role: true
      },
    });
  }

  /**
   * فعال/غیرفعال کردن کاربر - فقط ادمین
   */
  async toggleActive(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('کاربر یافت نشد');
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });
  }
}
