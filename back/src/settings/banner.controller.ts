import { Controller, Get, Post, Body, Delete, Param, HttpCode, HttpStatus, Put, UseGuards, Query, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BannersService } from './banner.service';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import { CreateBannerDto, GetBannerDto, SearchBannerDto, UpdateBannerDto } from './dto/banner.dto';
import { UpdateUserDto } from '@/users/dto/user.dto';
import { BannerPosition } from '@prisma/client';

@ApiTags('Banner')
@Controller('banner')
export class BannerController {
    constructor(private readonly bannersService: BannersService) { }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin', 'superAdmin')
    @ApiOperation({ summary: 'لیست بنر (ادمین)' })
    async findAll(@Query() filters: SearchBannerDto) {
        return this.bannersService.getAll(filters);
    }

    @Post('')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin', 'superAdmin')
    @ApiOperation({ summary: 'ایجاد بنر (ادمین)' })
    async create(@Body() body: CreateBannerDto) {
        return this.bannersService.create(body);
    }

    @Patch('')
    @ApiOperation({ summary: 'گرفتن بنر (Public)' })
    async find(@Body() position: GetBannerDto) {
        return this.bannersService.get(position);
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