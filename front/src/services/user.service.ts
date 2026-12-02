import { apiClient, api } from "@/lib/api-client";

const BASE_URL = "/users";

export interface UserDto {
    firstName: string
    lastName: string
    phone: string
    avatar: string
    password?: string
}

export type UserRole = 'seller' | 'buyer' | 'admin' | 'superAdmin'
export interface UserType {
    id: string
    username: string
    email: string
    firstName: string
    lastName: string
    phone: string
    avatar: null | string
    role: UserRole
    store: {
        commissionRate: string
        id: string
        slug: string
    },
    isActive: boolean,
    isVerified: boolean,
    emailVerified: boolean,
    hasSetPassword: boolean,
    language: 'fa' | 'en'
    lastLogin: string
    createdAt: string
    updatedAt: string
    permissions: string[]
}

export interface SellerListType {
    id: string
    storeName: string
    storeSlug: string
}


import { PaginationType } from "@/lib/api";

export interface UserResponseEntity {
    id: string;
    username: string;
    email: string;
    phone: string | null;
    firstName: string | null;
    lastName: string | null;
    avatar: string | null;
    role: UserRole;
    permissions: string[];
    isActive: boolean;
    isVerified: boolean;
    emailVerified: boolean;
    hasSetPassword: boolean;
    lastLogin: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserDetailEntity extends UserResponseEntity {
    googleId: string | null;
    createdBy: string | null;
}

export interface FormUserDTO {
    username?: string;
    email?: string;
    phone?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role?: UserRole;
    permissions?: string[];
    isActive?: boolean;
    isVerified?: boolean;
    emailVerified?: boolean;
}

export interface AllUserResponseEntity {
    pagination: PaginationType;
    users: UserResponseEntity[];
}

export const userService = {
    profile: () => {
        return apiClient.get<UserType>(BASE_URL + '/me');
    },
    sellerList: () => {
        return apiClient.get<SellerListType[]>(BASE_URL + '/seller-list');
    },
    update: (dto: UserDto) => {
        return apiClient.put(`${BASE_URL}/me`, dto);
    },
    listAdmin: (filter: Record<string, any>) => {
        const cleanFilters = Object.fromEntries(
            Object.entries(filter || {})
                .filter(([_, value]) => value !== undefined && value !== null && value !== '')
                .map(([key, value]) => [key, String(value)])
        );
        const queryString = new URLSearchParams(cleanFilters).toString();
        return apiClient.get<AllUserResponseEntity>(`${BASE_URL}?${queryString}`);
    },
    createUser: (data: FormUserDTO) => apiClient.post<UserDetailEntity>(`${BASE_URL}/admin`, data),
    getById: (id: string) => apiClient.get<UserDetailEntity>(`${BASE_URL}/admin/${id}`),
    updateUser: (id: string, data: FormUserDTO) => apiClient.put<UserDetailEntity>(`${BASE_URL}/admin/${id}`, data),
    toggleActive: (id: string) => apiClient.put<UserDetailEntity>(`${BASE_URL}/${id}/toggle`),
};