'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Activity,
  Bot,
  MessageSquare,
  FileText,
  Radio,
  BookOpen,
  Code2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/ops', label: 'Ops', icon: Activity },
  { href: '/agents', label: 'Agents', icon: Bot },
  { href: '/chat', label: 'Chat', icon: MessageSquare },
  { href: '/content', label: 'Content', icon: FileText },
  { href: '/comms', label: 'Comms', icon: Radio },
  { href: '/knowledge', label: 'Knowledge', icon: BookOpen },
  { href: '/code', label: 'Code', icon: Code2 },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 glass-card border-b border-white/[0.06] flex items-center px-2 md:px-4 gap-1">
      <div className="hidden md:flex items-center mr-4 shrink-0">
        <span className="text-[0.6875rem] font-semibold tracking-[0.15em] text-white/60 uppercase">
          Mission Control
        </span>
      </div>

      <div className="flex flex-1 items-center gap-0.5 overflow-x-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/' ? pathname === '/' : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-colors shrink-0 flex-1 justify-center',
                'hover:bg-white/[0.04]',
                isActive && 'text-primary bg-primary/[0.06]',
                !isActive && 'text-white/50'
              )}
              style={{ fontSize: 'clamp(0.45rem, 0.75vw, 0.6875rem)' }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline font-medium">{label}</span>
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-2 ml-2 shrink-0">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
        <span className="hidden sm:inline text-[0.6rem] font-mono text-white/40 tracking-wider">
          AUTO 15S
        </span>
      </div>
    </nav>
  );
}
