'use client';

import { Suspense } from 'react';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useSafeQuery as useQuery } from '@/hooks/use-convex-safe';
import { api } from '../../../../convex/_generated/api';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { TabBar } from '@/components/tab-bar';
import { useTab } from '@/hooks/use-tab';

const STATUS_VARIANT: Record<string, string> = {
  Active: 'success',
  Development: 'warning',
  Concept: 'info',
  Archived: 'neutral',
};

const DETAIL_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'brand', label: 'Brand' },
  { id: 'community', label: 'Community' },
  { id: 'content', label: 'Content' },
  { id: 'legal', label: 'Legal' },
  { id: 'product', label: 'Product' },
  { id: 'website', label: 'Website' },
  { id: 'actions', label: 'Actions' },
];

function HealthBar({ value }: { value: number }) {
  const color = value < 30 ? 'from-red-500 to-red-400' : value < 70 ? 'from-yellow-500 to-amber-400' : 'from-emerald-500 to-green-400';
  return (
    <div className="w-full max-w-xs h-2 rounded-full bg-white/[0.06] overflow-hidden">
      <motion.div
        className={cn('h-full rounded-full bg-gradient-to-r', color)}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </div>
  );
}

function DataSection({ data, tab }: { data: any; tab: string }) {
  const section = data?.[tab];
  if (!section || (typeof section === 'object' && Object.keys(section).length === 0)) {
    return <EmptyState message={`No ${tab} data available yet`} />;
  }

  if (typeof section === 'string') {
    return (
      <GlassCard className="p-6">
        <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">{section}</p>
      </GlassCard>
    );
  }

  if (Array.isArray(section)) {
    return (
      <div className="space-y-3">
        {section.map((item: any, i: number) => (
          <GlassCard key={i} className="p-4">
            <pre className="text-xs text-white/60 whitespace-pre-wrap">
              {typeof item === 'string' ? item : JSON.stringify(item, null, 2)}
            </pre>
          </GlassCard>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Object.entries(section).map(([key, val]) => (
        <GlassCard key={key} className="p-4">
          <h4 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">{key.replace(/_/g, ' ')}</h4>
          <div className="text-sm text-white/70">
            {typeof val === 'string' || typeof val === 'number' ? (
              <p>{String(val)}</p>
            ) : (
              <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(val, null, 2)}</pre>
            )}
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

function EcosystemDetailPageInner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = useParams<{ slug: string }>();
  const product = useQuery(api.ecosystemProducts.getBySlug, { slug });
  const [extData, setExtData] = useState<any>(null);
  const [extLoading, setExtLoading] = useState(true);
  const { activeTab, setTab } = useTab('overview');

  useEffect(() => {
    fetch(`/api/ecosystem/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setExtData)
      .catch(() => setExtData(null))
      .finally(() => setExtLoading(false));
  }, [slug]);

  const loading = !product && extLoading;
  const data = { ...extData, ...product };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!product && !extData) {
    return (
      <div className="p-6">
        <Link href="/knowledge?tab=ecosystem" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Ecosystem
        </Link>
        <EmptyState message={`Product "${slug}" not found`} />
      </div>
    );
  }

  return (
    <motion.div className="p-6 space-y-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Link href="/knowledge?tab=ecosystem" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Ecosystem
      </Link>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white/90">{data.name || slug}</h1>
              {data.status && (
                <StatusBadge status={(STATUS_VARIANT[data.status] || 'idle') as any} label={data.status} />
              )}
            </div>
            {data.description && (
              <p className="text-sm text-white/50 leading-relaxed max-w-2xl">{data.description}</p>
            )}
          </div>
          {data.health !== undefined && (
            <div className="flex-shrink-0">
              <span className="text-xs text-white/30 mb-1 block">Health</span>
              <div className="flex items-center gap-3">
                <HealthBar value={data.health} />
                <span className="text-sm font-mono text-white/60">{data.health}%</span>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      <TabBar tabs={DETAIL_TABS} activeTab={activeTab} onChange={setTab} />

      <div className="mt-4">
        <DataSection data={data} tab={activeTab} />
      </div>
    </motion.div>
  );
}

export default function EcosystemDetailPage(props: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]"><div className="text-white/30 text-sm">Loading...</div></div>}>
      <EcosystemDetailPageInner params={props.params} />
    </Suspense>
  );
}
