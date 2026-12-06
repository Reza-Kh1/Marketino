// auth/auth-cookie.ts
import type { CookieOptions, Response } from 'express';

export const AUTH_COOKIE = 'token-marketino';
const isProd = process.env.NODE_ENV === 'production';

const base = (): CookieOptions => ({
  httpOnly: true,
  secure: isProd,                         // sameSite=none بدون secure رد می‌شود
  sameSite: isProd ? 'none' : 'lax',
  path: '/',
  // domain: process.env.COOKIE_DOMAIN,   // اگر هنگام set گذاشتی، اینجا هم باید باشد
});

export const setAuthCookie = (res: Response, token: string) =>
  res.cookie(AUTH_COOKIE, token, { ...base(), maxAge: 30 * 24 * 60 * 60 * 1000 });

// clear باید دقیقاً همان attributeها (path/domain/sameSite/secure) را داشته باشد
export const clearAuthCookie = (res: Response) => res.clearCookie(AUTH_COOKIE, base());