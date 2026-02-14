'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Lightbulb, Filter, Zap, Clock } from 'lucide-react';

import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { useAutoRefresh } from '@/hooks/use-auto-refresh';

/* ─── types ─── */
interface SuggestedTask {
  id: string;
  title: string;
  reasoning: string;
  nextAction: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  effort: 'quick' | 'medium' | 'large';
  status: 'pending' | 'approved' | 'rejected';
  category: string;
  categoryEmoji?: string;
}
interface TasksData {
  tasks: SuggestedTask[];
  categories: string[];
}

const priorityConfig: Record<string, { color: string; bg: string }> = {
  critical: { color: 'text-red-300', bg: 'bg-red-500/20 border-red-500/30' },
  high: { color: 'text-orange-300', bg: 'bg-orange-500/20 border-orange-500/30' },
  medium: { color: 'text-amber-300', bg: 'bg-amber-500/20 border-amber-500/30' },
  low: { color: 'text-slate-300', bg: 'bg-slate-500/20 border-slate-500/30' },
};
const effortConfig: Record<string, { label: string; color: string }> = {
  quick: { label: '⚡ Quick', color: 'text-emerald-400' },
  medium: { label: '🔧 Medium', color: 'text-amber-400' },
  large: { label: '🏗️ Large', color: 'text-red-400' },
};

function SelectDropdown({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
}) {
  return (
    <div className="relative">
      <label className="text-[10px] uppercase tracking-wider text-white/30 mb-1 block">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-white/[0.05] border border-white/[0.08] text-white/80 text-sm rounded-xl px-3 py-2 pr-8 focus:outline-none focus:border-cyan-500/40 cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-gray-900">
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SuggestedTasksView() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

  const { data, loading, refresh } = useAutoRefresh<TasksData>(
    () => fetch('/api/suggested-tasks').then((r) => r.json()),
    30_000,
  );

  const handleAction = useCallback(
    async (taskId: string, newStatus: 'approved' | 'rejected') => {
      setUpdatingIds((prev) => new Set(prev).add(taskId));
      try {
        await fetch('/api/suggested-tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: taskId, status: newStatus }),
        });
        refresh();
      } finally {
        setUpdatingIds((prev) => {
          const next = new Set(prev);
          next.delete(taskId);
          return next;
        });
      }
    },
    [refresh],
  );

  const filtered = useMemo(() => {
    if (!data?.tasks) return [];
    return data.tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      return true;
    });
  }, [data, statusFilter, categoryFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, SuggestedTask[]>();
    for (const t of filtered) {
      const key = t.category;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return map;
  }, [filtered]);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  const categories = data?.categories ?? [];

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <GlassCard>
        <div className="flex items-end gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-white/50 mr-2">
            <Filter className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider font-semibold">Filters</span>
          </div>
          <SelectDropdown
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
          <SelectDropdown
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[{ value: 'all', label: 'All' }, ...categories.map((c) => ({ value: c, label: c }))]}
          />
          <div className="ml-auto text-xs text-white/30 tabular-nums">{filtered.length} tasks</div>
        </div>
      </GlassCard>

      {/* Task Cards */}
      {filtered.length === 0 ? (
        <GlassCard>
          <EmptyState icon={Lightbulb} title="No tasks" description="No tasks match your filters" />
        </GlassCard>
      ) : (
        <AnimatePresence mode="popLayout">
          {Array.from(grouped.entries()).map(([category, tasks]) => (
            <motion.div key={category} variants={fadeInUp} initial="initial" animate="animate" exit={{ opacity: 0 }}>
              <div className="flex items-center gap-2 mb-3 mt-2">
                <span className="text-lg">{tasks[0]?.categoryEmoji || '📋'}</span>
                <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">{category}</h3>
                <span className="text-xs text-white/20 ml-1">({tasks.length})</span>
              </div>
              <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-3">
                {tasks.map((task) => {
                  const pCfg = priorityConfig[task.priority] ?? priorityConfig.medium;
                  const eCfg = effortConfig[task.effort] ?? effortConfig.medium;
                  const isUpdating = updatingIds.has(task.id);

                  return (
                    <motion.div key={task.id} variants={fadeInUp} layout>
                      <GlassCard hover>
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-bold text-white/90">{task.title}</h4>
                              <p className="text-xs text-white/40 mt-1 line-clamp-2">{task.reasoning}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-semibold uppercase', pCfg.bg, pCfg.color)}>
                                {task.priority}
                              </span>
                              <span className={cn('text-[10px]', eCfg.color)}>{eCfg.label}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-cyan-500/[0.08] border border-cyan-500/[0.12]">
                            <Zap className="w-3 h-3 text-cyan-400 shrink-0" />
                            <span className="text-xs text-cyan-300">{task.nextAction}</span>
                          </div>

                          {task.status === 'pending' && (
                            <div className="flex items-center gap-2 pt-1">
                              <button
                                disabled={isUpdating}
                                onClick={() => handleAction(task.id, 'approved')}
                                className={cn(
                                  'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
                                  'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
                                  'hover:bg-emerald-500/30 hover:scale-[1.02] active:scale-[0.98]',
                                  isUpdating && 'opacity-50 cursor-not-allowed',
                                )}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                              </button>
                              <button
                                disabled={isUpdating}
                                onClick={() => handleAction(task.id, 'rejected')}
                                className={cn(
                                  'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
                                  'bg-red-500/20 text-red-300 border border-red-500/30',
                                  'hover:bg-red-500/30 hover:scale-[1.02] active:scale-[0.98]',
                                  isUpdating && 'opacity-50 cursor-not-allowed',
                                )}
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                              {isUpdating && <Clock className="w-3.5 h-3.5 text-white/30 animate-spin ml-1" />}
                            </div>
                          )}

                          {task.status !== 'pending' && (
                            <div className="pt-1">
                              <span
                                className={cn(
                                  'text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase',
                                  task.status === 'approved'
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-red-500/20 text-red-400 border border-red-500/20',
                                )}
                              >
                                {task.status}
                              </span>
                            </div>
                          )}
                        </div>
                      </GlassCard>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}
