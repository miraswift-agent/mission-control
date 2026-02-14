'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  eachDayOfInterval,
  format,
  isSameDay,
  isToday,
  getHours,
  getMinutes,
  differenceInMinutes,
  set,
  startOfDay,
} from 'date-fns';
import { useSafeQuery as useQuery } from '@/hooks/use-convex-safe';
import { api } from '../../convex/_generated/api';

import { cn } from '@/lib/utils';
import { fadeInUp } from '@/lib/motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';

/* ─── types ─── */
interface CalendarEvent {
  _id: string;
  title: string;
  type: 'meeting' | 'deadline' | 'reminder' | 'personal' | 'ranch' | string;
  startTime: number;
  endTime: number;
  description?: string;
}

const typeColors: Record<string, { bg: string; border: string; text: string }> = {
  meeting: { bg: 'bg-blue-500/20', border: 'border-blue-500/40', text: 'text-blue-300' },
  deadline: { bg: 'bg-red-500/20', border: 'border-red-500/40', text: 'text-red-300' },
  reminder: { bg: 'bg-yellow-500/20', border: 'border-yellow-500/40', text: 'text-yellow-300' },
  personal: { bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', text: 'text-emerald-300' },
  ranch: { bg: 'bg-orange-500/20', border: 'border-orange-500/40', text: 'text-orange-300' },
};

const START_HOUR = 6;
const END_HOUR = 22;
const TOTAL_SLOTS = END_HOUR - START_HOUR;
const SLOT_HEIGHT = 56; // px per hour

export function CalendarView() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const events = useQuery(api.calendarEvents.list, {
    rangeStart: weekStart.getTime(),
    rangeEnd: weekEnd.getTime(),
  }) as CalendarEvent[] | undefined;

  const now = new Date();
  const currentMinuteOffset = useMemo(() => {
    const h = getHours(now);
    const m = getMinutes(now);
    if (h < START_HOUR || h >= END_HOUR) return null;
    return ((h - START_HOUR) * 60 + m) / (TOTAL_SLOTS * 60);
  }, [now]);

  const eventsByDay = useMemo(() => {
    if (!events) return new Map<string, CalendarEvent[]>();
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const key = format(new Date(ev.startTime), 'yyyy-MM-dd');
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    }
    return map;
  }, [events]);

  function getEventStyle(ev: CalendarEvent) {
    const start = new Date(ev.startTime);
    const end = new Date(ev.endTime);
    const sh = getHours(start) + getMinutes(start) / 60;
    const eh = getHours(end) + getMinutes(end) / 60;
    const top = Math.max(0, (sh - START_HOUR) / TOTAL_SLOTS) * 100;
    const height = Math.max(((Math.min(eh, END_HOUR) - Math.max(sh, START_HOUR)) / TOTAL_SLOTS) * 100, 2);
    return { top: `${top}%`, height: `${height}%` };
  }

  return (
    <motion.div variants={fadeInUp} initial="initial" animate="animate">
      <GlassCard>
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-semibold tracking-wide text-white/70 uppercase">
              {format(weekStart, 'MMM d')} — {format(weekEnd, 'MMM d, yyyy')}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setWeekStart((w) => subWeeks(w, 1))}
              className="p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.1] transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-white/60" />
            </button>
            <button
              onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
              className="px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs text-white/60 hover:bg-white/[0.1] transition-colors font-medium"
            >
              Today
            </button>
            <button
              onClick={() => setWeekStart((w) => addWeeks(w, 1))}
              className="p-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.1] transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-white/60" />
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Day headers */}
            <div className="grid grid-cols-[50px_repeat(7,1fr)] gap-px mb-1">
              <div />
              {days.map((d) => (
                <div
                  key={d.toISOString()}
                  className={cn(
                    'text-center py-2 rounded-lg',
                    isToday(d) && 'bg-cyan-500/10 border border-cyan-500/20',
                  )}
                >
                  <div className="text-[10px] uppercase tracking-wider text-white/30">{format(d, 'EEE')}</div>
                  <div className={cn('text-lg font-bold tabular-nums', isToday(d) ? 'text-cyan-300' : 'text-white/70')}>
                    {format(d, 'd')}
                  </div>
                </div>
              ))}
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-[50px_repeat(7,1fr)] gap-px relative" style={{ height: TOTAL_SLOTS * SLOT_HEIGHT }}>
              {/* Hour labels */}
              <div className="relative">
                {Array.from({ length: TOTAL_SLOTS }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute right-2 text-[10px] text-white/20 tabular-nums -translate-y-1/2"
                    style={{ top: (i / TOTAL_SLOTS) * 100 + '%' }}
                  >
                    {format(set(new Date(), { hours: START_HOUR + i, minutes: 0 }), 'ha')}
                  </div>
                ))}
              </div>

              {/* Day columns */}
              {days.map((d) => {
                const key = format(d, 'yyyy-MM-dd');
                const dayEvents = eventsByDay.get(key) || [];
                const showTimeLine = isToday(d) && currentMinuteOffset != null;

                return (
                  <div key={key} className="relative border-l border-white/[0.04]">
                    {/* Hour lines */}
                    {Array.from({ length: TOTAL_SLOTS }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-full border-t border-white/[0.04]"
                        style={{ top: (i / TOTAL_SLOTS) * 100 + '%' }}
                      />
                    ))}

                    {/* Current time line */}
                    {showTimeLine && (
                      <div
                        className="absolute w-full z-20 flex items-center"
                        style={{ top: currentMinuteOffset * 100 + '%' }}
                      >
                        <div className="w-2 h-2 rounded-full bg-red-500 -ml-1" />
                        <div className="flex-1 h-px bg-red-500" />
                      </div>
                    )}

                    {/* Events */}
                    {!events ? (
                      <Skeleton className="absolute inset-x-1 top-2 h-12" />
                    ) : (
                      dayEvents.map((ev) => {
                        const style = getEventStyle(ev);
                        const cfg = typeColors[ev.type] || typeColors.meeting;
                        return (
                          <motion.div
                            key={ev._id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={cn(
                              'absolute inset-x-0.5 rounded-lg border px-1.5 py-1 overflow-hidden cursor-pointer',
                              'hover:brightness-125 transition-all z-10',
                              cfg.bg,
                              cfg.border,
                            )}
                            style={style}
                          >
                            <div className={cn('text-[10px] font-semibold truncate', cfg.text)}>{ev.title}</div>
                            <div className="text-[9px] text-white/30 truncate">
                              {format(new Date(ev.startTime), 'h:mm a')}
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
