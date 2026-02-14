import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: LucideIcon | ReactNode;
  title?: string;
  message?: string;
  description?: string;
  className?: string;
}

export function EmptyState({
  icon: iconProp = Inbox,
  title = 'Nothing here yet',
  message,
  description,
  className,
}: EmptyStateProps) {
  const text = message || description || 'Data will appear here once available.';
  const isComponent = typeof iconProp === 'function';

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
      {isComponent
        ? (() => { const Icon = iconProp as LucideIcon; return <Icon className="w-10 h-10 text-white/20 mb-3" />; })()
        : <div className="mb-3 text-white/20">{iconProp as ReactNode}</div>}
      <p className="text-sm font-medium text-white/40">{title}</p>
      <p className="text-xs text-white/20 mt-1 max-w-xs">{text}</p>
    </div>
  );
}
