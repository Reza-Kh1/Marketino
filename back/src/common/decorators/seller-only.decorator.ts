import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from './roles.decorator';

/** فروشنده + ادمین. روی هر متد جداگانه گذاشته می‌شود تا routeهای Public کنارش خراب نشوند */
export const SellerOnly = () =>
  applyDecorators(UseGuards(JwtAuthGuard, RolesGuard), Roles('seller', 'admin', 'superAdmin'), ApiBearerAuth());

export const StaffOnly = () =>
  applyDecorators(UseGuards(JwtAuthGuard, RolesGuard), Roles('admin', 'superAdmin'), ApiBearerAuth());
