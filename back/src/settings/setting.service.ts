import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import pagination from '@/common/utils/pagination';
import {
    CreateSiteSettingDto,
    GetAllGroupAdminDto,
    UpdateSiteSettingDto,
} from './dto/setting.dto';

@Injectable()
export class SettingService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly configService: ConfigService,
    ) { }

    async getAllAdmin(query: GetAllGroupAdminDto) {
        const { detail = true, group } = query
        const where: Prisma.SiteSettingWhereInput = {
            ...(group && { group }),
        };
        const [settings] = await Promise.all([
            this.prisma.siteSetting.findMany({
                where,
                select: {
                    id: true, key: true, isPublic: true, updatedAt: true, group: true,
                    ...(detail && { value: true })
                }
            })
        ]);
        return settings;
    }

    async getKeyAdmin(key: string) {
        return this.prisma.siteSetting.findUnique({
            where: { key }
        })
    }

    async getByKey(key: string) {
        const setting = await this.prisma.siteSetting.findUnique({ where: { key } });
        if (!setting) throw new NotFoundException('تنظیمات یافت نشد');
        return setting;
    }

    async upsert(dto: CreateSiteSettingDto) {
        const exists = await this.prisma.siteSetting.findUnique({ where: { key: dto.key } });
        if (exists?.id) {
            return this.prisma.siteSetting.update({
                where: {
                    key: exists?.key
                }
                , data: {
                    key: dto.key,
                    group: dto.group || 'general',
                    value: dto.value,
                    isPublic: dto.isPublic ?? true,
                },
            });
        } else {
            return this.prisma.siteSetting.create({
                data: {
                    key: dto.key,
                    group: dto.group || 'general',
                    value: dto.value,
                    isPublic: dto.isPublic ?? true,
                },
            });
        }
    }

    async delete(key: string) {
        await this.getByKey(key);
        return this.prisma.siteSetting.delete({ where: { key } });
    }

    async getPublicByGroups(group: string) {
        const where: Prisma.SiteSettingWhereInput = {
            isPublic: true,
            ...(group && { group }),
        };

        const items = await this.prisma.siteSetting.findMany({
            where,
            orderBy: { key: 'asc' },
        });

        return items.reduce((acc, item) => {
            acc[item.key] = item.value;
            return acc;
        }, {} as Record<string, any>);
    }

    async getPublicKey(key: string) {
        return this.prisma.siteSetting.findUnique({
            where: { key, isPublic: true }
        })
    }
}