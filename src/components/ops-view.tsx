'use client';

import { motion } from 'framer-motion';
import { Server, GitBranch, Eye, Flag, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { useAutoRefresh } from '@/hooks/use-auto-refresh';

/* ─── types ─── */
interface ServerEntry {
  name: string;
  url: string;
  port: number;
  status: 'up' | 'down';
  lastCheck: string;
  responseTime?: number;
  version?: string;
}
interface BranchEntry {
  repo: string;
  branch: string;
  ahead: number;
  behind: number;
  lastCommit?: string;
}
interface SystemStateData {
  servers: ServerEntry[];
  branches?: BranchEntry[];
}
interface Observation {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  source: string;
  message: string;
}
interface ObservationsData {
  observations: Observation[];
}
interface PrioritiesData {
  markdown: string;
}

function CardHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.06]">
        <Icon className="w-4 h-4 text-cyan-400" />
      </div>
      <h3 className="text-sm font-semibold tracking-wide text-white/70 uppercase">{title}</h3>
    </div>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span className="relative flex h-2.5 w-2.5 shrink-0">
      <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-40', color)} />
      <span className={cn('relative inline-flex h-2.5 w-2.5 rounded-full', color)} />
    </span>
  );
}

/* ═══════════════ Server Health Table ═══════════════ */
function ServerHealthTable({ servers }: { servers: ServerEntry[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[10px] uppercase tracking-wider text-white/30 border-b border-white/[0.06]">
            <th className="text-left py-2 pr-4">Status</th>
            <th className="text-left py-2 pr-4">Name</th>
            <th className="text-left py-2 pr-4">Endpoint</th>
            <th className="text-left py-2 pr-4">Response</th>
            <th className="text-left py-2 pr-4">Version</th>
            <th className="text-left py-2">Last Check</th>
          </tr>
        </thead>
        <tbody>
          {servers.map((s) => (
            <tr key={s.name} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
              <td className="py-2.5 pr-4">
                <Dot color={s.status === 'up' ? 'bg-emerald-400' : 'bg-red-400'} />
              </td>
              <td className="py-2.5 pr-4 font-medium text-white/90">{s.name}</td>
              <td className="py-2.5 pr-4 font-mono text-xs text-white/50">
                {s.url}:{s.port}
              </td>
              <td className="py-2.5 pr-4 tabular-nums text-white/50">
                {s.responseTime != null ? `${s.responseTime}ms` : '—'}
              </td>
              <td className="py-2.5 pr-4 font-mono text-xs text-white/40">{s.version ?? '—'}</td>
              <td className="py-2.5 text-white/30 text-xs">
                {formatDistanceToNow(new Date(s.lastCheck), { addSuffix: true })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ═══════════════ Branch Status ═══════════════ */
function BranchStatus({ branches }: { branches: BranchEntry[] }) {
  if (!branches.length) return <EmptyState icon={GitBranch} title="No branches" description="No branch data" />;

  return (
    <div className="space-y-2">
      {branches.map((b) => (
        <div
          key={`${b.repo}-${b.branch}`}
          className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]"
        >
          <GitBranch className="w-4 h-4 text-violet-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-sm text-white/80 font-medium truncate">
              {b.repo} <span className="text-white/40">/ {b.branch}</span>
            </div>
            {b.lastCommit && <div className="text-xs text-white/30 mt-0.5 truncate">{b.lastCommit}</div>}
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            {b.ahead > 0 && (
              <span className="flex items-center gap-1 text-emerald-400">
                <ArrowUp className="w-3 h-3" /> {b.ahead}
              </span>
            )}
            {b.behind > 0 && (
              <span className="flex items-center gap-1 text-amber-400">
                <ArrowDown className="w-3 h-3" /> {b.behind}
              </span>
            )}
            {b.ahead === 0 && b.behind === 0 && <span className="text-white/30">in sync</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════ Observations Feed ═══════════════ */
const levelColors: Record<string, string> = {
  info: 'bg-blue-400',
  warning: 'bg-amber-400',
  error: 'bg-red-400',
};

function ObservationsFeed({ observations }: { observations: Observation[] }) {
  if (!observations.length) return <EmptyState icon={Eye} title="No observations" description="All clear" />;

  return (
    <div className="max-h-[400px] overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-white/10">
      {observations.map((o) => (
        <motion.div
          key={o.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]"
        >
          <Dot color={levelColors[o.level] || 'bg-white/40'} />
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-mono text-white/40">{o.source}</span>
              <span className="text-[10px] text-white/20">
                {formatDistanceToNow(new Date(o.timestamp), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm text-white/70 mt-0.5">{o.message}</p>
          </div>
          {o.level === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
        </motion.div>
      ))}
    </div>
  );
}

/* ═══════════════ Priorities ═══════════════ */
function PrioritiesSection({ markdown }: { markdown: string }) {
  return (
    <div
      className="prose prose-invert prose-sm max-w-none
        prose-headings:text-white/80 prose-p:text-white/60 prose-li:text-white/60
        prose-strong:text-cyan-300 prose-a:text-cyan-400
        prose-ul:list-disc prose-ol:list-decimal"
      dangerouslySetInnerHTML={{ __html: markdownToHtml(markdown) }}
    />
  );
}

function markdownToHtml(md: string): string {
  return md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/^(?!<[hul])/gm, '<p>')
    .replace(/(?<![>])$/gm, '</p>')
    .replace(/<p><\/p>/g, '');
}

/* ═══════════════ Main Ops View ═══════════════ */
export function OpsView() {
  const { data: systemState, loading: sysLoading } = useAutoRefresh<SystemStateData>(
    () => fetch('/api/system-state').then((r) => r.json()),
    15_000,
  );
  const { data: obsData, loading: obsLoading } = useAutoRefresh<ObservationsData>(
    () => fetch('/api/observations').then((r) => r.json()),
    15_000,
  );
  const { data: priData, loading: priLoading } = useAutoRefresh<PrioritiesData>(
    () => fetch('/api/priorities').then((r) => r.json()),
    30_000,
  );

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-5">
      {/* Server Health */}
      <motion.div variants={fadeInUp}>
        <GlassCard>
          <CardHeader icon={Server} title="Server Health" />
          {sysLoading && !systemState ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : systemState?.servers?.length ? (
            <ServerHealthTable servers={systemState.servers} />
          ) : (
            <EmptyState icon={Server} title="No servers" description="No server data" />
          )}
        </GlassCard>
      </motion.div>

      {/* Branches */}
      <motion.div variants={fadeInUp}>
        <GlassCard>
          <CardHeader icon={GitBranch} title="Branch Status" />
          {sysLoading && !systemState ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <BranchStatus branches={systemState?.branches ?? []} />
          )}
        </GlassCard>
      </motion.div>

      {/* Two-column layout for observations + priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div variants={fadeInUp}>
          <GlassCard>
            <CardHeader icon={Eye} title="Observations" />
            {obsLoading && !obsData ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : (
              <ObservationsFeed observations={obsData?.observations ?? []} />
            )}
          </GlassCard>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <GlassCard>
            <CardHeader icon={Flag} title="System Priorities" />
            {priLoading && !priData ? (
              <Skeleton className="h-48 w-full" />
            ) : priData?.markdown ? (
              <PrioritiesSection markdown={priData.markdown} />
            ) : (
              <EmptyState icon={Flag} title="No priorities" description="Nothing set" />
            )}
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
