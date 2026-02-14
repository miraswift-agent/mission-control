'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SendHorizontal, Search, MessageSquare, Hash } from 'lucide-react';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { VoiceInput } from '@/components/voice-input';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  channel?: string;
}

interface Session {
  date: string;
  count: number;
  channel: string;
  messages: Message[];
}

function channelIcon(ch?: string) {
  if (!ch) return null;
  const cls = 'w-3 h-3';
  if (ch === 'telegram') return <Hash className={cn(cls, 'text-blue-400/60')} />;
  if (ch === 'discord') return <MessageSquare className={cn(cls, 'text-indigo-400/60')} />;
  return <Hash className={cn(cls, 'text-white/30')} />;
}

function formatDate(d: string) {
  const date = new Date(d);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MMM d, yyyy');
}

function DateSeparator({ date }: { date: string }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-white/[0.06]" />
      <span className="text-[10px] text-white/25 uppercase tracking-widest font-medium">{formatDate(date)}</span>
      <div className="flex-1 h-px bg-white/[0.06]" />
    </div>
  );
}

export function ChatView() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSessionIdx, setActiveSessionIdx] = useState(0);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/chat-history')
      .then(r => r.json())
      .then((msgs: Message[]) => {
        const grouped = new Map<string, Message[]>();
        msgs.forEach(m => {
          const day = format(new Date(m.timestamp), 'yyyy-MM-dd');
          if (!grouped.has(day)) grouped.set(day, []);
          grouped.get(day)!.push(m);
        });
        const sess: Session[] = Array.from(grouped.entries())
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([date, messages]) => ({
            date,
            count: messages.length,
            channel: messages[0]?.channel || 'telegram',
            messages,
          }));
        setSessions(sess);
        if (sess.length) setMessages(sess[0].messages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectSession = (idx: number) => {
    setActiveSessionIdx(idx);
    setMessages(sessions[idx].messages);
  };

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    const optimistic: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      channel: 'web',
    };
    setMessages(prev => [...prev, optimistic]);
    setSending(true);
    try {
      const res = await fetch('/api/chat-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (data.reply) {
        setMessages(prev => [...prev, {
          id: data.reply.id || `reply-${Date.now()}`,
          role: 'assistant',
          content: data.reply.content,
          timestamp: data.reply.timestamp || new Date().toISOString(),
          channel: 'web',
        }]);
      }
    } catch { /* empty */ }
    finally { setSending(false); }
  }, [input, sending]);

  const filteredSessions = search
    ? sessions.filter(s => s.messages.some(m => m.content.toLowerCase().includes(search.toLowerCase())))
    : sessions;

  // Group messages by day for date separators
  let lastDay = '';

  return (
    <div className="flex h-[calc(100vh-220px)] min-h-[500px] gap-4">
      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-72 shrink-0">
        <GlassCard className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-white/[0.06]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search messages..."
                className="w-full bg-white/[0.04] border border-white/[0.06] rounded-lg pl-9 pr-3 py-2 text-xs text-white/70 placeholder:text-white/20 focus:outline-none focus:border-white/[0.12]"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-3 space-y-2">
                {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="p-4 text-center text-xs text-white/20">No sessions</div>
            ) : (
              filteredSessions.map((s, i) => (
                <button
                  key={s.date}
                  onClick={() => selectSession(sessions.indexOf(s))}
                  className={cn(
                    'w-full text-left px-4 py-3 border-b border-white/[0.03] transition-colors',
                    sessions.indexOf(s) === activeSessionIdx
                      ? 'bg-white/[0.06]'
                      : 'hover:bg-white/[0.03]'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white/70 font-medium">{formatDate(s.date)}</span>
                    {channelIcon(s.channel)}
                  </div>
                  <span className="text-xs text-white/25">{s.count} messages</span>
                </button>
              ))
            )}
          </div>
        </GlassCard>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col min-w-0">
        <GlassCard className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-1">
            {loading ? (
              <div className="space-y-4 p-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={cn('flex', i % 2 === 0 ? 'justify-end' : 'justify-start')}>
                    <Skeleton className={cn('h-16 rounded-2xl', i % 2 === 0 ? 'w-2/3' : 'w-1/2')} />
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <EmptyState
                icon={<MessageSquare className="w-10 h-10" />}
                title="No messages yet"
                description="Start a conversation below"
              />
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const day = format(new Date(msg.timestamp), 'yyyy-MM-dd');
                  const showDate = day !== lastDay;
                  lastDay = day;

                  return (
                    <div key={msg.id}>
                      {showDate && <DateSeparator date={msg.timestamp} />}
                      <motion.div
                        variants={fadeInUp}
                        initial="hidden"
                        animate="show"
                        className={cn(
                          'flex mb-2',
                          msg.role === 'user' && 'justify-end',
                          msg.role === 'assistant' && 'justify-start',
                          msg.role === 'system' && 'justify-center'
                        )}
                      >
                        {msg.role === 'system' ? (
                          <div className="text-xs text-white/25 italic bg-white/[0.02] px-3 py-1.5 rounded-full">
                            {msg.content}
                          </div>
                        ) : (
                          <div
                            className={cn(
                              'max-w-[75%] px-4 py-2.5 text-sm leading-relaxed',
                              msg.role === 'user'
                                ? 'bg-blue-500/20 text-white/85 rounded-2xl rounded-br-sm'
                                : 'bg-white/[0.05] text-white/70 rounded-2xl rounded-bl-sm'
                            )}
                          >
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <span className="text-[10px] text-white/20">
                                {format(new Date(msg.timestamp), 'HH:mm')}
                              </span>
                              {msg.channel && channelIcon(msg.channel)}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </div>
                  );
                })}
              </AnimatePresence>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-white/[0.06]">
            <div className="flex items-center gap-2">
              <VoiceInput onTranscript={t => setInput(prev => prev ? `${prev} ${t}` : t)} disabled={sending} />
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                placeholder="Type a message..."
                disabled={sending}
                className="flex-1 bg-white/[0.04] border border-white/[0.06] rounded-full px-5 py-2.5 text-sm text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/[0.15] transition-colors disabled:opacity-50"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={send}
                disabled={!input.trim() || sending}
                className={cn(
                  'p-2.5 rounded-full transition-all',
                  input.trim()
                    ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 hover:shadow-lg hover:shadow-blue-500/20'
                    : 'bg-white/[0.04] text-white/20'
                )}
              >
                <SendHorizontal className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
