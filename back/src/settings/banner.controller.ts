import { Controller, Get, Post, Body, Delete, Param, HttpCode, HttpStatus, Put, UseGuards, Query, Patch, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BannersService } from './banner.service';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { CreateBannerDto, GetBannerDto, SearchBannerDto, UpdateBannerDto } from './dto/banner.dto';
import { UpdateUserDto } from '@/users/dto/user.dto';
import { BannerPosition } from '@prisma/client';
import { CountersService } from '@/counters/counters.service';
import { Public } from '@/common/decorators/public.decorator';
import { ClientFingerprint } from '@/common/decorators/client-fingerprint.decorator';

@ApiTags('Banner')
@Controller('banner')
export class BannerController {
    constructor(private readonly bannersService: BannersService,
        private readonly counters: CountersService,
    ) { }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin', 'superAdmin')
    @ApiOperation({ summary: 'لیست بنر (ادمین)' })
    async findAll(@Query() filters: SearchBannerDto) {
        return this.bannersService.getAll(filters);
    }

    @Get('position')
    @ApiOperation({ summary: 'گرفتن بنر (Public) — آرایه‌ای' })
    @ApiQuery({
        name: 'positions',
        required: false,
        isArray: true,
        enum: BannerPosition,
        description: 'موقعیت‌های بنر — می‌تونی چند بار تکرار کنی یا با کاما جدا کنی',
        example: [BannerPosition.HOME, BannerPosition.PRODUCT],
    })
    async find(@Query() query: GetBannerDto) {
        return this.bannersService.get(query);
    }

    @Post('')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin', 'superAdmin')
    @ApiOperation({ summary: 'ایجاد بنر (ادمین)' })
    async create(@Body() body: CreateBannerDto) {
        return this.bannersService.create(body);
    }

    @Public()
    @Post('click/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'ثبت کلیک بنر (Public)' })
    trackClick(@Param('id', ParseUUIDPipe) id: string, @ClientFingerprint() fp: string | null): void {
        void this.counters.trackBannerClick(id, fp);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin', 'superAdmin')
    @ApiOperation({ summary: 'ویرایش بنر (ادمین)' })
    async update(@Body() body: UpdateBannerDto, @Param('id') bannerId: string) {
        return this.bannersService.update(bannerId, body);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin', 'superAdmin')
    @ApiOperation({ summary: 'حذف (ادمین)' })
    async delete(@Param('id') bannerId: string) {
        return this.bannersService.delete(bannerId);
    }


}