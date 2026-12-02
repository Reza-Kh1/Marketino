// src/components/DynamicIcon.tsx
'use client';
import * as Icons from 'lucide-react';

interface Props {
  name: string;
  className?: string;
}

export default function DynamicIcon({ name, className }: Props) {
  // پیدا کردن آیکون بر اساس نام، در صورت نبود از HelpCircle استفاده می‌کنیم
  const IconComponent = (Icons[name as keyof typeof Icons] || Icons.HelpCircle) as React.ElementType;
  return <IconComponent className={className} />;
}
//    <DynamicIcon name={c.icon} className="w-6 h-6 text-blue-600 dark:text-blue-400" />