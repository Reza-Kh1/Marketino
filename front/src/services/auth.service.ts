import { apiClient, api } from "@/lib/api-client";
import { UserDto, UserType } from "./user.service";

const BASE_URL = "/auth";
const BASE_URL_USER = "/users";

export interface ForgotPasswordTypeDto {
    email: string;
}

export interface VerifyResetCodeDto {
    email: string;
    code: string;
}

export interface ResetPasswordDto {
    email: string;
    code: string;
    newPassword: string
}

export interface verifyEmailDto {
    code: string;
}

export interface LoginUserEmailDto {
    email: string;
    password: string;
}

export interface LoginUserPhoneDto {
    phone: string;
    password: string;
}

export interface RegisterDto {
    username: string
    email: string
    password: string
    firstName: string
    lastName: string
}



export const authService = {
    logout: () => {
        return apiClient.delete(BASE_URL + '/auth/logout');
    },
    me: () => {
        return apiClient.get<UserType>(BASE_URL_USER + '/me');
    },
    register: (body: RegisterDto) => {
        return apiClient.post<{ user: UserType; token: string; success: boolean }>(BASE_URL + '/register', body);
    },
    loginEmail: (body: LoginUserEmailDto) => {
        return apiClient.post<{ user: UserType; token: string; success: boolean }>(BASE_URL + '/login-email', body);
    },
    loginPhone: (body: LoginUserPhoneDto) => {
        return apiClient.post<{ user: UserType; token: string; success: boolean }>(BASE_URL + '/login-phone', body)
    },
    forgotPassword: (body: ForgotPasswordTypeDto) => {
        return apiClient.post(BASE_URL + '/forgot-password', body);
    },
    verifyResetCode: (body: VerifyResetCodeDto) => {
        return apiClient.post(BASE_URL + '/verify-reset-code', body);
    },
    resetPassword: (body: ResetPasswordDto) => {
        return apiClient.post(BASE_URL + '/reset-password', body);
    },
    sendVerifyEmail: () => {
        return apiClient.post(BASE_URL + '/send-verify-email');
    },
    verifyEmail: (body: verifyEmailDto) => {
        return apiClient.post(BASE_URL + '/verify-email', body);
    }
};