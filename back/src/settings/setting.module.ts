import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from './setting.service';
import { SettingController } from './setting.controller';
import { BannerController } from './banner.controller';
import { BannersService } from './banner.service';
import { SeoService } from './seo.service';
import { SeoController } from './seo.controller';

@Module({
    controllers: [SettingController, BannerController, SeoController],
    providers: [SettingsService, BannersService, PrismaService, SeoService],
    exports: [SettingsService, BannersService, SeoService],
})
export class SettingModule { }