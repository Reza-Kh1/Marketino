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
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SeoService } from './seo.service';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/auth/guards/roles.guard';
import {
  CreateSeoDto,
  GetSeoDto,
  SearchSeoDto,
  UpdateSeoDto,
} from './dto/seo.dto';

@ApiTags('Seo')
@Controller('seo')
export class SeoController {
  constructor(private readonly seoService: SeoService) { }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'لیست سئو (ادمین)' })
  async findAll(@Query() filters: SearchSeoDto) {
    return this.seoService.getAll(filters);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'ایجاد سئو (ادمین)' })
  async create(@Body() body: CreateSeoDto) {
    return this.seoService.create(body);
  }

  // ─── Public ───
  @Get('path/:path')
  @ApiOperation({ summary: 'گرفتن سئو بر اساس مسیر (Public)' })
  async findByPath(@Param('path') path: string) {
    return this.seoService.get(path);
  }

  // ─── ادمین ───
  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'جزئیات سئو (ادمین)' })
  async findOne(@Param('id') id: string) {
    return this.seoService.getById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'ویرایش سئو (ادمین)' })
  async update(@Body() body: UpdateSeoDto, @Param('id') id: string) {
    return this.seoService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superAdmin')
  @ApiOperation({ summary: 'حذف سئو (ادمین)' })
  async delete(@Param('id') id: string) {
    return this.seoService.delete(id);
  }
}