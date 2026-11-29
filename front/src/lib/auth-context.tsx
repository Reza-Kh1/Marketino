'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { userService, UserType } from '@/services/user.service';
import { toast } from 'sonner';
import { authService, LoginUserEmailDto, LoginUserPhoneDto, RegisterDto } from '@/services/auth.service';

interface AuthState {
  user: UserType | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isSeller: boolean;
  isAdmin: boolean;
  storeId: null | string;
  storeSlug: string | null;
  permissions: string[];
}

interface AuthContextType extends AuthState {
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  loginPhone: (data: LoginUserPhoneDto) => Promise<void>;
  loginEmail: (data: LoginUserEmailDto) => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (user: UserType) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ✅ Helper: ساخت state از user — تنها منبع حقیقت
function buildAuthState(user: UserType | null, token: string | null, isLoading = false): AuthState {
  if (!user) {
    return {
      user: null,
      token,
      isLoading,
      isAuthenticated: false,
      isSeller: false,
      isAdmin: false,
      storeId: null,
      storeSlug: null,
      permissions: [],
    };
  }

  const role = user.role;
  return {
    user,
    token,
    isLoading,
    isAuthenticated: true,
    isSeller: role === 'seller',
    isAdmin: role === 'admin' || role === 'superAdmin',
    storeId: user?.store?.id ?? null,
    storeSlug: user?.store?.slug ?? null,
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
    isSeller: false,
    isAdmin: false,
    storeId: null,
    storeSlug: null,
    permissions: [],
  });

  // 🔄 Restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const nameCookie = process.env.NEXT_PUBLIC_TOKEN_COOKIE || 'token-marketino';
      try {
        const storedToken = typeof window !== 'undefined' ? localStorage.getItem('bazarche_auth_token') : null;
        const token = Cookies.get(nameCookie);
        if (!token && !storedToken) {
          setState(s => ({ ...s, isLoading: false }));
          return;
        }
        const res = await userService.profile();
        if (res.id) {
          setState(buildAuthState(res, storedToken));
          return;
        }
      } catch (err: any) {
        const status = err?.response?.status;
        const isUnauthorized = status === 401 || err?.message?.includes('Unauthorized');
        if (isUnauthorized) {
          await authService.logout();
          setAuthToken(null);
        }
      }
      setState(s => ({ ...s, isLoading: false }));
    };
    restoreSession();
  }, []);

  const setAuth = useCallback(async (user: UserType, token?: string): Promise<UserType> => {
    let fullUser = user;

    if (user.role === 'seller' && !user.store) {
      try {
        const profile = await userService.profile();
        if (profile?.id) fullUser = profile;
      } catch {
        // اگر profile خطا داد، با همان user اولیه ادامه بده
      }
    }

    setState(buildAuthState(fullUser, token || null));
    return fullUser;
  }, []);

  const loginEmail = useCallback(async (body: LoginUserEmailDto) => {
    try {
      const res = await authService.loginEmail(body);

      if (!res || !res.data.user) {
        throw new Error('نام کاربری یا رمز عبور اشتباه است');
      }
      

      if (res.data.token) {
        setAuthToken(res.data.token);
      }
      // ✅ await تا store کامل شود
      await setAuth(res.data.user, res.data.token);
      toast.success(`خوش آمدید ${res.data.user.firstName || res.data.user.username}! 👋`);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || 'نام کاربری یا رمز عبور اشتباه است'
      toast.error(msg);
    }
  }, [setAuth]);

  const loginPhone = useCallback(async (body: LoginUserPhoneDto) => {
    try {
      const res = await authService.loginPhone(body);
      if (!res || !res.data.user) {
        throw new Error('نام کاربری یا رمز عبور اشتباه است');
      }
      if (res.data.token) {
        setAuthToken(res.data.token);
      }
      // ✅ await تا store کامل شود
      await setAuth(res.data.user, res.data.token);
      toast.success(`خوش آمدید ${res.data.user.firstName || res.data.user.username}! 👋`);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || 'نام کاربری یا رمز عبور اشتباه است'
      toast.error(msg);
    }
  }, [setAuth]);

  const register = useCallback(async (data: RegisterDto) => {
    try {
      const res = await authService.register(data);
      if (!res || !res.data.user) {
        throw new Error('خطا در ثبت‌نام');
      }

      
      await setAuth(res.data.user, res.data.token);
      toast.success('ثبت‌نام با موفقیت انجام شد! 🎉');
    } catch (err: any) {
      const msg = err?.message || 'خطا در ثبت‌نام';
      toast.error(msg);
      throw err;
    }
  }, [setAuth]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch { /* ignore */ }
    setAuthToken(null);
    setState(buildAuthState(null, null, false));
    toast.success('خارج شدید');
    router.push('/');
  }, [router]);

  const updateUser = useCallback((user: UserType) => {
    setState(s => buildAuthState(user, s.token, s.isLoading));
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authService.me();
      if (res) {
        await setAuth(res);
      }
    } catch { /* session expired */ }
  }, [setAuth]);

  const value = useMemo<AuthContextType>(() => ({
    ...state,
    loginEmail, loginPhone, register, logout, refreshUser, updateUser
  }), [state, loginEmail, loginPhone, register, logout, refreshUser, updateUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

const TOKEN_KEY = 'bazarche_auth_token';

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}