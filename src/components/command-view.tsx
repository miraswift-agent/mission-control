'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, Heart, Cloud, GitBranch, Search,
  Clock, ServerCog, Trash2, Terminal, CornerDownLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';

interface Command {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  shortcut?: string;
  command: string;
}

const commands: Command[] = [
  { id: 'status', name: 'Status Check', description: 'Check system and agent status', icon: <Activity className="w-5 h-5" />, shortcut: '⌘1', command: '/status' },
  { id: 'heartbeat', name: 'Run Heartbeat', description: 'Trigger a manual heartbeat', icon: <Heart className="w-5 h-5" />, shortcut: '⌘2', command: '/heartbeat' },
  { id: 'weather', name: 'Check Weather', description: 'Get current weather forecast', icon: <Cloud className="w-5 h-5" />, shortcut: '⌘3', command: '/weather' },
  { id: 'git', name: 'Git Status', description: 'Check workspace git status', icon: <GitBranch className="w-5 h-5" />, shortcut: '⌘4', command: '/git status' },
  { id: 'memory', name: 'Memory Search', description: 'Search through memory files', icon: <Search className="w-5 h-5" />, shortcut: '⌘5', command: '/memory search' },
  { id: 'cron', name: 'Cron List', description: 'List all scheduled cron jobs', icon: <Clock className="w-5 h-5" />, shortcut: '⌘6', command: '/cron list' },
  { id: 'health', name: 'System Health', description: 'Full system health report', icon: <ServerCog className="w-5 h-5" />, shortcut: '⌘7', command: '/health' },
  { id: 'cache', name: 'Clear Cache', description: 'Clear all cached data', icon: <Trash2 className="w-5 h-5" />, shortcut: '⌘8', command: '/cache clear' },
];

const HISTORY_KEY = 'mc-command-history';

export function CommandView() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch { /* empty */ }
  }, []);

  const saveHistory = (cmd: string) => {
    const next = [cmd, ...history.filter(h => h !== cmd)].slice(0, 20);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const execute = useCallback(async (cmd: string) => {
    if (!cmd.trim()) return;
    const command = cmd.startsWith('/') ? cmd : `/${cmd}`;
    setSending(command);
    saveHistory(command);
    try {
      await fetch('/api/chat-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: command }),
      });
    } catch { /* empty */ }
    finally { setSending(null); }
  }, [history]);

  return (
    <div className="space-y-6">
      {/* Command Input */}
      <GlassCard className="p-4">
        <div className="flex items-center gap-3">
          <Terminal className="w-4 h-4 text-white/30 shrink-0" />
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                execute(input);
                setInput('');
              }
            }}
            placeholder="Type a command (e.g. /status, /weather)..."
            className="flex-1 bg-transparent text-sm text-white/80 placeholder:text-white/20 focus:outline-none font-mono"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => { execute(input); setInput(''); }}
            disabled={!input.trim()}
            className={cn(
              'p-2 rounded-lg transition-colors',
              input.trim() ? 'bg-white/[0.08] text-white/60 hover:bg-white/[0.12]' : 'text-white/15'
            )}
          >
            <CornerDownLeft className="w-4 h-4" />
          </motion.button>
        </div>
      </GlassCard>

      {/* Command Grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
      >
        {commands.map(cmd => (
          <motion.div key={cmd.id} variants={fadeInUp}>
            <GlassCard
              className={cn(
                'p-4 cursor-pointer transition-all duration-200 hover:bg-white/[0.06] hover:border-white/[0.12] group',
                sending === cmd.command && 'animate-pulse'
              )}
              onClick={() => execute(cmd.command)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-xl bg-white/[0.04] text-white/40 group-hover:text-white/60 group-hover:bg-white/[0.08] transition-all">
                  {cmd.icon}
                </div>
                {cmd.shortcut && (
                  <span className="text-[10px] font-mono text-white/15 bg-white/[0.03] px-1.5 py-0.5 rounded">
                    {cmd.shortcut}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-medium text-white/70 group-hover:text-white/90 mb-0.5 transition-colors">
                {cmd.name}
              </h3>
              <p className="text-xs text-white/30">{cmd.description}</p>
            </GlassCard>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent History */}
      {history.length > 0 && (
        <div>
          <h3 className="text-xs font-medium text-white/25 uppercase tracking-wider mb-3">Recent Commands</h3>
          <div className="flex flex-wrap gap-2">
            {history.slice(0, 10).map((cmd, i) => (
              <motion.button
                key={`${cmd}-${i}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => execute(cmd)}
                className="text-xs font-mono bg-white/[0.04] text-white/40 hover:text-white/60 hover:bg-white/[0.08] px-3 py-1.5 rounded-full transition-colors"
              >
                {cmd}
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
