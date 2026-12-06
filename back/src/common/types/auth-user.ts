import { StoreStatus, UserRole } from '@prisma/client';

/** شکل کاربری که JwtStrategy برمی‌گرداند (req.user) */
export interface AuthUser {
  id: string;
  role: UserRole;
  isActive: boolean;
  store?: { id: string; status: StoreStatus; isActive: boolean } | null;
}

export const isStaff = (u: Pick<AuthUser, 'role'>) => u.role === 'admin' || u.role === 'superAdmin';
