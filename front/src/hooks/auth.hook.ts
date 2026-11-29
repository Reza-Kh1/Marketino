import { authService, ForgotPasswordTypeDto, ResetPasswordDto, verifyEmailDto, VerifyResetCodeDto } from "@/services/auth.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useForgotPassword() {
    return useMutation({
        mutationFn: (data: ForgotPasswordTypeDto) => {
            return authService.forgotPassword(data);
        },
        onSuccess: () => {
            toast.success("کد تایید برای شما ارسال شد !");
        },
        onError: (error: any) => {
            const messages = error?.response?.data?.message;
            const list = Array.isArray(messages)
                ? messages
                : [messages ?? "خطا در ارسال کد تایید"];
            list.forEach((msg) => {
                toast.error(msg, { position: "bottom-right" });
            });
        },
    });
}

export function useVerifyResetCode() {
    return useMutation({
        mutationFn: (data: VerifyResetCodeDto) =>
            authService.verifyResetCode(data),
        onSuccess: () => {

        },
        onError: (error: any) => {
            const messages = error?.response?.data?.message;
            const list = Array.isArray(messages)
                ? messages
                : [messages ?? "خطا در فرایند سیستم"];

            list.forEach((msg) => {
                toast.error(msg, { position: "bottom-right" });
            });
        },
    });
}

export function useResetPassword() {
    return useMutation({
        mutationFn: (data: ResetPasswordDto) =>
            authService.resetPassword(data),
        onSuccess: () => {
            toast.success("رمز شما به روزرسانی شد");
        },
        onError: (error: any) => {
            const messages = error?.response?.data?.message;
            const list = Array.isArray(messages)
                ? messages
                : [messages ?? "خطا در فرایند سیستم"];

            list.forEach((msg) => {
                toast.error(msg, { position: "bottom-right" });
            });
        },
    });
}

export function useSendVerifyEmail() {
    return useMutation({
        mutationFn: () =>
            authService.sendVerifyEmail(),
        onSuccess: () => {
            toast.success("کد تایید برای شما ارسال شد");
        },
        onError: (error: any) => {
            const messages = error?.response?.data?.message;
            const list = Array.isArray(messages)
                ? messages
                : [messages ?? "خطا در فرایند سیستم"];

            list.forEach((msg) => {
                toast.error(msg, { position: "bottom-right" });
            });
        },
    });
}

export function useVerifyEmail() {
    return useMutation({
        mutationFn: (data: verifyEmailDto) =>
            authService.verifyEmail(data),
        onSuccess: () => {
            toast.success("کد تایید شد");
        },
        onError: (error: any) => {
            const messages = error?.response?.data?.message;
            const list = Array.isArray(messages)
                ? messages
                : [messages ?? "خطا در فرایند سیستم"];

            list.forEach((msg) => {
                toast.error(msg, { position: "bottom-right" });
            });
        },
    });
}