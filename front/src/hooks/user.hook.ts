import { AllUserResponseEntity, FormUserDTO, UserDetailEntity, SellerListType, UserDto, userService, UserType } from "@/services/user.service";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const USER_KEYS = {
    all: ['users'] as const,
    allAdmin: ['usersAdmin'] as const,
    listsSeller: () => [...USER_KEYS.all, "seller"] as const,
    profile: () => [...USER_KEYS.all, "profile"] as const,
    lists: () => [...USER_KEYS.all, 'list'] as const,
    listWithFiltersAdmin: (filters: Record<string, any>) => [...USER_KEYS.allAdmin, filters] as const,
    details: () => [...USER_KEYS.all, 'detail'] as const,
    detail: (id: string) => [...USER_KEYS.details(), id] as const,
} as const;


export function useSellerList(enabled?: boolean) {
    return useQuery<SellerListType[]>({
        queryKey: USER_KEYS.listsSeller(),
        queryFn: () => userService.sellerList(),
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        enabled
    });
}

export function useProfileUser() {
    return useQuery<UserType>({
        queryKey: USER_KEYS.profile(),
        queryFn: () => userService.profile(),
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
}

export function useUpdateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UserDto) => {
            return userService.update(data)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
            toast.success("اطلاعات با موفقیت ویرایش شد");
        },
        onError: (error: any) => {

            const messages = error?.response?.data?.message;

            const list = Array.isArray(messages)
                ? messages
                : [messages ?? "خطای نامشخص"];

            list.forEach((msg) => {
                toast.error(msg, { position: "top-center" });
            });
        },
    });
}

export const userErrorHandler = (error: any, msg: string) => {
    const messages = error?.response?.data?.message;
    const list = Array.isArray(messages) ? messages : [messages ?? msg];
    list.forEach((m: string) => {
        toast.error(m, { position: 'top-center' });
    });
};

export function useUsersAdmin(filter: Record<string, any>) {
    return useQuery<AllUserResponseEntity>({
        queryKey: USER_KEYS.listWithFiltersAdmin(filter),
        queryFn: () => userService.listAdmin(filter),
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
    });
}

export function useUserAdmin(id: string, enabled = true) {
    return useQuery<UserDetailEntity>({
        queryKey: USER_KEYS.detail(id),
        queryFn: () => userService.getById(id),
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        enabled: !!id && enabled,
    });
}

export function useUpdateUserAdmin() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: FormUserDTO }) => userService.updateUser(id, data),
        onSuccess: (_, vars) => {
            qc.invalidateQueries({ queryKey: USER_KEYS.allAdmin });
            qc.invalidateQueries({ queryKey: USER_KEYS.detail(vars.id) });
            toast.success('کاربر با موفقیت بروزرسانی شد');
        },
        onError: (err: any) => userErrorHandler(err, 'خطا در ویرایش کاربر'),
    });
}

export function useCreateUserAdmin() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ data }: { data: FormUserDTO }) => userService.createUser(data),
        onSuccess: (_, vars) => {
            qc.invalidateQueries({ queryKey: USER_KEYS.allAdmin });
            toast.success('کاربر با موفقیت ثبت شد');
        },
        onError: (err: any) => userErrorHandler(err, 'خطا در ویرایش کاربر'),
    });
}


export function useToggleUserActive() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => userService.toggleActive(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: USER_KEYS.allAdmin });
            toast.success('وضعیت کاربر بروزرسانی شد');
        },
        onError: (err: any) => userErrorHandler(err, 'خطا در تغییر وضعیت کاربر'),
    });
}