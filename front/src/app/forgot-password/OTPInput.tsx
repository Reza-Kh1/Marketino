'use client';

import { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface OTPInputProps {
    length?: number;
    value: string;
    onChange: (value: string) => void;
    onComplete?: (code: string) => void;
    isLoading?: boolean;
    error?: string;
}

export default function OTPInput({
    length = 6,
    value,
    onChange,
    onComplete,
    isLoading,
    error,
}: OTPInputProps) {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    const values = Array.from({ length }, (_, i) => value[i] ?? '');

    const handleChange = useCallback(
        (index: number, val: string) => {
            if (!/^\d*$/.test(val)) return;
            const char = val.slice(-1);
            const arr = [...values];
            arr[index] = char;
            const newValue = arr.join('');
            onChange(newValue);

            if (char && index < length - 1) {
                inputRefs.current[index + 1]?.focus();
            }
            if (newValue.length === length) {
                onComplete?.(newValue);
            }
        },
        [values, length, onChange, onComplete],
    );

    const handleKeyDown = useCallback(
        (index: number, e: React.KeyboardEvent) => {
            if (e.key === 'Backspace' && !values[index] && index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
            if (e.key === 'ArrowLeft' && index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
            if (e.key === 'ArrowRight' && index < length - 1) {
                inputRefs.current[index + 1]?.focus();
            }
        },
        [values, length],
    );

    const handlePaste = useCallback(
        (e: React.ClipboardEvent) => {
            e.preventDefault();
            const paste = e.clipboardData.getData('text').replace(/\D/g, '');
            if (!paste) return;
            const arr = [...values];
            for (let i = 0; i < Math.min(length, paste.length); i++) {
                arr[i] = paste[i];
            }
            const newValue = arr.join('');
            onChange(newValue);

            const focusIndex = Math.min(length, paste.length) - 1;
            inputRefs.current[focusIndex]?.focus();
            if (newValue.length === length) {
                onComplete?.(newValue);
            }
        },
        [values, length, onChange, onComplete],
    );

    return (
        <div>
            <div
                className="flex justify-center gap-2 sm:gap-3"
                dir="ltr"
                onPaste={handlePaste}
            >
                {values.map((val, i) => (
                    <input
                        key={i}
                        ref={(el) => {
                            inputRefs.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={val}
                        onChange={(e) => handleChange(i, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                        disabled={isLoading}
                        className={cn(
                            'w-11 h-14 sm:w-12 sm:h-16 rounded-xl border-2 text-center text-xl sm:text-2xl font-black',
                            'bg-background focus:outline-none focus:ring-2 transition-all',
                            error
                                ? 'border-red-500 focus:ring-red-500/30'
                                : 'border-border focus:border-primary focus:ring-primary/30',
                            isLoading && 'opacity-50 cursor-not-allowed',
                        )}
                    />
                ))}
            </div>
            {error && (
                <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm text-center mt-3"
                >
                    {error}
                </motion.p>
            )}
        </div>
    );
}