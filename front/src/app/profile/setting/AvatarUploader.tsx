// components/upload/AvatarUploader.tsx
'use client';
import React, { useRef, useState, useEffect } from 'react';
import { Pencil, Loader2, User } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { cn } from '@/lib/utils';
import ImgTag from '@/components/ImgTag';
import { useDeleteMedia } from '@/hooks/media.hook';

interface AvatarUploaderProps {
    value?: string | null;
    onChange: (url: string) => void;
    onDelete?: (oldUrl: string) => void;
    size?: number;
    disabled?: boolean;
}

const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const QUALITY = 0.7;

function compressImage(file: File, quality = QUALITY): Promise<Blob> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                URL.revokeObjectURL(url);
                return reject(new Error('Canvas not supported'));
            }
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(
                (blob) => {
                    URL.revokeObjectURL(url);
                    if (blob) resolve(blob);
                    else reject(new Error('Compression failed'));
                },
                'image/jpeg',
                quality
            );
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Invalid image'));
        };
        img.src = url;
    });
}

export default function AvatarUploader({
    value,
    onChange,
    onDelete,
    size = 120,
    disabled = false,
}: AvatarUploaderProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState<string | null>(value || null);
    const { mutate: deleteMedia } = useDeleteMedia()
    useEffect(() => {
        setPreview(value || null);
    }, [value]);

    const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;

        if (file.size > MAX_SIZE_BYTES) {
            toast.error(`حجم عکس نباید بیشتر از ${MAX_SIZE_MB} مگابایت باشد`);
            return;
        }
        if (!file.type.startsWith('image/')) {
            toast.error('فقط فایل تصویری مجاز است');
            return;
        }

        const oldUrl = preview;
        setUploading(true);
        try {
            const compressed = await compressImage(file, QUALITY);
            const compressedFile = new File([compressed], file.name.replace(/\.[^.]+$/, '.jpg'), {
                type: 'image/jpeg',
            });

            const objectUrl = URL.createObjectURL(compressedFile);
            setPreview(objectUrl);

            const formData = new FormData();
            formData.append('file', compressedFile);
            formData.append('alt', 'avatar');

            const res = await axios.post(`${process.env.NEXT_PUBLIC_URL_API}/media`, formData, {
                withCredentials: true,
                timeout: 120000,
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const newUrl = res.data?.url;
            if (!newUrl) throw new Error('آدرس عکس از سرور دریافت نشد');

            if (oldUrl && oldUrl !== newUrl) {
                deleteMedia(oldUrl)
            }
            onChange(newUrl);
            toast.success('آواتار با موفقیت آپلود شد');
        } catch (err: any) {
            setPreview(oldUrl || null);
            toast.error(
                axios.isAxiosError(err)
                    ? err.response?.data?.message || 'خطا در آپلود آواتار'
                    : 'خطا در آپلود آواتار'
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-6 bg-muted/30 rounded-2xl border border-border border-dashed">
            <div
                className={cn(
                    "relative rounded-full group",
                    disabled && "opacity-60 pointer-events-none"
                )}
                style={{ width: size, height: size }}
            >
                {/* تصویر یا پلیس هولدر */}
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-background bg-muted shadow-sm">
                    {preview ? (
                        <ImgTag
                            src={preview}
                            alt="avatar"
                            figureClass='h-full'
                            // unoptimized={preview.startsWith('blob:')}
                            classPlus="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                            <User className="w-1/2 h-1/2 opacity-50" />
                        </div>
                    )}
                </div>

                {/* لودینگ */}
                {uploading && (
                    <div className="absolute inset-0 bg-background/60 backdrop-blur-sm rounded-full flex items-center justify-center z-10">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    </div>
                )}

                {/* دکمه مداد دقیقاً پایین چپ */}
                {!uploading && (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        className="absolute bottom-0 left-0 z-20 w-9 h-9 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-transform hover:scale-105 active:scale-95"
                    >
                        <Pencil className="w-4 h-4" />
                    </button>
                )}
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleSelect}
                disabled={disabled || uploading}
            />

            <div className="mt-4 text-center space-y-1">
                <p className="text-sm font-medium">عکس پروفایل</p>
                <p className="text-xs text-muted-foreground">
                    JPG یا PNG • حداکثر {MAX_SIZE_MB} مگابایت
                </p>
            </div>
        </div>
    );
}