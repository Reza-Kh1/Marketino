// src/lib/site-setting.ts
import { fetchApi } from '@/lib/fetchApi';

export async function getSiteSetting(key: string) {
  const res = await fetchApi<{ value: any, isPublic: boolean, title: string, description: string, maintenanceTime: string }>({
    url: `setting/public/key/${key}`,
    cache: 'no-cache', // یا revalidate
  });
  return res.success ? res.data : null;
}

export async function getSiteSettingGroup(key: string) {
  const res = await fetchApi<{ value: any, isPublic: boolean, title: string, description: string, maintenanceTime: string }>({
    url: `setting/public/group/${key}`,
    cache: 'no-cache', // یا revalidate
  });
  return res.success ? res.data : null;
}