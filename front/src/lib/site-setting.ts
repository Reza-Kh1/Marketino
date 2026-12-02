// src/lib/site-setting.ts
import { fetchApi } from '@/lib/fetchApi';

export async function getSiteSetting(key: string) {
  const res = await fetchApi<{ value: any, isPublic: boolean, title: string, description: string }>({
    url: `setting/public/key/${key}`,
    cache: 'no-cache', // یا revalidate
  });
  return res.success ? res.data : null;
}