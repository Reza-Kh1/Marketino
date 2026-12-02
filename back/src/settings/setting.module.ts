import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingService } from './setting.service';
import { SettingController } from './setting.controller';
import { BannerController } from './banner.controller';
import { BannersService } from './banner.service';
import { SeoService } from './seo.service';
import { SeoController } from './seo.controller';
import { CountersModule } from '@/counters/counters.module';

@Module({
    imports: [CountersModule],
    controllers: [SettingController, BannerController, SeoController],
    providers: [SettingService, BannersService, PrismaService, SeoService],
    exports: [SettingService, BannersService, SeoService],
})
export class SettingModule { }