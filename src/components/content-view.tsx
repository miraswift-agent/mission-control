'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSafeQuery as useQuery } from '@/hooks/use-convex-safe';
import { api } from '../../convex/_generated/api';
import { formatDistanceToNow } from 'date-fns';
import { Pencil, ArrowRight, X, GripVertical, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

type ContentStatus = 'draft' | 'review' | 'approved' | 'published';

interface ContentItem {
  id: string;
  title: string;
  platform: 'linkedin' | 'twitter' | 'blog' | 'newsletter' | 'discord';
  text: string;
  status: ContentStatus;
  createdAt: string;
}

const COLUMNS: { key: ContentStatus; label: string }[] = [
  { key: 'draft', label: 'Draft' },
  { key: 'review', label: 'Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'published', label: 'Published' },
];

const PLATFORM_COLORS: Record<string, string> = {
  linkedin: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  twitter: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  blog: 'bg-green-500/20 text-green-400 border-green-500/30',
  newsletter: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  discord: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
};

const NEXT_STATUS: Record<ContentStatus, ContentStatus | null> = {
  draft: 'review',
  review: 'approved',
  approved: 'published',
  published: null,
};

export function ContentView() {
  const convexDrafts = useQuery(api.contentDrafts.list);
  const [apiItems, setApiItems] = useState<ContentItem[]>([]);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/content-pipeline')
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setApiItems(Array.isArray(data) ? data : []))
      .catch(() => setApiItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const all = new Map<string, ContentItem>();
    const normalize = (item: any): ContentItem => ({
      id: item._id || item.id || crypto.randomUUID(),
      title: item.title || 'Untitled',
      platform: item.platform || 'blog',
      text: item.text || item.body || item.content || '',
      status: item.status || 'draft',
      createdAt: item.createdAt || item._creationTime || new Date().toISOString(),
    });
    (convexDrafts || []).forEach((d: any) => {
      const n = normalize(d);
      all.set(n.title.toLowerCase(), n);
    });
    apiItems.forEach((d) => {
      const n = normalize(d);
      const key = n.title.toLowerCase();
      if (!all.has(key)) all.set(key, n);
    });
    setItems(Array.from(all.values()));
  }, [convexDrafts, apiItems]);

  const moveItem = useCallback((id: string, newStatus: ContentStatus) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: newStatus } : i)));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const isLoading = loading && !convexDrafts;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((c) => (
          <div key={c.key} className="space-y-3">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 h-full">
      {COLUMNS.map((col) => {
        const colItems = items.filter((i) => i.status === col.key);
        return (
          <div key={col.key} className="flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
                {col.label}
              </h3>
              <span className="text-xs bg-white/[0.08] text-white/50 px-2 py-0.5 rounded-full">
                {colItems.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-white/10">
              <AnimatePresence mode="popLayout">
                {colItems.length === 0 ? (
                  <motion.div key="empty" {...fadeInUp}>
                    <EmptyState icon={FileText} message={`No ${col.label.toLowerCase()} items`} />
                  </motion.div>
                ) : (
                  colItems.map((item, i) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 25 }}
                    >
                      <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-4 cursor-grab active:cursor-grabbing hover:bg-white/[0.06] transition-colors group">
                        <div className="flex items-start gap-2 mb-2">
                          <GripVertical className="w-4 h-4 text-white/20 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-white/90 truncate">{item.title}</h4>
                          </div>
                        </div>
                        <span className={cn('inline-block text-[10px] font-medium px-2 py-0.5 rounded-full border mb-2', PLATFORM_COLORS[item.platform] || PLATFORM_COLORS.blog)}>
                          {item.platform}
                        </span>
                        <p className="text-xs text-white/40 leading-relaxed mb-3 line-clamp-3">
                          {item.text.slice(0, 100)}{item.text.length > 100 ? '…' : ''}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-white/30">
                            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                          </span>
                          <div className="flex items-center gap-1">
                            <button className="p-1 rounded-lg hover:bg-white/[0.08] text-white/40 hover:text-white/80 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {NEXT_STATUS[item.status] && (
                              <button
                                onClick={() => moveItem(item.id, NEXT_STATUS[item.status]!)}
                                className="p-1 rounded-lg hover:bg-emerald-500/20 text-white/40 hover:text-emerald-400 transition-colors"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-1 rounded-lg hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        );
      })}
    </div>
  );
}
