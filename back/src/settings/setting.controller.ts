import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  Put,
  UseGuards,
  Query,
  Patch
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SettingService } from './setting.service';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import {
  CreateSiteSettingDto,
  GetAllGroupAdminDto,
  UpdateSiteSettingDto,
} from './dto/setting.dto';

@ApiTags('Setting')
@Controller('setting')
export class SettingController {
  constructor(private readonly SettingService: SettingService) { }

  @Get('public/group/:group')
  @ApiOperation({ summary: 'دریافت تنظیمات عمومی (Public)' })
  async getPublicGroup(@Param('group') group: string) {
    return this.SettingService.getPublicByGroups(group);
  }

  @Get('public/key/:key')
  @ApiOperation({ summary: 'دریافت تنظیمات عمومی (Public)' })
  async getPublicKey(@Param('key') key: string) {
    return this.SettingService.getPublicKey(key);
  }

  @Get('admin/key/:key')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'لیست تنظیمات با کلید (ادمین)' })
  async findAllKey(@Param('key') key: string) {
    return this.SettingService.getKeyAdmin(key);
  }

  @Get('admin/group')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'لیست تنظیمات با گروه (ادمین)' })
  async findAllGroup(@Query() group: GetAllGroupAdminDto) {
    return this.SettingService.getAllAdmin(group);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'ایجاد تنظیم (ادمین)' })
  async create(@Body() body: CreateSiteSettingDto) {
    return this.SettingService.upsert(body);
  }

  @Delete(':key')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'حذف تنظیم (ادمین)' })
  async delete(@Param('key') key: string) {
    return this.SettingService.delete(key);
  }
}