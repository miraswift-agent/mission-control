'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bot, FolderOpen, Cpu, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp, scaleIn } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { useAutoRefresh } from '@/hooks/use-auto-refresh';

interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  level: number;
  status: 'active' | 'idle' | 'offline';
  workspace: string;
}

interface AgentDetail extends Agent {
  soul?: string;
  rules?: string;
  outputs?: { id: string; timestamp: string; content: string; type: string }[];
}

const levelColors: Record<number, string> = {
  1: 'bg-white/10 text-white/60',
  2: 'bg-blue-500/20 text-blue-400',
  3: 'bg-purple-500/20 text-purple-400',
  4: 'bg-amber-500/20 text-amber-400',
};

const statusIndicator: Record<string, string> = {
  active: 'bg-emerald-400 shadow-emerald-400/50 shadow-lg animate-pulse',
  idle: 'bg-yellow-400 shadow-yellow-400/50 shadow-lg',
  offline: 'bg-red-400 shadow-red-400/50 shadow-lg',
};

function SimpleMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-2 text-sm text-white/70 leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith('### ')) return <h3 key={i} className="text-base font-semibold text-white/90 mt-4 mb-1">{line.slice(4)}</h3>;
        if (line.startsWith('## ')) return <h2 key={i} className="text-lg font-bold text-white/90 mt-5 mb-1">{line.slice(3)}</h2>;
        if (line.startsWith('# ')) return <h1 key={i} className="text-xl font-bold text-white mt-6 mb-2">{line.slice(2)}</h1>;
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc">{formatInline(line.slice(2))}</li>;
        if (line.startsWith('```')) return <div key={i} className="font-mono text-xs bg-white/[0.03] px-3 py-1 rounded" />;
        if (line.trim() === '') return <div key={i} className="h-2" />;
        return <p key={i}>{formatInline(line)}</p>;
      })}
    </div>
  );
}

function formatInline(text: string) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '⟨b⟩$1⟨/b⟩')
    .replace(/`(.+?)`/g, '⟨code⟩$1⟨/code⟩')
    .split(/(⟨\/?(?:b|code)⟩)/)
    .reduce<{ elements: React.ReactNode[]; inBold: boolean; inCode: boolean }>(
      (acc, part, idx) => {
        if (part === '⟨b⟩') return { ...acc, inBold: true };
        if (part === '⟨/b⟩') return { ...acc, inBold: false };
        if (part === '⟨code⟩') return { ...acc, inCode: true };
        if (part === '⟨/code⟩') return { ...acc, inCode: false };
        if (part) {
          if (acc.inBold) acc.elements.push(<strong key={idx} className="text-white/90 font-semibold">{part}</strong>);
          else if (acc.inCode) acc.elements.push(<code key={idx} className="bg-white/[0.06] px-1.5 py-0.5 rounded text-xs font-mono text-emerald-300">{part}</code>);
          else acc.elements.push(<span key={idx}>{part}</span>);
        }
        return acc;
      },
      { elements: [], inBold: false, inCode: false }
    ).elements;
}

const detailTabs = ['Personality', 'Rules', 'Outputs'] as const;

export function AgentsView() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AgentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<typeof detailTabs[number]>('Personality');

  const fetchAgents = useCallback(async () => {
    try {
      const res = await fetch('/api/agents');
      const data = await res.json();
      setAgents(data);
    } catch {
      /* empty */
    } finally {
      setLoading(false);
    }
  }, []);

  useAutoRefresh(fetchAgents, 30000);

  useEffect(() => {
    if (!selectedId) { setDetail(null); return; }
    setDetailLoading(true);
    fetch(`/api/agents/${selectedId}`)
      .then(r => r.json())
      .then(setDetail)
      .catch(() => {})
      .finally(() => setDetailLoading(false));
  }, [selectedId]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-48 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!agents.length) {
    return <EmptyState icon={<Bot className="w-10 h-10" />} title="No agents found" description="No agents are currently registered." />;
  }

  return (
    <div className="space-y-6">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {agents.map((agent) => (
          <motion.div key={agent.id} variants={fadeInUp}>
            <GlassCard
              className={cn(
                'p-5 cursor-pointer transition-all duration-300 hover:bg-white/[0.06] hover:border-white/[0.12] group',
                selectedId === agent.id && 'border-white/[0.15] bg-white/[0.06] ring-1 ring-white/[0.08]'
              )}
              onClick={() => setSelectedId(selectedId === agent.id ? null : agent.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className={cn('w-2.5 h-2.5 rounded-full', statusIndicator[agent.status])} />
                  <h3 className="text-lg font-semibold text-white/90">{agent.name}</h3>
                </div>
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider', levelColors[agent.level] || levelColors[1])}>
                  L{agent.level}
                </span>
              </div>

              <p className="text-sm text-white/40 mb-3">{agent.role}</p>

              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-3.5 h-3.5 text-white/30" />
                <span className="text-xs font-mono bg-white/[0.06] text-white/60 px-2 py-0.5 rounded-md">{agent.model}</span>
              </div>

              <div className="flex items-center gap-2 text-white/25">
                <FolderOpen className="w-3.5 h-3.5" />
                <span className="text-xs truncate">{agent.workspace}</span>
              </div>

              <ChevronRight className={cn(
                'absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 transition-transform',
                selectedId === agent.id ? 'rotate-90' : 'group-hover:translate-x-0.5'
              )} />
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>

      <AnimatePresence mode="wait">
        {selectedId && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <GlassCard className="p-6 relative">
              <button
                onClick={() => setSelectedId(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] transition-colors"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>

              {detailLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ) : detail ? (
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    <div className={cn('w-3 h-3 rounded-full', statusIndicator[detail.status])} />
                    <h2 className="text-xl font-bold text-white/90">{detail.name}</h2>
                    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider', levelColors[detail.level])}>
                      L{detail.level}
                    </span>
                  </div>

                  <div className="flex gap-1 mb-6 border-b border-white/[0.06] pb-px">
                    {detailTabs.map(tab => (
                      <button
                        key={tab}
                        onClick={() => setActiveDetailTab(tab)}
                        className={cn(
                          'px-4 py-2 text-sm font-medium rounded-t-lg transition-colors',
                          activeDetailTab === tab
                            ? 'text-white bg-white/[0.06] border-b-2 border-white/30'
                            : 'text-white/40 hover:text-white/60'
                        )}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <motion.div key={activeDetailTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                    {activeDetailTab === 'Personality' && (
                      detail.soul ? <SimpleMarkdown content={detail.soul} /> : <p className="text-white/30 text-sm">No SOUL.md found.</p>
                    )}
                    {activeDetailTab === 'Rules' && (
                      detail.rules ? <SimpleMarkdown content={detail.rules} /> : <p className="text-white/30 text-sm">No RULES.md found.</p>
                    )}
                    {activeDetailTab === 'Outputs' && (
                      detail.outputs?.length ? (
                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                          {detail.outputs.map(out => (
                            <div key={out.id} className="bg-white/[0.03] rounded-xl p-3 border border-white/[0.04]">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-mono text-white/40">{out.type}</span>
                                <span className="text-xs text-white/25">{new Date(out.timestamp).toLocaleString()}</span>
                              </div>
                              <p className="text-sm text-white/70">{out.content}</p>
                            </div>
                          ))}
                        </div>
                      ) : <p className="text-white/30 text-sm">No recent outputs.</p>
                    )}
                  </motion.div>
                </div>
              ) : (
                <p className="text-white/30">Failed to load agent details.</p>
              )}
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
