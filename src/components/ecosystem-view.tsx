'use client';

import { motion } from 'framer-motion';
import { useSafeQuery as useQuery } from '@/hooks/use-convex-safe';
import { api } from '../../convex/_generated/api';
import { ExternalLink, Package } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

interface Product {
  _id: string;
  name: string;
  slug: string;
  status: string;
  description?: string;
  health?: number;
  metrics?: Record<string, string | number>;
  url?: string;
}

const STATUS_VARIANT: Record<string, string> = {
  Active: 'success',
  Development: 'warning',
  Concept: 'info',
  Archived: 'neutral',
};

function HealthBar({ value }: { value: number }) {
  const color = value < 30 ? 'from-red-500 to-red-400' : value < 70 ? 'from-yellow-500 to-amber-400' : 'from-emerald-500 to-green-400';
  return (
    <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
      <motion.div
        className={cn('h-full rounded-full bg-gradient-to-r', color)}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  );
}

export function EcosystemView() {
  const products = useQuery(api.ecosystemProducts.list);

  if (!products) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <EmptyState icon={Package} message="No ecosystem products found" />;
  }

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {products.map((product: Product) => (
        <motion.div key={product._id} variants={fadeInUp}>
          <Link href={`/ecosystem/${product.slug}`}>
            <GlassCard className="p-5 hover:bg-white/[0.06] transition-all hover:scale-[1.01] cursor-pointer h-full">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-base font-bold text-white/90">{product.name}</h3>
                <StatusBadge status={(STATUS_VARIANT[product.status] || 'idle') as any} label={product.status} />
              </div>
              {product.description && (
                <p className="text-xs text-white/40 leading-relaxed line-clamp-3 mb-4">
                  {product.description}
                </p>
              )}
              {product.health !== undefined && (
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-white/30">Health</span>
                    <span className="text-[10px] text-white/50 font-mono">{product.health}%</span>
                  </div>
                  <HealthBar value={product.health} />
                </div>
              )}
              {product.metrics && Object.keys(product.metrics).length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {Object.entries(product.metrics).slice(0, 3).map(([key, val]) => (
                    <span key={key} className="text-[10px] bg-white/[0.05] text-white/40 px-2 py-0.5 rounded-full">
                      {key}: {val}
                    </span>
                  ))}
                </div>
              )}
              {product.url && (
                <div className="flex items-center gap-1 text-[10px] text-white/30 hover:text-white/50 transition-colors">
                  <ExternalLink className="w-3 h-3" />
                  <span className="truncate">{product.url}</span>
                </div>
              )}
            </GlassCard>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
