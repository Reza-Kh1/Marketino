'use client';

import React from 'react';

interface PriceInputProps {
    value: string | number;                // مقدار خام (فقط عدد، بدون کاما)
    onChange: (raw: string) => void;       // خروجی: فقط رقم
    placeholder?: string;
    className?: string;
    min?: number;
    disabled?: boolean;
}

const onlyDigits = (v: string) => v.replace(/[^\d]/g, '');

export default function PriceInput({
    value,
    onChange,
    placeholder = 'مثال: 250000',
    className = '',
    min,
    disabled,
}: PriceInputProps) {
    const raw = String(value ?? '');
    const display = raw ? Number(raw).toLocaleString('en-US') : '';

    return (
        <input
            type="text"                       // ← text نه number (چون کاما مجاز نیست در number)
            inputMode="numeric"
            dir="ltr"
            className={className}
            value={display}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(e) => {
                const digits = onlyDigits(e.target.value);
                // حذف صفرهای ابتدایی (مثلاً "0250" → "250")
                const cleaned = digits.replace(/^0+(?=\d)/, '');
                // اعتبارسنجی min
                if (min !== undefined && cleaned && Number(cleaned) < min) {
                    onChange(String(min));
                    return;
                }
                onChange(cleaned);
            }}
            onKeyDown={(e) => {
                // جلوگیری از ورود حروف و کاراکترهای غیرمجاز (اختیاری، onChange هم فیلتر می‌کند)
                const allowed = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
                if (!allowed.includes(e.key) && !/^\d$/.test(e.key)) {
                    e.preventDefault();
                }
            }}
        />
    );
}