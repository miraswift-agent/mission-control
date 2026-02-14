'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  hover?: boolean;
  className?: string;
  [key: string]: any;
}

export function GlassCard({ children, hover = false, className, ...props }: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        'bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl',
        className
      )}
      whileHover={hover ? { scale: 1.01, transition: { type: 'spring', stiffness: 400, damping: 25 } } : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default GlassCard;
