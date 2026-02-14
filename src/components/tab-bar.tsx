'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface Tab {
  id: string;
  label: string;
  icon?: LucideIcon | ReactNode;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  layoutId?: string;
}

export function TabBar({ tabs, activeTab, onChange, layoutId = 'tab-indicator' }: TabBarProps) {
  return (
    <div className="flex items-center gap-1 p-1 glass-card rounded-xl">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const icon = tab.icon;

        // Determine if icon is a component (LucideIcon) or a ReactNode element
        const isComponent = typeof icon === 'function';

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              isActive ? 'text-white' : 'text-white/40 hover:text-white/60'
            )}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 bg-white/[0.08] rounded-lg"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {icon && isComponent
                ? (() => { const Icon = icon as LucideIcon; return <Icon className="w-3.5 h-3.5" />; })()
                : icon}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
