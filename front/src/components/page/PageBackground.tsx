// سرور - بدون use client
interface Props {
  color?: 'amber' | 'emerald' | 'blue' | 'violet' | 'rose' | 'cyan';
}

const COLOR_MAP = {
  amber: ['bg-amber-500/10 dark:bg-amber-500/5', 'bg-orange-500/10 dark:bg-orange-500/5', 'bg-yellow-500/10 dark:bg-yellow-500/5'],
  emerald: ['bg-emerald-500/10 dark:bg-emerald-500/5', 'bg-green-500/10 dark:bg-green-500/5', 'bg-teal-500/10 dark:bg-teal-500/5'],
  blue: ['bg-blue-500/10 dark:bg-blue-500/5', 'bg-indigo-500/10 dark:bg-indigo-500/5', 'bg-sky-500/10 dark:bg-sky-500/5'],
  violet: ['bg-violet-500/10 dark:bg-violet-500/5', 'bg-purple-500/10 dark:bg-purple-500/5', 'bg-fuchsia-500/10 dark:bg-fuchsia-500/5'],
  rose: ['bg-rose-500/10 dark:bg-rose-500/5', 'bg-red-500/10 dark:bg-red-500/5', 'bg-orange-500/10 dark:bg-orange-500/5'],
  cyan: ['bg-cyan-500/10 dark:bg-cyan-500/5', 'bg-blue-500/10 dark:bg-blue-500/5', 'bg-teal-500/10 dark:bg-teal-500/5'],
};

export default function PageBackground({ color = 'amber' }: Props) {
  const [c1, c2, c3] = COLOR_MAP[color];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`absolute -top-32 -right-32 w-96 h-96 rounded-full blur-3xl ${c1}`} />
      <div className={`absolute top-1/3 -left-32 w-96 h-96 rounded-full blur-3xl ${c2}`} />
      <div className={`absolute -bottom-32 right-1/4 w-80 h-80 rounded-full blur-3xl ${c3}`} />
    </div>
  );
}