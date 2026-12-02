'use client';
import { useState, useRef, useEffect } from 'react';
import * as Icons from 'lucide-react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

const ALLOWED_ICONS = [
  // ─── عمومی و رابط کاربری ───
  'Home', 'Search', 'Menu', 'Settings', 'User', 'Users', 'Bell', 'Heart',
  'Star', 'Check', 'X', 'Plus', 'Minus', 'Trash2', 'Edit3', 'Copy',
  'Download', 'Upload', 'Share2', 'Link', 'ExternalLink', 'Eye', 'EyeOff',
  'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ChevronRight', 'ChevronLeft',
  'ChevronUp', 'ChevronDown', 'Filter', 'SlidersHorizontal', 'RefreshCw', 'Loader',

  // ─── ارتباطات و تماس ───
  'Phone', 'Mail', 'MessageCircle', 'MessageSquare', 'Send', 'Inbox',
  'AtSign', 'PhoneCall', 'PhoneForwarded', 'Voicemail', 'Headphones',

  // ─── مکان و ناوبری ───
  'MapPin', 'Map', 'Globe', 'Navigation', 'Compass', 'Locate',

  // ─── خرید و فروش ───
  'ShoppingBag', 'ShoppingCart', 'Store', 'CreditCard', 'Wallet', 'Receipt',
  'Tag', 'Tags', 'Gift', 'Percent', 'Coins', 'DollarSign', 'Banknote',
  'Truck', 'Package', 'Box', 'Archive', 'RotateCcw', 'RotateCw',

  // ─── امنیت و اعتماد ───
  'Shield', 'ShieldCheck', 'ShieldAlert', 'Lock', 'Unlock', 'Key',
  'Fingerprint', 'ScanFace', 'BadgeCheck', 'UserCheck', 'AlertTriangle',
  'AlertCircle', 'Info', 'HelpCircle', 'CheckCircle', 'XCircle','Ban', 'Scale', 'Copyright',
  
  // ─── زمان و تاریخ ───
  'Clock', 'Calendar', 'Timer', 'History', 'Hourglass', 'CalendarDays',

  // ─── اسناد و محتوا ───
  'File', 'FileText', 'FileCheck', 'Folder', 'Book', 'BookOpen',
  'ScrollText', 'Newspaper', 'Image', 'Video', 'Music', 'Mic',
  'Play', 'Pause', 'SkipBack', 'SkipForward', 'Volume2', 'VolumeX',

  // ─── آمار و تحلیل ───
  'BarChart', 'BarChart3', 'PieChart', 'TrendingUp', 'TrendingDown',
  'Target', 'Zap', 'Award', 'Medal', 'Crown', 'Flame',

  // ─── شبکه‌های اجتماعی ───
  'Instagram', 'Twitter', 'Facebook', 'Youtube', 'Linkedin', 'Github',
  'Twitch', 'Dribbble', 'Figma', 'Slack', 'Chrome',

  // ─── طبیعت ───
  'Sun', 'Moon', 'Cloud', 'CloudRain', 'Wind', 'Droplet', 'Leaf',
  'TreePine', 'Flower2', 'Mountain', 'Waves', 'Snowflake',

  // ─── حمل و نقل ───
  'Car', 'Bike', 'Plane', 'Ship', 'Rocket', 'Train', 'Bus',

  // ─── تکنولوژی ───
  'Cpu', 'Database', 'Server', 'Wifi', 'Bluetooth', 'Battery',
  'Smartphone', 'Laptop', 'Monitor', 'Printer', 'Keyboard',

  // ─── ساختمان و کسب‌وکار ───
  'Building', 'Building2', 'Factory', 'Warehouse', 'Briefcase',
  'Landmark', 'Handshake', 'Megaphone',

  // ─── سلامت ───
  'HeartPulse', 'Stethoscope', 'Pill', 'Syringe', 'Activity', 'Cross',

  // ─── متفرقه ───
  'Sparkles', 'Lightbulb', 'Palette', 'Brush', 'PenTool', 'Code',
  'Terminal', 'Command', 'Puzzle', 'Flag', 'Bookmark', 'Anchor',
] as const;

interface Props {
  value: string;
  onChange: (iconName: string) => void;
  label?: string;
}

export default function IconPicker({ value, onChange, label = 'آیکون' }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredIcons = ALLOWED_ICONS.filter((name) =>
    name.toLowerCase().includes(search.toLowerCase())
  );

  // ✅ دریافت امن آیکون انتخاب شده
  const SelectedIcon = value && Icons[value as keyof typeof Icons]
    ? (Icons[value as keyof typeof Icons] as React.ElementType)
    : null;

  return (
    <div className="relative" ref={dropdownRef}>
      {label && <label className="block text-sm font-medium mb-2">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 px-4 rounded-xl border border-border bg-background text-sm flex items-center justify-between hover:bg-accent transition-colors"
      >
        <span className="flex items-center gap-2">
          {SelectedIcon ? (
            <SelectedIcon className="w-4 h-4 text-primary" />
          ) : (
            <span className="text-muted-foreground">انتخاب آیکون...</span>
          )}
          {value && <span className="text-xs text-muted-foreground font-mono">({value})</span>}
        </span>
        <ChevronDown className={cn('w-4 h-4 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full min-w-75 bg-card border border-border rounded-xl shadow-xl p-3">
          <div className="relative mb-3">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی آیکون... (مثلاً Shield)"
              className="w-full h-9 pr-9 pl-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-6 gap-2 max-h-60 overflow-y-auto custom-scrollbar p-1">
            {filteredIcons.map((iconName) => {
              const IconComponent = Icons[iconName as keyof typeof Icons] as React.ElementType;
              if (!IconComponent) return null; // ✅ اگر آیکون وجود نداشت، رندر نشود
              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => { onChange(iconName); setIsOpen(false); setSearch(''); }}
                  title={iconName}
                  className={cn(
                    'flex flex-col items-center justify-center p-2 rounded-lg hover:bg-primary/10 transition-colors gap-1',
                    value === iconName && 'bg-primary/15 ring-2 ring-primary/40'
                  )}
                >
                  <IconComponent className="w-5 h-5 text-foreground" />
                  <span className="text-[8px] text-muted-foreground truncate w-full text-center">
                    {iconName}
                  </span>
                </button>
              );
            })}
            {filteredIcons.length === 0 && (
              <p className="col-span-6 text-center text-xs text-muted-foreground py-4">
                آیکونی یافت نشد
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}