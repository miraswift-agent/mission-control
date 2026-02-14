'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Server, Cloud } from 'lucide-react';

interface Model {
  name: string;
  alias: string;
  provider: 'local' | 'anthropic' | 'openai';
  cost: 'free' | '$' | '$$' | '$$$';
  context: string;
  bestFor: string[];
  failover?: string;
}

const models: Model[] = [
  { name: 'llama3.2:3b', alias: 'fast', provider: 'local', cost: 'free', context: '8K', bestFor: ['Heartbeat', 'Cron', 'Simple tasks'], failover: 'llama3.1:8b' },
  { name: 'llama3.1:8b', alias: '8b', provider: 'local', cost: 'free', context: '32K', bestFor: ['Research', 'Summaries', 'Medium complexity'], failover: 'qwen2.5:14b' },
  { name: 'qwen2.5:14b', alias: 'qwen', provider: 'local', cost: 'free', context: '32K', bestFor: ['Complex reasoning', 'Large context'], failover: 'glm-4.7' },
  { name: 'qwen2.5-coder:32b', alias: 'coder', provider: 'local', cost: 'free', context: '32K', bestFor: ['Code generation', 'Refactoring'], failover: 'claude-haiku-4' },
  { name: 'glm-4.7', alias: 'glm', provider: 'local', cost: 'free', context: '128K', bestFor: ['Mid-range tasks', 'Long context'], failover: 'qwen2.5:14b' },
  { name: 'gemma3:27b', alias: 'gemma', provider: 'local', cost: 'free', context: '8K', bestFor: ['General purpose', 'Instruction following'], failover: 'qwen2.5:14b' },
  { name: 'claude-sonnet-4-5', alias: 'sonnet', provider: 'anthropic', cost: '$$$', context: '200K', bestFor: ['Strategy', 'Vision', 'Complex tasks'], failover: 'gpt-5.2' },
  { name: 'claude-haiku-4', alias: 'haiku', provider: 'anthropic', cost: '$', context: '200K', bestFor: ['Code', 'Fast turnaround'], failover: 'qwen2.5-coder:32b' },
  { name: 'gpt-5.2', alias: 'gpt', provider: 'openai', cost: '$$$', context: '128K', bestFor: ['Alternative primary', 'Reasoning'], failover: 'claude-sonnet-4-5' },
];

const costStyles: Record<string, string> = {
  free: 'bg-emerald-500/20 text-emerald-400',
  '$': 'bg-yellow-500/20 text-yellow-400',
  '$$': 'bg-orange-500/20 text-orange-400',
  '$$$': 'bg-red-500/20 text-red-400',
};

const costLabel: Record<string, string> = {
  free: 'Free',
  '$': '$',
  '$$': '$$',
  '$$$': '$$$',
};

function ModelSection({ title, icon, items }: { title: string; icon: React.ReactNode; items: Model[] }) {
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-4">
        {icon}
        <h3 className="text-base font-semibold text-white/80">{title}</h3>
        <span className="text-xs text-white/30 ml-1">{items.length} models</span>
      </div>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['Model', 'Alias', 'Cost', 'Context', 'Best For', 'Failover'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-white/30 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <motion.tbody variants={staggerContainer} initial="hidden" animate="show">
              {items.map((m, i) => (
                <motion.tr
                  key={m.name}
                  variants={fadeInUp}
                  className="border-b border-white/[0.03] hover:bg-white/[0.04] transition-colors group"
                >
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-white/80 group-hover:text-white transition-colors">{m.name}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-mono text-xs bg-white/[0.06] text-white/50 px-2 py-0.5 rounded-md">{m.alias}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', costStyles[m.cost])}>
                      {costLabel[m.cost]}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-white/50 font-mono text-xs">{m.context}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {m.bestFor.map(tag => (
                        <span key={tag} className="text-[10px] bg-white/[0.05] text-white/40 px-2 py-0.5 rounded-full">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    {m.failover ? (
                      <span className="font-mono text-xs text-white/30">{m.failover}</span>
                    ) : (
                      <span className="text-white/15">—</span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}

export function ModelsView() {
  const local = models.filter(m => m.provider === 'local');
  const api = models.filter(m => m.provider !== 'local');

  return (
    <div className="space-y-8">
      <ModelSection title="Local Models" icon={<Server className="w-4 h-4 text-emerald-400/70" />} items={local} />
      <ModelSection title="API Models" icon={<Cloud className="w-4 h-4 text-blue-400/70" />} items={api} />
    </div>
  );
}
