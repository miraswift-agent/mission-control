'use client';

import { motion } from 'framer-motion';
import {
  Server,
  Activity,
  Clock,
  DollarSign,
  FileText,
  BarChart3,
  Zap,
  MessageSquare,
  GitCommit,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useSafeQuery as useQuery } from '@/hooks/use-convex-safe';
import { api } from '../../convex/_generated/api';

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
}
interface SystemState {
  servers: ServerEntry[];
}
interface Agent {
  name: string;
  status: 'active' | 'idle' | 'error';
  model: string;
}
interface AgentsData {
  agents: Agent[];
  activeCount: number;
  totalCount: number;
}
interface CronJob {
  name: string;
  schedule: string;
  status: 'ok' | 'error' | 'warning';
  consecutiveErrors: number;
}
interface CronHealth {
  jobs: CronJob[];
}
interface RevenueSource {
  name: string;
  amount: number;
}
interface RevenueData {
  net: number;
  currency: string;
  sources: RevenueSource[];
}
interface PipelineData {
  draft: number;
  review: number;
  approved: number;
  published: number;
}
interface QuickStatsData {
  totalTasks: number;
  pendingApprovals: number;
  activeSessions: number;
  uptime: string;
}
interface ActivityEntry {
  _id: string;
  type: 'deploy' | 'alert' | 'commit' | 'message' | 'task' | string;
  title: string;
  description?: string;
  createdAt: number;
}

const fetcher = (url: string) => () => fetch(url).then((r) => r.json());

/* ─── Card Header ─── */
function CardHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.06]">
        <Icon className="w-4 h-4 text-cyan-400" />
      </div>
      <h3 className="text-sm font-semibold tracking-wide text-white/70 uppercase">{title}</h3>
    </div>
  );
}

/* ─── Status Dot ─── */
function Dot({ color }: { color: string }) {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-40', color)} />
      <span className={cn('relative inline-flex h-2.5 w-2.5 rounded-full', color)} />
    </span>
  );
}

function statusDotColor(s: string) {
  if (s === 'up' || s === 'active' || s === 'ok' || s === 'success') return 'bg-emerald-400';
  if (s === 'warning' || s === 'idle') return 'bg-amber-400';
  return 'bg-red-400';
}

/* ─── Skeleton Card ─── */
function SkeletonCard() {
  return (
    <GlassCard>
      <div className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-5/6" />
      </div>
    </GlassCard>
  );
}

