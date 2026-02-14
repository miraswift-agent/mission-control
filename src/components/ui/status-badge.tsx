import { cn } from '@/lib/utils';

type Status = 'online' | 'offline' | 'warning' | 'idle' | 'error';

const statusColors: Record<Status, string> = {
  online: 'bg-green-500',
  offline: 'bg-zinc-500',
  warning: 'bg-yellow-500',
  idle: 'bg-amber-400',
  error: 'bg-red-500',
};

interface StatusBadgeProps {
  status: Status;
  label?: string;
  className?: string;
  pulse?: boolean;
}

export function StatusBadge({ status, label, className, pulse = false }: StatusBadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs', className)}>
      <span className="relative flex h-2 w-2">
        {pulse && (
          <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', statusColors[status])} />
        )}
        <span className={cn('relative inline-flex rounded-full h-2 w-2', statusColors[status])} />
      </span>
      {label && <span className="text-white/60">{label}</span>}
    </span>
  );
}
