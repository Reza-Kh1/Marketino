/**
 * JwtStrategy - استراتژی احراز هویت JWT
 * توکن را از Cookie یا Header Authorization استخراج می‌کند
 */
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import Redis from 'ioredis';
import { AUTH_USER_TTL_SEC, authUserKey } from '../auth.cache';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: Redis
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // اولویت اول: cookie به نام token
        (req: Request) => {
          if (req.cookies && req.cookies['token-marketino']) {
            return req.cookies['token-marketino'];
          }
          return null;
        },
        // اولویت دوم: Header Authorization
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super-secret-jwt-key',
    });
  }

  async validate(payload: { sub: string }) {
    const key = authUserKey(payload.sub);

    try {
      const hit = await this.redis.get(key);
      if (hit) return JSON.parse(hit);
    } catch (e) {
      this.logger.warn(`auth cache read failed: ${(e as Error).message}`);
    }

    const u = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true, username: true, email: true, role: true, isActive: true,
        permissions: true, // tokenVersion: true  ← اختیاری، پایین توضیح داده شده
        store: { select: { id: true, status: true, isActive: true } },
      },
    });
    if (!u) throw new UnauthorizedException('کاربر یافت نشد');
    if (!u.isActive) throw new UnauthorizedException('حساب کاربری غیرفعال است');

    this.redis.set(key, JSON.stringify(u), 'EX', AUTH_USER_TTL_SEC).catch(() => undefined);
    return u;
  }
}
