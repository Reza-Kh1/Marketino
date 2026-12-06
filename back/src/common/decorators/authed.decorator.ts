import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

/** فقط لاگین‌بودن (هر نقشی) */
export const Authed = () => applyDecorators(UseGuards(JwtAuthGuard), ApiBearerAuth());