/* ═══════════════ System Health ═══════════════ */
function SystemHealthCard() {
  const { data, loading } = useAutoRefresh<SystemState>(fetcher('/api/system-state'), 15_000);

  if (loading && !data) return <SkeletonCard />;

  return (
    <motion.div variants={fadeInUp}>
      <GlassCard hover>
        <CardHeader icon={Server} title="System Health" />
        {!data?.servers?.length ? (
          <EmptyState icon={Server} title="No servers" description="No server data available" />
        ) : (
          <div className="space-y-2.5">
            {data.servers.map((s) => (
              <div key={s.name} className="flex items-center gap-3 text-sm">
                <Dot color={statusDotColor(s.status)} />
                <span className="font-medium text-white/90 flex-1 truncate">{s.name}</span>
                <span className="text-white/40 text-xs font-mono truncate">
                  {s.url}:{s.port}
                </span>
                <span className="text-white/30 text-xs whitespace-nowrap">
                  {formatDistanceToNow(new Date(s.lastCheck), { addSuffix: true })}
                </span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Agent Status ═══════════════ */
function AgentStatusCard() {
  const { data, loading } = useAutoRefresh<AgentsData>(fetcher('/api/agents'), 15_000);

  if (loading && !data) return <SkeletonCard />;

  return (
    <motion.div variants={fadeInUp}>
      <GlassCard hover>
        <CardHeader icon={Activity} title="Agents" />
        {data && (
          <>
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-4xl font-bold text-cyan-300 tabular-nums">{data.activeCount}</span>
              <span className="text-white/30 text-lg">/ {data.totalCount}</span>
              <span className="text-white/40 text-xs ml-1">active</span>
            </div>
            <div className="space-y-2">
              {data.agents.map((a) => (
                <div key={a.name} className="flex items-center gap-2.5 text-sm">
                  <Dot color={statusDotColor(a.status)} />
                  <span className="text-white/80 flex-1 truncate">{a.name}</span>
                  <span className="text-white/30 text-xs font-mono">{a.model}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Cron Health ═══════════════ */
function CronHealthCard() {
  const { data, loading } = useAutoRefresh<CronHealth>(fetcher('/api/cron-health'), 15_000);

  if (loading && !data) return <SkeletonCard />;

  return (
    <motion.div variants={fadeInUp}>
      <GlassCard hover>
        <CardHeader icon={Clock} title="Cron Health" />
        {!data?.jobs?.length ? (
          <EmptyState icon={Clock} title="No cron jobs" description="Nothing scheduled" />
        ) : (
          <div className="space-y-1.5">
            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-3 text-[10px] uppercase tracking-wider text-white/30 mb-2">
              <span>Name</span>
              <span>Schedule</span>
              <span>Status</span>
              <span>Errors</span>
            </div>
            {data.jobs.map((j) => (
              <div
                key={j.name}
                className="grid grid-cols-[1fr_auto_auto_auto] gap-x-3 items-center text-sm py-1 border-t border-white/[0.04]"
              >
                <span className="text-white/80 truncate">{j.name}</span>
                <span className="text-white/40 text-xs font-mono">{j.schedule}</span>
                <Dot color={statusDotColor(j.status)} />
                <span className={cn('text-xs tabular-nums', j.consecutiveErrors > 0 ? 'text-red-400 font-semibold' : 'text-white/30')}>
                  {j.consecutiveErrors}
                </span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Revenue ═══════════════ */
function RevenueCard() {
  const { data, loading } = useAutoRefresh<RevenueData>(fetcher('/api/revenue'), 15_000);

  if (loading && !data) return <SkeletonCard />;

  const maxSource = data ? Math.max(...data.sources.map((s) => Math.abs(s.amount)), 1) : 1;

  return (
    <motion.div variants={fadeInUp}>
      <GlassCard hover>
        <CardHeader icon={DollarSign} title="Revenue" />
        {data && (
          <>
            <div className="mb-4">
              <span className={cn('text-4xl font-bold tabular-nums', data.net >= 0 ? 'text-emerald-300' : 'text-red-300')}>
                {data.currency}
                {Math.abs(data.net).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-white/40 text-xs ml-2">net</span>
            </div>
            <div className="space-y-2">
              {data.sources.map((s) => (
                <div key={s.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/60">{s.name}</span>
                    <span className={cn('tabular-nums', s.amount >= 0 ? 'text-emerald-400/80' : 'text-red-400/80')}>
                      {s.amount >= 0 ? '+' : ''}
                      {s.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={cn('h-full rounded-full', s.amount >= 0 ? 'bg-emerald-500/60' : 'bg-red-500/60')}
                      style={{ width: `${(Math.abs(s.amount) / maxSource) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Content Pipeline ═══════════════ */
const pipelineStages = [
  { key: 'draft' as const, label: 'Draft', color: 'bg-slate-400', textColor: 'text-slate-300' },
  { key: 'review' as const, label: 'Review', color: 'bg-amber-400', textColor: 'text-amber-300' },
  { key: 'approved' as const, label: 'Approved', color: 'bg-cyan-400', textColor: 'text-cyan-300' },
  { key: 'published' as const, label: 'Published', color: 'bg-emerald-400', textColor: 'text-emerald-300' },
];

function ContentPipelineCard() {
  const { data, loading } = useAutoRefresh<PipelineData>(fetcher('/api/content-pipeline'), 15_000);

  if (loading && !data) return <SkeletonCard />;

  return (
    <motion.div variants={fadeInUp}>
      <GlassCard hover>
        <CardHeader icon={FileText} title="Content Pipeline" />
        {data && (
          <div className="grid grid-cols-4 gap-3">
            {pipelineStages.map((stage) => (
              <div key={stage.key} className="text-center">
                <div className={cn('text-3xl font-bold tabular-nums', stage.textColor)}>{data[stage.key]}</div>
                <div className={cn('w-full h-1 rounded-full mt-2 mb-1', stage.color, 'opacity-50')} />
                <div className="text-[10px] uppercase tracking-wider text-white/40">{stage.label}</div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Quick Stats ═══════════════ */
function QuickStatsCard() {
  const { data, loading } = useAutoRefresh<QuickStatsData>(
    async () => {
      const [tasks, approvals, sessions, system] = await Promise.all([
        fetch('/api/stats/tasks').then((r) => r.json()),
        fetch('/api/stats/approvals').then((r) => r.json()),
        fetch('/api/stats/sessions').then((r) => r.json()),
        fetch('/api/stats/uptime').then((r) => r.json()),
      ]);
      return {
        totalTasks: tasks.count ?? 0,
        pendingApprovals: approvals.count ?? 0,
        activeSessions: sessions.count ?? 0,
        uptime: system.uptime ?? '—',
      };
    },
    15_000,
  );

  if (loading && !data) return <SkeletonCard />;

  const stats = data
    ? [
        { label: 'Total Tasks', value: data.totalTasks, color: 'text-cyan-300' },
        { label: 'Pending', value: data.pendingApprovals, color: 'text-amber-300' },
        { label: 'Sessions', value: data.activeSessions, color: 'text-violet-300' },
        { label: 'Uptime', value: data.uptime, color: 'text-emerald-300' },
      ]
    : [];

  return (
    <motion.div variants={fadeInUp}>
      <GlassCard hover>
        <CardHeader icon={BarChart3} title="Quick Stats" />
        <div className="grid grid-cols-2 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center p-2 rounded-xl bg-white/[0.03]">
              <div className={cn('text-2xl font-bold tabular-nums', s.color)}>{s.value}</div>
              <div className="text-[10px] uppercase tracking-wider text-white/40 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Activity Feed ═══════════════ */
const activityIcons: Record<string, React.ElementType> = {
  deploy: Zap,
  alert: AlertTriangle,
  commit: GitCommit,
  message: MessageSquare,
  task: CheckCircle2,
};
const activityDotColors: Record<string, string> = {
  deploy: 'bg-cyan-400',
  alert: 'bg-red-400',
  commit: 'bg-violet-400',
  message: 'bg-blue-400',
  task: 'bg-emerald-400',
};

function ActivityFeed() {
  const activities = useQuery(api.activities.getRecent, { limit: 10 }) as ActivityEntry[] | undefined;

  return (
    <motion.div variants={fadeInUp} className="col-span-full">
      <GlassCard>
        <CardHeader icon={Activity} title="Activity Feed" />
        {!activities ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <EmptyState icon={Activity} title="No activity" description="Nothing recent to show" />
        ) : (
          <div className="relative ml-3">
            <div className="absolute left-0 top-0 bottom-0 w-px bg-white/[0.08]" />
            <div className="space-y-4 pl-6">
              {activities.map((a) => {
                const Icon = activityIcons[a.type] || Zap;
                const dotColor = activityDotColors[a.type] || 'bg-white/40';
                return (
                  <motion.div
                    key={a._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative flex items-start gap-3"
                  >
                    <span className={cn('absolute -left-6 top-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-black/60', dotColor)} />
                    <Icon className="w-4 h-4 text-white/30 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm text-white/80 font-medium">{a.title}</span>
                        <span className="text-[11px] text-white/30">
                          {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      {a.description && <p className="text-xs text-white/40 mt-0.5 truncate">{a.description}</p>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}

/* ═══════════════ Main Dashboard ═══════════════ */
export function DashboardOverview() {
  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-bold text-white/90 tracking-tight">Mission Control</h1>
        <p className="text-sm text-white/40 mt-1">Real-time system overview</p>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5"
      >
        <SystemHealthCard />
        <AgentStatusCard />
        <CronHealthCard />
        <RevenueCard />
        <ContentPipelineCard />
        <QuickStatsCard />
        <ActivityFeed />
      </motion.div>
    </div>
  );
}
