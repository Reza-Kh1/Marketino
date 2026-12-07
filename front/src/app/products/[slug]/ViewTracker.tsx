'use client';

import { useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? '';
const APIVIEW = process.env.NEXT_PUBLIC_PRODUCT_VIEW_API ?? 'product/view'

export default function ViewTracker({ productId }: { productId: string }) {
    useEffect(() => {
        const url = `${API}/${APIVIEW}/${productId}`;
        console.log(url);
        
        const ok = navigator.sendBeacon?.(url);
        if (!ok) fetch(url, { method: 'POST', keepalive: true }).catch(() => { });
    }, [productId]);
    return null;
}
