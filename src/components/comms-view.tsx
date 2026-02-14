'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSafeQuery as useQuery } from '@/hooks/use-convex-safe';
import { api } from '../../convex/_generated/api';
import { formatDistanceToNow } from 'date-fns';
import { ChevronDown, MessageCircle, Send, Bell, Hash } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';

interface ChatMessage {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  channel?: string;
}

interface Activity {
  _id: string;
  type: string;
  message: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

function CollapsibleSection({
  title,
  icon: Icon,
  defaultOpen = true,
  count,
  children,
}: {
  title: string;
  icon: React.ElementType;
  defaultOpen?: boolean;
  count?: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <GlassCard className="overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-white/50" />
          <h3 className="text-sm font-semibold text-white/80">{title}</h3>
          {count !== undefined && (
            <span className="text-[10px] bg-white/[0.08] text-white/50 px-2 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4 text-white/30" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

function MessageList({ messages, emptyText }: { messages: ChatMessage[]; emptyText: string }) {
  if (messages.length === 0) {
    return <p className="text-xs text-white/30 py-4 text-center">{emptyText}</p>;
  }
  return (
    <div className="space-y-2">
      {messages.map((msg, i) => (
        <motion.div
          key={msg.id || i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.03 }}
          className="flex items-start gap-3 py-2 border-b border-white/[0.04] last:border-0"
        >
          <div className="w-6 h-6 rounded-full bg-white/[0.08] flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-[10px] font-bold text-white/50">
              {msg.author?.[0]?.toUpperCase() || '?'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold text-white/70">{msg.author}</span>
              <span className="text-[10px] text-white/25">
                {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
              </span>
            </div>
            <p className="text-xs text-white/45 mt-0.5 leading-relaxed truncate">{msg.content}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function useChannelMessages(channel: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/chat-history?channel=${channel}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setMessages(Array.isArray(data) ? data.slice(0, 10) : []))
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  }, [channel]);

  return { messages, loading };
}

const TYPE_COLORS: Record<string, string> = {
  system_event: 'bg-amber-400',
  chat_message: 'bg-blue-400',
  error: 'bg-red-400',
  default: 'bg-white/30',
};

export function CommsView() {
  const discord = useChannelMessages('discord');
  const telegram = useChannelMessages('telegram');
  const activities = useQuery(api.activities.list, {
    types: ['system_event', 'chat_message'],
    limit: 20,
  });

  return (
    <motion.div className="space-y-4" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
      <motion.div variants={fadeInUp}>
        <CollapsibleSection title="Discord Digest" icon={Hash} count={discord.messages.length}>
          {discord.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <MessageList messages={discord.messages} emptyText="No recent Discord activity" />
          )}
        </CollapsibleSection>
      </motion.div>

      <motion.div variants={fadeInUp}>
        <CollapsibleSection title="Telegram Messages" icon={Send} count={telegram.messages.length}>
          {telegram.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <MessageList messages={telegram.messages} emptyText="No recent Telegram messages" />
          )}
        </CollapsibleSection>
      </motion.div>

      <motion.div variants={fadeInUp}>
        <CollapsibleSection title="Notification History" icon={Bell} count={activities?.length}>
          {!activities ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <p className="text-xs text-white/30 py-4 text-center">No recent notifications</p>
          ) : (
            <div className="relative pl-6">
              <div className="absolute left-2 top-0 bottom-0 w-px bg-white/[0.06]" />
              {activities.map((act: Activity, i: number) => (
                <motion.div
                  key={act._id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="relative py-2"
                >
                  <div
                    className={cn(
                      'absolute left-[-18px] top-3 w-2 h-2 rounded-full',
                      TYPE_COLORS[act.type] || TYPE_COLORS.default
                    )}
                  />
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs text-white/60">{act.message}</span>
                    <span className="text-[10px] text-white/25 flex-shrink-0">
                      {formatDistanceToNow(new Date(act.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CollapsibleSection>
      </motion.div>
    </motion.div>
  );
}
